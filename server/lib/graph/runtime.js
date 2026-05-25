/**
 * Per-phone LangGraph runtime — language + message context, reinit on language change.
 */
const runtimes = new Map();

const MAX_MESSAGES = 20;

function toHistoryRows(rows) {
  return (rows || []).map((r) => ({
    role: r.role,
    content: r.content,
    languageCode: r.language_code,
    at: r.created_at,
  }));
}

export function getRuntime(phone) {
  return runtimes.get(phone) || null;
}

export function reinitializeRuntime(phone, languageCode, messagesFromDb = []) {
  const prev = runtimes.get(phone);
  const langChanged = prev && prev.languageCode !== languageCode;
  const epoch = langChanged ? (prev.epoch || 0) + 1 : prev?.epoch || 1;
  const recentMessages = messagesFromDb.length
    ? toHistoryRows(messagesFromDb).slice(-MAX_MESSAGES)
    : prev?.recentMessages || [];

  const runtime = {
    phone,
    languageCode,
    epoch,
    recentMessages,
    updatedAt: Date.now(),
  };

  if (langChanged) {
    console.log(
      "[graph] reinit",
      phone,
      "lang=",
      languageCode,
      "epoch=",
      epoch,
      "msgs=",
      recentMessages.length
    );
  }

  runtimes.set(phone, runtime);
  return runtime;
}

export function ensureRuntime(phone, languageCode, messagesFromDb) {
  const existing = runtimes.get(phone);
  if (!existing || existing.languageCode !== languageCode) {
    return reinitializeRuntime(phone, languageCode, messagesFromDb);
  }
  if (messagesFromDb?.length && !existing.recentMessages.length) {
    existing.recentMessages = toHistoryRows(messagesFromDb).slice(-MAX_MESSAGES);
    existing.updatedAt = Date.now();
  }
  return existing;
}

export function appendRuntimeMessage(phone, role, content, languageCode) {
  const rt = runtimes.get(phone);
  if (!rt) return;
  rt.recentMessages.push({ role, content, languageCode, at: Date.now() });
  if (rt.recentMessages.length > MAX_MESSAGES) {
    rt.recentMessages = rt.recentMessages.slice(-MAX_MESSAGES);
  }
}

export function getRuntimeHistory(phone, limit = 6) {
  const rt = runtimes.get(phone);
  if (!rt) return [];
  return rt.recentMessages.slice(-limit);
}
