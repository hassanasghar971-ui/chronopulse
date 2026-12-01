import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/siteConfig";
import { autoMetadata } from "@/lib/seoAuto";
import { CONTACT } from "@/config/contactInfo";
import { LegalPage, LegalSection } from "@/components/legal/LegalPage";

export const dynamic = "force-static";

export const metadata: Metadata = autoMetadata({
  title: "Terms of Service",
  description: `The terms for using ${siteConfig.name}: acceptable use, no warranty, intellectual property and limits of liability.`,
  path: "/terms-of-service",
});

export default function TermsPage() {
  const B = siteConfig.name;
  return (
    <LegalPage
      title="Terms of Service"
      path="/terms-of-service"
      intro={`By using ${B} you agree to these terms. If you do not agree, please do not use the site.`}
    >
      <LegalSection title="1. The service">
        <p>
          {B} provides free online time tools such as world clocks, alarms, timers, a stopwatch, countdowns, a time
          zone map, a Pomodoro timer and a time zone converter. We may change, add or remove features at any time.
        </p>
      </LegalSection>

      <LegalSection title="2. Acceptable use">
        <ul>
          <li>Use the site lawfully and for personal or internal business purposes.</li>
          <li>Do not attempt to disrupt, overload, scrape at abusive rates or reverse engineer the service in a harmful way.</li>
          <li>Do not use the site to click on ads artificially or to manipulate advertising.</li>
        </ul>
      </LegalSection>

      <LegalSection title="3. Your data">
        <p>
          Your settings and tool data are stored in your own browser. You are responsible for your device and browser
          security. See the <Link href="/privacy-policy">Privacy Policy</Link>.
        </p>
      </LegalSection>

      <LegalSection title="4. Alarms, timers and reliability">
        <p>
          Browser tools cannot guarantee delivery. Alarms and timers may not sound if the tab or app is closed, the
          device is asleep, muted or in battery-saving mode, or the browser blocks audio or notifications. Do not
          rely on {B} for anything where a missed alert could cause harm. Read the{" "}
          <Link href="/disclaimer">Disclaimer</Link>.
        </p>
      </LegalSection>

      <LegalSection title="5. Advertising and third-party services">
        <p>
          The site may show ads from Google AdSense and Adsterra and may link to other websites. We do not control
          third-party content and are not responsible for it. Your choices are explained in the{" "}
          <Link href="/cookie-policy">Cookie Policy</Link>.
        </p>
      </LegalSection>

      <LegalSection title="6. Intellectual property">
        <p>
          The {B} name, design, text and code are owned by {CONTACT.founder} unless stated otherwise. You may link to
          any page. Please do not copy site content or republish it as your own.
        </p>
      </LegalSection>

      <LegalSection title="7. No warranty">
        <p>
          The service is provided as is and as available, without warranties of any kind, express or implied,
          including accuracy, availability, fitness for a particular purpose and non-infringement.
        </p>
      </LegalSection>

      <LegalSection title="8. Limitation of liability">
        <p>
          To the fullest extent permitted by law, {B} and its owner are not liable for indirect, incidental or
          consequential losses, including missed appointments, flights, medication or deadlines, arising from use of
          or inability to use the site. Nothing here limits rights that cannot be limited by law.
        </p>
      </LegalSection>

      <LegalSection title="9. Changes and termination">
        <p>
          We may update these terms. Continued use after an update means you accept the new version. We may suspend
          access for misuse.
        </p>
      </LegalSection>

      <LegalSection title="10. Governing law">
        <p>
          These terms are governed by the laws that apply where the site owner is based, without affecting any
          mandatory consumer protections in your country.
        </p>
      </LegalSection>

      <LegalSection title="11. Contact">
        <p>
          Questions about these terms: <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> or the{" "}
          <Link href="/contact">Contact page</Link>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
