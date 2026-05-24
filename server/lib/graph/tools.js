/**
 * Supabase-backed tools for LangGraph / future ReAct agents.
 * All restaurant & menu data comes from DB — never from the LLM.
 */
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import {
  getSafeRestaurantsForUser,
  getSafeMenuItemsForUser,
  createOrder,
} from "../supabase.js";
import { getSession, setSession, CHAT } from "../session.js";
import { paymentLabel } from "./orderFlow.js";

export function createSupabaseTools(user, phone) {
  const listRestaurants = tool(
    async () => {
      const places = await getSafeRestaurantsForUser(user.id);
      const list = places.slice(0, 8);
      setSession(phone, {
        ...(getSession(phone) || {}),
        chatStep: CHAT.SHOWING_RESTAURANTS,
        lastRestaurants: list,
      });
      return JSON.stringify(
        list.map((r, i) => ({
          index: i + 1,
          name: r.restaurant_name,
          cuisine: r.cuisine_type,
          safe_dishes: r.safe_dish_count,
          from_price: r.starts_from_price,
        }))
      );
    },
    {
      name: "list_safe_restaurants",
      description: "List restaurants safe for this user in their city. Returns JSON with index numbers.",
      schema: z.object({}),
    }
  );

  const getMenu = tool(
    async ({ restaurant_index }) => {
      const session = getSession(phone) || {};
      const list = session.lastRestaurants || [];
      const idx = restaurant_index - 1;
      if (idx < 0 || idx >= list.length) {
        return JSON.stringify({ error: "Invalid restaurant index. Call list_safe_restaurants first." });
      }
      const restaurant = list[idx];
      const dishes = await getSafeMenuItemsForUser(user.id, restaurant.restaurant_id);
      setSession(phone, {
        ...session,
        chatStep: CHAT.SHOWING_MENU,
        currentRestaurant: restaurant,
        lastDishes: dishes,
      });
      return JSON.stringify({
        restaurant: restaurant.restaurant_name,
        dishes: dishes.map((d, i) => ({
          index: i + 1,
          name: d.dish_name,
          price: d.price,
          spice: d.spice_level,
        })),
      });
    },
    {
      name: "get_restaurant_menu",
      description: "Get safe menu for a restaurant by index from the last list_safe_restaurants call.",
      schema: z.object({
        restaurant_index: z.number().int().min(1).describe("1-based index from restaurant list"),
      }),
    }
  );

  const placeOrder = tool(
    async ({ dish_index, payment_method, delivery_address }) => {
      const session = getSession(phone) || {};
      const dishes = session.lastDishes || [];
      const restaurant = session.currentRestaurant;
      const dish = dishes[dish_index - 1];
      if (!dish || !restaurant) {
        return JSON.stringify({ error: "Select a restaurant menu and dish first." });
      }
      const order = await createOrder({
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
        customisations: [`delivery_address:${delivery_address}`],
        payment_method,
        total_amount: dish.price,
        status: "pending",
      });
      return JSON.stringify({
        ok: true,
        order_id: order.id,
        dish: dish.dish_name,
        price: dish.price,
        restaurant: restaurant.restaurant_name,
        payment: paymentLabel(payment_method),
        address: delivery_address,
      });
    },
    {
      name: "place_order",
      description: "Place order after menu is loaded. Requires dish index, payment_method (cod|jazzcash|easypaisa), and delivery_address.",
      schema: z.object({
        dish_index: z.number().int().min(1),
        payment_method: z.enum(["cod", "jazzcash", "easypaisa"]),
        delivery_address: z.string().min(8),
      }),
    }
  );

  return [listRestaurants, getMenu, placeOrder];
}
