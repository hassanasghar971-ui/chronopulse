import { useCallback, useEffect, useState } from "react";

const KEY = "cp:wake:v1";
export type WakeError = "blocked" | null;

function save(v: boolean) {
  try {
    localStorage.setItem(KEY, v ? "1" : "0");
  } catch {
    /* private mode */
  }
}

/**
 * Smart Screen Wake Lock.
 * - `preferred`: user ne chip on kiya (yaad rehta hai, sab tools mein shared).
 * - `when`: tool active hai? (default true). false => lock release, preference barkarar.
 * - Tab hide hone par browser lock chhod deta hai; visible hote hi hum dobara le lete hain.
 */
export function useWakeLock(opts: { when?: boolean } = {}) {
  const when = opts.when ?? true;
  const [supported, setSupported] = useState(false);
  const [preferred, setPreferred] = useState(false);
  const [active, setActive] = useState(false);
  const [error, setError] = useState<WakeError>(null);

  useEffect(() => {
    setSupported("wakeLock" in navigator);
    try {
      setPreferred(localStorage.getItem(KEY) === "1");
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!supported || !preferred || !when) return;
    let cancelled = false;
    let lock: WakeLockSentinel | null = null;

    const acquire = async () => {
      if (cancelled || lock || document.visibilityState !== "visible") return;
      try {
        const l = await navigator.wakeLock.request("screen");
        if (cancelled) {
          void l.release().catch(() => {});
          return;
        }
        lock = l;
        setActive(true);
        setError(null);
        l.addEventListener("release", () => {
          if (lock === l) lock = null;
          if (!cancelled) setActive(false);
        });
      } catch {
        // Battery saver / permissions policy
        if (!cancelled) {
          setActive(false);
          setError("blocked");
        }
      }
    };

    const onVis = () => {
      if (document.visibilityState === "visible") void acquire();
    };

    document.addEventListener("visibilitychange", onVis);
    void acquire();

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVis);
      const l = lock;
      lock = null;
      if (l) void l.release().catch(() => {});
      setActive(false);
    };
  }, [supported, preferred, when]);

  const set = useCallback((v: boolean) => {
    setPreferred(v);
    setError(null);
    save(v);
  }, []);

  const toggle = useCallback(() => set(!preferred), [set, preferred]);
  const enable = useCallback(() => set(true), [set]);
  const disable = useCallback(() => set(false), [set]);

  return { supported, active, preferred, error, toggle, enable, disable };
}
