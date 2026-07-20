import { useState } from "react";
import { api } from "../api";
import { EMPTY_FORM, type Result, type UserFormData } from "../data/types";
import { buildContextFromForm } from "../util";
import { ResultCard } from "./ResultCard";
import { UserForm } from "./UserForm";
import "./PromptContent.css";

interface PromptContentProps {
  onFavorite?: (result: Result) => void;
}

export function PromptContent({ onFavorite }: PromptContentProps) {
  const [text, setText] = useState("");
  const [form, setForm] = useState<UserFormData>(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);

  const canSubmit = text.trim().length > 0 && !loading;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setLoading(true);
    try {
      const context = buildContextFromForm(form);
      const promptText = context ? `${text.trim()}\n\n${context}` : text.trim();
      const res = await api.submitPrompt({ text: promptText, form });
      setResults(res);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="prompt-content">
      <div className="prompt-content__inner">
        <header className="prompt-content__hero">
          <h1 className="prompt-content__title">What do I wear today?</h1>
          <p className="prompt-content__subtitle">
            Ask anything, or fill in a few details to get a tailored outfit.
          </p>
        </header>

        {/* Center input + submit */}
        <div className="prompt-box">
          <textarea
            className="prompt-box__input"
            placeholder="e.g. What do I wear to work today?"
            value={text}
            rows={3}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleSubmit();
            }}
          />
          <div className="prompt-box__actions">
            <button
              type="button"
              className="prompt-box__toggle"
              onClick={() => setShowForm((s) => !s)}
            >
              {showForm ? "Hide details" : "Add details"}
            </button>
            <button
              type="button"
              className="prompt-box__submit"
              disabled={!canSubmit}
              onClick={handleSubmit}
            >
              {loading ? "Thinking…" : "Get outfit"}
            </button>
          </div>
        </div>

        {/* Preset-question form */}
        {showForm && (
          <div className="prompt-content__form">
            <UserForm value={form} onChange={setForm} />
          </div>
        )}

        {/* Results */}
        {results.length > 0 && (
          <section className="prompt-content__results">
            <h2 className="prompt-content__results-title">Suggested looks</h2>
            <div className="prompt-content__results-grid">
              {results.map((r) => (
                <ResultCard key={r.id} result={r} onFavorite={onFavorite} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
