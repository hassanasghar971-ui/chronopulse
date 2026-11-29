import { useEffect, useRef } from "react";

type Handler = (e: KeyboardEvent) => void;

function typing(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
}

/** Keys: " " for Space, otherwise lowercase letter. Inputs ke andar ignore. */
export function useHotkeys(map: Record<string, Handler>, enabled = true) {
  const ref = useRef(map);
  useEffect(() => {
    ref.current = map;
  });

  useEffect(() => {
    if (!enabled) return;
    const keyOf = (e: KeyboardEvent) => (e.key === " " ? " " : e.key.toLowerCase());

    const down = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const fn = ref.current[keyOf(e)];
      if (!fn || typing(e.target)) return;
      e.preventDefault();
      if (!e.repeat) fn(e);
    };
    // Firefox: focused button par Space keyup se click hota hai; use rokna zaroori hai.
    const up = (e: KeyboardEvent) => {
      if (e.key === " " && ref.current[" "] && !typing(e.target)) e.preventDefault();
    };

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [enabled]);
}
