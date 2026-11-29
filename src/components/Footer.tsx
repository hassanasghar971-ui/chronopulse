"use client";

import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";
import { legalNav, siteConfig, toolNav } from "@/config/siteConfig";
import { useLanguage } from "@/context/LanguageContext";

export default function Footer() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();

  // The CookieConsent component (Phase 5) listens for this event.
  const openPrivacy = () => window.dispatchEvent(new CustomEvent("cp:open-cookie-settings"));

  return (
    <footer className="chrome-hide mt-16 border-t border-line bg-surface/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <BrandLogo />
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">{siteConfig.description}</p>
          <a href={`mailto:${siteConfig.contact.email}`} className="mt-3 inline-block text-sm text-accent hover:underline">
            {siteConfig.contact.email}
          </a>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-ink">{t("footer.tools")}</h2>
          <ul className="space-y-2 text-sm">
            {toolNav.map((i) => (
              <li key={i.href}>
                <Link href={i.href} className="text-muted hover:text-accent">{t(i.labelKey)}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-ink">{t("footer.legal")}</h2>
          <ul className="space-y-2 text-sm">
            {legalNav.map((i) => (
              <li key={i.href}>
                <Link href={i.href} className="text-muted hover:text-accent">{t(i.labelKey)}</Link>
              </li>
            ))}
            <li>
              <button type="button" onClick={openPrivacy} className="text-left text-muted hover:text-accent">
                {t("footer.manageCookies")}
              </button>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line py-4 text-center text-xs text-muted">
        © {year} {siteConfig.name} · {siteConfig.founder} · {t("footer.rights")}
      </div>
    </footer>
  );
}
