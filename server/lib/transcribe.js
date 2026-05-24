import { writeFile, unlink } from "fs/promises";
import { tmpdir } from "os";
import { join } from "path";
import { whisperLanguageHint } from "./languages.js";

const token = () => process.env.WATI_TOKEN;

export function isTranscribeEnabled() {
  return Boolean(process.env.OPENAI_API_KEY?.trim());
}

async function downloadVoice(url) {
  const headers = {};
  if (token()) headers.Authorization = `Bearer ${token()}`;
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`Voice download failed: ${res.status}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

export async function transcribeAudioBuffer(buffer, languageCode) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY missing for Whisper");

  const tmpPath = join(tmpdir(), `pickypal-voice-${Date.now()}.ogg`);
  await writeFile(tmpPath, buffer);

  try {
    const form = new FormData();
    form.append("file", new Blob([buffer], { type: "audio/ogg" }), "voice.ogg");
    form.append("model", "whisper-1");
    const hint = whisperLanguageHint(languageCode);
    if (hint) form.append("language", hint);

    const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
    });

    const body = await res.json();
    if (!res.ok) {
      throw new Error(body?.error?.message || `Whisper failed: ${res.status}`);
    }
    return String(body.text || "").trim();
  } finally {
    await unlink(tmpPath).catch(() => {});
  }
}

export async function transcribeFromUrl(sourceUrl, languageCode) {
  const buffer = await downloadVoice(sourceUrl);
  return transcribeAudioBuffer(buffer, languageCode);
}
