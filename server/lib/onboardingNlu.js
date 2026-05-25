/**
 * Onboarding NLU — city, diet, spice, name. Language via languageDetect.js.
 */
import { z } from "zod";
import { getChatModel, isLlmEnabled } from "./graph/llm.js";
import { LANGUAGE_CODES } from "./languages.js";
import { matchCity } from "./places.js";
import { detectLanguage } from "./languageDetect.js";

const OnboardingSchema = z.object({
  city: z.enum(["Lahore", "Karachi", "Islamabad", "unknown"]).nullable(),
  dietary_type: z.enum(["vegetarian", "vegan", "none", "unknown"]).nullable(),
  spice_level: z.number().int().min(0).max(5).nullable(),
  wants_no_allergies: z.boolean().default(false),
  allergens: z.array(z.string()).default([]),
  disliked_ingredients: z.array(z.string()).default([]),
  wants_food: z.boolean().default(false),
  user_name: z.string().nullable(),
});

export async function interpretOnboarding(text, step, session = {}) {
  const cityFromRegex = matchCity(text);
  const langDetect = await detectLanguage(text, {
    step,
    lockedCode: session.lockedLanguage || session.language_preference,
    recentMessages: session.recentMessages || [],
  });

  const empty = {
    detected_language: langDetect.code,
    language_confidence:
      langDetect.confidence === "high"
        ? "high"
        : langDetect.confidence === "medium"
          ? "high"
          : "low",
    is_name_only: langDetect.isNameOnly,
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
User may speak English, Punjabi, Pashto, Sindhi, Saraiki, Urdu, Balochi, or Hindko — Roman or native script.
Current onboarding step: ${step}
Language already detected: ${langDetect.code} (do not override unless clear new markers in message)

Rules:
- ALWAYS try to understand — never give up. Pakistani users use abbreviations:
  isb/isl/islam = Islamabad, lhr/lhe = Lahore, khi/khr/karachi = Karachi
- city: Lahore | Karachi | Islamabad from any spelling/abbreviation, else unknown
- dietary_type: vegetarian | vegan | none (eats everything) | unknown
- spice_level: 0-5 if user gives a number or mild/spicy description
- wants_no_allergies: true if user says no allergies/none
- allergens / disliked_ingredients: extract food items to avoid
- wants_food: true if user mentions wanting food, menu, order, hungry
- user_name: extract if step is ASK_NAME and message is more than a single ambiguous word`;

  try {
    const model = getChatModel();
    const structured = model.withStructuredOutput(OnboardingSchema, { name: "onboarding" });
    const result = await structured.invoke([
      { role: "system", content: system },
      { role: "user", content: text },
    ]);

    const merged = {
      ...empty,
      ...result,
      detected_language: langDetect.code,
      language_confidence: empty.language_confidence,
      is_name_only: langDetect.isNameOnly,
      city:
        result.city && result.city !== "unknown" ? result.city : cityFromRegex,
    };

    if (langDetect.isNameOnly && step === "ASK_NAME") {
      merged.user_name = (result.user_name || text).trim() || null;
    }

    console.log("[onboarding-nlu]", step, "→", JSON.stringify(merged));
    return merged;
  } catch (err) {
    console.warn("[onboarding-nlu] failed", err.message);
    return empty;
  }
}

export function resolveLanguage(session) {
  const locked =
    session.lockedLanguage ||
    session.language_preference;
  if (locked && LANGUAGE_CODES.has(locked)) return locked;
  return null;
}
