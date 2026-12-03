import { useEffect, useState } from "react";
import api from "../api/Api";

// Select options (élèves, enseignants, concours) are shared by several pages.
// Fetch each list once per session instead of on every page visit.
const cache = new Map();

export const OPTIONS = {
  eleves: "api/eleve/consulterEleves?size=1000",
  enseignants: "api/enseignant?size=1000",
  concours: "api/concour?size=1000",
};

export function invalidateOptions(path) {
  if (path) cache.delete(path);
  else cache.clear();
}

export default function useOptions(path) {
  const [items, setItems] = useState(() => cache.get(path) ?? []);

  useEffect(() => {
    if (cache.has(path)) {
      setItems(cache.get(path));
      return;
    }
    let active = true;
    api
      .get(path)
      .then(({ data }) => {
        const list = data?.content ?? data ?? [];
        cache.set(path, list);
        if (active) setItems(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [path]);

  return items;
}
