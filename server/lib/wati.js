const baseUrl = () => (process.env.WATI_API_URL || "").replace(/\/$/, "");
const token = () => process.env.WATI_TOKEN;

/** waId digits only for Wati path, e.g. 923374250111 */
export function toWatiPhone(waIdOrE164) {
  return String(waIdOrE164).replace(/\D/g, "");
}

export async function sendSessionMessage(whatsappNumber, messageText) {
  const phone = toWatiPhone(whatsappNumber);
  const url = new URL(`${baseUrl()}/api/v1/sendSessionMessage/${phone}`);
  url.searchParams.set("messageText", messageText);

  const res = await fetch(url.toString(), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token()}`,
      "Content-Type": "application/json",
    },
  });

  const body = await res.text();
  let json;
  try {
    json = JSON.parse(body);
  } catch {
    json = { raw: body };
  }

  if (!res.ok) {
    console.error("[wati] send failed", res.status, json);
    throw new Error(`Wati send failed: ${res.status}`);
  }

  return json;
}
