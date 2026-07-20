import type { FavoriteEntry, HistoryEntry } from "../data/types";
import { formatDate } from "../util";
import "./SideBar.css";

interface SideBarProps {
  favorites: FavoriteEntry[];
  history: HistoryEntry[];
  onSelectHistory?: (entry: HistoryEntry) => void;
  onSelectFavorite?: (entry: FavoriteEntry) => void;
}

export function SideBar({
  favorites,
  history,
  onSelectHistory,
  onSelectFavorite,
}: SideBarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <span className="sidebar__logo" aria-hidden>
          👗
        </span>
        <span className="sidebar__brand-name">What to wear</span>
      </div>

      {/* Favorites */}
      <section className="sidebar__section">
        <h2 className="sidebar__heading">★ Favorites</h2>
        {favorites.length === 0 ? (
          <p className="sidebar__empty">No favorites yet.</p>
        ) : (
          <ul className="sidebar__list">
            {favorites.map((fav) => (
              <li key={fav.id}>
                <button
                  type="button"
                  className="sidebar__item"
                  onClick={() => onSelectFavorite?.(fav)}
                >
                  <span className="sidebar__item-title">{fav.title}</span>
                  <span className="sidebar__item-sub">
                    {fav.result.summary}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* History */}
      <section className="sidebar__section">
        <h2 className="sidebar__heading">🕑 History</h2>
        {history.length === 0 ? (
          <p className="sidebar__empty">No history yet.</p>
        ) : (
          <ul className="sidebar__list">
            {history.map((entry) => (
              <li key={entry.id}>
                <button
                  type="button"
                  className="sidebar__item"
                  onClick={() => onSelectHistory?.(entry)}
                >
                  <span className="sidebar__item-title sidebar__item-title--clamp">
                    {entry.prompt}
                  </span>
                  <span className="sidebar__item-sub">
                    {formatDate(entry.createdAt)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </aside>
  );
}
