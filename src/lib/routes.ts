// SERVER-ONLY: node:fs use karta hai. Sirf sitemap.ts / robots.ts import karein (client component mein nahi).
import { existsSync } from "node:fs";
import { join } from "node:path";
import { siteConfig } from "@/config/siteConfig";
import { CITIES } from "@/data/cities";
import { ALARM_PRESETS, TIMER_DURATIONS, timerSlug } from "@/lib/toolUtils";

export type Freq = "daily" | "weekly" | "monthly" | "yearly";
export type RouteEntry = { path: string; priority: number; changeFrequency: Freq; verify?: boolean };

const TOOLS: RouteEntry[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/what-time-is-it", priority: 0.9, changeFrequency: "weekly" },
  { path: "/time", priority: 0.8, changeFrequency: "weekly" },
  { path: "/timer", priority: 0.9, changeFrequency: "weekly" },
  { path: "/stopwatch", priority: 0.9, changeFrequency: "weekly" },
  { path: "/clock", priority: 0.9, changeFrequency: "weekly" },
  { path: "/countdown", priority: 0.8, changeFrequency: "weekly" },
  { path: "/map", priority: 0.8, changeFrequency: "weekly" },
  { path: "/pomodoro", priority: 0.8, changeFrequency: "weekly" },
  { path: "/time-converter", priority: 0.8, changeFrequency: "weekly" },
].map((r) => ({ ...r, changeFrequency: r.changeFrequency as Freq, verify: true }));

const LEGAL: RouteEntry[] = [
  { path: "/about", priority: 0.4, changeFrequency: "yearly" },
  { path: "/contact", priority: 0.4, changeFrequency: "yearly" },
  { path: "/privacy-policy", priority: 0.3, changeFrequency: "yearly" },
  { path: "/terms-of-service", priority: 0.3, changeFrequency: "yearly" },
  { path: "/cookie-policy", priority: 0.3, changeFrequency: "yearly" },
  { path: "/disclaimer", priority: 0.3, changeFrequency: "yearly" },
].map((r) => ({ ...r, changeFrequency: r.changeFrequency as Freq, verify: true }));

/** Naya route family? Bas yahan ek line add karo; sitemap khud update ho jayega. */
const SOURCES: Array<() => RouteEntry[]> = [
  () => TOOLS,
  () => LEGAL,
  () => CITIES.map((c) => ({ path: `/time/${c.slug}`, priority: 0.6, changeFrequency: "monthly" as Freq })),
  () => ALARM_PRESETS.map((p) => ({ path: `/alarm/${p.slug}`, priority: 0.6, changeFrequency: "monthly" as Freq })),
  () => TIMER_DURATIONS.map((s) => ({ path: `/timer/${timerSlug(s)}`, priority: 0.6, changeFrequency: "monthly" as Freq })),
  // Part 2/3: countdown presets, zone/converter pages yahan add honge.
];

const APP_DIR = join(process.cwd(), "src", "app");

function pageExists(path: string): boolean {
  const dir = path === "/" ? APP_DIR : join(APP_DIR, ...path.split("/").filter(Boolean));
  return ["tsx", "ts", "jsx", "js", "mdx"].some((ext) => existsSync(join(dir, `page.${ext}`)));
}

export function absoluteUrl(path: string): string {
  const base = siteConfig.url.replace(/\/$/, "");
  return path === "/" ? `${base}/` : `${base}${path}`;
}

export function getSitemapRoutes(): RouteEntry[] {
  const canVerify = existsSync(APP_DIR);
  const seen = new Set<string>();
  const out: RouteEntry[] = [];
  for (const source of SOURCES) {
    for (const r of source()) {
      if (seen.has(r.path)) continue;
      if (r.verify && canVerify && !pageExists(r.path)) continue; // abhi bana nahi => sitemap mein nahi
      seen.add(r.path);
      out.push(r);
    }
  }
  return out;
}
