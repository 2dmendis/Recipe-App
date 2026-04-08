-- ============================================================
-- RecipeSnap — Initial Schema
-- Sprint 1: All tables (MVP + future-proofing) + RLS policies
-- ============================================================

-- ─── MVP TABLES ─────────────────────────────────────────────

-- Extended user profile (supplements Supabase auth.users)
CREATE TABLE public.users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL,
  avatar_url text,
  default_servings int NOT NULL DEFAULT 2,
  instacart_access_token text,        -- encrypted via Supabase Vault in Sprint 4
  instacart_refresh_token text,       -- encrypted via Supabase Vault in Sprint 4
  instacart_connected_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.recipes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  dish_name text NOT NULL,
  cuisine_type text,
  ai_confidence float,                -- 0.0–1.0; NULL for manually entered recipes
  photo_url text,                     -- Supabase Storage path
  servings int NOT NULL DEFAULT 2,
  ingredients jsonb NOT NULL DEFAULT '[]',
  -- [{ "name": "jasmine rice", "quantity": 2, "unit": "cups" }]
  steps jsonb NOT NULL DEFAULT '[]',
  -- [{ "step_number": 1, "instruction": "Rinse rice..." }]
  not_found_on_instacart text[],      -- ingredient names skipped during cart build
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.recipe_collections (
  recipe_id uuid REFERENCES public.recipes(id) ON DELETE CASCADE,
  collection_id uuid REFERENCES public.collections(id) ON DELETE CASCADE,
  PRIMARY KEY (recipe_id, collection_id)
);

-- ─── FUTURE TABLES (schema only — no UI in MVP) ─────────────

CREATE TABLE public.pantry_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  ingredient_name text NOT NULL,
  quantity text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.dietary_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  restriction_type text NOT NULL      -- 'vegan', 'gluten-free', 'nut-allergy', etc.
);

CREATE TABLE public.follows (
  follower_id uuid REFERENCES public.users(id) ON DELETE CASCADE,
  following_id uuid REFERENCES public.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (follower_id, following_id)
);

CREATE TABLE public.recipe_ratings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id uuid NOT NULL REFERENCES public.recipes(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  stars int CHECK (stars BETWEEN 1 AND 5),
  comment text,
  video_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ─── ROW LEVEL SECURITY ─────────────────────────────────────

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recipe_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pantry_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dietary_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recipe_ratings ENABLE ROW LEVEL SECURITY;

-- users: each user owns their own row
CREATE POLICY "users_own_row" ON public.users
  FOR ALL USING (auth.uid() = id);

-- recipes: each user owns their own recipes
CREATE POLICY "users_own_recipes" ON public.recipes
  FOR ALL USING (auth.uid() = user_id);

-- collections: each user owns their own collections
CREATE POLICY "users_own_collections" ON public.collections
  FOR ALL USING (auth.uid() = user_id);

-- recipe_collections: user can manage entries for their own recipes
CREATE POLICY "users_manage_recipe_collections" ON public.recipe_collections
  FOR ALL USING (
    auth.uid() = (SELECT user_id FROM public.recipes WHERE id = recipe_id)
  );

-- pantry_items: each user owns their own pantry
CREATE POLICY "users_own_pantry" ON public.pantry_items
  FOR ALL USING (auth.uid() = user_id);

-- dietary_preferences: each user owns their own preferences
CREATE POLICY "users_own_dietary_prefs" ON public.dietary_preferences
  FOR ALL USING (auth.uid() = user_id);

-- follows: users can manage follows where they are the follower
CREATE POLICY "users_manage_follows" ON public.follows
  FOR ALL USING (auth.uid() = follower_id);

-- recipe_ratings: each user owns their own ratings
CREATE POLICY "users_own_ratings" ON public.recipe_ratings
  FOR ALL USING (auth.uid() = user_id);

-- ─── INDEXES ────────────────────────────────────────────────

-- Fast lookup of recipes by user, sorted newest first
CREATE INDEX idx_recipes_user_created ON public.recipes(user_id, created_at DESC);

-- Fast duplicate check
CREATE INDEX idx_recipes_user_dish_lower ON public.recipes(user_id, LOWER(dish_name));

-- Fast collection lookup
CREATE INDEX idx_collections_user ON public.collections(user_id);

-- Fast recipe_collections lookup
CREATE INDEX idx_recipe_collections_collection ON public.recipe_collections(collection_id);
