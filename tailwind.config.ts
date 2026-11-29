import type { Config } from "tailwindcss";

const c = (v: string) => `rgb(var(--${v}) / <alpha-value>)`;

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: c("bg"),
        surface: c("surface"),
        elevated: c("elevated"),
        digits: c("digits"),
        accent: c("accent"),
        ink: c("text"),
        muted: c("muted"),
        line: c("border"),
      },
      fontFamily: { digits: ["var(--font-digits)"] },
    },
  },
  plugins: [],
} satisfies Config;
