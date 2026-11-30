import { useCallback, useMemo } from "react";
import { usePersistentState } from "./usePersistentState";

function sanitizeList(max: number) {
  return (raw: unknown): string[] | null => {
    if (!Array.isArray(raw)) return null;
    const ids = raw.filter((x): x is string => typeof x === "string" && x.length > 0 && x.length < 80);
    return Array.from(new Set(ids)).slice(0, max);
  };
}

/** Pinned items (localStorage). Naya pin sabse upar. */
export function useFavorites(key: string, max = 12) {
  const [items, setItems, ready] = usePersistentState<string[]>(key, [], sanitizeList(max));

  const set = useMemo(() => new Set(items), [items]);
  const has = useCallback((id: string) => set.has(id), [set]);

  const add = useCallback(
    (id: string) => setItems((p) => (p.includes(id) ? p : [id, ...p].slice(0, max))),
    [setItems, max]
  );
  const remove = useCallback((id: string) => setItems((p) => p.filter((x) => x !== id)), [setItems]);
  const toggle = useCallback(
    (id: string) => setItems((p) => (p.includes(id) ? p.filter((x) => x !== id) : [id, ...p].slice(0, max))),
    [setItems, max]
  );
  const clear = useCallback(() => setItems([]), [setItems]);

  return { items, ready, has, add, remove, toggle, clear };
}
