# Sprint 3 — Recipe Saving + Collections

## Goal

Complete the post-identification flow: saving recipes to the database, organizing them into
collections, and displaying them. By end of sprint, the core loop (scan → save → view) is
fully functional end-to-end.

**Prerequisite:** Sprint 2 complete (scan flow produces a `RecipeCandidate` object).
**Unlocks:** Sprint 4 (Instacart) wires into the `RecipeForkScreen` and `RecipeDetailScreen` built here.

---

## What to Build

### 1. Recipe Fork Screen (`app/(app)/scan/fork.tsx`)

First screen after the user confirms the AI result. Presents two paths.

**Layout:**
```
[ Photo thumbnail ]
[ "Pad Thai" — confirmed dish name ]

How would you like to proceed?

[ Save Recipe ]
  Keep the recipe for later. You can order
  ingredients any time from the recipe page.

[ Save & Order Ingredients ]
  We'll add everything to your Instacart cart
  right now.
```

- "Save Recipe" → save flow (see below), then `CollectionPromptModal`, then `RecipeDetailScreen`
- "Save & Order Ingredients" → save flow, then Instacart flow (Sprint 4 — show placeholder/disabled in this sprint), then `CollectionPromptModal`, then `RecipeDetailScreen`

**Save flow (shared by both paths):**
1. Check for duplicate: `SELECT id FROM recipes WHERE user_id = ? AND LOWER(dish_name) = LOWER(?)`
   - Duplicate found → show modal: "You already saved this recipe. View the existing one, or save a new copy?"
   - "View existing" → navigate to existing `RecipeDetailScreen`
   - "Save new copy" → continue
2. Upload photo to Supabase Storage: `recipe-photos/{user_id}/{new_recipe_id}.jpg`
3. `INSERT INTO recipes (...)` with all `RecipeCandidate` fields + photo URL + user's `default_servings`
4. Return the new `recipe` row

### 2. Collection Prompt Modal (`components/modals/CollectionPromptModal.tsx`)

Shown immediately after every recipe save, as a bottom sheet modal.

**Layout:**
```
Add to a collection?

[ Collection 1 name ]
[ Collection 2 name ]
[ + Create new collection ]

[ Skip ]
```

- Lists all of the user's existing collections (fetch from `public.collections`)
- Tapping a collection → `INSERT INTO recipe_collections` + dismiss modal
- "Create new collection" → inline text input appears to name the new collection
  → `INSERT INTO collections` → `INSERT INTO recipe_collections` → dismiss
- "Skip" → dismiss, navigate to `RecipeDetailScreen`

### 3. Recipe Detail Screen (`app/(app)/recipes/[id].tsx`)

The full recipe view. Referenced from the recipes list, collections, and the scan flow.

**Layout:**
```
[ Hero photo — full width, ~40% of screen height ]

[ Dish Name ]
[ Cuisine tag chip ]  [ Confidence badge ]

[ Servings: - 2 + ]   ← stepper, adjusts ingredient quantities live

─── INGREDIENTS ───────────────────────
• 2 cups jasmine rice
• 1 tbsp fish sauce
• ...

[ Order on Instacart ]  ← Sprint 4 wires this up; show as disabled in this sprint

─── INSTRUCTIONS ──────────────────────
1. Rinse rice under cold water...
2. Heat oil in a wok over high heat...
...
```

- Serving size stepper: adjusts ingredient quantities using `displayQty = (storedQty / recipe.servings) * selectedServings`
- "Order on Instacart" button: disabled / "Coming soon" placeholder in this sprint
- Back navigation returns to wherever the user came from (recipes list or scan flow)
- Share button (top right): iOS share sheet with dish name + photo (nice-to-have)

### 4. Recipe List Screen (`app/(app)/recipes/index.tsx`)

Replace the Sprint 1 placeholder.

**Layout:**
```
[ Search bar ]                        [ Collections → ]

[ Recipe card: photo, dish name, cuisine, date ]
[ Recipe card ]
[ Recipe card ]
...
```

- Flat list, sorted by `created_at DESC`
- Each card: thumbnail photo, dish name, cuisine tag, relative date ("3 days ago")
- Search: client-side filter on `dish_name` (for MVP; move to DB query if list grows large)
- "Collections →" button in top right → navigates to `CollectionsScreen`
- Tapping a card → `RecipeDetailScreen`
- Empty state: "No recipes yet. Scan a dish to get started."

### 5. Collections Screen (`app/(app)/recipes/collections.tsx`)

**Layout:**
```
[ + New Collection ]

[ Collection card: name, recipe count, first recipe thumbnail ]
[ Collection card ]
...
```

- "New Collection" → inline prompt for name → `INSERT INTO collections`
- Tapping a collection → `CollectionDetailScreen`
- Empty state: "No collections yet."

### 6. Collection Detail Screen (`app/(app)/recipes/collections/[id].tsx`)

- Header: collection name
- Same recipe card list as `RecipeListScreen`, filtered to this collection
- Long-press a recipe → option to "Remove from collection"
- Edit button (top right): rename collection or delete it

### 7. Recipe Data Hooks (`lib/hooks/useRecipes.ts`)

```ts
useRecipes()           // fetch all recipes for current user, sorted by created_at DESC
useRecipe(id)          // fetch single recipe by id
useCollections()       // fetch all collections for current user
useCollection(id)      // fetch collection + its recipes
```

Use Supabase Realtime subscriptions so the list updates live after a save.

---

## Files to Create / Modify

```
app/(app)/scan/
  fork.tsx                          ← Recipe fork screen (replaces placeholder)

app/(app)/recipes/
  index.tsx                         ← Recipe list (replaces placeholder)
  [id].tsx                          ← Recipe detail
  collections.tsx                   ← Collections grid
  collections/[id].tsx              ← Collection detail

components/
  modals/CollectionPromptModal.tsx
  recipes/RecipeCard.tsx            ← Shared card for list + collection views
  recipes/ServingsStepper.tsx       ← +/- stepper with live quantity scaling
  recipes/IngredientList.tsx        ← Renders scaled ingredient list
  recipes/StepList.tsx              ← Renders numbered steps

lib/
  hooks/
    useRecipes.ts
    useCollections.ts
  storage.ts                        ← Helper: uploadRecipePhoto(base64, userId, recipeId)
```

---

## Test Checklist

- [ ] "Looks right" on AI result → Fork screen appears with photo + dish name
- [ ] "Save Recipe" → recipe saved to DB, photo uploaded to Supabase Storage
- [ ] After save → Collection prompt modal appears with existing collections listed
- [ ] "Create new collection" → collection created and recipe added to it
- [ ] "Skip" → goes directly to Recipe Detail screen
- [ ] Recipe Detail shows hero photo, correct ingredients at default serving size
- [ ] Serving stepper: increase to 4 → ingredient quantities double
- [ ] Recipe List shows all saved recipes, newest first
- [ ] Search filters the list correctly
- [ ] Tapping a recipe card → Recipe Detail screen
- [ ] Collections screen shows all collections with recipe count
- [ ] Collection Detail shows only recipes in that collection
- [ ] Duplicate detection: scan same dish twice → modal asks to view or save new copy
- [ ] "View existing" on duplicate → navigates to existing recipe
- [ ] Empty states display correctly on recipe list and collections screen
