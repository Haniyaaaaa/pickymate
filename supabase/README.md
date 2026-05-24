# PickyPal — Supabase mock data

## What gets seeded

| Table        | Mock data? | Notes |
|--------------|------------|--------|
| `restaurants` | Yes       | 8 restaurants (Lahore, Karachi, Islamabad) |
| `menu_items`  | Yes       | Dishes with ingredients, allergens, dietary tags, spice |
| `users`       | **No**    | Empty — created when a real user chats with the bot |
| `orders`      | **No**    | Created when someone places an order |

## Apply migrations

**Option A — Supabase CLI**

```bash
cd pickypal2
supabase db push
```

**Option B — Supabase Dashboard**

1. **SQL Editor** → run `20250522120000_initial_schema.sql`
2. Then run `20250522120001_seed_mock_data.sql`

## Browse restaurant mock data (no user needed)

```sql
select id, name, city, area, cuisine_type, rating, min_order_amount
from restaurants
where city = 'Lahore' and is_open = true;

select dish_name, price, spice_level, dietary_tags, ingredients, allergens
from menu_items
where restaurant_id = 'b2000001-0001-4001-8001-000000000001'
  and is_available = true;
```

## After a user chats (bot saves their prefs)

When onboarding finishes, your server **inserts one row** into `users` (auto `id` UUID + their `whatsapp_number`, city, diet, allergies, etc.). Then:

```sql
select * from safe_restaurants_for_user
where whatsapp_number = '+92300xxxxxxx';

select restaurant_name, dish_name, price
from safe_menu_for_user
where user_id = '<uuid from insert>';
```

Views filter menu by **that user’s** saved preferences — not from mock users.

## How filtering works

`safe_menu_for_user` / `safe_restaurants_for_user` only return rows when a user exists and:

- **City** matches the restaurant’s city
- **Diet** (`halal` / `vegetarian` / `vegan`) matches dish `dietary_tags`
- **Allergens** — no overlap with dish allergens or ingredients
- **Dislikes** — none of user’s disliked ingredients in the dish
- **Spice** — dish level ≤ user tolerance

## Restaurant IDs (for testing)

| Restaurant | ID suffix |
|------------|-----------|
| Bundu Khan Karahi | …0001 |
| Zaiqa Biryani House | …0002 |
| Green Bowl Kitchen | …0003 |
| Lahore Chargha Point | …0004 |
| Karachi Nihari & Haleem | …0005 |
| Sea View Grill | …0006 |
| Islamabad Daal Chawal | …0007 |
| Plant Power Cafe | …0008 |

Full UUIDs are in `20250522120001_seed_mock_data.sql`.
