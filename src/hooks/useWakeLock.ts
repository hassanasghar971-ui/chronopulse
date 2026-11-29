import { useCallback, useEffect, useRef, useState } from "react";

export function useWakeLock() {
  const [supported, setSupported] = useState(false);
  const [active, setActive] = useState(false);
  const lock = useRef<WakeLockSentinel | null>(null);
  const wanted = useRef(false);

  useEffect(() => {
    setSupported(typeof navigator !== "undefined" && "wakeLock" in navigator);
  }, []);

  const acquire = useCallback(async () => {
    try {
      const l = await navigator.wakeLock.request("screen");
      lock.current = l;
      setActive(true);
      l.addEventListener("release", () => {
        setActive(false);
        lock.current = null;
      });
    } catch {
      setActive(false);
    }
  }, []);

  const disable = useCallback(async () => {
    wanted.current = false;
    try {
      await lock.current?.release();
    } catch {
      /* ignore */
    }
    lock.current = null;
    setActive(false);
  }, []);

  const enable = useCallback(async () => {
    wanted.current = true;
    await acquire();
  }, [acquire]);

  const toggle = useCallback(() => {
    void (wanted.current ? disable() : enable());
  }, [disable, enable]);

  // Tab hide hone par browser lock release kar deta hai; wapas aane par dobara lo.
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === "visible" && wanted.current && !lock.current) void acquire();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      wanted.current = false;
      lock.current?.release().catch(() => {});
    };
  }, [acquire]);

  return { supported, active, toggle, enable, disable };
}
