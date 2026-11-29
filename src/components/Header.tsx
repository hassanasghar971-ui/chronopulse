"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import BrandLogo from "@/components/BrandLogo";
import LanguageSelect from "@/components/LanguageSelect";
import { GearIcon } from "@/components/ui/Icons";
import { toolNav } from "@/config/siteConfig";
import { useLanguage } from "@/context/LanguageContext";
import { useSettings } from "@/context/SettingsContext";

export default function Header() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const { openDrawer } = useSettings();

  const isActive = (href: string, match: readonly string[]) => {
    if (href === "/") return pathname === "/" || match.some((m) => pathname === m || pathname.startsWith(m + "/"));
    return pathname === href || pathname.startsWith(href + "/") || match.some((m) => pathname.startsWith(m));
  };

  return (
    <header className="chrome-hide sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5">
        <Link href="/" aria-label="Home" className="shrink-0">
          <BrandLogo />
        </Link>
        <div className="flex items-center gap-2">
          <LanguageSelect className="hidden sm:block" />
          <button
            type="button"
            onClick={openDrawer}
            className="inline-flex items-center gap-2 rounded-lg border border-line bg-elevated px-3 py-1.5 text-sm font-medium text-ink hover:border-accent"
          >
            <GearIcon />
            <span className="hidden sm:inline">{t("settings.title")}</span>
          </button>
        </div>
      </div>
      <nav aria-label="Tools" className="mx-auto max-w-6xl overflow-x-auto px-4 pb-2.5 [scrollbar-width:none]">
        <ul className="flex w-max gap-1.5">
          {toolNav.map((item) => {
            const active = isActive(item.href, item.match);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`block whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "border-accent bg-accent/15 text-accent"
                      : "border-transparent text-muted hover:border-line hover:text-ink"
                  }`}
                >
                  {t(item.labelKey)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
