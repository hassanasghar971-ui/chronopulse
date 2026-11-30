"use client";

import { useLanguage } from "@/context/LanguageContext";

export function BackgroundTip() {
  const { t } = useLanguage();
  return (
    <details className="card p-4 text-sm">
      <summary className="cursor-pointer font-medium text-ink">{t("bg.title")}</summary>
      <p className="mt-3 text-muted">{t("bg.intro")}</p>
      <ul className="mt-3 list-disc space-y-1 ps-5 text-muted">
        <li>{t("bg.tip1")}</li>
        <li>{t("bg.tip2")}</li>
        <li>{t("bg.tip3")}</li>
        <li>{t("bg.tip4")}</li>
      </ul>
      <p className="mt-3 text-muted">{t("bg.pwa")}</p>
    </details>
  );
}
