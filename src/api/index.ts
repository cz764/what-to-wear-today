import type {
  FavoriteEntry,
  HistoryEntry,
  PromptRequest,
  Result,
  WardrobeApi,
} from "../data/types";
import {
  DUMMY_FAVORITES,
  DUMMY_HISTORY,
  SAMPLE_RESULTS,
} from "../data/dummyData";

/** Simulate network latency so loading states are exercisable. */
function delay<T>(value: T, ms = 500): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

/**
 * App-wide API. The component tree only depends on the `WardrobeApi` shape,
 * so the dummy bodies below can be replaced one by one with real backend
 * calls without touching any component.
 */
export const api: WardrobeApi = {
  getHistory(): Promise<HistoryEntry[]> {
    // TODO(backend): GET /history — replace with a real fetch, e.g.
    //   return fetch("/api/history").then((r) => r.json());
    return delay(DUMMY_HISTORY);
  },

  getFavorites(): Promise<FavoriteEntry[]> {
    // TODO(backend): GET /favorites — replace with a real fetch, e.g.
    //   return fetch("/api/favorites").then((r) => r.json());
    return delay(DUMMY_FAVORITES);
  },

  submitPrompt(_request: PromptRequest): Promise<Result[]> {
    // TODO(backend): POST /prompt — send `_request.text` + `_request.form`
    // to the model and return the generated looks, e.g.
    //   return fetch("/api/prompt", {
    //     method: "POST",
    //     headers: { "Content-Type": "application/json" },
    //     body: JSON.stringify(_request),
    //   }).then((r) => r.json());
    return delay(SAMPLE_RESULTS, 900);
  },
};
