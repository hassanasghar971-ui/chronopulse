// Audit ki specification: expected routes, canonical rules, schema, links aur feature markers.
const TOOL_SCHEMAS = ["WebApplication", "BreadcrumbList", "FAQPage"];

const tool = (path, extra = {}) => ({ path, kind: "tool", required: true, schemas: TOOL_SCHEMAS, minContextual: 3, ...extra });
const legal = (path) => ({
  path,
  kind: "legal",
  required: true,
  schemas: ["BreadcrumbList"],
  forbid: ["FAQPage", "WebApplication"],
  minContextual: 3,
});

const ROUTES = [
  tool("/"),
  tool("/clock"),
  tool("/timer"),
  tool("/stopwatch"),
  tool("/countdown"),
  tool("/map"),
  tool("/pomodoro"),
  tool("/time-converter"),
  { path: "/what-time-is-it", kind: "tool", required: false, schemas: [], minContextual: 3 },
  legal("/about"),
  legal("/contact"),
  legal("/privacy-policy"),
  legal("/terms-of-service"),
  legal("/cookie-policy"),
  legal("/disclaimer"),
  // Alias/redirect: sitemap mein nahi, canonical target par jata hai
  { path: "/alarm-clock", kind: "alias", canonical: "/", required: false },
  { path: "/alarm", kind: "redirect", required: false },
];

export const SPEC = {
  brand: "ChronoPulse",
  languages: ["en", "ur", "ar", "es", "hi", "fr", "pt", "bn", "zh", "ru", "ko", "id"],
  minInbound: 3,
  globalLinkShare: 0.9, // itne % pages par jo link ho wo nav/footer maana jata hai
  routes: ROUTES,
  families: [
    { prefix: "/time/", name: "city pages", min: 40, minContextual: 3 },
    { prefix: "/alarm/", name: "alarm presets", min: 20, minContextual: 3 },
    { prefix: "/timer/", name: "timer durations", min: 10, minContextual: 3 },
    { prefix: "/countdown/", name: "countdown presets", min: 0, minContextual: 3 },
    { prefix: "/time-converter/", name: "converter pairs", min: 0, minContextual: 3 },
  ],
  assetRoutes: ["/sitemap.xml", "/robots.txt", "/ads.txt", "/manifest.webmanifest", "/sw.js", "/offline.html", "/icon.svg"],
  get globalLinks() {
    return ROUTES.filter((r) => r.required && (r.kind === "tool" || r.kind === "legal")).map((r) => r.path);
  },

  files: [
    { path: "src/config/siteConfig.ts", why: "central brand config" },
    { path: "src/config/adsConfig.ts", why: "ad unit ids" },
    { path: "src/config/contactInfo.ts", why: "founder/contact for legal pages" },
    { path: "src/app/layout.tsx", why: "root layout" },
    { path: "src/app/manifest.ts", why: "PWA manifest" },
    { path: "src/app/sitemap.ts", why: "dynamic sitemap" },
    { path: "src/app/robots.ts", why: "robots" },
    { path: "src/lib/seoAuto.ts", why: "autoMetadata" },
    { path: "src/lib/schema.ts", why: "JSON-LD helpers" },
    { path: "src/lib/audio.ts", why: "Web Audio + speech" },
    { path: "src/lib/notify.ts", why: "notifications" },
    { path: "src/lib/alertKit.ts", why: "alarm/timer/countdown alert helper" },
    { path: "src/lib/ambient.ts", why: "pomodoro ambient" },
    { path: "src/lib/consent.ts", why: "cookie consent logic" },
    { path: "src/lib/share.ts", why: "share URLs" },
    { path: "src/lib/routes.ts", why: "sitemap sources" },
    { path: "src/lib/routesExtra.ts", why: "extra sitemap sources" },
    { path: "src/lib/internalLinks.ts", why: "internal link lists" },
    { path: "src/components/CookieConsent.tsx", why: "consent banner" },
    { path: "src/components/AdSlot.tsx", why: "CLS-safe ads" },
    { path: "src/components/RelatedTools.tsx", why: "internal links block" },
    { path: "src/components/legal/LegalPage.tsx", why: "legal layout" },
    { path: "public/sw.js", why: "service worker" },
    { path: "public/offline.html", why: "offline fallback" },
    ...ROUTES.filter((r) => r.kind === "tool" || r.kind === "legal").map((r) => ({
      path: r.path === "/" ? "src/app/page.tsx" : `src/app${r.path}/page.tsx`,
      why: `page for ${r.path}`,
      level: r.required ? "error" : "warn",
    })),
  ],
  mustNotExist: [{ path: "public/site.webmanifest", why: "conflicts with src/app/manifest.ts, delete it" }],

  // Features drop na hon: har file mein ye markers hone chahiye (string = case-insensitive, RegExp = test)
  features: [
    { name: "AlarmClock.tsx", level: "error", must: ["useWakeLock", "useHotkeys", "startAlert", "snooze", "requestNotify", "showNotification", "AudioGuide", "BackgroundTip", "SoundControls", "useLiveTitle", "useFullscreen", "usePersistentState", "repeat"] },
    { name: "TimerTool.tsx", level: "error", must: ["useWakeLock", "useHotkeys", "startAlert", "ShareButton", "AudioGuide", "BackgroundTip", "SoundControls", "useLiveTitle", "useFullscreen", "usePersistentState", "strokeDashoffset"] },
    { name: "SoundControls.tsx", level: "error", must: ["fade", "volume", "speak", "Toggle", "unlockAudio"] },
    { name: "Stopwatch.tsx", level: "error", must: ["lap", "csv", "useHotkeys", "useFullscreen", "usePersistentState"] },
    { name: "CountdownTool.tsx", level: "error", must: ["cp:countdown", "useHotkeys", "history.replaceState", "speak", "showNotification"] },
    { name: "CountdownTool.tsx", level: "warn", must: ["playCountdownEnd", "unlockAudio"] },
    { name: "PomodoroTimer.tsx", level: "error", must: ["startAmbient", "announce", "useWakeLock", "cp:pomodoro", "StageControls", "AudioGuide", "BackgroundTip"] },
    { name: "TimeConverter.tsx", level: "error", must: ["ShareButton", "useFavorites", "overlapRanges", "cp:converter", "useHotkeys", "StageControls"] },
    { name: "ClockStage.tsx", level: "warn", must: [/flip/i, /digital/i] },
    { name: "MapStage.tsx", level: "warn", must: [/terminator|night|daytime/i] },
    { name: "audio.ts", level: "error", must: ["startSound", "FADE_IN_MS", "unlockAudio", "speak", "startSpeechLoop", "cancelSpeech"] },
    { name: "notify.ts", level: "error", must: ["requestNotify", "showNotification", "clearNotifications"] },
    { name: "useWakeLock.ts", level: "error", must: ["visibilitychange", "release"] },
    { name: "ambient.ts", level: "error", must: ["startAmbient", "playChime"] },
    { name: "share.ts", level: "error", must: ["copyText", "buildShareUrl"] },
    { name: "consent.ts", level: "error", must: ["globalPrivacyControl", "adMode", "saveConsent"] },
    { name: "CookieConsent.tsx", level: "error", must: ["cp:open-cookie-settings", "Accept all", "Customize"] },
    { name: "AdSlot.tsx", level: "error", must: ["fs-hide", "requestNonPersonalizedAds", "minHeight"] },
    { name: "sw.js", level: "error", must: ["notificationclick", "install", "fetch"] },
  ],

  // Poore src mein ye strings itni files mein milni chahiye
  globalMarkers: [
    { label: "cookie settings event (footer dispatch + banner listen)", pattern: "cp:open-cookie-settings", minFiles: 2, level: "error" },
    { label: "Full-Screen flag data-fs", pattern: "data-fs", minFiles: 1, level: "error" },
    { label: "PwaRegister mounted", pattern: "PwaRegister", minFiles: 2, level: "warn" },
  ],

  // Kabhi auto-delete nahi hota; sirf report mein "unused" dikhta hai
  keepUnused: ["useFavorites.ts", "ProgressRing.tsx"],
};
