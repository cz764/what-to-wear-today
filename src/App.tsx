import { useEffect, useState } from "react";
import { api } from "./api";
import { PromptContent } from "./components/PromptContent";
import { SideBar } from "./components/SideBar";
import type { FavoriteEntry, HistoryEntry } from "./data/types";
import "./App.css";

function App() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [favorites, setFavorites] = useState<FavoriteEntry[]>([]);

  useEffect(() => {
    api.getHistory().then(setHistory);
    api.getFavorites().then(setFavorites);
  }, []);

  return (
    <div className="app">
      <SideBar favorites={favorites} history={history} />
      <PromptContent />
    </div>
  );
}

export default App;
