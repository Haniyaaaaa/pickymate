/**
 * Central language detection — grammar-aware, step-aware, rolling votes.
 * Used by onboarding, order flow, and voice transcription follow-up.
 */
import { z } from "zod";
import { getChatModel, isLlmEnabled } from "./graph/llm.js";
import { LANGUAGE_CODES, parseLanguageChoice } from "./languages.js";

/** Strong grammar templates — checked before loose keyword hints */
const GRAMMAR = [
  { code: "en", re: /\b(my name is|i am|i'm|hello|hi there|please|thank you|want to order|what's your)\b/i, weight: 3 },
  { code: "ur", re: /\b(mera naam|mera name|naam hai|mujhe chahiye|aap ka|kya hai|theek hai|batao|khana chahiye)\b/i, weight: 3 },
  { code: "pa", re: /\b(mera naam .+ haiga|haiga mera naam|menu dikhao|khaana chahida|tussi|kithe|kivey|karni ae|karna ae)\b/i, weight: 3 },
  { code: "ps", re: /\b(zma naam|sta naam|zma|ghwaram|razi yam|kha wrad|pa kha|zma name)\b/i, weight: 3 },
  { code: "sd", re: /\b(mohen jo naam|naalo|chhayo|khaano chahiye|sindhi)\b/i, weight: 3 },
  { code: "sk", re: /\b(multani|saraiki|theek aa menu|menu dikhao saraiki)\b/i, weight: 2 },
  { code: "bal", re: /\b(balochi|baloch|chokk menu|khaat chah)\b/i, weight: 2 },
  { code: "hnd", re: /\b(hindko|hazara|abbottabad style|hinko)\b/i, weight: 2 },
];

const LOOSE_HINTS = [
  { code: "pa", re: /\b(chahida|chahidi|hanji|assi|menu dikhao)\b/i },
  { code: "ps", re: /\b(ghwaram|sta|khaora|pa kha)\b/i },
  { code: "sd", re: /\b(chhayo|khaano|achha bhai)\b/i },
  { code: "ur", re: /\b(chahiye|mujhe|aap|bhai|theek)\b/i },
];

const DetectSchema = z.object({
  detected_language: z.enum(["ur", "pa", "ps", "sd", "sk", "bal", "hnd", "en", "unknown"]),
  confidence: z.enum(["high", "medium", "low"]),
  has_grammar_markers: z.boolean().default(false),
  is_name_only: z.boolean().default(false),
});

function tokenCount(text) {
  return (text || "").trim().split(/\s+/).filter(Boolean).length;
}

function isTrivialMessage(text) {
  const t = (text || "").trim();
  if (!t) return true;
  if (/^[\d\s.,]+$/.test(t)) return true;
  if (/^[\p{Emoji}\s]+$/u.test(t)) return true;
  return tokenCount(t) <= 1;
}

function grammarDetect(text) {
  const t = (text || "").trim();
  let best = { code: "unknown", weight: 0 };

  for (const { code, re, weight } of GRAMMAR) {
    if (re.test(t) && weight > best.weight) {
      best = { code, weight };
    }
  }

  if (best.weight >= 3) {
    return { code: best.code, confidence: "high", hasGrammar: true };
  }
  if (best.weight >= 2) {
    return { code: best.code, confidence: "medium", hasGrammar: true };
  }

  for (const { code, re } of LOOSE_HINTS) {
    if (re.test(t)) return { code, confidence: "medium", hasGrammar: false };
  }

  if (/[\u0750-\u077F]/.test(t)) return { code: "ps", confidence: "medium", hasGrammar: false };
  if (/[\u0600-\u06FF]/.test(t)) return { code: "ur", confidence: "low", hasGrammar: false };

  return { code: "unknown", confidence: "low", hasGrammar: false };
}

function shouldTreatAsNameOnly(text, step) {
  if (step !== "ASK_NAME") return false;
  const t = (text || "").trim();
  if (tokenCount(t) !== 1) return false;
  if (parseLanguageChoice(t)) return false;
  if (grammarDetect(t).code !== "unknown") return false;
  return /^[\p{L}\p{M}'-]+$/u.test(t);
}

async function llmDetect(text, context) {
  if (!isLlmEnabled() || !text?.trim()) return null;

  const recent = (context.recentMessages || [])
    .slice(-3)
    .map((m) => `${m.role}: ${m.content}`)
    .join("\n");

  const system = `Detect the user's language for PickyPal (Pakistan WhatsApp food bot).
Codes: ur=Urdu, pa=Punjabi, ps=Pashto, sd=Sindhi, sk=Saraiki, bal=Balochi, hnd=Hindko, en=English, unknown=ambiguous.
Current step: ${context.step || "order"}
Locked language (if any): ${context.lockedCode || "none"}

Rules:
- "hira" alone at ASK_NAME → unknown, is_name_only=true
- "mera naam hira hai" → ur, high
- "my name is hira" → en, high
- "hira haiga mera naam" → pa, high
- "zma naam hira de" → ps, high
- Roman Urdu vs English: "mera/mujhe/chahiye"=ur; "my/I want/please"=en
- Never high confidence from a single word with no grammar markers
${recent ? `Recent:\n${recent}` : ""}`;

  try {
    const model = getChatModel();
    const structured = model.withStructuredOutput(DetectSchema, { name: "lang_detect" });
    return await structured.invoke([
      { role: "system", content: system },
      { role: "user", content: text },
    ]);
  } catch (err) {
    console.warn("[languageDetect] llm failed", err.message);
    return null;
  }
}

/**
 * Detect language from one message.
 * @returns {{ code, confidence, signals, isNameOnly, hasGrammar }}
 */
export async function detectLanguage(text, context = {}) {
  const t = (text || "").trim();
  const step = context.step || "order";

  if (shouldTreatAsNameOnly(t, step)) {
    return {
      code: "unknown",
      confidence: "low",
      signals: ["name_only"],
      isNameOnly: true,
      hasGrammar: false,
    };
  }

  const explicit = parseLanguageChoice(t);
  if (explicit && LANGUAGE_CODES.has(explicit)) {
    return {
      code: explicit,
      confidence: "high",
      signals: ["explicit_choice"],
      isNameOnly: false,
      hasGrammar: true,
    };
  }

  if (isTrivialMessage(t) && !context.forceDetect) {
    return {
      code: "unknown",
      confidence: "low",
      signals: ["trivial"],
      isNameOnly: false,
      hasGrammar: false,
    };
  }

  const grammar = grammarDetect(t);
  const llm = await llmDetect(t, context);

  let code = grammar.code;
  let confidence = grammar.confidence;
  let hasGrammar = grammar.hasGrammar;
  const signals = [];

  if (grammar.code !== "unknown") signals.push(`grammar:${grammar.code}`);

  if (llm) {
    if (llm.is_name_only) {
      return {
        code: "unknown",
        confidence: "low",
        signals: ["llm_name_only"],
        isNameOnly: true,
        hasGrammar: false,
      };
    }
    if (llm.detected_language !== "unknown" && LANGUAGE_CODES.has(llm.detected_language)) {
      if (
        llm.confidence === "high" ||
        (llm.confidence === "medium" && llm.has_grammar_markers) ||
        (grammar.code === "unknown")
      ) {
        code = llm.detected_language;
        confidence = llm.has_grammar_markers || llm.confidence === "high" ? "high" : llm.confidence;
        hasGrammar = llm.has_grammar_markers || hasGrammar;
        signals.push(`llm:${code}`);
      }
    }
  }

  if (grammar.code !== "unknown" && grammar.confidence === "high") {
    code = grammar.code;
    confidence = "high";
    hasGrammar = true;
  }

  console.log("[languageDetect]", step, "→", { code, confidence, signals });

  return {
    code: LANGUAGE_CODES.has(code) ? code : "unknown",
    confidence,
    signals,
    isNameOnly: false,
    hasGrammar,
  };
}

/** Push vote and return locked code if threshold met */
export function accumulateLanguageVote(session, detection) {
  const votes = [...(session.languageVotes || [])];
  if (detection.code !== "unknown" && LANGUAGE_CODES.has(detection.code)) {
    const weight =
      detection.confidence === "high" ? 3 : detection.confidence === "medium" ? 2 : 1;
    votes.push({ code: detection.code, weight, at: Date.now() });
  }

  const locked = session.lockedLanguage || session.language_preference;
  if (locked && LANGUAGE_CODES.has(locked)) {
    return { session: { ...session, languageVotes: votes }, lockedCode: locked };
  }

  if (detection.confidence === "high" && detection.hasGrammar && detection.code !== "unknown") {
    return {
      session: {
        ...session,
        languageVotes: votes,
        lockedLanguage: detection.code,
        language_preference: detection.code,
      },
      lockedCode: detection.code,
    };
  }

  const lastTwo = votes.slice(-2);
  if (
    lastTwo.length === 2 &&
    lastTwo[0].code === lastTwo[1].code &&
    lastTwo[0].code !== "unknown"
  ) {
    const code = lastTwo[0].code;
    return {
      session: {
        ...session,
        languageVotes: votes,
        lockedLanguage: code,
        language_preference: code,
      },
      lockedCode: code,
    };
  }

  const ambiguousCount = session.ambiguousMessageCount || 0;
  return {
    session: { ...session, languageVotes: votes, ambiguousMessageCount: ambiguousCount },
    lockedCode: null,
  };
}

export function getEffectiveLanguage(session, user) {
  const locked =
    session?.lockedLanguage ||
    session?.language_preference ||
    user?.language_preference;
  return locked && LANGUAGE_CODES.has(locked) ? locked : null;
}

/** Skip LLM detect for menu picks when language already locked */
export function shouldSkipDetect(text, lockedCode) {
  if (!lockedCode) return false;
  const t = (text || "").trim();
  if (/^\d{1,2}$/.test(t)) return true;
  if (/^(han|haan|nahi|yes|no|ok|theek)$/i.test(t)) return true;
  return false;
}
