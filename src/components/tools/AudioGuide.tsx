"use client";

import { useLanguage } from "@/context/LanguageContext";
import { useAudioUnlock } from "@/hooks/useAudioUnlock";

export function AudioGuide({ show = true }: { show?: boolean }) {
  const { t } = useLanguage();
  const { blocked, unlock } = useAudioUnlock();
  if (!show || !blocked) return null;

  return (
    <div role="status" className="rounded-lg border border-line bg-elevated p-3 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-ink">{t("audio.blockedTitle")}</span>
        <button type="button" className="btn" onClick={() => void unlock()}>
          {t("audio.enable")}
        </button>
      </div>
      <details className="mt-2 text-muted">
        <summary className="cursor-pointer">{t("audio.why")}</summary>
        <p className="mt-1">{t("audio.blockedText")}</p>
      </details>
    </div>
  );
}
