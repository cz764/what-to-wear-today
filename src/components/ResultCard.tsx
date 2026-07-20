import type { OutfitCategory, Result } from "../data/types";
import "./ResultCard.css";

const CATEGORY_ICON: Record<OutfitCategory, string> = {
  top: "👕",
  bottom: "👖",
  shoes: "👟",
  outerwear: "🧥",
  accessory: "🎒",
};

interface ResultCardProps {
  result: Result;
  onFavorite?: (result: Result) => void;
}

export function ResultCard({ result, onFavorite }: ResultCardProps) {
  return (
    <article className="result-card">
      <header className="result-card__header">
        <h3 className="result-card__title">{result.title}</h3>
        {onFavorite && (
          <button
            type="button"
            className="result-card__fav"
            aria-label="Save to favorites"
            onClick={() => onFavorite(result)}
          >
            ☆
          </button>
        )}
      </header>

      <p className="result-card__summary">{result.summary}</p>

      <ul className="result-card__items">
        {result.items.map((item, i) => (
          <li key={i} className="result-card__item">
            <span className="result-card__item-icon">
              {CATEGORY_ICON[item.category]}
            </span>
            <span>{item.description}</span>
          </li>
        ))}
      </ul>

      {result.rationale && (
        <p className="result-card__rationale">{result.rationale}</p>
      )}
    </article>
  );
}
