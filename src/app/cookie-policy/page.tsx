import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/siteConfig";
import { autoMetadata } from "@/lib/seoAuto";
import { CookieSettingsButton } from "@/components/legal/CookieSettingsButton";
import { LegalPage, LegalSection } from "@/components/legal/LegalPage";

export const dynamic = "force-static";

export const metadata: Metadata = autoMetadata({
  title: "Cookie Policy",
  description: `What cookies and local storage ${siteConfig.name} uses, how AdSense and Adsterra may use cookies, and how to change your choice.`,
  path: "/cookie-policy",
});

const STORAGE: { name: string; purpose: string; type: string }[] = [
  { name: "cp:settings:*", purpose: "Theme, digital font, 12/24-hour, date and seconds display", type: "Essential (localStorage)" },
  { name: "cp:cities:*, cp:ref:*", purpose: "Your chosen cities and reference city", type: "Essential (localStorage)" },
  { name: "cp:alarm:*, cp:timer:*, cp:stopwatch:*", purpose: "Alarm, timer and stopwatch settings and running state", type: "Essential (localStorage)" },
  { name: "cp:countdown:*, cp:pomodoro:*, cp:converter:*", purpose: "Countdown, Pomodoro (including daily count) and converter settings, pinned zones", type: "Essential (localStorage)" },
  { name: "cp:clock:*, cp:map:*, cp:wake:*", purpose: "Clock style, map options and wake lock preference", type: "Essential (localStorage)" },
  { name: "cp:consent:v1", purpose: "Your cookie choice (analytics, advertising, date, GPC signal)", type: "Essential (localStorage)" },
  { name: "cp-* caches", purpose: "Offline copy of public site files (service worker)", type: "Essential (Cache Storage)" },
];

export default function CookiePolicyPage() {
  const B = siteConfig.name;
  return (
    <LegalPage
      title="Cookie Policy"
      path="/cookie-policy"
      intro={`This page lists what ${B} stores in your browser and which third-party cookies may appear when advertising is enabled.`}
    >
      <LegalSection title="1. What are cookies and local storage">
        <p>
          Cookies are small files set by websites. Local storage is a similar browser feature that keeps data on your
          device and is not sent to a server with each request. We use local storage for tool settings.
        </p>
      </LegalSection>

      <LegalSection title="2. What we store (essential)">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-ink">
                <th className="py-2 pr-3 font-semibold">Name</th>
                <th className="py-2 pr-3 font-semibold">Purpose</th>
                <th className="py-2 font-semibold">Type</th>
              </tr>
            </thead>
            <tbody>
              {STORAGE.map((r) => (
                <tr key={r.name} className="border-b border-line/60 align-top">
                  <td className="digits py-2 pr-3 text-ink">{r.name}</td>
                  <td className="py-2 pr-3">{r.purpose}</td>
                  <td className="py-2">{r.type}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>None of these are used for tracking or advertising.</p>
      </LegalSection>

      <LegalSection title="3. Analytics">
        <p>
          {B} does not run an analytics script at the moment. The Analytics switch in the banner is stored so that any
          future measurement respects your choice.
        </p>
      </LegalSection>

      <LegalSection title="4. Advertising cookies (only with your consent)">
        <ul>
          <li>
            <strong>Google AdSense:</strong> may set or read cookies such as the DoubleClick DART cookie and Google
            ad cookies to deliver, personalize, limit and measure ads. Without personalization consent, AdSense may
            show non-personalized ads where allowed. In the EEA, UK and Switzerland, no ads load without advertising
            consent. See{" "}
            <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">
              Google advertising technologies
            </a>
            .
          </li>
          <li>
            <strong>Adsterra:</strong> may use cookies and identifiers for delivery, frequency capping, fraud
            detection and measurement. Adsterra banners load only if you allow advertising.
          </li>
        </ul>
        <p>
          Ads are currently shown only when the site owner has enabled an ad network and you have made a consent
          choice. The exact cookie names are set by those companies and can change.
        </p>
      </LegalSection>

      <LegalSection title="5. Global Privacy Control">
        <p>
          If your browser sends the Global Privacy Control signal, we treat it as an opt-out of personalized
          advertising. Accept all will then keep advertising off unless you switch it on yourself under Customize.
        </p>
      </LegalSection>

      <LegalSection title="6. Change or withdraw your choice">
        <p>Use the button below or the cookie settings link in the footer at any time.</p>
        <CookieSettingsButton />
        <p>
          You can also block or delete cookies and site data in your browser settings. Some features, such as saved
          alarms, will not persist if storage is blocked.
        </p>
      </LegalSection>

      <LegalSection title="7. More information">
        <p>
          See the <Link href="/privacy-policy">Privacy Policy</Link> or <Link href="/contact">contact us</Link>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
