/**
 * Core data structures for "What to wear today?"
 *
 * The app has two data flows:
 *  1. The UserForm collects structured context (commute, dress code, style, etc.)
 *  2. The center input turns that context + free text into a prompt, which is
 *     submitted to the API and returns outfit Results.
 */

/* ------------------------------------------------------------------ */
/* Q1. Commute (multi-select, with free-text "other")                 */
/* ------------------------------------------------------------------ */

export type CommuteMode =
  | "bus"
  | "train"
  | "subway"
  | "walk"
  | "drive"
  | "bike"
  | "other";

export const COMMUTE_MODES: CommuteMode[] = [
  "bus",
  "train",
  "subway",
  "walk",
  "drive",
  "bike",
  "other",
];

export interface CommuteSelection {
  modes: CommuteMode[];
  /** Only meaningful when `modes` includes "other". */
  otherText: string;
}

/* ------------------------------------------------------------------ */
/* Q2. Office dress code (single-select)                              */
/* ------------------------------------------------------------------ */

export type DressCode = "casual" | "business-casual" | "formal";

export const DRESS_CODES: { value: DressCode; label: string }[] = [
  { value: "casual", label: "Casual" },
  { value: "business-casual", label: "Business casual" },
  { value: "formal", label: "Formal" },
];

/* ------------------------------------------------------------------ */
/* Q3. Personal style (multi-select of EXACTLY 3, tag style)         */
/* ------------------------------------------------------------------ */

export type StylePreset =
  | "clean"
  | "cozy"
  | "comfort"
  | "put-together"
  | "classic"
  | "feminine"
  | "colorful";

export const STYLE_PRESETS: { value: StylePreset; label: string }[] = [
  { value: "clean", label: "Clean" },
  { value: "cozy", label: "Cozy" },
  { value: "comfort", label: "Comfort" },
  { value: "put-together", label: "Put together" },
  { value: "classic", label: "Classic" },
  { value: "feminine", label: "Feminine" },
  { value: "colorful", label: "Colorful" },
];

export const STYLE_SELECTION_COUNT = 3;

/**
 * The user must pick exactly 3 style words. Each entry is either a preset
 * value (e.g. "classic") or a free-text custom word the user typed in.
 * We keep them as plain strings so the prompt builder can use them directly.
 */
export type PersonalStyle = string[];

/* ------------------------------------------------------------------ */
/* Q4. What do I already have? (its own sub-form)                    */
/* ------------------------------------------------------------------ */

export interface Wardrobe {
  tops: string;
  bottoms: string;
  shoes: string;
}

/* ------------------------------------------------------------------ */
/* Q5. Carrying a laptop / heavy backpack? (binary)                  */
/* ------------------------------------------------------------------ */

export type CarryingHeavyBag = boolean | null;

/* ------------------------------------------------------------------ */
/* Q6. Weather today (single-select, with free-text "other")         */
/* ------------------------------------------------------------------ */

export type WeatherType = "sunny" | "rainy" | "windy" | "cold" | "hot" | "other";

export const WEATHER_TYPES: { value: WeatherType; label: string; icon: string }[] = [
  { value: "sunny", label: "Sunny", icon: "☀️" },
  { value: "rainy", label: "Rainy", icon: "🌧️" },
  { value: "windy", label: "Windy", icon: "💨" },
  { value: "cold", label: "Cold", icon: "🥶" },
  { value: "hot", label: "Hot", icon: "🥵" },
  { value: "other", label: "Other", icon: "✏️" },
];

export interface WeatherSelection {
  type: WeatherType | null;
  /** Only meaningful when `type` is "other". */
  otherText: string;
}

/* ------------------------------------------------------------------ */
/* The full form state                                                */
/* ------------------------------------------------------------------ */

export interface UserFormData {
  commute: CommuteSelection;
  dressCode: DressCode | null;
  personalStyle: PersonalStyle;
  wardrobe: Wardrobe;
  carryingHeavyBag: CarryingHeavyBag;
  weather: WeatherSelection;
}

export const EMPTY_FORM: UserFormData = {
  commute: { modes: [], otherText: "" },
  dressCode: null,
  personalStyle: [],
  wardrobe: { tops: "", bottoms: "", shoes: "" },
  carryingHeavyBag: null,
  weather: { type: null, otherText: "" },
};

/* ------------------------------------------------------------------ */
/* Prompt + Results                                                   */
/* ------------------------------------------------------------------ */

export interface PromptRequest {
  /** The free-text question in the center input. */
  text: string;
  /** Structured context from the UserForm, if the user filled it in. */
  form?: UserFormData;
}

export type OutfitCategory =
  | "top"
  | "bottom"
  | "shoes"
  | "outerwear"
  | "accessory";

export interface OutfitItem {
  category: OutfitCategory;
  /** e.g. "White oxford shirt, sleeves rolled". */
  description: string;
}

export interface Result {
  id: string;
  /** Short name for the look, e.g. "Rainy-day smart casual". */
  title: string;
  /** One-line pitch of the outfit. */
  summary: string;
  items: OutfitItem[];
  /** Optional "why this works" explanation. */
  rationale?: string;
}

/* ------------------------------------------------------------------ */
/* History + Favorites                                                */
/* ------------------------------------------------------------------ */

export interface HistoryEntry {
  id: string;
  /** The prompt text the user submitted. */
  prompt: string;
  /** ISO timestamp. */
  createdAt: string;
  /** The results that were returned for this prompt. */
  results: Result[];
}

export interface FavoriteEntry {
  id: string;
  /** User-facing label for the saved look. */
  title: string;
  /** The saved outfit. */
  result: Result;
  /** ISO timestamp. */
  savedAt: string;
}

/* ------------------------------------------------------------------ */
/* API contract                                                       */
/* ------------------------------------------------------------------ */

export interface WardrobeApi {
  getHistory(): Promise<HistoryEntry[]>;
  getFavorites(): Promise<FavoriteEntry[]>;
  submitPrompt(request: PromptRequest): Promise<Result[]>;
}
