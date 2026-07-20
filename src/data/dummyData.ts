import type { FavoriteEntry, HistoryEntry, Result } from "./types";

/* ------------------------------------------------------------------ */
/* Sample outfit results                                              */
/* ------------------------------------------------------------------ */

export const SAMPLE_RESULTS: Result[] = [
  {
    id: "res-rainy-smart",
    title: "Rainy-day smart casual",
    summary: "Water-friendly layers that still read office-appropriate.",
    items: [
      { category: "top", description: "Navy merino crewneck over a white tee" },
      {
        category: "bottom",
        description: "Dark tapered trousers (quick-drying)",
      },
      { category: "shoes", description: "Water-resistant Chelsea boots" },
      { category: "outerwear", description: "Packable trench in charcoal" },
      {
        category: "accessory",
        description: "Compact umbrella + crossbody bag",
      },
    ],
    rationale:
      "Darker tones hide splashes, the trench blocks wind and rain, and boots keep you dry on the walk from the subway.",
  },
  {
    id: "res-clean-classic",
    title: "Clean & classic desk day",
    summary: "Minimal, put-together, zero fuss for a business-casual office.",
    items: [
      { category: "top", description: "Crisp white oxford shirt" },
      { category: "bottom", description: "Beige chinos, slim fit" },
      { category: "shoes", description: "Brown leather loafers" },
      {
        category: "accessory",
        description: "Slim leather belt to match shoes",
      },
    ],
    rationale:
      "A white-shirt-and-chinos base is the most reliable business-casual formula and pairs with almost anything you own.",
  },
  {
    id: "res-cozy-cold",
    title: "Cozy cold-morning layers",
    summary: "Warm, comfortable, and easy to carry a heavy backpack in.",
    items: [
      { category: "top", description: "Chunky oatmeal knit sweater" },
      { category: "bottom", description: "Fleece-lined dark jeans" },
      { category: "shoes", description: "Waterproof sneakers with wool socks" },
      { category: "outerwear", description: "Padded puffer jacket" },
      { category: "accessory", description: "Beanie + padded-strap backpack" },
    ],
    rationale:
      "Insulating layers handle the cold, and the padded backpack strap keeps a laptop comfortable on a longer commute.",
  },
];

/* ------------------------------------------------------------------ */
/* History                                                            */
/* ------------------------------------------------------------------ */

export const DUMMY_HISTORY: HistoryEntry[] = [
  {
    id: "hist-1",
    prompt: "What do I wear to work today? It's raining and I take the subway.",
    createdAt: "2026-07-10T08:12:00.000Z",
    results: [SAMPLE_RESULTS[0]],
  },
  {
    id: "hist-2",
    prompt: "Business casual outfit that feels clean and classic.",
    createdAt: "2026-07-09T07:45:00.000Z",
    results: [SAMPLE_RESULTS[1]],
  },
  {
    id: "hist-3",
    prompt: "It's cold and I'm biking with a heavy backpack — what do I wear?",
    createdAt: "2026-07-08T07:30:00.000Z",
    results: [SAMPLE_RESULTS[2]],
  },
];

/* ------------------------------------------------------------------ */
/* Favorites                                                          */
/* ------------------------------------------------------------------ */

export const DUMMY_FAVORITES: FavoriteEntry[] = [
  {
    id: "fav-1",
    title: "Go-to rainy commute",
    result: SAMPLE_RESULTS[0],
    savedAt: "2026-07-10T08:15:00.000Z",
  },
  {
    id: "fav-2",
    title: "Reliable desk day",
    result: SAMPLE_RESULTS[1],
    savedAt: "2026-07-09T07:50:00.000Z",
  },
];
