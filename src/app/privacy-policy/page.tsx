import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/siteConfig";
import { autoMetadata } from "@/lib/seoAuto";
import { CONTACT } from "@/config/contactInfo";
import { CookieSettingsButton } from "@/components/legal/CookieSettingsButton";
import { LegalPage, LegalSection } from "@/components/legal/LegalPage";

export const dynamic = "force-static";

export const metadata: Metadata = autoMetadata({
  title: "Privacy Policy",
  description: `How ${siteConfig.name} handles your data: local-only settings, no accounts, advertising partners, cookies and your privacy rights.`,
  path: "/privacy-policy",
});

export default function PrivacyPage() {
  const B = siteConfig.name;
  return (
    <LegalPage
      title="Privacy Policy"
      path="/privacy-policy"
      intro={`This policy explains what ${B} stores, what third parties may collect when advertising is enabled, and the choices you have.`}
    >
      <LegalSection title="1. Summary">
        <ul>
          <li>No accounts, no sign-up and no server-side database of user data.</li>
          <li>Settings, alarms, timers and favourites are saved only in your browser (localStorage).</li>
          <li>We do not ask for your GPS location. The Your Location card uses your device time zone.</li>
          <li>Advertising partners may use cookies or identifiers, only according to your consent choice.</li>
        </ul>
      </LegalSection>

      <LegalSection title="2. Who is responsible">
        <p>
          {B} is operated by {CONTACT.founder}. For any privacy question write to{" "}
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
        </p>
      </LegalSection>

      <LegalSection title="3. What stays on your device">
        <p>
          To work properly, the site saves the following in your browser: theme and display settings, language,
          chosen cities, alarm, timer, stopwatch, countdown, Pomodoro and converter settings, favourites, the wake
          lock preference and your cookie consent choice. This data never leaves your device through our code. You
          can delete it any time by clearing site data in your browser.
        </p>
        <p>
          If you install the app or visit with a modern browser, a service worker may cache pages and files so the
          site opens faster and offline. This cache contains public site files only.
        </p>
      </LegalSection>

      <LegalSection title="4. Browser features you can allow">
        <ul>
          <li>Notifications: only if you allow them, to show an alarm or timer alert.</li>
          <li>Speech: your browser reads the alarm label or end message aloud. The text is processed by your browser or operating system.</li>
          <li>Wake lock and vibration: used to keep the screen awake or vibrate while a tool is active.</li>
        </ul>
        <p>You can withdraw any of these in your browser or device settings.</p>
      </LegalSection>

      <LegalSection title="5. Hosting and server logs">
        <p>
          The site is served by a hosting provider. Like almost every web host, it may process technical request data
          such as IP address, browser type and requested page for security and delivery. We do not use this to
          identify visitors.
        </p>
      </LegalSection>

      <LegalSection title="6. Advertising and third parties">
        <p>
          {B} is supported by advertising when ads are enabled. Ads are never shown before you make a consent choice.
        </p>
        <ul>
          <li>
            <strong>Google AdSense</strong> may use cookies, including the DoubleClick DART cookie, to show ads based
            on your visits to this and other sites. With personalized ads off, AdSense may still show
            non-personalized ads based on page content and approximate location where the law allows. In the EEA, UK
            and Switzerland, no ads are loaded unless you allow advertising.
          </li>
          <li>
            <strong>Adsterra</strong> may use cookies and device identifiers for ad delivery, frequency capping, fraud
            prevention and measurement. Adsterra banners are loaded only if you allow advertising.
          </li>
        </ul>
        <p>
          You can manage Google personalization at{" "}
          <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">
            adssettings.google.com
          </a>{" "}
          and opt out of many interest-based ads at{" "}
          <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">
            aboutads.info
          </a>
          . Third parties have their own privacy policies.
        </p>
      </LegalSection>

      <LegalSection title="7. Cookie choices and Global Privacy Control">
        <p>
          The consent banner lets you accept all, choose essential or non-personalized only, or customize Analytics
          and Advertising. If your browser sends a Global Privacy Control signal, we treat it as an opt-out of
          personalized advertising unless you switch it on yourself under Customize. Details are in the{" "}
          <Link href="/cookie-policy">Cookie Policy</Link>.
        </p>
        <CookieSettingsButton label="Your privacy choices" />
      </LegalSection>

      <LegalSection title="8. Legal bases (EEA, UK)">
        <p>
          Essential local storage is needed to provide the service you request. Advertising cookies and similar
          technologies are used only with your consent, which you can withdraw at any time through the button above.
        </p>
      </LegalSection>

      <LegalSection title="9. Your rights">
        <p>
          Depending on where you live (for example under the GDPR, UK GDPR, CCPA/CPRA or other US state laws) you may
          have the right to access, correct or delete personal data, to object to or restrict processing, to withdraw
          consent, and to opt out of the sale or sharing of personal data for advertising. Because we keep no user
          database, most data about you lives in your browser, where you control it. For data held by advertising
          partners, use their tools above or contact us and we will help where we can.
        </p>
        <p>We do not sell personal information for money and we do not discriminate against users who use these rights.</p>
      </LegalSection>

      <LegalSection title="10. Retention">
        <p>
          Local data stays until you delete it. Your consent choice is stored for up to 12 months, after which the
          banner asks again.
        </p>
      </LegalSection>

      <LegalSection title="11. Children">
        <p>
          {B} is a general-audience utility and is not directed at children under 13 (or under 16 where that is the
          local age of digital consent). We do not knowingly collect personal data from children.
        </p>
      </LegalSection>

      <LegalSection title="12. International transfers and security">
        <p>
          Hosting and advertising partners may process data in other countries. We rely on their safeguards. Pages
          are served over HTTPS and we limit what the site stores to what the tools need.
        </p>
      </LegalSection>

      <LegalSection title="13. Changes">
        <p>
          We may update this policy when the site or the law changes. The date at the top shows the latest version.
          Material changes will be reflected on this page.
        </p>
      </LegalSection>

      <LegalSection title="14. Contact">
        <p>
          Email <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> or use the <Link href="/contact">Contact page</Link>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
