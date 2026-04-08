# Sprint 4 — Instacart Integration

## Goal

Wire up the full Instacart flow: OAuth account connection, adding ingredients to the user's
Instacart cart via API, and deep-linking to the Instacart app for checkout.

**Prerequisite:** Sprint 3 complete (recipes save to DB, Recipe Detail screen exists).
**Unlocks:** Sprint 5 (settings) includes Instacart connect/disconnect in the Profile settings.

---

## Third-Party Service: Instacart Developer API

- Sign up at [https://www.instacart.com/developer](https://www.instacart.com/developer)
- Required credentials: `INSTACART_CLIENT_ID`, `INSTACART_CLIENT_SECRET`
- OAuth 2.0 authorization code flow
- Add to cart endpoint: `POST /v1/cart/items`
- Deep-link scheme: `instacart://` (iOS)

**Important:** Verify Instacart's current API rate limits and availability before this sprint.
Instacart's developer API access tiers may affect what is possible.

---

## What to Build

### 1. Supabase Edge Function: `instacart-oauth-callback`

**Location:** `supabase/functions/instacart-oauth-callback/index.ts`

**Triggered by:** GET request — the OAuth redirect URI configured in Instacart Developer Console.
The redirect URI should be your Supabase function URL.

**Logic:**
1. Extract `code` and `state` from query params (`state` encodes the `user_id`)
2. Exchange `code` for tokens via Instacart token endpoint
3. Store `access_token` and `refresh_token` in `public.users` using Supabase Vault:
   ```sql
   UPDATE public.users
   SET instacart_access_token = vault.create_secret(?),
       instacart_refresh_token = vault.create_secret(?),
       instacart_connected_at = now()
   WHERE id = ?
   ```
4. Redirect to app deep-link: `recipeapp://instacart-connected`

**Environment variables:**
- `INSTACART_CLIENT_ID`
- `INSTACART_CLIENT_SECRET`
- `SUPABASE_SERVICE_ROLE_KEY`

### 2. Supabase Edge Function: `instacart-add-to-cart`

**Location:** `supabase/functions/instacart-add-to-cart/index.ts`

**Request body:**
```ts
{
  recipe_id: string;
  servings: number;         // requested serving count (for scaling)
}
```

**Logic:**
1. Fetch the recipe from DB (verify it belongs to the calling user via RLS)
2. Scale ingredient quantities: `scaledQty = (ingredient.quantity / recipe.servings) * servings`
3. Retrieve Instacart tokens from Supabase Vault for the user
4. For each ingredient, call Instacart Add to Cart API:
   - Search by ingredient name + quantity + unit
   - If found: add to cart, record `instacart_item_id` in result
   - If not found: add ingredient name to `not_found` array
5. Update `recipes.not_found_on_instacart` in DB
6. Return:
```ts
{
  added: string[];          // ingredient names successfully added
  not_found: string[];      // ingredient names not found on Instacart
}
```

**Environment variables:**
- `INSTACART_CLIENT_ID`
- `INSTACART_CLIENT_SECRET` (for token refresh if needed)
- `SUPABASE_SERVICE_ROLE_KEY`

### 3. Instacart OAuth Flow (Mobile)

**`lib/instacart.ts`** — helper functions:

```ts
// Build the Instacart OAuth authorization URL
buildInstacartAuthURL(userId: string): string

// Check if user has Instacart connected (non-null instacart_connected_at)
isInstacartConnected(user: User): boolean
```

**Flow:**
1. Call `buildInstacartAuthURL(userId)` — encodes `user_id` in the `state` param
2. Open URL using `expo-web-browser` (`WebBrowser.openAuthSessionAsync`)
3. When `instacart-oauth-callback` Edge Function redirects to `recipeapp://instacart-connected`:
   - `expo-linking` catches the deep link
   - Re-fetch user row from DB (tokens now stored)
   - Show success toast: "Instacart connected!"

**Configure in `app.json`:**
```json
"scheme": "recipeapp"
```

### 4. Connect Instacart Modal (`components/modals/ConnectInstacartModal.tsx`)

Shown when user tries to order ingredients but hasn't connected Instacart yet.

**Layout:**
```
[ Instacart logo ]
Connect your Instacart account to order
ingredients directly from this app.

[ Connect Instacart ]
[ Not now ]
```

- "Connect Instacart" → triggers OAuth flow above
- "Not now" → dismisses modal, user stays on Recipe Detail

### 5. Instacart Cart Screen (`app/(app)/scan/instacart-cart.tsx`)

Shown after `instacart-add-to-cart` completes.

**Layout:**
```
[ Checkmark icon ]
Your cart is ready!

12 of 14 ingredients added to Instacart.

✓ Jasmine rice (2 cups)
✓ Fish sauce (1 tbsp)
...

Could not find on Instacart:
✗ Kaffir lime leaves  — source separately
✗ Galangal            — source separately

[ Open Instacart → ]   ← deep-link button
[ Back to Recipe ]
```

- "Open Instacart" → `Linking.openURL('instacart://')` (falls back to App Store URL if not installed)
- "Back to Recipe" → navigate to `RecipeDetailScreen`

### 6. Wire Up "Order on Instacart" Button

In `RecipeDetailScreen` (built in Sprint 3):
- Replace the disabled placeholder button with live logic
- Tapping "Order on Instacart":
  1. If not connected → show `ConnectInstacartModal`
  2. If connected → show loading state → call `instacart-add-to-cart` → navigate to `InstacartCartScreen`

In `RecipeForkScreen` (built in Sprint 3):
- "Save & Order Ingredients" path now fully wired:
  → save recipe → call `instacart-add-to-cart` → `InstacartCartScreen` → `CollectionPromptModal` → `RecipeDetailScreen`

### 7. Wire Up Onboarding Instacart Button

In `Onboarding3Prefs` (built in Sprint 1):
- Replace the greyed-out "Connect Instacart" button with the live OAuth flow
- If connected during onboarding → show "Connected ✓" state

---

## Files to Create / Modify

```
supabase/functions/
  instacart-oauth-callback/index.ts   ← new
  instacart-add-to-cart/index.ts      ← new

app/(app)/scan/
  instacart-cart.tsx                  ← new: cart confirmation screen

components/modals/
  ConnectInstacartModal.tsx           ← new

lib/
  instacart.ts                        ← new: OAuth URL builder + helpers

app/(app)/scan/
  fork.tsx                            ← modify: wire "Save & Order" path
app/(app)/recipes/
  [id].tsx                            ← modify: wire "Order on Instacart" button
app/(onboarding)/
  prefs.tsx                           ← modify: wire Instacart connect button
```

---

## Test Checklist

- [ ] "Connect Instacart" in onboarding → OAuth flow opens in browser → redirect back to app → "Connected ✓" shown
- [ ] `instacart_connected_at` timestamp is set in `public.users` after OAuth
- [ ] Tapping "Order on Instacart" on Recipe Detail when NOT connected → `ConnectInstacartModal` appears
- [ ] After connecting from modal → cart flow continues automatically
- [ ] `instacart-add-to-cart` Edge Function adds items and returns `added` / `not_found` arrays
- [ ] Cart screen shows correct count of added vs not-found items
- [ ] Not-found items are labeled "source separately"
- [ ] `recipes.not_found_on_instacart` array is updated in DB after cart build
- [ ] "Open Instacart" deep-link opens the Instacart app (or App Store if not installed)
- [ ] "Save & Order Ingredients" fork path → saves recipe → builds cart → shows cart screen → collection prompt
- [ ] Serving size adjustment on Recipe Detail is reflected in cart quantities
