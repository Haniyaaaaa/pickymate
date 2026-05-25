import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { normalizeWhatsAppNumber } from "./lib/phone.js";
import { handleIncomingMessage } from "./lib/agent.js";
import { isLlmEnabled } from "./lib/graph/index.js";
import { isTranscribeEnabled } from "./lib/transcribe.js";
import { sendSessionMessage, toWatiPhone } from "./lib/wati.js";
import { registerRestaurantApplication } from "./lib/restaurantRegister.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "2mb" }));

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (
    origin &&
    (origin.includes("localhost") ||
      origin.includes("127.0.0.1") ||
      origin.includes("vercel.app"))
  ) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  }
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

function webTestPhone(sessionId) {
  const id = String(sessionId || "").trim();
  if (!id || !/^[\w-]{8,64}$/.test(id)) return null;
  return `web-test-${id}`;
}

app.get("/", (_req, res) => {
  res.json({
    ok: true,
    service: "pickypal-server",
    webhook: "/webhook/wati",
    webChat: "/chat",
    voice: isTranscribeEnabled(),
    languages: ["en", "ur", "pa", "ps", "sd", "sk", "bal", "hnd"],
  });
});

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/restaurant/register", async (req, res) => {
  try {
    const result = await registerRestaurantApplication(req.body || {});
    if (!result.ok) {
      return res.status(result.status || 400).json({ error: result.error });
    }
    res.json({ ok: true });
  } catch (err) {
    console.error("[restaurant/register]", err);
    res.status(500).json({ error: "Registration failed. Please try again." });
  }
});

app.get("/chat", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "chat.html"));
});

app.post("/chat", async (req, res) => {
  const phone = webTestPhone(req.body?.sessionId);
  if (!phone) {
    return res.status(400).json({ error: "Invalid sessionId" });
  }

  const text = String(req.body?.message || "").trim();
  if (!text) {
    return res.status(400).json({ error: "Message is empty" });
  }

  try {
    const reply = await handleIncomingMessage(phone, text);
    console.log("[webchat]", phone, "<-", text.slice(0, 50));
    res.json({ reply });
  } catch (err) {
    console.error("[webchat] error", err);
    res.status(500).json({
      error: "Server error",
      reply: "Sorry, abhi technical issue hai. Thori der baad dubara try karein.",
    });
  }
});

function parseLocation(payload) {
  const loc = payload?.data || payload?.location || {};
  const lat = Number(loc.latitude ?? loc.lat);
  const lng = Number(loc.longitude ?? loc.lng);
  if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
  return {
    lat,
    lng,
    name: loc.name || loc.locationName || "",
    address: loc.address || loc.locationAddress || "",
  };
}

function voiceUrl(payload) {
  return (
    payload?.sourceUrl ||
    payload?.data?.sourceUrl ||
    payload?.data?.url ||
    payload?.data?.mediaUrl ||
    null
  );
}

function extractIncoming(payload) {
  const eventType = payload?.eventType;
  const owner = payload?.owner === true;

  if (owner) return null;

  const base = { waId: payload.waId, whatsappMessageId: payload.whatsappMessageId };

  if (eventType === "message" && payload?.type === "text" && payload?.text) {
    return { ...base, kind: "text", text: payload.text };
  }

  if (eventType === "message" && (payload?.type === "voice" || payload?.type === "audio")) {
    const url = voiceUrl(payload);
    if (url) return { ...base, kind: "voice", voiceUrl: url };
  }

  if (eventType === "message" && payload?.type === "location") {
    const location = parseLocation(payload);
    if (location) return { ...base, kind: "location", location };
  }

  if (eventType === "newContactMessageReceived") {
    return { ...base, kind: "newContact" };
  }

  return null;
}

function toAgentInput(incoming) {
  if (incoming.kind === "newContact") return "salam";
  if (incoming.kind === "voice") return { voiceUrl: incoming.voiceUrl };
  if (incoming.kind === "location") {
    return { type: "location", location: incoming.location };
  }
  return incoming.text || "";
}

app.post("/webhook/wati", async (req, res) => {
  res.sendStatus(200);

  const payload = req.body;
  console.log("[webhook] event", payload?.eventType, "type", payload?.type, "waId", payload?.waId);

  const incoming = extractIncoming(payload);
  if (!incoming?.waId) return;

  const phone = normalizeWhatsAppNumber(incoming.waId);
  if (!phone) {
    console.warn("[webhook] could not normalize phone", incoming.waId);
    return;
  }

  try {
    const reply = await handleIncomingMessage(phone, toAgentInput(incoming));
    await sendSessionMessage(toWatiPhone(phone), reply);
    console.log("[webhook] replied to", phone, incoming.kind);
  } catch (err) {
    console.error("[webhook] error", err);
    try {
      await sendSessionMessage(
        toWatiPhone(phone),
        "Sorry, abhi technical issue hai. Thori der baad dubara try karein."
      );
    } catch (e) {
      console.error("[webhook] failed to send error reply", e);
    }
  }
});

app.listen(PORT, () => {
  console.log(`PickyPal server http://localhost:${PORT}`);
  console.log(`Web test chat: http://localhost:${PORT}/chat`);
  console.log(`Webhook URL: http://localhost:${PORT}/webhook/wati`);
  if (!process.env.WATI_TOKEN) console.warn("Missing WATI_TOKEN in .env");
  if (!process.env.SUPABASE_URL) console.warn("Missing SUPABASE_URL in .env");
  const llm = isLlmEnabled();
  console.log(
    `LangGraph: ${llm ? "ON (OpenAI NLU + polish + multi-agent)" : "deterministic only (add OPENAI_API_KEY)"}`
  );
  console.log(`Voice (Whisper): ${isTranscribeEnabled() ? "ON" : "OFF (needs OPENAI_API_KEY)"}`);
  console.log(`Languages: Urdu, Punjabi, Pashto, Sindhi, Saraiki, Balochi, Hindko`);
});
