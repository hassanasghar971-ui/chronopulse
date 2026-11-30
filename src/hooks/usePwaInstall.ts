import { useEffect, useState, useSyncExternalStore } from "react";
import {
  SERVER_SNAP,
  attachInstallCapture,
  getInstallSnapshot,
  promptInstall,
  subscribeInstall,
} from "@/lib/pwa";

export function usePwaInstall() {
  const snap = useSyncExternalStore(subscribeInstall, getInstallSnapshot, () => SERVER_SNAP);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    attachInstallCapture();
    const ua = navigator.userAgent;
    setIos(/iphone|ipad|ipod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1));
  }, []);

  return {
    canInstall: snap.deferred !== null && !snap.installed,
    installed: snap.installed,
    ios,
    install: promptInstall,
  };
}
