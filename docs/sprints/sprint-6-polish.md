# Sprint 6 — Error Handling + Polish + QA

## Goal

Make the app production-ready. Every screen should handle errors and loading states gracefully.
UI should feel consistent and polished. Run through the full verification checklist.

**Prerequisite:** Sprints 1–5 complete (all MVP screens built).
**This is the final sprint before TestFlight / App Store submission.**

---

## What to Build

### 1. Error States

Every screen that makes a network call needs an error state. Use a shared `ErrorView` component.

**Screens to audit and add error states:**

| Screen | Possible errors |
|---|---|
| `IdentifyingScreen` | Edge Function timeout, OpenAI API error, no network |
| `ClarifyQuestionScreen` | Edge Function error on retry |
| `RecipeForkScreen` | DB insert failure, Storage upload failure |
| `InstacartCartScreen` | Instacart API error, token expired |
| `RecipeListScreen` | Supabase fetch error |
| `RecipeDetailScreen` | Recipe not found (deleted from another device) |
| `CollectionsScreen` | Supabase fetch error |
| `ProfileScreen` | User row fetch error |

**`components/ui/ErrorView.tsx`:**
```tsx
<ErrorView
  message="Something went wrong."
  detail="Could not identify the dish."   // optional
  onRetry={() => retryFn()}               // optional
/>
```

**`components/ui/NetworkBanner.tsx`:**
- Sticky banner at the top when device has no internet connection
- Use `@react-native-community/netinfo` to detect connectivity

### 2. Loading States

Every async operation needs a consistent loading indicator.

**`components/ui/LoadingOverlay.tsx`** — full-screen spinner with optional message
**`components/ui/Skeleton.tsx`** — skeleton placeholder for recipe cards while list loads

Audit all screens and replace any missing loading states:
- Recipe list: skeleton cards while fetching
- Recipe Detail: skeleton while recipe loads
- Profile: skeleton for avatar + stats
- Any button that triggers async work: disable + show spinner on button

### 3. Empty States

Ensure all list screens have helpful empty states (most added in Sprint 3, but verify all):

| Screen | Empty state message |
|---|---|
| Recipe List | "No recipes yet. Scan a dish to get started." + camera icon |
| Collections | "No collections yet. Save a recipe to create one." |
| Collection Detail | "No recipes in this collection yet." |

### 4. UI Consistency Pass

- Ensure consistent spacing, font sizes, and colors throughout
- Define a design token file: `lib/theme.ts` (colors, spacing, font sizes, border radius)
- Verify all buttons use the shared `Button` component from Sprint 1
- Verify all text inputs use the shared `TextInput` component
- Verify safe area insets are respected on all screens (notch, home indicator)
- Verify tab bar does not overlap content on any screen

### 5. iOS-Specific Polish

- Large title navigation headers where appropriate (Recipe List, Collections, Profile)
- Swipe-to-go-back gesture works on all navigation screens
- Haptic feedback on important actions:
  - Capture photo → light impact
  - Recipe saved → success notification haptic
  - "Looks right" confirmation → light impact
- Recipe card long-press → context menu (Add to collection, Delete)
- Pull-to-refresh on Recipe List and Collection Detail

### 6. Image Handling Polish

- All recipe photos in lists use a blurred placeholder while loading (`expo-image` with `placeholder` prop)
- Hero image on Recipe Detail fades in when loaded
- If a recipe has no photo (manual entry) → show a generic food illustration placeholder

### 7. Onboarding Permission Denial Recovery

If the user denies camera permission during onboarding and then tries to scan:
- Show an alert: "Camera access is required to scan dishes."
- "Open Settings" button → `Linking.openURL('app-settings:')`

### 8. Token Expiry Handling

- Instacart access token refresh: if `instacart-add-to-cart` receives a 401 from Instacart,
  attempt token refresh using `refresh_token`. If refresh fails → prompt user to reconnect.
- Supabase session: Supabase client auto-refreshes JWT. Verify this works in background.

### 9. Security Checklist

- [ ] No API keys in client-side code (all in Edge Functions)
- [ ] Instacart tokens stored in Supabase Vault, never returned to client
- [ ] RLS enabled and tested on all tables
- [ ] Storage bucket policies: users can only read/write their own folders
- [ ] No `console.log` statements with sensitive data in production builds

### 10. Performance

- Recipe list: implement pagination (20 recipes per page, load more on scroll)
- Recipe photos: compress to max 1MB before upload (already done in Sprint 2 for scan; verify edit profile photo also compresses)
- Memoize recipe card components to prevent unnecessary re-renders

---

## End-to-End Test Checklist

Work through the full verification plan from `docs/architecture.md`:

### Auth
- [ ] Sign in with Apple → session created, user row exists
- [ ] Sign in with Google → session created
- [ ] Phone SMS OTP → verified, session created
- [ ] Re-open app → existing session restored, skips login

### Onboarding
- [ ] All 3 onboarding screens appear for new user
- [ ] Camera permission requested, explanation shown if denied
- [ ] Profile photo + display name saved to `public.users`
- [ ] Returning user skips onboarding entirely

### Scan + AI
- [ ] Clear food photo → correct dish identified
- [ ] "Not quite right" → 3-question clarifying flow works
- [ ] Blurry/ambiguous photo → clarifying flow triggered
- [ ] Manual entry fallback works for completely unidentifiable dishes
- [ ] Edge Function error → error screen with retry

### Recipe Save
- [ ] Recipe saved to DB with photo in Storage
- [ ] Duplicate detection works (same dish name)
- [ ] Collection prompt appears after every save
- [ ] New collection created from prompt
- [ ] Recipe appears in list immediately after save

### Recipe Detail + Serving Size
- [ ] All fields displayed: photo, name, cuisine, confidence, ingredients, steps
- [ ] Serving size stepper scales ingredient quantities correctly
- [ ] Scaling is precise (no floating point display errors — round to 2 decimal places)

### Instacart
- [ ] OAuth flow connects account
- [ ] Cart built with correct scaled quantities
- [ ] Not-found items shown and saved to DB
- [ ] Deep-link opens Instacart app
- [ ] Disconnect works, tokens cleared from DB

### Profile + Settings
- [ ] Edit profile saves correctly
- [ ] Default servings change reflected on Recipe Detail
- [ ] Sign out works
- [ ] Delete account removes all data

### Push Notifications
- [ ] Push token registered on device
- [ ] Weekly recap notification received (test by triggering manually)

### Error States
- [ ] Turn off network → NetworkBanner appears
- [ ] Simulate Edge Function error → error screen shown, retry works
- [ ] Open a deleted recipe → graceful "not found" state

---

## App Store Preparation (beyond MVP scope but good to note)

- App icon (1024x1024)
- Splash screen
- App Store screenshots (required for submission)
- Privacy policy URL (required — covers camera, location if added, push notifications)
- `NSCameraUsageDescription`, `NSPhotoLibraryUsageDescription` in `app.json` Info.plist entries
