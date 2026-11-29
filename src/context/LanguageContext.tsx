"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { LANG_STORAGE_KEY, dirOf, isLang, type LangCode } from "@/config/languages";
import { en, loaders, translate, type Dict, type TKey } from "@/lib/i18n";

interface Ctx {
  lang: LangCode;
  dir: "ltr" | "rtl";
  setLang: (code: LangCode) => void;
  t: (key: TKey, vars?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<Ctx | null>(null);

function applyLangToDom(code: LangCode) {
  const root = document.documentElement;
  root.lang = code;
  root.dir = dirOf(code);
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<LangCode>("en");
  const [dict, setDict] = useState<Dict>(en as Dict);

  const load = useCallback(async (code: LangCode) => {
    try {
      const mod = await loaders[code]();
      setDict(mod.default);
    } catch {
      setDict(en as Dict); // graceful fallback to English
    }
    setLangState(code);
    applyLangToDom(code);
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (isLang(saved) && saved !== "en") void load(saved);
    } catch {
      /* ignore */
    }
  }, [load]);

  const setLang = useCallback(
    (code: LangCode) => {
      try {
        localStorage.setItem(LANG_STORAGE_KEY, code);
      } catch {
        /* ignore */
      }
      void load(code);
    },
    [load],
  );

  const t = useCallback<Ctx["t"]>((key, vars) => translate(dict, key, vars), [dict]);

  const value = useMemo<Ctx>(() => ({ lang, dir: dirOf(lang), setLang, t }), [lang, setLang, t]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside <LanguageProvider>");
  return ctx;
}
