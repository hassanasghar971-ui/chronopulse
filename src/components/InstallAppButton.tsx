"use client";

import { useLanguage } from "@/context/LanguageContext";
import { usePwaInstall } from "@/hooks/usePwaInstall";

export function InstallAppButton() {
  const { t } = useLanguage();
  const { canInstall, installed, ios, install } = usePwaInstall();

  if (installed || (!canInstall && !ios)) return null;

  return (
    <section className="card p-5" aria-labelledby="pwa-h">
      <h2 id="pwa-h" className="text-lg font-semibold text-ink">
        {t("pwa.title")}
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-muted">{t("pwa.about")}</p>
      <div className="mt-4">
        {canInstall ? (
          <button type="button" className="btn btn-primary" onClick={() => void install()}>
            {t("pwa.install")}
          </button>
        ) : (
          <p className="text-sm text-ink">{t("pwa.iosHint")}</p>
        )}
      </div>
    </section>
  );
}
