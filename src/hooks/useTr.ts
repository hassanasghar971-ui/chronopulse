"use client";

import { useLanguage } from "@/context/LanguageContext";

/**
 * Loose translator: t() ki key type strict hai (en.json keys),
 * isliye yahan plain string key + English fallback milta hai.
 */
export function useTr() {
  const { t } = useLanguage();
  const loose = t as unknown as (key: string) => string;
  return (key: string, fallback: string): string => {
    const v = loose(key);
    return v && v !== key ? v : fallback;
  };
}

export default useTr;
