# What to Wear Today — Design: Profile, Onboarding & Wardrobe Memory

Status: **design only** (not yet implemented). Captures the decision to separate
durable user data ("the profile") from per-request context, add an onboarding
flow, and make the LLM "remember" a user's wardrobe.

## Problem

Today all six form questions live in one `UserFormData` blob (`src/data/types.ts`)
that is rebuilt from `EMPTY_FORM` on every page load (`PromptContent.tsx`). But the
questions don't share a lifecycle: a wardrobe is entered once and reused for months,
while the weather changes every visit. Re-asking everything every time is tedious,
and there's no way for the model to "remember" what the user owns.

## Core idea: sort questions by lifecycle

| Lifecycle | Questions | Where it belongs |
|---|---|---|
| **Durable profile** (set once, edit rarely) | Q4 wardrobe, Q3 personal style, Q2 dress code, Q1 commute | Stored, "remembered" |
| **Per-request** (changes every time) | Q6 weather, Q5 heavy bag today, the free-text question | Prompt page only |

Wardrobe is the extreme case (large, stable, tedious to re-enter), but style,
dress code, and commute are *also* profile data. Persist the whole cluster as one
**profile** rather than pulling out only the wardrobe — that's what makes the daily
flow short (2 inputs instead of 6).

## Data model

```ts
// Durable — set at onboarding, edited rarely, "remembered"
interface UserProfile {
  commute: CommuteSelection;
  dressCode: DressCode | null;
  personalStyle: PersonalStyle;
  wardrobe: WardrobeStructured;   // normalized, not raw text
}

// The normalized closet the LLM sees on every request
interface WardrobeStructured {
  items: WardrobeItem[];
  rawText?: string;               // keep the original for re-editing
}
interface WardrobeItem {
  category: "top" | "bottom" | "shoes" | "outerwear" | "accessory";
  description: string;            // "white oxford shirt"
  color?: string;
  formality?: "casual" | "smart" | "formal";
}

// Transient — asked fresh every visit, never stored
interface DailyContext {
  weather: WeatherSelection;
  carryingHeavyBag: CarryingHeavyBag;
}
```

`PromptRequest` becomes `{ text, daily: DailyContext }`. The **server** attaches the
stored `UserProfile`, so the closet never rides in the request payload.

## Screens & flow

```
┌── Landing "/" ──────────────┐
│  hero + "Get started" (new) │
│         "Go to app" (return)│
└──────────┬──────────────────┘
           │ new user
           ▼
┌── Onboarding "/setup" ──────────────────────┐
│  Step 1  Closet  (Q4 -> normalize on save)  │
│  Step 2  Style   (Q1 commute, Q2 code, Q3)  │
│  Save profile ──▶                           │
└──────────┬──────────────────────────────────┘
           ▼
┌── App "/app" ───────────────┐        ┌── "/profile" ──┐
│  question box               │◀──edit─│ same fields,   │
│  + weather + heavy bag (Q5/6)│──────▶│ pre-filled     │
│  ▶ Get outfit               │        └────────────────┘
└─────────────────────────────┘
```

- **Routing gate:** on load, `getProfile()`. Exists → `/app`. Missing → `/` (or `/setup`).
- Returning users get a **2-input** daily page instead of 6 questions — the payoff.
- Onboarding as 2 steps keeps each screen light; the closet step does the real work.
- "Edit profile / My closet" is always reachable from `/app`; it is not a daily wall.

## Making the LLM "remember" the wardrobe

An LLM is stateless between calls — "remembering" = **storing the wardrobe and
injecting it into every outfit request as context.** No persistent-memory system
needed. This is what `buildContextFromForm` already does, except the source becomes
the stored profile instead of the live form.

### Save-time normalization (one LLM call)

Turn messy free text into a clean structured list **once, at save time** — not on
every request, and not as a separate "teach the model" step.

```
User types free text per group (tops/bottoms/shoes)
        │  saveProfile()
        ▼
[LLM call #1 — normalize]  "Convert this closet into structured JSON items"
        │  (schema-constrained -> WardrobeItem[])
        ▼
WardrobeStructured stored in profile (+ rawText kept for editing)
        │
        ▼        (later, every outfit request)
[LLM call #2 — outfit]  question + DailyContext + stored structured closet
```

Guardrails:
- **Store the raw text too.** On re-edit, show `rawText`, not parsed items —
  round-tripping through the LLM on every edit is lossy and annoying.
- **Re-normalize only on change.** Diff the text; skip call #1 when unchanged.
- **Best-effort.** If call #1 fails, fall back to storing raw text and injecting
  it as-is — the app still works, just with messier context.
- **Structured output.** Force JSON matching `WardrobeItem[]` (tool/schema-
  constrained) so you never parse prose.

## API surface (extends `src/api/index.ts`)

```ts
interface WardrobeApi {
  getProfile(): Promise<UserProfile | null>;            // new — drives the routing gate
  saveProfile(p: ProfileInput): Promise<UserProfile>;   // new — runs normalize call #1
  submitPrompt(req: PromptRequest): Promise<Result[]>;  // now merges stored profile
  getHistory(): Promise<HistoryEntry[]>;
  getFavorites(): Promise<FavoriteEntry[]>;
}
```

The current `api/index.ts` isolates every call behind dummies, so these drop in
cleanly — components only see the interface.

## Open decisions

- **Storage:** deferred. Prototype can use `localStorage` behind `getProfile`/
  `saveProfile`; swap for a real backend + accounts later without touching components.
- **Normalization:** **yes** — normalize free-text wardrobe into `WardrobeItem[]`
  on save.

## Why this shape

- **One profile, not one-form-per-question** — grouping the durable fields is what
  shortens the daily flow.
- **The LLM "remembers" by store + inject** — matches how the model actually works.
- **Normalization pays off per-request**, so doing it once at save time is the
  right place for the cost.
