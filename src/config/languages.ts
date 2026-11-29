export const LANGUAGES = [
  { code: "en", native: "English", dir: "ltr" },
  { code: "ur", native: "اردو", dir: "rtl" },
  { code: "ar", native: "العربية", dir: "rtl" },
  { code: "es", native: "Español", dir: "ltr" },
  { code: "hi", native: "हिन्दी", dir: "ltr" },
  { code: "fr", native: "Français", dir: "ltr" },
  { code: "pt", native: "Português", dir: "ltr" },
  { code: "bn", native: "বাংলা", dir: "ltr" },
  { code: "zh", native: "中文", dir: "ltr" },
  { code: "ru", native: "Русский", dir: "ltr" },
  { code: "ko", native: "한국어", dir: "ltr" },
  { code: "id", native: "Bahasa Indonesia", dir: "ltr" },
] as const;

export type LangCode = (typeof LANGUAGES)[number]["code"];
export const LANG_STORAGE_KEY = "cp:lang";
export const isLang = (v: unknown): v is LangCode => LANGUAGES.some((l) => l.code === v);
export const dirOf = (code: LangCode) => LANGUAGES.find((l) => l.code === code)?.dir ?? "ltr";
