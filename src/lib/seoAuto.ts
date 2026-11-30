import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

const TITLE_MAX = 60;
const DESC_MAX = 160;

export function clip(text: string, max: number): string {
  const s = text.replace(/\s+/g, " ").trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  const sp = cut.lastIndexOf(" ");
  const base = sp > max * 0.6 ? cut.slice(0, sp) : cut;
  return `${base.replace(/[\s,;:.\-–]+$/, "")}…`;
}

export function uniqueKeywords(list: string[], max = 10): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const k of list) {
    const v = k.trim().toLowerCase();
    if (v && !seen.has(v)) {
      seen.add(v);
      out.push(v);
    }
  }
  return out.slice(0, max);
}

export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

type Spec = {
  title: string;
  description: string;
  path: string;
  canonicalPath?: string;
  keywords?: string[];
  noindex?: boolean;
};

export function autoMetadata(spec: Spec): Metadata {
  const meta = buildMetadata({
    title: clip(spec.title, TITLE_MAX),
    description: clip(spec.description, DESC_MAX),
    path: spec.path,
    canonicalPath: spec.canonicalPath,
    keywords: spec.keywords ? uniqueKeywords(spec.keywords) : undefined,
  });
  return spec.noindex ? { ...meta, robots: { index: false, follow: true } } : meta;
}
