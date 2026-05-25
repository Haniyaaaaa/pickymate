/**
 * Multilingual NLU — maps regional languages to canonical actions for orderFlow.
 */
import { z } from "zod";
import { getChatModel, isLlmEnabled } from "./llm.js";
import { getSession, CHAT } from "../session.js";
import { languagePromptInstruction } from "../languages.js";
import { getRuntimeHistory } from "./runtime.js";

const NluSchema = z.object({
  canonical_text: z.string().describe("Short normalized intent in Roman Urdu/English for parsers"),
  yes_no: z.enum(["yes", "no", "unknown"]).default("unknown"),
  wants_food: z.boolean().default(false),
  wants_back: z.boolean().default(false),
  cancel: z.boolean().default(false),
  payment_method: z.enum(["cod", "jazzcash", "easypaisa", "unknown"]).default("unknown"),
  list_number: z.number().int().nullable().default(null),
  delivery_address: z.string().nullable().default(null),
  detected_language: z
    .enum(["ur", "pa", "ps", "sd", "sk", "bal", "hnd", "en", "unknown"])
    .default("unknown"),
});

function stepContext(phone) {
  const s = getSession(phone) || {};
  const step = s.chatStep || CHAT.IDLE;
  const restaurants = (s.lastRestaurants || []).map((r, i) => `${i + 1}. ${r.restaurant_name}`);
  const dishes = (s.lastDishes || []).map((d, i) => `${i + 1}. ${d.dish_name}`);
  return { step, restaurants, dishes };
}

export function applyNluToText(text, nlu) {
  if (!nlu) return text;

  if (nlu.cancel) return "cancel";
  if (nlu.yes_no === "yes") return "han";
  if (nlu.yes_no === "no") return "nahi";
  if (nlu.wants_food) return "khana chahiye";
  if (nlu.wants_back) return "wapas";
  if (nlu.payment_method && nlu.payment_method !== "unknown") {
    if (nlu.payment_method === "cod") return "cash on delivery";
    return nlu.payment_method;
  }
  if (nlu.list_number != null && nlu.list_number >= 1) return String(nlu.list_number);
  if (nlu.delivery_address?.trim()) return nlu.delivery_address.trim();

  return nlu.canonical_text?.trim() || text;
}

export async function interpretUserMessage(text, user, phone, options = {}) {
  const empty = {
    canonical_text: text,
    yes_no: "unknown",
    wants_food: false,
    wants_back: false,
    cancel: false,
    payment_method: "unknown",
    list_number: null,
    delivery_address: null,
    detected_language: "unknown",
  };

  if (!isLlmEnabled() || !text?.trim()) return empty;

  const ctx = stepContext(phone);
  const langCode = options.languageCode || user.language_preference || "ur";
  const langNote = languagePromptInstruction(langCode);
  const history = options.messageHistory || getRuntimeHistory(phone, 6);
  const historyBlock = history.length
    ? `Recent conversation:\n${history.map((m) => `${m.role}: ${m.content}`).join("\n")}\n`
    : "";

  const system = `You interpret food-order messages for PickyPal (Pakistan WhatsApp bot).
User may write or speak in English, Punjabi, Pashto, Sindhi, Saraiki, Urdu, Balochi, or Hindko — any script or Roman.
Current flow step: ${ctx.step}
${historyBlock}
${ctx.restaurants.length ? `Restaurants on screen:\n${ctx.restaurants.join("\n")}` : ""}
${ctx.dishes.length ? `Dishes on menu:\n${ctx.dishes.join("\n")}` : ""}

Extract intent ONLY. Never invent menu items or prices. ALWAYS interpret generously.
- yes_no, wants_food, wants_back, cancel, payment_method, list_number, delivery_address, canonical_text
- detected_language: best guess from THIS message only (ur, pa, ps, sd, sk, bal, hnd, en, unknown)

User's locked reply language: ${langCode}
${langNote}`;

  try {
    const model = getChatModel();
    const structured = model.withStructuredOutput(NluSchema, { name: "order_intent" });
    const result = await structured.invoke([
      { role: "system", content: system },
      { role: "user", content: text },
    ]);
    console.log("[nlu]", phone, "→", JSON.stringify(result));
    return result;
  } catch (err) {
    console.warn("[nlu] failed", err.message);
    return empty;
  }
}
