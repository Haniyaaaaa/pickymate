/** Normalize webhook / chat input into a consistent shape */

export function asTextInput(input) {
  if (typeof input === "string") return input.trim();
  if (input?.text) return String(input.text).trim();
  return "";
}

export function asLocationInput(input) {
  if (input?.type === "location" && input.location) return input.location;
  if (input?.location?.lat != null && input?.location?.lng != null) return input.location;
  return null;
}

export function isVoiceInput(input) {
  return Boolean(input?.fromVoice);
}

export function normalizeIncoming(input) {
  if (typeof input === "string") {
    return { text: input.trim(), location: null, fromVoice: false };
  }
  return {
    text: asTextInput(input),
    location: asLocationInput(input),
    fromVoice: Boolean(input?.fromVoice),
  };
}

export function formatLocationAddress(loc) {
  if (!loc) return "";
  const parts = [loc.name, loc.address].filter(Boolean);
  if (parts.length) return parts.join(", ");
  if (loc.lat != null && loc.lng != null) {
    return `https://maps.google.com/?q=${loc.lat},${loc.lng}`;
  }
  return "";
}

export function locationCustomisations(loc, addressLabel) {
  const tags = [];
  if (loc?.lat != null) tags.push(`delivery_lat:${loc.lat}`);
  if (loc?.lng != null) tags.push(`delivery_lng:${loc.lng}`);
  tags.push(`delivery_address:${addressLabel}`);
  return tags;
}
