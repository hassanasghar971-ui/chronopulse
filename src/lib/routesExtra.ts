import { existsSync } from "node:fs";
import path from "node:path";
import { CITIES } from "@/data/cities";

const hasPage = (rel: string) =>
  existsSync(path.join(process.cwd(), "src", "app", rel, "page.tsx"));

const COUNTDOWN_PRESETS = ["new-year", "midnight", "next-hour", "weekend", "end-of-month"];

const PAIRS: [string, string][] = [
  ["karachi", "london"],
  ["karachi", "dubai"],
  ["karachi", "new-york"],
  ["london", "new-york"],
  ["dubai", "london"],
  ["delhi", "london"],
  ["tokyo", "london"],
  ["sydney", "london"],
];

export function extraRoutes(): string[] {
  const out: string[] = [];
  if (hasPage("countdown/[preset]")) {
    for (const p of COUNTDOWN_PRESETS) out.push(`/countdown/${p}`);
  }
  if (hasPage("time-converter/[pair]")) {
    const slugs = new Set(CITIES.map((c) => c.slug));
    for (const [a, b] of PAIRS) {
      if (slugs.has(a) && slugs.has(b)) out.push(`/time-converter/${a}-to-${b}`);
    }
  }
  return out;
}
