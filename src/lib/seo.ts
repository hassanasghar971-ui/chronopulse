import type { Metadata } from "next";
import { siteConfig } from "@/config/siteConfig";

/**
 * One place for per-page metadata: title, description, canonical, self-referencing hreflang
 * (valid because language switching is client-side on the same URL), OpenGraph and Twitter.
 * Pass `canonicalPath` for alias URLs (e.g. /alarm-clock -> "/").
 */
export function buildMetadata(o: {
  title: string;
  description: string;
  path: string;
  canonicalPath?: string;
  keywords?: string[];
}): Metadata {
  const canonical = o.canonicalPath ?? o.path;
  const full = `${o.title} | ${siteConfig.name}`;
  return {
    title: o.title,
    description: o.description,
    keywords: o.keywords,
    alternates: { canonical, languages: { "x-default": canonical, en: canonical } },
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      url: canonical,
      title: full,
      description: o.description,
    },
    twitter: { card: "summary_large_image", title: full, description: o.description },
  };
}
