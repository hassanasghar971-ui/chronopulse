import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/siteConfig";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: `${siteConfig.name}: ${siteConfig.tagline}`,
    short_name: siteConfig.name,
    description:
      "Online alarm clock, timer, stopwatch, world clock, countdown, Pomodoro and time zone tools in one fast, installable app.",
    start_url: "/?source=pwa",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: siteConfig.themeColor,
    theme_color: siteConfig.themeColor,
    lang: "en",
    categories: ["utilities", "productivity"],
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
    shortcuts: [
      { name: "Alarm Clock", short_name: "Alarm", url: "/" },
      { name: "Timer", short_name: "Timer", url: "/timer" },
      { name: "Stopwatch", short_name: "Stopwatch", url: "/stopwatch" },
      { name: "World Clock", short_name: "World", url: "/what-time-is-it" },
    ],
  };
}
