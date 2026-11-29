"use client";

import { useEffect, useRef } from "react";
import { siteConfig } from "@/config/siteConfig";

/** Shows live time/countdown in the browser tab title and restores the page title on leave. */
export function useLiveTitle(text: string | null) {
  const original = useRef("");
  const last = useRef("");

  useEffect(() => {
    original.current = document.title;
    return () => {
      // Only restore if nobody (e.g. the next route) changed the title meanwhile.
      if (last.current && document.title === last.current) document.title = original.current;
    };
  }, []);

  useEffect(() => {
    if (!text) return;
    last.current = `${text} | ${siteConfig.name}`;
    document.title = last.current;
  }, [text]);
}
