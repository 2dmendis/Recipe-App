# Sprint 5 — Profile + Settings + Notifications

## Goal

Build out the Profile tab with user settings, and add the weekly recap push notification.
Social notification infrastructure is stubbed but dormant.

**Prerequisite:** Sprints 1–4 complete.
**Unlocks:** Sprint 6 (polish) — this sprint completes all MVP screens.

---

## What to Build

### 1. Profile Screen (`app/(app)/profile/index.tsx`)

Replace the Sprint 1 placeholder.

**Layout:**
```
[ Avatar — circular, 80px ]
[ Display Name ]
[ Edit Profile → ]

─── Stats ────────────────────────
  12 Recipes        3 Collections
──────────────────────────────────

─── Account ──────────────────────
  Instacart         Connected ✓  →
  Notifications                  →
  Default Servings            2  →
  Sign Out
──────────────────────────────────
```

- Stats row: fetch count from `recipes` and `collections` tables
- Each settings row navigates to its respective screen
- Instacart row shows "Connected ✓" or "Not connected" based on `instacart_connected_at`
- "Sign Out" → `supabase.auth.signOut()` → navigate to `LoginScreen`

### 2. Edit Profile Screen (`app/(app)/profile/edit.tsx`)

- Display name text input (pre-filled)
- Profile photo: current avatar shown, tap to change (camera or library)
- "Save" → `UPDATE public.users SET display_name = ?, avatar_url = ?`
  - If photo changed: upload new image to `avatars/{user_id}/avatar.jpg`, overwriting the old one
- "Cancel" → go back without saving

### 3. Settings Screen (`app/(app)/profile/settings.tsx`)

Single screen with all configurable preferences.

**Sections:**

**Cooking Preferences**
- Default Servings: +/- stepper (1–8)
  - On change: `UPDATE public.users SET default_servings = ?`

**Integrations**
- Instacart: show current status
  - If connected: "Connected as [Instacart username if available]" + "Disconnect" button
    - Disconnect: `UPDATE public.users SET instacart_access_token = null, instacart_refresh_token = null, instacart_connected_at = null`
  - If not connected: "Connect Instacart" button → OAuth flow (from Sprint 4)

**Notifications**
- Weekly Recap toggle (on/off)
  - On: registers Expo push token, saves to DB (see below)
  - Off: removes push token from DB

**Account**
- Sign Out button (also on Profile screen for convenience)
- Delete Account (confirm dialog → delete `auth.users` row via Supabase, cascade deletes all user data)

### 4. Push Notifications — Weekly Recap

**Setup:**
- Install `expo-notifications`
- Request notification permission during onboarding (Sprint 1) — already done
- Register Expo push token on app launch if permission granted

**DB change:**
```sql
ALTER TABLE public.users ADD COLUMN expo_push_token text;
```

Update `supabase/migrations/002_add_push_token.sql`.

**Token registration (`lib/notifications.ts`):**
```ts
async function registerPushToken(userId: string): Promise<void>
// Gets Expo push token, saves to public.users.expo_push_token
```

Call this on app startup after auth is confirmed.

**Weekly Recap Scheduled Job:**
- Use a Supabase scheduled function (pg_cron) or an external cron service
- Runs weekly (e.g., Sunday 10am in user's timezone — use UTC for MVP)
- Query: for each user with `expo_push_token != null` and at least 1 recipe saved in the last 7 days:
  ```sql
  SELECT u.expo_push_token, COUNT(r.id) as recipe_count
  FROM public.users u
  JOIN public.recipes r ON r.user_id = u.id
  WHERE r.created_at > now() - interval '7 days'
    AND u.expo_push_token IS NOT NULL
  GROUP BY u.expo_push_token
  ```
- Send via Expo Push API: `"You saved {count} recipe(s) this week! Keep exploring."`

**Supabase Edge Function: `send-weekly-recap`**
- Triggered by Supabase cron (or external scheduler)
- Runs the query above and sends push notifications via Expo Push API
- Should be idempotent (safe to run multiple times)

### 5. Social Notifications Infrastructure (Stub — dormant in MVP)

Add a `notifications` table for future social events. Do not build any UI for it — just the schema.

```sql
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  type text NOT NULL,           -- 'new_follower', 'recipe_liked', 'comment', etc.
  actor_id uuid REFERENCES public.users(id),
  recipe_id uuid REFERENCES public.recipes(id),
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
```

Add migration: `supabase/migrations/003_notifications.sql`

---

## Files to Create / Modify

```
app/(app)/profile/
  index.tsx          ← Profile screen (replaces Sprint 1 placeholder)
  edit.tsx           ← Edit profile screen
  settings.tsx       ← Settings screen

lib/
  notifications.ts   ← Push token registration + helpers

supabase/
  migrations/
    002_add_push_token.sql
    003_notifications.sql
  functions/
    send-weekly-recap/index.ts
```

---

## Test Checklist

- [ ] Profile screen shows correct avatar, display name, recipe count, collection count
- [ ] Instacart row shows "Connected ✓" if linked, "Not connected" otherwise
- [ ] Edit Profile: name change saved and reflected everywhere
- [ ] Edit Profile: new photo uploaded, old photo overwritten in Storage
- [ ] Settings: changing default servings updates `public.users` and reflects on Recipe Detail
- [ ] Settings: Instacart disconnect removes tokens from DB, row shows "Not connected"
- [ ] Settings: Instacart connect from settings triggers OAuth and shows "Connected ✓" after
- [ ] Weekly recap toggle on → push token registered in `public.users`
- [ ] Weekly recap toggle off → push token removed from `public.users`
- [ ] `send-weekly-recap` Edge Function: test manually, confirm push notification received on device
- [ ] Sign out → session cleared → routes to LoginScreen
- [ ] Delete Account → confirm dialog → all user data deleted → routes to LoginScreen
