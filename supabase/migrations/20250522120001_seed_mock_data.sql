-- PickyPal: mock restaurants + menu only (Pakistan-focused)
-- Users are NOT seeded — the bot creates each user (unique id) when they
-- chat and share preferences during onboarding.

-- =============================================================================
-- RESTAURANTS
-- =============================================================================
insert into public.restaurants (
  id, name, city, area, cuisine_type,
  is_open, delivery_available, dine_in_available,
  min_order_amount, avg_prep_minutes, rating
) values
  (
    'b2000001-0001-4001-8001-000000000001',
    'Bundu Khan Karahi',
    'Lahore',
    'MM Alam Road',
    'Pakistani',
    true, true, true,
    500, 35, 4.5
  ),
  (
    'b2000001-0001-4001-8001-000000000002',
    'Zaiqa Biryani House',
    'Lahore',
    'Gulberg',
    'Pakistani',
    true, true, false,
    400, 40, 4.3
  ),
  (
    'b2000001-0001-4001-8001-000000000003',
    'Green Bowl Kitchen',
    'Lahore',
    'DHA Phase 5',
    'Vegetarian',
    true, true, true,
    350, 25, 4.6
  ),
  (
    'b2000001-0001-4001-8001-000000000004',
    'Lahore Chargha Point',
    'Lahore',
    'Johar Town',
    'Pakistani',
    true, true, true,
    600, 45, 4.2
  ),
  (
    'b2000001-0001-4001-8001-000000000005',
    'Karachi Nihari & Haleem',
    'Karachi',
    'Burns Road',
    'Pakistani',
    true, true, false,
    450, 50, 4.7
  ),
  (
    'b2000001-0001-4001-8001-000000000006',
    'Sea View Grill',
    'Karachi',
    'Clifton',
    'Seafood',
    true, true, true,
    800, 40, 4.1
  ),
  (
    'b2000001-0001-4001-8001-000000000007',
    'Islamabad Daal Chawal',
    'Islamabad',
    'F-10',
    'Pakistani',
    true, true, true,
    300, 20, 4.4
  ),
  (
    'b2000001-0001-4001-8001-000000000008',
    'Plant Power Cafe',
    'Islamabad',
    'F-7',
    'Vegan',
    true, true, true,
    400, 22, 4.8
  );

-- =============================================================================
-- MENU ITEMS — Lahore: Bundu Khan
-- =============================================================================
insert into public.menu_items (
  restaurant_id, dish_name, description, ingredients, removable_ingredients,
  allergens, dietary_tags, spice_level, price
) values
  (
    'b2000001-0001-4001-8001-000000000001',
    'Chicken Karahi (Half)',
    'Classic Lahori karahi',
    array['chicken', 'tomato', 'adrak', 'lehsan', 'hari mirch', 'dhania', 'ghee'],
    array['hari mirch', 'lehsan'],
    '{}',
    array['halal'],
    4, 1450
  ),
  (
    'b2000001-0001-4001-8001-000000000001',
    'Mutton Karahi (Half)',
    'Slow-cooked mutton',
    array['mutton', 'tomato', 'adrak', 'lehsan', 'pyaz', 'ghee', 'masala'],
    array['pyaz', 'lehsan'],
    '{}',
    array['halal'],
    4, 2200
  ),
  (
    'b2000001-0001-4001-8001-000000000001',
    'Plain Naan (2 pcs)',
    'Tandoor naan',
    array['atta', 'yeast', 'namak'],
    '{}',
    array['gluten'],
    array['halal', 'vegetarian'],
    0, 120
  ),
  (
    'b2000001-0001-4001-8001-000000000001',
    'Kheer',
    'Traditional dessert',
    array['doodh', 'chawal', 'cheeni', 'ilaichi'],
    '{}',
    array['dairy'],
    array['halal', 'vegetarian'],
    0, 250
  );

-- Zaiqa Biryani House
insert into public.menu_items (
  restaurant_id, dish_name, description, ingredients, removable_ingredients,
  allergens, dietary_tags, spice_level, price
) values
  (
    'b2000001-0001-4001-8001-000000000002',
    'Chicken Biryani',
    'Sindhi-style spicy biryani',
    array['chicken', 'basmati', 'pyaz', 'tomato', 'biryani masala', 'dahi', 'oil'],
    array['pyaz', 'hari mirch'],
    array['dairy'],
    array['halal'],
    3, 650
  ),
  (
    'b2000001-0001-4001-8001-000000000002',
    'Beef Biryani',
    'Weekend special',
    array['beef', 'basmati', 'pyaz', 'biryani masala', 'adrak', 'lehsan'],
    array['pyaz'],
    '{}',
    array['halal'],
    4, 750
  ),
  (
    'b2000001-0001-4001-8001-000000000002',
    'Raita',
    'Cooling side',
    array['dahi', 'kheera', 'pudina', 'namak'],
    '{}',
    array['dairy'],
    array['halal', 'vegetarian'],
    0, 80
  ),
  (
    'b2000001-0001-4001-8001-000000000002',
    'Vegetable Pulao',
    'No meat',
    array['basmati', 'gajar', 'matar', 'pyaz', 'oil', 'masala'],
    array['pyaz'],
    '{}',
    array['halal', 'vegetarian'],
    2, 450
  );

-- Green Bowl Kitchen (vegetarian-friendly)
insert into public.menu_items (
  restaurant_id, dish_name, description, ingredients, removable_ingredients,
  allergens, dietary_tags, spice_level, price
) values
  (
    'b2000001-0001-4001-8001-000000000003',
    'Paneer Tikka Bowl',
    'Grilled paneer with salad',
    array['paneer', 'bell pepper', 'pyaz', 'dahi', 'masala', 'olive oil'],
    array['pyaz'],
    array['dairy'],
    array['halal', 'vegetarian'],
    2, 850
  ),
  (
    'b2000001-0001-4001-8001-000000000003',
    'Vegan Buddha Bowl',
    'Chickpeas, quinoa, tahini',
    array['chickpeas', 'quinoa', 'tahini', 'lemon', 'cucumber', 'tomato'],
    '{}',
    array['sesame'],
    array['vegan', 'halal'],
    1, 750
  ),
  (
    'b2000001-0001-4001-8001-000000000003',
    'Dal Makhani',
    'Creamy lentils',
    array['dal', 'doodh', 'makhan', 'tomato', 'masala'],
    '{}',
    array['dairy'],
    array['halal', 'vegetarian'],
    2, 550
  ),
  (
    'b2000001-0001-4001-8001-000000000003',
    'Aloo Paratha',
    'Stuffed paratha',
    array['atta', 'aloo', 'ajwain', 'ghee'],
    '{}',
    array['gluten', 'dairy'],
    array['halal', 'vegetarian'],
    1, 200
  );

-- Lahore Chargha Point
insert into public.menu_items (
  restaurant_id, dish_name, description, ingredients, removable_ingredients,
  allergens, dietary_tags, spice_level, price
) values
  (
    'b2000001-0001-4001-8001-000000000004',
    'Lahori Chargha (Full)',
    'Crispy whole chicken',
    array['chicken', 'lemon', 'lehsan', 'adrak', 'chargha masala', 'oil'],
    array['lehsan'],
    '{}',
    array['halal'],
    3, 1800
  ),
  (
    'b2000001-0001-4001-8001-000000000004',
    'Chicken Handi',
    'Creamy handi curry',
    array['chicken', 'doodh', 'cream', 'pyaz', 'tomato', 'masala'],
    array['pyaz', 'cream'],
    array['dairy'],
    array['halal'],
    3, 1200
  ),
  (
    'b2000001-0001-4001-8001-000000000004',
    'Peanut Slaw',
    'Side salad with peanuts',
    array['cabbage', 'carrot', 'peanuts', 'mayo'],
    '{}',
    array['peanuts', 'eggs'],
    array['halal'],
    1, 350
  );

-- Karachi Nihari & Haleem
insert into public.menu_items (
  restaurant_id, dish_name, description, ingredients, removable_ingredients,
  allergens, dietary_tags, spice_level, price
) values
  (
    'b2000001-0001-4001-8001-000000000005',
    'Beef Nihari',
    'Slow-cooked nihari',
    array['beef', 'nihari masala', 'ghee', 'adrak', 'lehsan'],
    array['lehsan'],
    '{}',
    array['halal'],
    3, 900
  ),
  (
    'b2000001-0001-4001-8001-000000000005',
    'Chicken Haleem',
    'Ramzan favourite',
    array['chicken', 'dal', 'gehun', 'pyaz', 'adrak', 'oil'],
    array['pyaz'],
    array['gluten'],
    array['halal'],
    2, 700
  ),
  (
    'b2000001-0001-4001-8001-000000000005',
    'Sheermal (2 pcs)',
    'Sweet bread',
    array['maida', 'doodh', 'cheeni', 'ghee'],
    '{}',
    array['gluten', 'dairy'],
    array['halal', 'vegetarian'],
    0, 150
  );

-- Sea View Grill (seafood — shellfish allergen tests)
insert into public.menu_items (
  restaurant_id, dish_name, description, ingredients, removable_ingredients,
  allergens, dietary_tags, spice_level, price
) values
  (
    'b2000001-0001-4001-8001-000000000006',
    'Grilled Pomfret',
    'Whole fish grill',
    array['pomfret', 'lemon', 'masala', 'oil'],
    '{}',
    array['fish'],
    array['halal'],
    2, 2200
  ),
  (
    'b2000001-0001-4001-8001-000000000006',
    'Prawn Karahi',
    'Spicy prawns',
    array['prawns', 'tomato', 'pyaz', 'masala', 'butter'],
    array['pyaz'],
    array['shellfish', 'dairy'],
    array['halal'],
    4, 2800
  ),
  (
    'b2000001-0001-4001-8001-000000000006',
    'Fish Biryani',
    'Bombay-style',
    array['fish', 'basmati', 'pyaz', 'biryani masala'],
    array['pyaz'],
    array['fish'],
    array['halal'],
    3, 1100
  );

-- Islamabad Daal Chawal
insert into public.menu_items (
  restaurant_id, dish_name, description, ingredients, removable_ingredients,
  allergens, dietary_tags, spice_level, price
) values
  (
    'b2000001-0001-4001-8001-000000000007',
    'Daal Chawal Combo',
    'Home-style comfort',
    array['moong dal', 'chawal', 'tarka', 'pyaz', 'lehsan', 'hari mirch'],
    array['pyaz', 'lehsan', 'hari mirch'],
    '{}',
    array['halal', 'vegetarian'],
    2, 350
  ),
  (
    'b2000001-0001-4001-8001-000000000007',
    'Chicken Qorma Plate',
    'With naan',
    array['chicken', 'dahi', 'pyaz', 'badam', 'masala', 'naan'],
    array['pyaz'],
    array['dairy', 'nuts'],
    array['halal'],
    3, 650
  );

-- Plant Power Cafe (vegan)
insert into public.menu_items (
  restaurant_id, dish_name, description, ingredients, removable_ingredients,
  allergens, dietary_tags, spice_level, price
) values
  (
    'b2000001-0001-4001-8001-000000000008',
    'Tofu Wrap',
    'Whole wheat wrap',
    array['tofu', 'whole wheat', 'hummus', 'salad', 'tahini'],
    '{}',
    array['gluten', 'sesame'],
    array['vegan', 'halal'],
    1, 550
  ),
  (
    'b2000001-0001-4001-8001-000000000008',
    'Mushroom Burger',
    'Plant-based patty',
    array['mushroom', 'oats', 'burger bun', 'vegan mayo', 'pickles'],
    '{}',
    array['gluten'],
    array['vegan', 'halal'],
    1, 650
  ),
  (
    'b2000001-0001-4001-8001-000000000008',
    'Smoothie Bowl',
    'Banana, berries, oats',
    array['banana', 'berries', 'oats', 'almond milk'],
    '{}',
    array['nuts'],
    array['vegan', 'halal'],
    0, 480
  ),
  (
    'b2000001-0001-4001-8001-000000000008',
    'Chana Chaat',
    'Street-style vegan chaat',
    array['chickpeas', 'imli', 'pyaz', 'tomato', 'chaat masala'],
    array['pyaz'],
    '{}',
    array['vegan', 'halal'],
    2, 320
  );
