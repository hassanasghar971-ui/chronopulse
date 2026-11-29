export const THEMES = [
  { id: "oled-midnight", name: "OLED Midnight", dark: true, bg: "#090D16", surface: "#111827", digits: "#F8FAFC", accent: "#38BDF8" },
  { id: "studio-amber", name: "Studio Amber", dark: true, bg: "#111111", surface: "#1C1917", digits: "#F59E0B", accent: "#EF4444" },
  { id: "daylight-crisp", name: "Daylight Crisp", dark: false, bg: "#F8FAFC", surface: "#FFFFFF", digits: "#0F172A", accent: "#2563EB" },
  { id: "emerald-focus", name: "Emerald Focus", dark: true, bg: "#061814", surface: "#0D2620", digits: "#ECFDF5", accent: "#10B981" },
  { id: "cyber-neon", name: "Cyber Neon", dark: true, bg: "#0B0719", surface: "#150E2D", digits: "#E879F9", accent: "#22D3EE" },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];
export const DEFAULT_THEME: ThemeId = "oled-midnight";
export const THEME_IDS = THEMES.map((t) => t.id) as readonly ThemeId[];
export const getTheme = (id: ThemeId) => THEMES.find((t) => t.id === id) ?? THEMES[0];

export const FONT_STACKS = {
  led: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
  broadcast: '"Bahnschrift", "DIN Alternate", "Roboto Condensed", "Arial Narrow", ui-sans-serif, system-ui, sans-serif',
  classic: 'Georgia, "Times New Roman", serif',
} as const;
export type FontStyle = keyof typeof FONT_STACKS;
