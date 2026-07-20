let's start working on a MVP for AI prompt page, instead of generic AI prompt, I'd like it to be specific for user that would ask "What do i wear to work today?" or "What do i wear today?". This project is already setup with React Typescript. The components structure are:

SideBar, a PromptContent. The SideBar will have Favorites section, and History section. PromptContent will have input and submit button in the center of page, a UserForm that consists a form with some preset questions to help generating the input prompts. The
UserForm questions are: 1. I commute to work by(multi select): bus, train, subway, walk, drive, bike, other: type in; 2. My office has dress code(single select): casual, business casual, formal; 3. My three words personal style(multi select of exact 3, tags style
icon): clean, cozy, comfort, put together, classic, feminine, colorful, custom1: type in, custom2: type in, custom3: type in; 4. What do I already have? this will be it's own form, 3 groups: tops, a textarea; bottoms, a text area; shoes, a text area; 5. I am carrying a
laptop or heavy backpack: binary select; 6. What's the weather today(single select): sunny, rainy, windy, cold, hot, other: type in.

The API design are:

- getHistory(): History[]
- getFavorites(): Favorites[]
- submitPrompt(prompt): Result[]

Can you help:

1. finalize the data structure, component API, the low level design
2. Start a page layout
3. create some dummy data

==========

1.  Low-level design

Data structures (src/types.ts) — one source of truth for the whole app:

┌───────────────┬─────────────────────────────┬───────────────────────────────────────────────────┐
│ Concern │ Type │ Notes │
├───────────────┼─────────────────────────────┼───────────────────────────────────────────────────┤
│ Q1 Commute │ CommuteSelection │ modes: CommuteMode[] + otherText │
├───────────────┼─────────────────────────────┼───────────────────────────────────────────────────┤
│ Q2 Dress code │ DressCode | null │ single-select union │
├───────────────┼─────────────────────────────┼───────────────────────────────────────────────────┤
│ Q3 Style │ PersonalStyle = string[] │ exactly 3; presets or custom text share one array │
├───────────────┼─────────────────────────────┼───────────────────────────────────────────────────┤
│ Q4 Wardrobe │ Wardrobe │ { tops, bottoms, shoes } sub-form │
├───────────────┼─────────────────────────────┼───────────────────────────────────────────────────┤
│ Q5 Heavy bag │ boolean | null │ binary, null = unanswered │
├───────────────┼─────────────────────────────┼───────────────────────────────────────────────────┤
│ Q6 Weather │ WeatherSelection │ type + otherText │
├───────────────┼─────────────────────────────┼───────────────────────────────────────────────────┤
│ All answers │ UserFormData │ + EMPTY_FORM initial value │
├───────────────┼─────────────────────────────┼───────────────────────────────────────────────────┤
│ Output │ Result → OutfitItem[] │ categorized items + rationale │
├───────────────┼─────────────────────────────┼───────────────────────────────────────────────────┤
│ Sidebar │ HistoryEntry, FavoriteEntry │ │
└───────────────┴─────────────────────────────┴───────────────────────────────────────────────────┘

Constant arrays (COMMUTE_MODES, STYLE_PRESETS, WEATHER_TYPES, …) drive rendering so the UI and data never drift.

Component API

- SideBar({ favorites, history, onSelectHistory?, onSelectFavorite? })
- PromptContent({ onFavorite? }) — owns input, form state, results, loading
- UserForm({ value, onChange }) — controlled, single UserFormData in/out
- ResultCard({ result, onFavorite? })

API contract (src/api/index.ts) — implements WardrobeApi:
getHistory(): Promise<HistoryEntry[]>
getFavorites(): Promise<FavoriteEntry[]>
submitPrompt(request: PromptRequest): Promise<Result[]>
Made async (real APIs are), with dummy bodies and a // TODO(backend): comment showing the exact fetch to drop in. Components depend only on the interface, so swapping in a real backend touches no component.

2. Page layout

App = flex shell: fixed 260px SideBar (Favorites + History) beside a scrollable PromptContent with a centered hero, textarea + Get outfit button, an Add details toggle revealing the UserForm, and a results grid of ResultCards. Global tokens in index.css with
light/dark support.

3. Dummy data

src/data/dummyData.ts — 3 sample outfit Results (rainy commute, clean classic, cozy cold), 3 history entries, 2 favorites.

A couple of things worth your eye:

- Q3 custom-style inputs use a DOM dataset.prev trick to reconcile a text field against the shared 3-slot array. It works but is a bit clever — if you'd prefer, I can lift custom words into their own customStyles: string[] state for clearer logic.
- submitPrompt currently ignores the request and returns canned looks — intended for the MVP.
