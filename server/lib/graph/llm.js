import { ChatOpenAI } from "@langchain/openai";
import { languagePromptInstruction, languageStyleExamples } from "../languages.js";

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

const FORBIDDEN_WHEN_NOT_UR = [
  /\b(namaste|dhanyavaad|kripya|aapka swagat)\b/i,
  /\b(main tumhe|kya karoge)\b/i,
];

const FORBIDDEN_WHEN_NOT_EN = [/\b(mera naam|mujhe chahiye|theek hai bhai)\b/i];

function validatePolishOutput(text, languageCode) {
  if (!text) return false;
  if (languageCode === "en") {
    return !FORBIDDEN_WHEN_NOT_EN.some((re) => re.test(text));
  }
  if (languageCode !== "ur") {
    return !FORBIDDEN_WHEN_NOT_UR.some((re) => re.test(text));
  }
  return true;
}

async function polishOnce(draft, languageCode, strict = false) {
  const langRule = languagePromptInstruction(languageCode || "ur");
  const example = languageStyleExamples(languageCode || "ur");

  const model = getChatModel();
  const res = await model.invoke([
    {
      role: "system",
      content:
        `You are PickyPal, a WhatsApp food assistant for Pakistan (female voice).\n${langRule}\n` +
        `Style reference (match this fluency): "${example}"\n` +
        "Rewrite the draft reply in PERFECT native fluency — as if a local speaker from that region wrote it.\n" +
        "Keep ALL numbers, prices (Rs), restaurant names, dish names, URLs, and payment labels EXACTLY the same.\n" +
        "Use *bold* only for names. Max 8 lines.\n" +
        "CRITICAL: Keep the SAME question and intent as the draft — do NOT ask a different question.\n" +
        "NEVER say you don't understand. NEVER use Hindi shuddh forms.\n" +
        (strict
          ? "STRICT: Every word must match the target language. Zero words from other languages except proper nouns.\n"
          : "") +
        (languageCode === "en"
          ? "Reply in English only.\n"
          : "NEVER reply in English unless language is en.\n"),
    },
    { role: "user", content: draft },
  ]);

  const text = typeof res.content === "string" ? res.content : String(res.content);
  return text.trim() || draft;
}

/** Rewrite bot reply in user's native language — keeps facts exact */
export async function polishReply(draft, languageCode = "ur") {
  if (!isLlmEnabled() || !draft || draft.length > 900) return draft;

  try {
    let out = await polishOnce(draft, languageCode, false);
    if (!validatePolishOutput(out, languageCode)) {
      out = await polishOnce(draft, languageCode, true);
    }
    return out;
  } catch (err) {
    console.warn("[graph/llm] polish failed", err.message);
    return draft;
  }
}

/** Localize onboarding / system prompts after language is chosen */
export async function localizeMessage(draft, languageCode = "ur") {
  return polishReply(draft, languageCode);
}
