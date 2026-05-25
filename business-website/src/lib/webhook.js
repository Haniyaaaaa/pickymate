export async function notifyWebhook(payload) {
  const url = import.meta.env.VITE_MAKECOM_WEBHOOK_URL;
  if (!url) return;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    console.warn("Webhook notification failed:", err);
  }
}
