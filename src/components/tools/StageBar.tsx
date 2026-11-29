"use client";

import { useLanguage } from "@/context/LanguageContext";

type Wake = { supported: boolean; active: boolean; toggle: () => void };

export function StageBar({ isFs, onFs, wake }: { isFs: boolean; onFs: () => void; wake: Wake }) {
  const { t } = useLanguage();
  return (
    <div className="flex flex-wrap justify-end gap-2">
      {wake.supported && (
        <button type="button" className="chip" aria-pressed={wake.active} onClick={wake.toggle}>
          {wake.active ? t("tool.awakeOn") : t("tool.keepAwake")}
        </button>
      )}
      <button type="button" className="chip" aria-pressed={isFs} onClick={onFs}>
        {isFs ? t("tool.exitFullscreen") : t("tool.fullscreen")}
      </button>
    </div>
  );
}
