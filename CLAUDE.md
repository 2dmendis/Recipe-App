# Recipe App — Claude Context

## What This App Does

A mobile app for people who eat at restaurants and want to recreate dishes at home.
The user photographs a dish, AI identifies it and generates a full recipe with ingredients and steps,
and the app can optionally order all the ingredients via Instacart for home delivery.
Recipes are saved to the user's account for future reference and organized into collections.

Social features (following friends, ratings, video uploads) are planned for a later phase.

## Tech Stack

| Layer | Technology |
|---|---|
| Mobile | React Native + Expo (TypeScript), iOS-first |
| Backend / DB | Supabase (Postgres + Auth + Storage + Edge Functions) |
| AI | OpenAI GPT-4o Vision API (called server-side via Edge Function) |
| Grocery | Instacart Developer API |
| Auth | Supabase Auth — Apple Sign In, Google OAuth, Phone SMS OTP |

## Project Structure (once scaffolded)

```
recipe_app/
├── CLAUDE.md                        ← you are here
├── docs/
│   ├── architecture.md              ← DB schema, flows, Edge Functions (read when needed)
│   └── sprints/
│       ├── sprint-1-setup-auth.md
│       ├── sprint-2-camera-ai.md
│       ├── sprint-3-recipes-collections.md
│       ├── sprint-4-instacart.md
│       ├── sprint-5-profile-settings.md
│       └── sprint-6-polish.md
├── app/                             ← Expo Router screens
├── components/                      ← Shared UI components
├── lib/                             ← Supabase client, API helpers
├── supabase/
│   ├── migrations/                  ← SQL schema files
│   └── functions/                   ← Edge Functions
└── assets/
```

## Sprint Index

| Sprint | Focus | Key Output |
|---|---|---|
| [Sprint 1](docs/sprints/sprint-1-setup-auth.md) | Project scaffold + Auth + Onboarding | Working login, 3-screen onboarding, user row in DB |
| [Sprint 2](docs/sprints/sprint-2-camera-ai.md) | Camera + GPT-4o AI identification | Photo → dish name + recipe JSON, clarifying question flow |
| [Sprint 3](docs/sprints/sprint-3-recipes-collections.md) | Recipe saving + Collections | Saved recipes, collection folders, recipe detail screen |
| [Sprint 4](docs/sprints/sprint-4-instacart.md) | Instacart integration | OAuth, add-to-cart, deep-link to Instacart app |
| [Sprint 5](docs/sprints/sprint-5-profile-settings.md) | Profile + Settings + Notifications | Profile page, settings, weekly push recap |
| [Sprint 6](docs/sprints/sprint-6-polish.md) | Error handling + Polish + QA | Production-ready error states, loading states, E2E test checklist |

## How to Work on a Sprint

When starting a sprint, read the relevant sprint file for full context:
- Screens to build, components to create, backend work, third-party services, and a test checklist
- Also read `docs/architecture.md` for the DB schema and full flow diagrams

## Environment Variables (never commit these)

```
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=        # Edge Functions only
OPENAI_API_KEY=                   # Edge Functions only
INSTACART_CLIENT_ID=
INSTACART_CLIENT_SECRET=
```

## App Name

TBD — to be brainstormed before launch. Working title: "RecipeSnap".

## Current Status

Sprint 1 complete. Sprint 2 complete.

**Sprint 2 note:** `OPENAI_API_KEY` must be set as a Supabase secret for the `identify-dish` Edge Function to work. Deploy with: `supabase secrets set OPENAI_API_KEY=sk-...`

**Auth note:** Apple Sign In and Google Sign In are implemented but disabled in the login UI pending developer account setup (Apple Developer Program + Google Cloud Console OAuth credentials). Phone OTP is the active auth method. Both social auth methods will be re-enabled before MVP launch — imports and SDK config are preserved in `app/(auth)/login.tsx`.
