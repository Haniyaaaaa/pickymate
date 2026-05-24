import { ChatOpenAI } from "@langchain/openai";
import { languagePromptInstruction } from "../languages.js";

export function isLlmEnabled() {
  return Boolean(process.env.OPENAI_API_KEY?.trim());
}

export function getChatModel() {
  return new ChatOpenAI({
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    temperature: 0.2,
    apiKey: process.env.OPENAI_API_KEY,
  });
}

/** Rewrite bot reply in user's native language — keeps facts exact */
export async function polishReply(draft, languageCode = "ur") {
  if (!isLlmEnabled() || !draft || draft.length > 900) return draft;

  const langRule = languagePromptInstruction(languageCode || "ur");

  try {
    const model = getChatModel();
    const res = await model.invoke([
      {
        role: "system",
        content:
          `You are PickyPal, a WhatsApp food assistant for Pakistan (female voice).\n${langRule}\n` +
          "Rewrite the draft reply in PERFECT native fluency — as if a local speaker from that region wrote it.\n" +
          "Keep ALL numbers, prices (Rs), restaurant names, dish names, URLs, and payment labels EXACTLY the same.\n" +
          "Use *bold* only for names. Max 8 lines.\n" +
          "CRITICAL: Keep the SAME question and intent as the draft — do NOT ask a different question.\n" +
          "If draft asks about food, ask about food. If draft asks city, ask city. Never skip onboarding steps.\n" +
          "NEVER say you don't understand. NEVER use Hindi if language is Punjabi/Pashto/Sindhi/etc.\n" +
          "NEVER reply in English unless the draft is purely English.",
      },
      { role: "user", content: draft },
    ]);

    const text = typeof res.content === "string" ? res.content : String(res.content);
    return text.trim() || draft;
  } catch (err) {
    console.warn("[graph/llm] polish failed", err.message);
    return draft;
  }
}

/** Localize onboarding / system prompts after language is chosen */
export async function localizeMessage(draft, languageCode = "ur") {
  return polishReply(draft, languageCode);
}
