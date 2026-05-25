import { registerRestaurantApplication } from "../lib/restaurantRegister.js";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const result = await registerRestaurantApplication(req.body);
    if (!result.ok) {
      return res.status(result.status || 400).json({ error: result.error });
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("[restaurant/register]", err);
    return res.status(500).json({ error: "Registration failed. Please try again." });
  }
}
