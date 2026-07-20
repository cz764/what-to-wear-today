import {
  COMMUTE_MODES,
  DRESS_CODES,
  STYLE_PRESETS,
  STYLE_SELECTION_COUNT,
  WEATHER_TYPES,
  type CommuteMode,
  type DressCode,
  type UserFormData,
  type WeatherType,
} from "../data/types";
import "./UserForm.css";

interface UserFormProps {
  value: UserFormData;
  onChange: (next: UserFormData) => void;
}

/** Number of free-text custom style slots (Q3). */
const CUSTOM_STYLE_SLOTS = 3;

export function UserForm({ value, onChange }: UserFormProps) {
  /** Shallow-merge a patch into the form value. */
  const patch = (part: Partial<UserFormData>) =>
    onChange({ ...value, ...part });

  /* ---- Q1. Commute (multi-select) ---- */
  const toggleCommute = (mode: CommuteMode) => {
    const modes = value.commute.modes.includes(mode)
      ? value.commute.modes.filter((m) => m !== mode)
      : [...value.commute.modes, mode];
    patch({ commute: { ...value.commute, modes } });
  };

  /* ---- Q3. Personal style (exactly 3) ---- */
  const styleCount = value.personalStyle.length;
  const isStyleSelected = (word: string) => value.personalStyle.includes(word);
  const toggleStyle = (word: string) => {
    if (isStyleSelected(word)) {
      patch({ personalStyle: value.personalStyle.filter((w) => w !== word) });
    } else if (styleCount < STYLE_SELECTION_COUNT) {
      patch({ personalStyle: [...value.personalStyle, word] });
    }
  };

  /* ---- Q6. Weather (single-select) ---- */
  const selectWeather = (type: WeatherType) =>
    patch({ weather: { ...value.weather, type } });

  return (
    <div className="user-form">
      {/* Q1 — Commute */}
      <fieldset className="uf-question">
        <legend className="uf-question__label">I commute to work by</legend>
        <div className="uf-tags">
          {COMMUTE_MODES.map((mode) => (
            <button
              key={mode}
              type="button"
              className={`uf-tag ${
                value.commute.modes.includes(mode) ? "uf-tag--on" : ""
              }`}
              onClick={() => toggleCommute(mode)}
            >
              {mode}
            </button>
          ))}
        </div>
        {value.commute.modes.includes("other") && (
          <input
            className="uf-input"
            placeholder="Other commute…"
            value={value.commute.otherText}
            onChange={(e) =>
              patch({
                commute: { ...value.commute, otherText: e.target.value },
              })
            }
          />
        )}
      </fieldset>

      {/* Q2 — Dress code */}
      <fieldset className="uf-question">
        <legend className="uf-question__label">My office dress code</legend>
        <div className="uf-tags">
          {DRESS_CODES.map((dc) => (
            <button
              key={dc.value}
              type="button"
              className={`uf-tag ${
                value.dressCode === dc.value ? "uf-tag--on" : ""
              }`}
              onClick={() => patch({ dressCode: dc.value as DressCode })}
            >
              {dc.label}
            </button>
          ))}
        </div>
      </fieldset>

      {/* Q3 — Personal style */}
      <fieldset className="uf-question">
        <legend className="uf-question__label">
          My three words of personal style
          <span className="uf-counter">
            {styleCount}/{STYLE_SELECTION_COUNT}
          </span>
        </legend>
        <div className="uf-tags">
          {STYLE_PRESETS.map((s) => {
            const on = isStyleSelected(s.value);
            const full = styleCount >= STYLE_SELECTION_COUNT;
            return (
              <button
                key={s.value}
                type="button"
                className={`uf-tag uf-tag--pill ${on ? "uf-tag--on" : ""}`}
                disabled={!on && full}
                onClick={() => toggleStyle(s.value)}
              >
                # {s.label}
              </button>
            );
          })}
        </div>
        <div className="uf-custom-styles">
          {Array.from({ length: CUSTOM_STYLE_SLOTS }).map((_, i) => (
            <input
              key={i}
              className="uf-input uf-input--sm"
              placeholder={`Custom ${i + 1}`}
              onChange={(e) => {
                // Custom words are stored directly in personalStyle. We track
                // this slot's previous value via a data attribute on the node.
                const el = e.target as HTMLInputElement & {
                  dataset: DOMStringMap;
                };
                const prev = el.dataset.prev ?? "";
                const next = e.target.value.trim();
                let list = value.personalStyle.filter((w) => w !== prev);
                if (next && list.length < STYLE_SELECTION_COUNT) {
                  list = [...list, next];
                }
                el.dataset.prev = next;
                patch({ personalStyle: list });
              }}
            />
          ))}
        </div>
      </fieldset>

      {/* Q4 — What do I already have? */}
      <fieldset className="uf-question">
        <legend className="uf-question__label">What do I already have?</legend>
        <div className="uf-wardrobe">
          {(["tops", "bottoms", "shoes"] as const).map((group) => (
            <label key={group} className="uf-wardrobe__group">
              <span className="uf-wardrobe__title">{group}</span>
              <textarea
                className="uf-textarea"
                placeholder={`List your ${group}…`}
                value={value.wardrobe[group]}
                onChange={(e) =>
                  patch({
                    wardrobe: { ...value.wardrobe, [group]: e.target.value },
                  })
                }
              />
            </label>
          ))}
        </div>
      </fieldset>

      {/* Q5 — Carrying heavy bag */}
      <fieldset className="uf-question">
        <legend className="uf-question__label">
          I'm carrying a laptop or heavy backpack
        </legend>
        <div className="uf-tags">
          {[
            { label: "Yes", val: true },
            { label: "No", val: false },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              className={`uf-tag ${
                value.carryingHeavyBag === opt.val ? "uf-tag--on" : ""
              }`}
              onClick={() => patch({ carryingHeavyBag: opt.val })}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </fieldset>

      {/* Q6 — Weather */}
      <fieldset className="uf-question">
        <legend className="uf-question__label">
          What's the weather today?
        </legend>
        <div className="uf-tags">
          {WEATHER_TYPES.map((w) => (
            <button
              key={w.value}
              type="button"
              className={`uf-tag ${
                value.weather.type === w.value ? "uf-tag--on" : ""
              }`}
              onClick={() => selectWeather(w.value)}
            >
              <span aria-hidden>{w.icon}</span> {w.label}
            </button>
          ))}
        </div>
        {value.weather.type === "other" && (
          <input
            className="uf-input"
            placeholder="Describe the weather…"
            value={value.weather.otherText}
            onChange={(e) =>
              patch({
                weather: { ...value.weather, otherText: e.target.value },
              })
            }
          />
        )}
      </fieldset>
    </div>
  );
}
