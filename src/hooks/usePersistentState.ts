import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";

/**
 * localStorage-backed state. Hydration-safe: pehle `initial`, mount ke baad load.
 * `ready` true hone ke baad hi saved data par bharosa karo.
 */
export function usePersistentState<T>(
  key: string,
  initial: T,
  sanitize?: (raw: unknown) => T | null
): [T, Dispatch<SetStateAction<T>>, boolean] {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  const san = useRef(sanitize);
  useEffect(() => {
    san.current = sanitize;
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        const parsed: unknown = JSON.parse(raw);
        const v = san.current ? san.current(parsed) : (parsed as T);
        if (v !== null) setValue(v);
      }
    } catch {
      /* corrupted JSON: ignore */
    }
    setReady(true);
  }, [key]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* quota / private mode */
    }
  }, [key, value, ready]);

  return [value, setValue, ready];
}
