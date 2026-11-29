import en from "@/locales/en.json";
import type { LangCode } from "@/config/languages";

export type TKey = keyof typeof en;
export type Dict = Partial<Record<TKey, string>>;
export { en };

/** Each non-English dictionary is code-split and loaded only when selected. */
export const loaders: Record<LangCode, () => Promise<{ default: Dict }>> = {
  en: async () => ({ default: en as Dict }),
  ur: () => import("@/locales/ur.json"),
  ar: () => import("@/locales/ar.json"),
  es: () => import("@/locales/es.json"),
  hi: () => import("@/locales/hi.json"),
  fr: () => import("@/locales/fr.json"),
  pt: () => import("@/locales/pt.json"),
  bn: () => import("@/locales/bn.json"),
  zh: () => import("@/locales/zh.json"),
  ru: () => import("@/locales/ru.json"),
  ko: () => import("@/locales/ko.json"),
  id: () => import("@/locales/id.json"),
};

export function translate(dict: Dict, key: TKey, vars?: Record<string, string | number>): string {
  let s = dict[key] ?? en[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}
