import {
  getUserByPhone,
  createUser,
  listCitiesWithRestaurants,
  appendChatMessage,
  loadRecentChatMessages,
  updateUserLanguage,
} from "./supabase.js";
import { getSession, setSession, clearSession, STEPS } from "./session.js";
import { runOrderGraph, reinitializeRuntime } from "./graph/index.js";
import { localizeMessage } from "./graph/llm.js";
import { isLlmEnabled } from "./graph/llm.js";
import {
  parseLanguageChoice,
  languageAskMessage,
  languageLabel,
} from "./languages.js";
import { normalizeIncoming } from "./messageInput.js";
import { transcribeFromUrl, isTranscribeEnabled } from "./transcribe.js";
import { interpretOnboarding, resolveLanguage } from "./onboardingNlu.js";
import { matchCity, CITIES } from "./places.js";
import { showRestaurantList } from "./graph/orderFlow.js";
import {
  detectLanguage,
  accumulateLanguageVote,
  getEffectiveLanguage,
} from "./languageDetect.js";

const LANGUAGE_FALLBACK_THRESHOLD = 3;

function trimLower(s) {
  return (s || "").trim().toLowerCase();
}

/** Polish only when language is locked */
async function say(draft, languageCode, { polish = true } = {}) {
  if (!languageCode || !polish || !isLlmEnabled()) return draft;
  return localizeMessage(draft, languageCode);
}

async function persistMessage(user, phone, role, content, languageCode, flowStep) {
  if (!user?.id || !content) return;
  await appendChatMessage({
    userId: user.id,
    phone,
    role,
    content,
    languageCode,
    flowStep,
  });
}

function parseDiet(text, nlu) {
  if (nlu?.dietary_type && nlu.dietary_type !== "unknown") return nlu.dietary_type;
  const t = trimLower(text);
  if (t.includes("vegan")) return "vegan";
  if (t.includes("vegetarian") || t.includes("sabzi")) return "vegetarian";
  if (
    t === "none" ||
    t === "koi nahi" ||
    t === "nahi" ||
    t.includes("normal") ||
    t.includes("sab kuch") ||
    t.includes("sab khati")
  ) {
    return "none";
  }
  return null;
}

function parseSpice(text, nlu) {
  if (nlu?.spice_level != null && nlu.spice_level >= 0 && nlu.spice_level <= 5) {
    return nlu.spice_level;
  }
  const t = trimLower(text);
  const n = parseInt(t.match(/\d/)?.[0] ?? "", 10);
  if (!Number.isNaN(n) && n >= 0 && n <= 5) return n;
  if (t.includes("teekha") || t.includes("spicy") || t.includes("zyada")) return 4;
  if (t.includes("kam") || t.includes("mild")) return 1;
  return 2;
}

function stripPreferenceFiller(s) {
  return (s || "")
    .trim()
    .toLowerCase()
    .replace(/^(han+|haan|yes|jee|yep|ok|main|mein|i)\s+/i, "")
    .replace(/\b(hate|pasand nahi|na pasand|dislike|avoid|don't like|dont like)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizePreferenceTerm(term) {
  const t = stripPreferenceFiller(term);
  if (!t) return null;
  if (/cheese|cheeze|paneer/.test(t)) return "cheese";
  if (/mayo/.test(t)) return "mayo";
  if (/cream|creamy|doodh|dairy|milk/.test(t)) return "dairy";
  if (/peanut|moongphali/.test(t)) return "peanuts";
  if (/egg|anda/.test(t)) return "eggs";
  if (/gluten|wheat|gehun/.test(t)) return "gluten";
  return t;
}

function parsePreferences(text, nlu) {
  if (nlu?.wants_no_allergies) {
    return { allergens: [], disliked_ingredients: [] };
  }

  const t = trimLower(text);
  if (t === "none" || t === "koi nahi" || t === "nahi" || t === "no") {
    return { allergens: [], disliked_ingredients: [] };
  }

  if (nlu?.allergens?.length || nlu?.disliked_ingredients?.length) {
    return {
      allergens: nlu.allergens || [],
      disliked_ingredients: nlu.disliked_ingredients || [],
    };
  }

  const isDislike = /\b(hate|pasand nahi|na pasand|dislike|avoid|don't like|dont like)\b/i.test(
    text
  );

  const items = text
    .split(/[,،;]/)
    .map(normalizePreferenceTerm)
    .filter(Boolean);

  const unique = [...new Set(items)];

  if (isDislike) {
    return { allergens: [], disliked_ingredients: unique };
  }
  return { allergens: unique, disliked_ingredients: [] };
}

function formatPreferences(allergens, disliked) {
  const parts = [];
  if (allergens?.length) parts.push(`Allergens: ${allergens.join(", ")}`);
  if (disliked?.length) parts.push(`Avoid: ${disliked.join(", ")}`);
  return parts.length ? parts.join("\n• ") : "none";
}

async function applyLanguageFromMessage(session, text, step) {
  const detection = await detectLanguage(text, {
    step,
    lockedCode: session.lockedLanguage || session.language_preference,
    recentMessages: session.recentMessages || [],
  });

  const { session: voted, lockedCode } = accumulateLanguageVote(session, detection);

  if (!lockedCode && detection.code === "unknown") {
    return {
      ...voted,
      ambiguousMessageCount: (voted.ambiguousMessageCount || 0) + 1,
    };
  }

  return voted;
}

async function onboardingReply(phone, rawText, session) {
  const step = session.step;
  session = await applyLanguageFromMessage(session, rawText, step);
  const nlu = await interpretOnboarding(rawText, step, session);
  const lang = getEffectiveLanguage(session);
  const text = rawText.trim();

  if (step === STEPS.ASK_NAME) {
    const name = (nlu.user_name || text).trim() || "Guest";
    setSession(phone, {
      ...session,
      step: STEPS.ASK_GREETING,
      name,
    });
    return say(
      `Shukriya ${name}! 😊\n\nAaj kya khana pasand karoge? Apni zubaan mein bata dena — main samjh lungi.`,
      lang,
      { polish: Boolean(lang) }
    );
  }

  if (step === STEPS.ASK_GREETING) {
    const code = resolveLanguage(session);
    const wantsFood = nlu.wants_food || /khana|food|menu|order|bhook|biryani|pizza|burger/i.test(text);

    if (!code) {
      const ambiguous = session.ambiguousMessageCount || 0;
      if (ambiguous >= LANGUAGE_FALLBACK_THRESHOLD) {
        setSession(phone, {
          ...session,
          step: STEPS.ASK_LANGUAGE,
          pendingFoodIntent: wantsFood,
        });
        return languageAskMessage();
      }

      setSession(phone, {
        ...session,
        step: STEPS.ASK_GREETING,
        pendingFoodIntent: wantsFood,
      });
      return say(
        `Theek hai ${session.name}! 🍽️ Aaj kya khana pasand karoge? Apni zubaan mein bata dena.`,
        lang,
        { polish: Boolean(lang) }
      );
    }

    setSession(phone, {
      ...session,
      step: STEPS.ASK_CITY,
      language_preference: code,
      lockedLanguage: code,
      pendingFoodIntent: wantsFood,
    });

    const cities = await listCitiesWithRestaurants();
    const list = cities.length ? cities.join(", ") : CITIES.join(", ");
    return say(
      `Theek hai ${session.name}! 🍽️\n\nPehle yeh bata do — aap kis shehar mein ho?\n${list}\n\n(lhr, isb, khi bhi likh sakte ho)`,
      code
    );
  }

  if (step === STEPS.ASK_LANGUAGE) {
    const code =
      parseLanguageChoice(text) ||
      (nlu.detected_language !== "unknown" ? nlu.detected_language : null);

    if (!code) {
      return say(languageAskMessage(), lang, { polish: Boolean(lang) });
    }

    setSession(phone, {
      ...session,
      step: STEPS.ASK_CITY,
      language_preference: code,
      lockedLanguage: code,
    });

    const cities = await listCitiesWithRestaurants();
    const list = cities.length ? cities.join(", ") : CITIES.join(", ");
    return say(
      `Theek hai! 🍽️\n\nAap kis shehar mein ho?\n${list}\n\n(lhr, isb, khi bhi likh sakte ho)`,
      code
    );
  }

  if (step === STEPS.ASK_CITY) {
    const city = nlu.city && nlu.city !== "unknown" ? nlu.city : matchCity(text);
    if (!city) {
      return say(
        `Aap kis shehar mein ho — Lahore, Karachi, ya Islamabad?\nChhota likhna ho to lhr, isb, khi bhi theek hai.`,
        lang
      );
    }
    setSession(phone, { ...session, step: STEPS.ASK_DIET, city });
    return say(
      `Theek hai — ${city}. 👍\n\nAapki diet kya hai? Vegetarian, vegan, ya sab kuch?`,
      lang
    );
  }

  if (step === STEPS.ASK_DIET) {
    const dietary_type = parseDiet(text, nlu);
    if (!dietary_type) {
      return say(
        "Vegetarian, vegan, ya sab kuch (normal) — jo bhi aap ho wo bata dein.",
        lang
      );
    }
    setSession(phone, { ...session, step: STEPS.ASK_ALLERGENS, dietary_type });
    return say(`Koi allergy hai ya kuch jo avoid karna ho?`, lang);
  }

  if (step === STEPS.ASK_ALLERGENS) {
    const { allergens, disliked_ingredients } = parsePreferences(text, nlu);
    setSession(phone, {
      ...session,
      step: STEPS.ASK_SPICE,
      allergens,
      disliked_ingredients,
    });
    const saved = formatPreferences(allergens, disliked_ingredients);
    return say(
      `Theek hai — save kiya:\n• ${saved}\n\n` +
        `Kitni teekhi pasand hai? 0 se 5 — 0 bilkul mild, 5 bahut teekha.`,
      lang
    );
  }

  if (step === STEPS.ASK_SPICE) {
    const spice = parseSpice(text, nlu);
    const allergens = session.allergens || [];
    const disliked_ingredients = session.disliked_ingredients || [];
    const language_preference = resolveLanguage(session) || "ur";
    const pendingFoodIntent = session.pendingFoodIntent;

    const row = {
      whatsapp_number: phone,
      name: session.name,
      city: session.city,
      language_preference,
      dietary_type: session.dietary_type,
      allergens,
      disliked_ingredients,
      spice_level: spice,
    };
    const newUser = await createUser(row);
    clearSession(phone);

    const prefs = formatPreferences(allergens, disliked_ingredients);
    let reply = await say(
      `✅ PickyPal mein welcome, ${session.name}!\n\n` +
        `• Zubaan: ${languageLabel(language_preference)}\n` +
        `• Shehar: ${session.city}\n` +
        `• Diet: ${session.dietary_type}\n` +
        `• ${prefs}\n` +
        `• Spice: ${spice}/5`,
      language_preference
    );

    await persistMessage(newUser, phone, "assistant", reply, language_preference, "onboarding_complete");

    if (pendingFoodIntent) {
      const restaurants = await showRestaurantList(newUser, phone);
      reply = `${reply}\n\n${await say(restaurants, language_preference)}`;
    } else {
      reply += `\n\n${await say("Jab khana chahiye ho bas apni zubaan mein bata dena — text ya voice 🎤", language_preference)}`;
    }

    return reply;
  }

  return say("Dubara try karein — apna message bhejein.", lang);
}

/** Resolve voice URL, location, or text into normalized message object */
export async function resolveIncomingInput(input, languageCode = "ur") {
  if (input?.voiceUrl) {
    if (!isTranscribeEnabled()) {
      return {
        text: "",
        location: null,
        fromVoice: true,
        error: "Voice notes ke liye OPENAI_API_KEY chahiye.",
      };
    }
    try {
      const text = await transcribeFromUrl(input.voiceUrl, languageCode);
      console.log("[voice]", languageCode, "→", text.slice(0, 80));
      return { text, location: null, fromVoice: true };
    } catch (err) {
      console.error("[voice] transcribe failed", err);
      return {
        text: "",
        location: null,
        fromVoice: true,
        error: "Voice note sun nahi payi — dubara bhejein ya text likhein.",
      };
    }
  }

  return normalizeIncoming(input);
}

export async function handleIncomingMessage(phone, input) {
  const session = getSession(phone);
  const langHint = getEffectiveLanguage(session);

  let user = await getUserByPhone(phone);
  let languageCode = user?.language_preference || langHint;

  let dbMessages = [];
  if (user) {
    dbMessages = await loadRecentChatMessages(phone, 20);
    reinitializeRuntime(phone, user.language_preference, dbMessages);
  }

  const resolved = await resolveIncomingInput(input, languageCode || "ur");
  if (resolved.error) return resolved.error;

  const message = normalizeIncoming(resolved);
  const text = message.text;

  if (!text && !message.location) {
    return say(
      "Apni zubaan mein likhein ya voice note bhejein 🎤.",
      languageCode,
      { polish: Boolean(languageCode) }
    );
  }

  if (!user) {
    if (!session) {
      setSession(phone, { step: STEPS.ASK_NAME });
      return (
        "Assalam o Alaikum! 👋 Main *PickyPal* hoon — aapka food assistant.\n\n" +
        "Pehle aapka naam bata dein.\n\n" +
        "English, Urdu, Punjabi, Pashto, Sindhi, Saraiki, Balochi, ya Hindko — jo marzi likho 🎤"
      );
    }

    const reply = await onboardingReply(phone, text || "salam", session);
    return reply;
  }

  if (message.fromVoice && text) {
    const voiceDetect = await detectLanguage(text, {
      step: "order",
      lockedCode: user.language_preference,
      recentMessages: dbMessages.map((m) => ({ role: m.role, content: m.content })),
      forceDetect: true,
    });
    if (
      voiceDetect.confidence === "high" &&
      voiceDetect.code !== "unknown" &&
      voiceDetect.code !== user.language_preference
    ) {
      user = await updateUserLanguage(user.id, voiceDetect.code);
      languageCode = voiceDetect.code;
      reinitializeRuntime(phone, languageCode, dbMessages);
    }
  }

  await persistMessage(user, phone, "user", text || "[location]", languageCode, "order");

  let graphResult;
  if (message.fromVoice && text) {
    const heard = await say(`🎤 Sun liya!`, user.language_preference);
    graphResult = await runOrderGraph(user, message, phone, dbMessages);
    const reply = `${heard}\n\n${graphResult.reply}`;
    await persistMessage(
      graphResult.user || user,
      phone,
      "assistant",
      graphResult.reply,
      graphResult.languageCode,
      "order"
    );
    return reply;
  }

  graphResult = await runOrderGraph(user, message, phone, dbMessages);
  await persistMessage(
    graphResult.user || user,
    phone,
    "assistant",
    graphResult.reply,
    graphResult.languageCode,
    "order"
  );
  return graphResult.reply;
}
