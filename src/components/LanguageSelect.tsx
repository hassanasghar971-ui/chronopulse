"use client";

import { LANGUAGES, type LangCode } from "@/config/languages";
import { useLanguage } from "@/context/LanguageContext";

export default function LanguageSelect({ className = "" }: { className?: string }) {
  const { lang, setLang, t } = useLanguage();
  return (
    <select
      aria-label={t("settings.language")}
      value={lang}
      onChange={(e) => setLang(e.target.value as LangCode)}
      className={`rounded-lg border border-line bg-elevated px-2.5 py-1.5 text-sm text-ink ${className}`}
    >
      {LANGUAGES.map((l) => (
        <option key={l.code} value={l.code}>
          {l.native}
        </option>
      ))}
    </select>
  );
}
