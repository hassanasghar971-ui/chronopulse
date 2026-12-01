import type { Metadata, Viewport } from "next";
import { Noto_Nastaliq_Urdu, Noto_Sans_Arabic } from "next/font/google";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import { PwaRegister } from "@/components/PwaRegister";
import SettingsDrawer from "@/components/SettingsDrawer";
import { siteConfig } from "@/config/siteConfig";
import { LanguageProvider } from "@/context/LanguageContext";
import { LocationProvider } from "@/context/LocationContext";
import { SettingsProvider } from "@/context/SettingsContext";
import { organizationSchema, websiteSchema } from "@/lib/schema";
import "./globals.css";

const arabic = Noto_Sans_Arabic({ subsets: ["arabic"], display: "swap", variable: "--font-arabic", preload: false });
const nastaliq = Noto_Nastaliq_Urdu({ subsets: ["arabic"], display: "swap", variable: "--font-nastaliq", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name}: ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [...siteConfig.keywords],
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.founder }],
  creator: siteConfig.founder,
  publisher: siteConfig.name,
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    locale: siteConfig.locale,
    url: "/",
    title: `${siteConfig.name}: ${siteConfig.tagline}`,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name}: ${siteConfig.tagline}`,
    description: siteConfig.description,
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  formatDetection: { telephone: false, email: false, address: false },
  verification: {
    google: "pwyfdDe7eDVI1cMvuebKjXMzJ6kFspOCtUPX7aDskuI",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: siteConfig.themeColor,
  colorScheme: "dark light",
};

/**
 * Runs before first paint: applies saved theme, digital font, language and direction,
 * so there is zero theme flicker. Must stay in sync with SettingsContext / LanguageContext keys.
 */
const BOOT_SCRIPT = `(function(){try{
var h=document.documentElement,s={};
try{s=JSON.parse(localStorage.getItem('cp:settings:v1')||'{}')||{}}catch(e){}
var themes=['oled-midnight','studio-amber','daylight-crisp','emerald-focus','cyber-neon'];
var th=themes.indexOf(s.theme)>-1?s.theme:'oled-midnight';
h.dataset.theme=th;
h.dataset.digital=s.digitalFont===false?'off':'on';
h.dataset.fontStyle=s.fontStyle||'led';
h.style.colorScheme=th==='daylight-crisp'?'light':'dark';
var l=localStorage.getItem('cp:lang')||'en';
h.lang=l;h.dir=(l==='ur'||l==='ar')?'rtl':'ltr';
}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      dir="ltr"
      data-theme="oled-midnight"
      data-digital="on"
      data-font-style="led"
      suppressHydrationWarning
      className={`${arabic.variable} ${nastaliq.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body>
        <SettingsProvider>
          <LanguageProvider>
            <LocationProvider>
              <PwaRegister />
              <Header />
              <main id="main">{children}</main>
              <Footer />
              <SettingsDrawer />
            </LocationProvider>
          </LanguageProvider>
        </SettingsProvider>
        <JsonLd data={[organizationSchema(), websiteSchema()]} />
      </body>
    </html>
  );
}
