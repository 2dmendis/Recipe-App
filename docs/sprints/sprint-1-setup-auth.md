# Sprint 1 — Project Setup + Auth + Onboarding

## Goal

Lay the foundation: working Expo project, Supabase backend with full schema, and a complete
auth + onboarding flow. By the end of this sprint, a new user can sign up and reach the main app.

**Prerequisite:** None — this is the first sprint.
**Unlocks:** Sprint 2 (camera + AI) depends on auth being complete.

---

## What to Build

### 1. Expo Project Scaffold

- Init with `npx create-expo-app@latest` using the TypeScript template
- Install and configure:
  - `expo-router` (file-based navigation)
  - `@supabase/supabase-js`
  - `react-native-mmkv` or `expo-secure-store` for token storage
  - `@react-native-google-signin/google-signin`
  - `expo-apple-authentication`
  - `expo-image-picker` (needed for onboarding profile photo)
  - `react-native-safe-area-context`
  - `react-native-reanimated`
- Set up `.env` with Supabase URL and anon key
- Configure `app.json` for iOS bundle identifier

### 2. Supabase Project Setup

- Create Supabase project
- Run all migrations from `docs/architecture.md`:
  - `users`, `recipes`, `collections`, `recipe_collections` tables
  - `pantry_items`, `dietary_preferences`, `follows`, `recipe_ratings` (future tables — schema only)
  - RLS policies on all tables
- Create storage buckets: `recipe-photos`, `avatars`
- Configure Supabase Auth providers: Apple, Google, Phone SMS

### 3. Supabase Client (`lib/supabase.ts`)

- Initialize Supabase client with env vars
- Configure auth storage using `expo-secure-store` (required for React Native)
- Export typed DB client using generated types

### 4. Auth Screens

**`SplashScreen`**
- App logo + loading indicator
- Check for existing Supabase session
- Route to `LoginScreen` if no session
- Route to `OnboardingScreen` if session but no `users` row (new user)
- Route to main app if fully set up

**`LoginScreen`**
- "Sign in with Apple" button (`expo-apple-authentication`)
- "Sign in with Google" button
- "Continue with Phone" button → navigates to `PhoneOTPScreen`
- Branding / app description

**`PhoneOTPScreen`**
- Phone number input (with country code picker)
- "Send Code" → calls `supabase.auth.signInWithOtp({ phone })`
- OTP digit input (6-digit code)
- "Verify" → calls `supabase.auth.verifyOtp(...)`
- Resend code option (with 60s cooldown)

### 5. Onboarding Screens (shown once, required)

Gate: check `localStorage` / `SecureStore` for `onboarding_complete` flag.

**`Onboarding1Welcome`**
- App name + tagline
- Request camera permission using `expo-camera` (`Camera.requestCameraPermissionsAsync()`)
- Request notification permission using `expo-notifications`
- Camera is required — show an explanation if denied, block "Get Started" button
- "Get Started" →

**`Onboarding2Profile`**
- Display name text input (required, min 2 chars)
- Profile photo: "Take a photo" or "Choose from library" via `expo-image-picker`
- Photo uploads to Supabase Storage `avatars/{user_id}/avatar.jpg`
- "Next" →

**`Onboarding3Prefs`**
- Serving size picker: horizontal scroll or +/- stepper (1–8, default: 2)
- "Connect Instacart" button (opens OAuth — can be skipped, handled fully in Sprint 4)
  - In this sprint: button is present but shows "Coming in a future update" or is greyed out
- "Skip for now" link
- "Done" → INSERT row into `public.users`, set `onboarding_complete` flag, navigate to main app

### 6. Main App Shell (tab bar only — tabs are empty placeholders)

- Bottom tab bar with 3 tabs: Scan | Recipes | Profile
- Each tab shows a placeholder screen with the tab name
- Scan tab center position, larger icon

### 7. Auth State Management (`lib/auth.ts` or React Context)

- `useSession()` hook: returns current user + session
- `useUser()` hook: returns `public.users` row for current user
- Auto-refresh tokens
- Sign-out function (used in Sprint 5 settings)

---

## Files to Create

```
app/
  _layout.tsx                  ← Root layout, auth gate
  (auth)/
    _layout.tsx
    login.tsx
    phone-otp.tsx
  (onboarding)/
    _layout.tsx
    welcome.tsx
    profile.tsx
    prefs.tsx
  (app)/
    _layout.tsx                ← Tab bar layout
    scan/index.tsx             ← Placeholder
    recipes/index.tsx          ← Placeholder
    profile/index.tsx          ← Placeholder

lib/
  supabase.ts                  ← Supabase client
  auth.ts                      ← Auth helpers + hooks

components/
  ui/Button.tsx                ← Shared button component
  ui/TextInput.tsx             ← Shared text input

supabase/
  migrations/
    001_initial_schema.sql     ← All tables + RLS policies
```

---

## Status

**Complete.** Phone OTP auth is live. Apple Sign In and Google Sign In are implemented but disabled in the login UI — buttons show as greyed-out "Coming soon" until developer accounts are configured (Apple Developer Program + Google Cloud Console). They will be re-enabled pre-launch.

---

## Test Checklist

- [ ] ~~Apple Sign In~~ — deferred (see Status above)
- [ ] ~~Google Sign In~~ — deferred (see Status above)
- [x] Phone SMS: code sent, OTP verified, session created
- [ ] New user is routed to onboarding; returning user skips onboarding
- [ ] Camera permission blocked → "Get Started" button disabled with explanation
- [ ] Camera permission granted → onboarding proceeds normally
- [ ] Profile photo taken → uploaded to `avatars/{user_id}/avatar.jpg` in Supabase Storage
- [ ] Display name + serving size → saved in `public.users` table
- [ ] After onboarding completes → routes to main app with 3-tab shell
- [ ] Sign out (from placeholder Profile tab) → routes back to `LoginScreen`
- [ ] Re-opening app with existing session → skips login and onboarding, goes to main app
