/**
 * Onboarding NLU — auto-detect language, city abbreviations (isb/lhr/khi),
 * diet/spice from any regional language. Never blocks on "didn't understand".
 */
import { z } from "zod";
import { getChatModel, isLlmEnabled } from "./graph/llm.js";
import { LANGUAGE_CODES } from "./languages.js";
import { matchCity } from "./places.js";

const OnboardingSchema = z.object({
  detected_language: z
    .enum(["ur", "pa", "ps", "sd", "sk", "bal", "hnd", "unknown"])
    .describe("Best guess of user's language from this message"),
  language_confidence: z.enum(["high", "low"]),
  city: z.enum(["Lahore", "Karachi", "Islamabad", "unknown"]).nullable(),
  dietary_type: z.enum(["vegetarian", "vegan", "none", "unknown"]).nullable(),
  spice_level: z.number().int().min(0).max(5).nullable(),
  wants_no_allergies: z.boolean().default(false),
  allergens: z.array(z.string()).default([]),
  disliked_ingredients: z.array(z.string()).default([]),
  wants_food: z.boolean().default(false),
  user_name: z.string().nullable(),
});

const LANG_HINTS = [
  { code: "pa", re: /\b(chahida|chahidi|karna ae|karni ae|hanji|kithe|kivey|tussi|assi|menu dikhao|khaana|bhai)\b/i },
  { code: "ps", re: /\b(ghwaram|razi|kha|zma|sta|khaora|kha wrad|pa kha)\b/i },
  { code: "sd", re: /\b(chhayo|khaano|khey|achha|bhai|menu)\b/i },
  { code: "sk", re: /\b(chahida|theek aa|menu dikhao|khaana|bhai)\b/i },
  { code: "bal", re: /\b(chokk|menu|khaat|bhai)\b/i },
  { code: "hnd", re: /\b(chahida|menu|khaana|bhai|theek)\b/i },
  { code: "ur", re: /\b(chahiye|khana|batao|theek|bhai|mujhe|aap|kya)\b/i },
];

function heuristicLanguage(text) {
  const t = (text || "").trim();
  if (!t) return { code: "unknown", confidence: "low" };

  for (const { code, re } of LANG_HINTS) {
    if (re.test(t)) return { code, confidence: "medium" };
  }

  if (/[\u0600-\u06FF]/.test(t)) return { code: "ur", confidence: "medium" };
  if (/[\u0750-\u077F]/.test(t)) return { code: "ps", confidence: "medium" };

  return { code: "unknown", confidence: "low" };
}

export async function interpretOnboarding(text, step) {
  const heuristic = heuristicLanguage(text);
  const cityFromRegex = matchCity(text);

  const empty = {
    detected_language: heuristic.code,
    language_confidence: heuristic.confidence === "medium" ? "high" : "low",
    city: cityFromRegex,
    dietary_type: null,
    spice_level: null,
    wants_no_allergies: false,
    allergens: [],
    disliked_ingredients: [],
    wants_food: false,
    user_name: null,
  };

  if (!isLlmEnabled() || !text?.trim()) return empty;

  const system = `You interpret onboarding messages for PickyPal (Pakistan food WhatsApp bot).
User speaks Punjabi, Pashto, Sindhi, Saraiki, Urdu, Balochi, or Hindko — Roman or native script.
Current onboarding step: ${step}

Rules:
- ALWAYS try to understand — never give up. Pakistani users use abbreviations:
  isb/isl/islam = Islamabad, lhr/lhe = Lahore, khi/khr/karachi = Karachi
- detected_language: best match among ur, pa, ps, sd, sk, bal, hnd. Use "unknown" only if truly ambiguous.
- language_confidence: high if clear linguistic markers, low if one-word or ambiguous
- city: Lahore | Karachi | Islamabad from any spelling/abbreviation, else unknown
- dietary_type: vegetarian | vegan | none (eats everything) | unknown
- spice_level: 0-5 if user gives a number or mild/spicy description
- wants_no_allergies: true if user says no allergies/none
- allergens / disliked_ingredients: extract food items to avoid
- wants_food: true if user mentions wanting food, menu, order, hungry
- user_name: extract if step is ASK_NAME`;

  try {
    const model = getChatModel();
    const structured = model.withStructuredOutput(OnboardingSchema, { name: "onboarding" });
    const result = await structured.invoke([
      { role: "system", content: system },
      { role: "user", content: text },
    ]);

    const merged = {
      ...result,
      city:
        result.city && result.city !== "unknown"
          ? result.city
          : cityFromRegex,
    };

    if (
      merged.detected_language === "unknown" &&
      heuristic.code !== "unknown" &&
      LANGUAGE_CODES.has(heuristic.code)
    ) {
      merged.detected_language = heuristic.code;
      merged.language_confidence = "high";
    }

    console.log("[onboarding-nlu]", step, "→", JSON.stringify(merged));
    return merged;
  } catch (err) {
    console.warn("[onboarding-nlu] failed", err.message);
    return empty;
  }
}

export function resolveLanguage(session, nlu) {
  if (session.language_preference && LANGUAGE_CODES.has(session.language_preference)) {
    return session.language_preference;
  }
  if (
    nlu.detected_language &&
    nlu.detected_language !== "unknown" &&
    nlu.language_confidence === "high" &&
    LANGUAGE_CODES.has(nlu.detected_language)
  ) {
    return nlu.detected_language;
  }
  return null;
}
