import { useCallback, useEffect, useState } from "react";
import { audioStatus, getCtx, unlockAudio, type AudioStatus } from "@/lib/audio";

export type UnlockStatus = AudioStatus | "unknown";

/**
 * Audio ki asli halat track karta hai (suspended/interrupted => "blocked").
 * Pehle user gesture par khud unlock karta hai; success ke baad listeners hata deta hai.
 */
export function useAudioUnlock() {
  const [status, setStatus] = useState<UnlockStatus>("unknown");

  const refresh = useCallback(() => setStatus(audioStatus()), []);

  const unlock = useCallback(async () => {
    await unlockAudio();
    refresh();
  }, [refresh]);

  useEffect(() => {
    refresh();
    const ctx = getCtx();
    ctx?.addEventListener("statechange", refresh);

    const events = ["pointerdown", "touchend", "click", "keydown"] as const;

    function detach() {
      events.forEach((e) => window.removeEventListener(e, onGesture));
    }
    function onGesture() {
      void unlockAudio().then(() => {
        refresh();
        if (audioStatus() === "running") detach();
      });
    }
    events.forEach((e) => window.addEventListener(e, onGesture, { passive: true }));

    const onVis = () => {
      if (document.visibilityState === "visible") refresh();
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      ctx?.removeEventListener("statechange", refresh);
      document.removeEventListener("visibilitychange", onVis);
      detach();
    };
  }, [refresh]);

  return { status, blocked: status === "blocked", ready: status === "running", unlock };
}
