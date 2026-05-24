/** Normalize Wati waId to E.164-style +92... for Supabase */
export function normalizeWhatsAppNumber(waId) {
  if (!waId) return null;
  const digits = String(waId).replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("92")) return `+${digits}`;
  if (digits.startsWith("0")) return `+92${digits.slice(1)}`;
  if (digits.length === 10 && digits.startsWith("3")) return `+92${digits}`;
  return `+${digits}`;
}
