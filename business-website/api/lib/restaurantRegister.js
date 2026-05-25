import { createClient } from "@supabase/supabase-js";

function getSupabaseAdmin() {
  const url = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

export async function registerRestaurantApplication(body) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return { ok: false, status: 500, error: "Server is not configured for registration." };
  }

  const {
    email,
    password,
    restaurantName,
    ownerName,
    whatsapp,
    address,
    city,
    cuisineType,
  } = body || {};

  const normalizedEmail = String(email || "").trim().toLowerCase();

  if (!normalizedEmail || !password || password.length < 6) {
    return { ok: false, status: 400, error: "Valid email and password (min 6 chars) required." };
  }
  if (!restaurantName?.trim() || !ownerName?.trim() || !cuisineType?.trim()) {
    return { ok: false, status: 400, error: "Restaurant name, owner name, and cuisine type are required." };
  }

  const { data: existingRestaurant } = await supabase
    .from("restaurants")
    .select("id")
    .eq("owner_email", normalizedEmail)
    .maybeSingle();

  if (existingRestaurant) {
    return { ok: false, status: 409, error: "An application with this email already exists. Please log in." };
  }

  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email: normalizedEmail,
    password,
    email_confirm: true,
  });

  if (authError) {
    const msg = authError.message.toLowerCase();
    if (msg.includes("already") || msg.includes("registered")) {
      return { ok: false, status: 409, error: "This email is already registered. Please log in." };
    }
    return { ok: false, status: 400, error: authError.message };
  }

  const userId = authData.user?.id;
  if (!userId) {
    return { ok: false, status: 500, error: "Account could not be created." };
  }

  const { error: dbError } = await supabase.from("restaurants").insert({
    name: restaurantName.trim(),
    owner_name: ownerName.trim(),
    owner_email: normalizedEmail,
    owner_user_id: userId,
    whatsapp_number: String(whatsapp || "").trim(),
    address: String(address || "").trim(),
    city: city || "Lahore",
    cuisine_type: cuisineType.trim(),
    is_approved: false,
    is_open: false,
  });

  if (dbError) {
    await supabase.auth.admin.deleteUser(userId).catch(() => {});
    return { ok: false, status: 500, error: dbError.message };
  }

  return { ok: true, userId };
}
