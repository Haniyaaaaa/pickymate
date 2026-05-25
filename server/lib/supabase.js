import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.warn("[supabase] Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
}

export const supabase = createClient(url || "", key || "");

export async function getUserByPhone(whatsappNumber) {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("whatsapp_number", whatsappNumber)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function createUser(row) {
  const { data, error } = await supabase.from("users").insert(row).select().single();
  if (error) throw error;
  return data;
}

export async function updateUserLanguage(userId, languageCode) {
  const { data, error } = await supabase
    .from("users")
    .update({ language_preference: languageCode, updated_at: new Date().toISOString() })
    .eq("id", userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function appendChatMessage({
  userId,
  phone,
  role,
  content,
  languageCode = null,
  flowStep = null,
}) {
  const { error } = await supabase.from("chat_messages").insert({
    user_id: userId,
    whatsapp_number: phone,
    role,
    content,
    language_code: languageCode,
    flow_step: flowStep,
  });
  if (error) {
    console.warn("[supabase] appendChatMessage failed", error.message);
  }
}

export async function loadRecentChatMessages(phone, limit = 20) {
  const { data, error } = await supabase
    .from("chat_messages")
    .select("role, content, language_code, created_at")
    .eq("whatsapp_number", phone)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) {
    console.warn("[supabase] loadRecentChatMessages failed", error.message);
    return [];
  }
  return (data || []).reverse();
}

export async function getSafeRestaurantsForUser(userId) {
  const { data, error } = await supabase
    .from("safe_restaurants_for_user")
    .select("*")
    .eq("user_id", userId)
    .order("restaurant_name");
  if (error) throw error;
  return data || [];
}

export async function getSafeMenuItemsForUser(userId, restaurantId) {
  const { data, error } = await supabase
    .from("safe_menu_for_user")
    .select("menu_item_id, dish_name, description, price, spice_level")
    .eq("user_id", userId)
    .eq("restaurant_id", restaurantId)
    .order("price");
  if (error) throw error;
  return data || [];
}

export async function createOrder(row) {
  const { data, error } = await supabase.from("orders").insert(row).select().single();
  if (error) throw error;
  return data;
}

export async function listCitiesWithRestaurants() {
  const { data, error } = await supabase
    .from("restaurants")
    .select("city")
    .eq("is_open", true);
  if (error) throw error;
  const cities = [...new Set((data || []).map((r) => r.city))];
  return cities.sort();
}
