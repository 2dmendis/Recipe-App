# Sprint 2 — Camera + AI Identification

## Goal

Build the core scanning flow: user takes a photo, GPT-4o identifies the dish, and the app returns
a full recipe. Includes the clarifying question flow for uncertain or failed identifications.
No saving yet — that comes in Sprint 3.

**Prerequisite:** Sprint 1 complete (auth + main app shell in place).
**Unlocks:** Sprint 3 (recipe saving) depends on this flow producing a recipe object.

---

## What to Build

### 1. Supabase Edge Function: `identify-dish`

**Location:** `supabase/functions/identify-dish/index.ts`

**Request body:**
```ts
{
  image: string;          // base64-encoded image OR Supabase Storage URL
  clues?: {
    dish_name?: string;
    cuisine?: string;
    ingredients?: string;
  };
}
```

**Response body:**
```ts
{
  dish_name: string;
  cuisine_type: string;
  confidence: number;     // 0.0–1.0
  ingredients: Array<{ name: string; quantity: number; unit: string }>;
  steps: Array<{ step_number: number; instruction: string }>;
}
```

**Logic:**
- Build prompt based on whether `clues` are present (see `docs/architecture.md` for exact prompts)
- Call `openai.chat.completions.create` with `gpt-4o` model, image in `content` array
- Parse and return the JSON response
- If OpenAI returns invalid JSON or an error, return HTTP 422 with a descriptive message

**Environment variables needed in Edge Function:**
- `OPENAI_API_KEY`

### 2. Camera Screen (`app/(app)/scan/index.tsx`)

Replace the Sprint 1 placeholder.

- Full-screen camera viewfinder using `expo-camera`
- Large circular capture button at bottom center
- "Upload from gallery" icon button (top right) using `expo-image-picker`
- Camera flip button (front/back toggle)
- On capture or gallery selection:
  - Compress image to max 1MB (use `expo-image-manipulator`)
  - Convert to base64
  - Navigate to `IdentifyingScreen`, passing the base64 image

### 3. Identifying Screen (`app/(app)/scan/identifying.tsx`)

- Show a blurred/dimmed version of the captured photo as background
- Animated loading indicator ("Identifying your dish...")
- Calls `identify-dish` Edge Function with the image
- On success → navigate to `AIResultScreen` with result
- On error → show error message with "Try again" button back to camera

### 4. AI Result Screen (`app/(app)/scan/result.tsx`)

Displays the AI's best guess and lets the user confirm or reject.

**Layout:**
```
[ Photo thumbnail — top ]
[ Dish Name — large text ]
[ Cuisine tag chip ]  [ Confidence badge: High / Medium / Low ]

[ Recipe preview — collapsed card ]
  Tap to expand: shows first 3 ingredients + "See full recipe"

[ "Looks right ✓" button ]
[ "Not quite right" link ]
```

- Confidence badge color: green (>0.8), yellow (0.5–0.8), red (<0.5)
- "Looks right" → navigate to `RecipeForkScreen` (Sprint 3 — placeholder for now)
- "Not quite right" → navigate to `ClarifyQuestionScreen` with `round=1`

### 5. Clarifying Question Screen (`app/(app)/scan/clarify.tsx`)

Handles up to 3 rounds of clarifying questions. Receives `round` (1–3) and accumulated clues.

**Round 1:** "What's the name of the dish?"
- Text input, "Try again" button
- On submit: re-call `identify-dish` with photo + `clues.dish_name`
- On new result → navigate to new `AIResultScreen`
- "Not quite right" again → go to Round 2

**Round 2:** "What type of cuisine is it?"
- Text input + preset chips: Italian / Asian / Mexican / American / Middle Eastern / Other
- On submit: re-call with photo + dish name + `clues.cuisine`

**Round 3:** "What ingredients can you see?"
- Free-form text input, placeholder: "e.g. rice, shrimp, coconut milk"
- On submit: re-call with all clues

**After Round 3 still fails (or user taps "Still not right"):**
- Show message: "We're having trouble with this one."
- Two options: "Enter dish details manually" (text form) or "Retake photo"
- Manual form: dish name (required), cuisine (optional), ingredients list (optional)
- If manually entered → construct a minimal recipe object with `confidence: 0` and no steps
  (user can still save it; the AI will not have generated steps)

### 6. Shared Recipe Object Type (`lib/types.ts`)

Define the canonical `RecipeCandidate` type used throughout the scan flow:

```ts
export type RecipeCandidate = {
  dish_name: string;
  cuisine_type: string;
  confidence: number;
  ingredients: Array<{ name: string; quantity: number; unit: string }>;
  steps: Array<{ step_number: number; instruction: string }>;
  photo_base64: string;   // carried through the flow for upload in Sprint 3
};
```

---

## Files to Create / Modify

```
supabase/
  functions/
    identify-dish/
      index.ts

app/(app)/scan/
  index.tsx          ← Camera screen (replaces Sprint 1 placeholder)
  identifying.tsx    ← Loading screen
  result.tsx         ← AI result + confirm/reject
  clarify.tsx        ← Clarifying questions (3 rounds)

lib/
  types.ts           ← RecipeCandidate and other shared types
  api.ts             ← identifyDish(image, clues?) helper that calls the Edge Function

components/
  scan/
    ConfidenceBadge.tsx    ← "High / Medium / Low" colored chip
    RecipePreviewCard.tsx  ← Collapsed preview on result screen
```

---

## Test Checklist

- [ ] Camera opens on Scan tab, photo can be captured
- [ ] Gallery upload works, image is compressed before sending
- [ ] `identify-dish` Edge Function returns valid JSON for a clear food photo
- [ ] AI Result screen shows dish name, cuisine, correct confidence badge color
- [ ] "Not quite right" → Round 1 question appears with text input
- [ ] Round 1 answer re-calls Edge Function and shows new result
- [ ] Round 2 and Round 3 questions appear sequentially
- [ ] After Round 3 failure → manual entry form appears
- [ ] Manual entry produces a `RecipeCandidate` object with `confidence: 0`
- [ ] Edge Function error (e.g. bad network) → error screen with retry option
- [ ] "Looks right" navigates to a placeholder (Sprint 3 will wire this up)
