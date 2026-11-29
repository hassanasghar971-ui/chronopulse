"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Full-screen mode for tool pages. Sets <html data-fs="1"> so header, footer and ad slots
 * (class "chrome-hide") disappear. Falls back to "pseudo" full-screen on iPhone Safari,
 * where the Fullscreen API is unavailable. Press F to toggle.
 */
export function useFullscreen(enableHotkey = true) {
  const [isFs, setIsFs] = useState(false);

  useEffect(() => {
    const onChange = () => {
      const on = !!document.fullscreenElement;
      setIsFs(on);
      document.documentElement.dataset.fs = on ? "1" : "0";
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.documentElement.dataset.fs = "0";
    };
  }, []);

  const toggle = useCallback(async () => {
    const el = document.documentElement;
    if (el.requestFullscreen) {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await el.requestFullscreen();
      } catch {
        /* user gesture required or blocked */
      }
    } else {
      const on = el.dataset.fs !== "1";
      el.dataset.fs = on ? "1" : "0";
      setIsFs(on);
    }
  }, []);

  useEffect(() => {
    if (!enableHotkey) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "f" || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName) || t.isContentEditable)) return;
      e.preventDefault();
      void toggle();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enableHotkey, toggle]);

  return { isFs, toggle };
}
