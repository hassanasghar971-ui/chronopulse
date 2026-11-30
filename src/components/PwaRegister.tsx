"use client";

import { useEffect } from "react";
import { attachInstallCapture } from "@/lib/pwa";

export function PwaRegister() {
  useEffect(() => {
    attachInstallCapture();
    if (!("serviceWorker" in navigator)) return undefined;

    if (process.env.NODE_ENV !== "production") {
      navigator.serviceWorker
        .getRegistrations()
        .then((rs) => rs.forEach((r) => void r.unregister()))
        .catch(() => {});
      if ("caches" in window) {
        caches
          .keys()
          .then((ks) => ks.filter((k) => k.startsWith("cp-")).forEach((k) => void caches.delete(k)))
          .catch(() => {});
      }
      return undefined;
    }

    const register = () => {
      navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
    };
    if (document.readyState === "complete") {
      register();
      return undefined;
    }
    window.addEventListener("load", register, { once: true });
    return () => window.removeEventListener("load", register);
  }, []);

  return null;
}
