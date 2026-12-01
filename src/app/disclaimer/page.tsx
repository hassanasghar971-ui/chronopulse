import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/siteConfig";
import { autoMetadata } from "@/lib/seoAuto";
import { LegalPage, LegalSection } from "@/components/legal/LegalPage";

export const dynamic = "force-static";

export const metadata: Metadata = autoMetadata({
  title: "Disclaimer",
  description: `Limits of ${siteConfig.name}: time accuracy, alarm reliability in sleeping tabs, daylight saving changes and no professional advice.`,
  path: "/disclaimer",
});

export default function DisclaimerPage() {
  const B = siteConfig.name;
  return (
    <LegalPage
      title="Disclaimer"
      path="/disclaimer"
      intro={`${B} is built with care, but browser-based tools have real limits. Please read this before relying on them.`}
    >
      <LegalSection title="1. General information only">
        <p>
          Content on {B} is provided for general information and convenience. It is not legal, medical, financial,
          travel or other professional advice.
        </p>
      </LegalSection>

      <LegalSection title="2. Time accuracy">
        <p>
          Clocks and counters are based on your device clock and the time zone data built into your browser. If your
          device clock is wrong, displayed times will be wrong too. Governments can change time zones and daylight
          saving rules at short notice, and browsers update their data on their own schedule. Always confirm
          critical times, such as flights, exams, trading hours and legal deadlines, with an official source.
        </p>
      </LegalSection>

      <LegalSection title="3. Alarms and timers may not ring">
        <ul>
          <li>A closed tab or app cannot ring. Installing the app does not change this.</li>
          <li>Sleeping devices, battery savers and background throttling can delay or stop alerts.</li>
          <li>Muted tabs, low volume, silent mode and blocked autoplay can make alerts inaudible.</li>
          <li>Notifications and speech depend on browser permission and device support.</li>
        </ul>
        <p>
          For anything important, keep the tab open and visible, use the wake lock option, test the sound first and
          add a backup alarm on your device.
        </p>
      </LegalSection>

      <LegalSection title="4. Not for safety-critical use">
        <p>
          Do not use {B} for medication schedules, medical devices, industrial control, driving, safety systems or
          any situation where a missed or late alert could cause injury or loss.
        </p>
      </LegalSection>

      <LegalSection title="5. Productivity and wellbeing">
        <p>
          The Pomodoro presets are common study and work patterns, not medical guidance. Take breaks that suit your
          health and listen to your body.
        </p>
      </LegalSection>

      <LegalSection title="6. Third-party ads and links">
        <p>
          Ads and external links belong to third parties. Their appearance is not an endorsement, and we are not
          responsible for their content or practices. See the <Link href="/cookie-policy">Cookie Policy</Link>.
        </p>
      </LegalSection>

      <LegalSection title="7. Limitation">
        <p>
          Use {B} at your own risk. See the <Link href="/terms-of-service">Terms of Service</Link> for the full
          limitation of liability. Spotted a mistake? Tell us on the <Link href="/contact">Contact page</Link>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
