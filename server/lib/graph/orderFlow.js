/**
 * Deterministic order flow — used by LangGraph agents + Supabase tools.
 * Menu/prices always from DB, never invented.
 */
import {
  createOrder,
  getSafeRestaurantsForUser,
  getSafeMenuItemsForUser,
} from "../supabase.js";
import { getSession, setSession, clearSession, CHAT } from "../session.js";
import { formatLocationAddress, locationCustomisations } from "../messageInput.js";
import { languageLabel } from "../languages.js";

function trimLower(s) {
  return (s || "").trim().toLowerCase();
}

export function parseYesNo(text) {
  const t = trimLower(text);
  if (/\b(nahi|nah|na\b|mat\b|cancel|rehne do|abhi nahi|baad mein|interest nahi|pasand nahi)\b/.test(t)) {
    if (/\b(han|haan|yes|ji\b|bilkul|zaroor)\b/.test(t)) return null;
    return false;
  }
  if (
    /\b(han|haan|yes|jee|ji\b|bilkul|zaroor|theek hai|chalo|dikhao|dekho|batao|karna hai|khana chah|order kar|bhej do|le lo|ok hai)\b/.test(
      t
    )
  ) {
    return true;
  }
  if (/^(ok|okay|sure|yep|yeah|done|y|theek)$/.test(t)) return true;
  return null;
}

function wantsNo(text) {
  return parseYesNo(text) === false;
}

export function parsePayment(text) {
  const t = trimLower(text);
  if (/jazz\s*cash|jazzcash/.test(t)) return "jazzcash";
  if (/easy\s*paisa|easypaisa/.test(t)) return "easypaisa";
  if (
    /cash|cod|delivery pe|delivery par|nagad|paise de|cash on delivery|dleivery|upon delivery|door pe/.test(
      t
    )
  ) {
    return "cod";
  }
  if (/online|card|transfer|bank/.test(t)) return "jazzcash";
  return null;
}

export function paymentLabel(method) {
  if (method === "jazzcash") return "JazzCash";
  if (method === "easypaisa") return "Easypaisa";
  return "Cash on delivery";
}

export function wantsFood(text) {
  const t = trimLower(text);
  return (
    t === "menu" ||
    /khana|order|restaurant|bhook|food|lunch|dinner|khana chah|order kar|khaana|bhook lag|kuch khana|delivery/.test(
      t
    )
  );
}

function wantsBack(text) {
  const t = trimLower(text);
  return (
    /^(wapas|back|peeche)$/.test(t) ||
    /doosra restaurant|restaurant list|aur restaurants|list dikhao/.test(t)
  );
}

function isPlainNumber(text) {
  return /^\d{1,2}$/.test(String(text || "").trim());
}

function isViewingMenu(s) {
  return s.chatStep === CHAT.SHOWING_MENU;
}

function matchDishPick(dishes, text) {
  if (!dishes?.length) return null;
  if (isPlainNumber(text)) {
    const n = parseInt(text.trim(), 10);
    return n >= 1 && n <= dishes.length ? n : null;
  }
  return matchListIndex(dishes, text, "dish_name");
}

function matchRestaurantPick(list, text) {
  if (!list?.length) return null;
  if (isPlainNumber(text)) {
    const n = parseInt(text.trim(), 10);
    return n >= 1 && n <= list.length ? n : null;
  }
  return matchListIndex(list, text, "restaurant_name");
}

function matchListIndex(list, text, nameKey) {
  const t = trimLower(text);
  const numMatch = t.match(/^(\d{1,2})$/);
  if (numMatch) return parseInt(numMatch[1], 10);

  for (let i = 0; i < list.length; i++) {
    const name = (list[i][nameKey] || "").toLowerCase();
    if (t.includes(name)) return i + 1;
    const words = name.split(/\s+/).filter((w) => w.length > 3);
    if (words.some((w) => t.includes(w))) return i + 1;
  }
  return null;
}

function chatSession(phone) {
  return getSession(phone) || { chatStep: CHAT.IDLE };
}

function saveChat(phone, data) {
  setSession(phone, { ...chatSession(phone), ...data });
}

function formatPreferences(allergens, disliked) {
  const parts = [];
  if (allergens?.length) parts.push(`Allergens: ${allergens.join(", ")}`);
  if (disliked?.length) parts.push(`Avoid: ${disliked.join(", ")}`);
  return parts.length ? parts.join("\n• ") : "none";
}

function formatRestaurantLines(list) {
  return list.map((r, i) => {
    const price = r.starts_from_price ? `Rs ${r.starts_from_price}` : "";
    return `${i + 1}. *${r.restaurant_name}* (${r.cuisine_type}) — ${r.safe_dish_count} safe dishes ${price ? `from ${price}` : ""}`;
  });
}

export async function showRestaurantList(user, phone, intro) {
  const places = await getSafeRestaurantsForUser(user.id);
  if (!places.length) {
    return `Sorry, ${user.city} mein abhi aapki diet ke mutabiq koi restaurant nahi mila. Baad mein try karein.`;
  }
  const list = places.slice(0, 8);
  saveChat(phone, {
    chatStep: CHAT.SHOWING_RESTAURANTS,
    lastRestaurants: list,
    currentRestaurant: null,
    lastDishes: null,
    pendingRestaurant: null,
    pendingSwitchIndex: null,
    selectedDish: null,
    paymentMethod: null,
  });
  const header = intro || `🍽️ ${user.city} — aap ke liye safe restaurants:`;
  return (
    `${header}\n\n` +
    formatRestaurantLines(list).join("\n") +
    `\n\nKon sa pasand hai?`
  );
}

export async function openRestaurantMenu(user, phone, restaurant) {
  const dishes = await getSafeMenuItemsForUser(user.id, restaurant.restaurant_id);
  if (!dishes.length) {
    saveChat(phone, { chatStep: CHAT.SHOWING_RESTAURANTS });
    return (
      `Sorry, *${restaurant.restaurant_name}* par abhi aap ke liye koi safe dish nahi mili.\n\n` +
      `Koi aur restaurant try karein.`
    );
  }
  const lines = dishes.map((d, i) => {
    const spice = d.spice_level != null ? ` · spice ${d.spice_level}/5` : "";
    return `${i + 1}. *${d.dish_name}* — Rs ${d.price}${spice}`;
  });
  saveChat(phone, {
    chatStep: CHAT.SHOWING_MENU,
    currentRestaurant: restaurant,
    lastDishes: dishes,
    pendingRestaurant: null,
    pendingSwitchIndex: null,
  });
  return (
    `📋 *${restaurant.restaurant_name}* — aap ke liye safe menu:\n\n` +
    lines.join("\n") +
    `\n\nJo dish chahiye bata dein.`
  );
}

async function startDishCheckout(user, phone, dish) {
  const s = chatSession(phone);
  const restaurant = s.currentRestaurant;
  saveChat(phone, {
    chatStep: CHAT.ASK_PAYMENT,
    selectedDish: dish,
    lastDishes: null,
    pendingSwitchIndex: null,
  });
  return (
    `✅ *${dish.dish_name}* — Rs ${dish.price}\n` +
    `Restaurant: *${restaurant.restaurant_name}*\n\n` +
    `Payment delivery pe cash se hogi ya JazzCash / Easypaisa?`
  );
}

async function finishOrder(user, phone, address, location) {
  const s = chatSession(phone);
  const dish = s.selectedDish;
  const restaurant = s.currentRestaurant;
  const payment = s.paymentMethod;

  const addressLabel =
    address?.trim() ||
    formatLocationAddress(location) ||
    (location?.lat != null ? `${location.lat}, ${location.lng}` : "");

  const customisations = location
    ? locationCustomisations(location, addressLabel)
    : [`delivery_address:${addressLabel}`];

  await createOrder({
    user_id: user.id,
    restaurant_id: restaurant.restaurant_id,
    items: [
      {
        menu_item_id: dish.menu_item_id,
        dish_name: dish.dish_name,
        price: dish.price,
        qty: 1,
      },
    ],
    customisations,
    payment_method: payment,
    total_amount: dish.price,
    status: "pending",
  });

  clearSession(phone);
  const mapsLink =
    location?.lat != null
      ? `\n• Maps: https://maps.google.com/?q=${location.lat},${location.lng}`
      : "";

  return (
    `🎉 Order note ho gaya!\n\n` +
    `• Dish: *${dish.dish_name}* — Rs ${dish.price}\n` +
    `• Restaurant: *${restaurant.restaurant_name}*\n` +
    `• Payment: ${paymentLabel(payment)}\n` +
    `• Address: ${addressLabel}${mapsLink}\n\n` +
    `Restaurant WhatsApp se confirm karega (demo).\n` +
    `Dobara order karna ho to bas bata dena.`
  );
}

/** Order agent: restaurants, menu, dish selection */
export async function runOrderAgent(user, text, phone, _message) {
  const s = chatSession(phone);
  const yn = parseYesNo(text);

  if (wantsNo(text) && yn !== true) {
    if (s.chatStep === CHAT.SHOWING_RESTAURANTS) {
      saveChat(phone, { chatStep: CHAT.IDLE });
      return `Theek hai ${user.name}! Jab khana chahiye ho bata dena.`;
    }
    if (
      s.chatStep === CHAT.SHOWING_MENU ||
      s.chatStep === CHAT.CONFIRM_SWITCH
    ) {
      clearSession(phone);
      return `Theek hai — cancel. Jab order karna ho bata dena.`;
    }
  }

  if (wantsBack(text)) {
    return showRestaurantList(user, phone, `🍽️ Restaurant list:`);
  }

  if (s.chatStep === CHAT.OFFER_RESTAURANTS && yn === true) {
    return showRestaurantList(user, phone);
  }
  if (s.chatStep === CHAT.OFFER_RESTAURANTS && yn === false) {
    saveChat(phone, { chatStep: CHAT.IDLE });
    return `Theek hai! Jab ready hon bata dena.`;
  }

  if (s.chatStep === CHAT.CONFIRM_SWITCH) {
    const idx = s.pendingSwitchIndex;
    const list = s.lastRestaurants || [];
    if (yn === true && idx >= 1 && idx <= list.length) {
      const next = list[idx - 1];
      saveChat(phone, { pendingSwitchIndex: null });
      return openRestaurantMenu(user, phone, next);
    }
    if (yn === false) {
      saveChat(phone, { chatStep: CHAT.SHOWING_MENU, pendingSwitchIndex: null });
      return `Theek hai — *${s.currentRestaurant?.restaurant_name}* ka menu hi. Jo dish chahiye bata dein.`;
    }
    return `Restaurant badalna hai?`;
  }

  if (isViewingMenu(s)) {
    const dishes = s.lastDishes || [];
    const dishPick = matchDishPick(dishes, text);

    if (dishPick != null) {
      saveChat(phone, { chatStep: CHAT.SHOWING_MENU });
      return startDishCheckout(user, phone, dishes[dishPick - 1]);
    }

    if (isPlainNumber(text)) {
      return `Is menu mein ${dishes.length} dishes hain — un mein se koi choose karein.`;
    }

    const restaurants = s.lastRestaurants || [];
    const restByName = matchListIndex(restaurants, text, "restaurant_name");
    if (
      restByName != null &&
      !isPlainNumber(text) &&
      restaurants[restByName - 1]?.restaurant_id !== s.currentRestaurant?.restaurant_id
    ) {
      saveChat(phone, { chatStep: CHAT.CONFIRM_SWITCH, pendingSwitchIndex: restByName });
      return (
        `Abhi aap *${s.currentRestaurant?.restaurant_name}* ka menu dekh rahi ho.\n\n` +
        `*${restaurants[restByName - 1].restaurant_name}* ka menu kholun?`
      );
    }

    return `Jo dish chahiye bata dein — naam ya list ka number.`;
  }

  if (s.chatStep === CHAT.SHOWING_RESTAURANTS) {
    const list = s.lastRestaurants || [];
    const pick = matchRestaurantPick(list, text);
    if (pick != null) {
      return openRestaurantMenu(user, phone, list[pick - 1]);
    }
  }

  const step = chatSession(phone).chatStep;
  const idleLike = !step || step === CHAT.IDLE || step === CHAT.OFFER_RESTAURANTS;
  if (idleLike && (yn === true || wantsFood(text))) {
    return showRestaurantList(user, phone);
  }

  return null;
}

/** Payment agent */
export async function runPaymentAgent(user, text, phone, _message) {
  if (wantsNo(text) && parseYesNo(text) !== true) {
    clearSession(phone);
    return `Theek hai — cancel. Jab order karna ho bata dena.`;
  }

  const payment = parsePayment(text);
  if (!payment) {
    return `Cash on delivery, JazzCash, ya Easypaisa — kaun sa tareeqa theek hai?`;
  }
  saveChat(phone, { chatStep: CHAT.ASK_LOCATION, paymentMethod: payment });
  return (
    `Theek hai — ${paymentLabel(payment)}.\n\n` +
    `Delivery location WhatsApp se bhejein 📍 (attach → Location), ya area aur street likh dein.`
  );
}

/** Location agent — saves order to Supabase */
export async function runLocationAgent(user, text, phone, message) {
  if (wantsNo(text) && parseYesNo(text) !== true) {
    clearSession(phone);
    return `Theek hai — cancel. Jab order karna ho bata dena.`;
  }

  const loc = message?.location;
  if (loc?.lat != null && loc?.lng != null) {
    const label = formatLocationAddress(loc) || `${loc.lat}, ${loc.lng}`;
    return finishOrder(user, phone, label, loc);
  }

  const address = text.trim();
  if (address.length < 8) {
    return `Area, street, landmark bata dein — ya WhatsApp se location pin 📍 bhejein.`;
  }
  return finishOrder(user, phone, address, null);
}

/** General / concierge agent */
export async function runGeneralAgent(user, text, phone, _message) {
  const t = trimLower(text);

  if (t === "help" || t === "madad") {
    return (
      "Main aap se baat karke order leti hoon — restaurants, menu, payment aur address step by step.\n" +
      "Bas apni marzi se bata dein kya chahiye."
    );
  }

  if (t === "profile") {
    const prefs = formatPreferences(user.allergens, user.disliked_ingredients);
    return (
      `📋 Aapki profile:\n` +
      `• Naam: ${user.name}\n` +
      `• Zubaan: ${languageLabel(user.language_preference)}\n` +
      `• Shehar: ${user.city}\n` +
      `• Diet: ${user.dietary_type}\n` +
      `• ${prefs}\n` +
      `• Spice: ${user.spice_level}/5`
    );
  }

  if (/^(salam|hello|hi|assalam|adaab)/.test(t)) {
    saveChat(phone, { chatStep: CHAT.OFFER_RESTAURANTS });
    return (
      `Wa alaikum assalam ${user.name}! 👋\n\n` +
      `Khana order karna hai? Main aap ke liye safe restaurants dikha sakti hoon.`
    );
  }

  const orderReply = await runOrderAgent(user, text, phone);
  if (orderReply) return orderReply;

  return `Khana order karna hai? Bas apni zubaan mein bata dein — main dhundh lungi. 😊`;
}

export function getRouteForSession(phone) {
  const s = chatSession(phone);
  const step = s.chatStep || CHAT.IDLE;
  if (step === CHAT.ASK_PAYMENT) return "payment";
  if (step === CHAT.ASK_LOCATION) return "location";
  if (
    step === CHAT.SHOWING_RESTAURANTS ||
    step === CHAT.SHOWING_MENU ||
    step === CHAT.CONFIRM_SWITCH ||
    step === CHAT.OFFER_RESTAURANTS
  ) {
    return "order";
  }
  return "general";
}
