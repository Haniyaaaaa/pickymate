/** In-memory onboarding until user row exists in Supabase */

const sessions = new Map();

export const STEPS = {
  ASK_NAME: "ASK_NAME",
  ASK_GREETING: "ASK_GREETING",
  ASK_LANGUAGE: "ASK_LANGUAGE",
  ASK_CITY: "ASK_CITY",
  ASK_DIET: "ASK_DIET",
  ASK_ALLERGENS: "ASK_ALLERGENS",
  ASK_SPICE: "ASK_SPICE",
};

/** Registered-user ordering flow (in-memory) */
export const CHAT = {
  IDLE: "IDLE",
  OFFER_RESTAURANTS: "OFFER_RESTAURANTS",
  SHOWING_RESTAURANTS: "SHOWING_RESTAURANTS",
  CONFIRM_RESTAURANT: "CONFIRM_RESTAURANT",
  SHOWING_MENU: "SHOWING_MENU",
  CONFIRM_SWITCH: "CONFIRM_SWITCH",
  ASK_PAYMENT: "ASK_PAYMENT",
  ASK_LOCATION: "ASK_LOCATION",
};

export function getSession(phone) {
  return sessions.get(phone) || null;
}

export function setSession(phone, data) {
  sessions.set(phone, {
    languageVotes: [],
    ambiguousMessageCount: 0,
    ...data,
    updatedAt: Date.now(),
  });
}

export function clearSession(phone) {
  sessions.delete(phone);
}
