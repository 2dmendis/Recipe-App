# Architecture Reference

Read this file when you need the full DB schema, flow logic, or Edge Function specs.

---

## Database Schema

### MVP Tables

```sql
-- Extended user profile (supplements Supabase auth.users)
CREATE TABLE public.users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL,
  avatar_url text,
  default_servings int NOT NULL DEFAULT 2,
  instacart_access_token text,       -- encrypted via Supabase Vault
  instacart_refresh_token text,      -- encrypted via Supabase Vault
  instacart_connected_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.recipes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  dish_name text NOT NULL,
  cuisine_type text,
  ai_confidence float,               -- 0.0–1.0
  photo_url text,                    -- Supabase Storage path
  servings int NOT NULL DEFAULT 2,
  ingredients jsonb NOT NULL,
  -- [{ "name": "jasmine rice", "quantity": 2, "unit": "cups" }]
  steps jsonb NOT NULL,
  -- [{ "step_number": 1, "instruction": "Rinse rice..." }]
  not_found_on_instacart text[],     -- ingredient names skipped during cart build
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
```

### Future Tables (schema only — no UI in MVP)

```sql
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
  restriction_type text NOT NULL    -- 'vegan', 'gluten-free', 'nut-allergy', etc.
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
```

### Row Level Security

All tables use RLS. Users can only read/write their own rows.

```sql
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users own their row" ON public.users
  USING (auth.uid() = id);

-- Same pattern for recipes, collections, recipe_collections, pantry_items, dietary_preferences
```

---

## Supabase Edge Functions

### `identify-dish`
- **Trigger:** POST from mobile client with image (base64 or Storage URL) + optional clues
- **Action:** Calls OpenAI GPT-4o Vision API
- **Returns:** Structured JSON (see prompt below)

**Initial prompt:**
```
You are a culinary expert. Analyze this food photo and return ONLY valid JSON.
{
  "dish_name": "string",
  "cuisine_type": "string",
  "confidence": 0.0 to 1.0,
  "ingredients": [{ "name": "string", "quantity": number, "unit": "string" }],
  "steps": [{ "step_number": number, "instruction": "string" }]
}
If you cannot identify the dish confidently, set confidence below 0.5 and do your best.
```

**Re-identification prompt (with user-provided clues):**
```
Analyze this food photo. The user provided these clues:
- Dish name: [value or omit]
- Cuisine: [value or omit]
- Visible ingredients: [value or omit]
Return the same JSON format.
```

### `instacart-add-to-cart`
- **Trigger:** POST from mobile with ingredient list + user's Instacart access token
- **Action:** Calls Instacart Add to Cart API for each ingredient
- **Returns:** `{ added: string[], not_found: string[] }`

### `instacart-oauth-callback`
- **Trigger:** GET redirect from Instacart OAuth
- **Action:** Exchanges code for tokens, stores in `users` table via Supabase Vault
- **Returns:** Redirect to deep-link back into app

---

## Core Logic Flows

### Flow 1: Photo → Identify → Save

```
Camera screen (capture or gallery upload)
  ↓
POST to identify-dish Edge Function
  ↓
Check duplicate: SELECT FROM recipes WHERE user_id = ? AND LOWER(dish_name) = LOWER(?)
  → Duplicate found → modal: "You already saved this — view it or save as new?"
  ↓
AIResultScreen: dish name, cuisine, confidence badge, photo thumbnail
  → "Looks right" → RecipeForkScreen
  → "Not quite right" → ClarifyQuestionScreen (up to 3 rounds, see Flow 2)
  ↓
RecipeForkScreen:
  → "Save Recipe" → INSERT recipe + upload photo → CollectionPromptModal → RecipeDetailScreen
  → "Save & Order" → INSERT recipe + upload photo → Instacart flow (Flow 3) → CollectionPromptModal → RecipeDetailScreen
```

### Flow 2: Clarifying Questions

```
Round 1: "What's the name of the dish?" (text input)
  → Re-call identify-dish with photo + dish name → new AIResultScreen

Round 2 (if still wrong): "What type of cuisine is it?"
  (text input or chips: Italian / Asian / Mexican / American / Other)
  → Re-call identify-dish with photo + dish name + cuisine → new AIResultScreen

Round 3 (if still wrong): "What ingredients can you see?" (free-form text)
  → Re-call identify-dish with all context → new AIResultScreen

All 3 rounds failed → "We're having trouble — enter dish details manually"
  → Manual form: dish name (required), cuisine, ingredients list
  → INSERT recipe without AI confidence score
```

### Flow 3: Instacart Cart

```
User taps "Order Ingredients"
  → Instacart not connected → "Connect Instacart" modal → OAuth flow → store tokens
  → Instacart connected:
      Scale ingredients to selected serving size
      POST to instacart-add-to-cart Edge Function
      → Response: { added: [...], not_found: [...] }
      UPDATE recipe SET not_found_on_instacart = [...]
      Show InstacartCartScreen:
        "X of Y ingredients added"
        List of not-found items (labeled "source separately")
        "Open Instacart" button → deep-link: instacart://
```

### Flow 4: Onboarding (first login only)

```
Screen 1 — Welcome + Permissions:
  Request camera (required, show rationale)
  Request notifications (optional)
  "Get Started" →

Screen 2 — Profile Setup:
  Display name (required text input)
  Profile photo (optional: camera or library)
  "Next" →

Screen 3 — Preferences:
  Default servings picker (1–8, default: 2)
  "Connect Instacart" OAuth button (labeled Optional)
  "Skip for now" link
  "Done" → main app (Scan tab)
```

---

## Serving Size Scaling

Quantities are stored at the recipe's base `servings` count.
To display at a different serving count, scale client-side:

```ts
const displayQty = (storedQty / recipe.servings) * selectedServings;
```

---

## Supabase Storage Buckets

| Bucket | Path pattern | Content |
|---|---|---|
| `recipe-photos` | `/{user_id}/{recipe_id}.jpg` | Restaurant photo taken at time of scan |
| `avatars` | `/{user_id}/avatar.jpg` | User profile photo |
| `recipe-videos` (future) | `/{user_id}/{rating_id}.mp4` | User cooking videos |

---

## AI Confidence Badge Thresholds

| Confidence | Label | Color |
|---|---|---|
| > 0.8 | High | Green |
| 0.5 – 0.8 | Medium | Yellow |
| < 0.5 | Low | Red |

Always displayed so user knows to verify.

---

## Future Feature Architecture Notes

- **Pantry:** When building Instacart cart, filter: `WHERE name NOT IN (SELECT ingredient_name FROM pantry_items WHERE user_id = ?)`
- **Dietary restrictions:** Append to GPT-4o prompt: `"The user avoids: {restrictions}. Adjust recipe accordingly."`
- **Social feed:** Add `is_public boolean DEFAULT false` to `recipes` when building social features. `follows` and `recipe_ratings` tables are already in schema.
- **Video uploads:** Store in `recipe-videos` bucket, URL in `recipe_ratings.video_url`.
