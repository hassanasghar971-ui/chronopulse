import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/siteConfig";
import { autoMetadata } from "@/lib/seoAuto";
import { CONTACT, waLink } from "@/config/contactInfo";
import { LegalPage, LegalSection } from "@/components/legal/LegalPage";

export const dynamic = "force-static";

export const metadata: Metadata = autoMetadata({
  title: `Contact ${siteConfig.name}`,
  description: `Contact ${siteConfig.name} by email or WhatsApp for bug reports, feedback, privacy requests and business enquiries.`,
  path: "/contact",
});

export default function ContactPage() {
  const B = siteConfig.name;
  return (
    <LegalPage
      title={`Contact ${B}`}
      path="/contact"
      showUpdated={false}
      intro={`The quickest way to reach ${CONTACT.founder}, the person behind ${B}, is email or WhatsApp.`}
    >
      <LegalSection title="Email">
        <p>
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
        </p>
      </LegalSection>

      <LegalSection title="WhatsApp and phone">
        <ul>
          {CONTACT.phones.map((p) => (
            <li key={p.wa}>
              <a href={waLink(p.wa, "Hello ChronoPulse")} target="_blank" rel="noopener noreferrer">
                Chat on WhatsApp: {p.display}
              </a>{" "}
              (<a href={`tel:+${p.wa}`}>call</a>)
            </li>
          ))}
        </ul>
        <p>Messages are answered when possible, usually within a few days.</p>
      </LegalSection>

      <LegalSection title="What to include in a bug report">
        <ul>
          <li>The page address (URL) where the problem happened.</li>
          <li>Your device, browser and version, for example Chrome on Android.</li>
          <li>What you expected and what happened instead.</li>
          <li>For alarm or timer problems: whether the tab was open, muted or in the background.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Other requests">
        <ul>
          <li>
            Privacy or data requests: see the <Link href="/privacy-policy">Privacy Policy</Link> and write to the
            email above with the subject Privacy request.
          </li>
          <li>Advertising, partnership or press: use the email above.</li>
          <li>
            Wrong time zone data or a city note that needs a correction: send the city name and what should change.
          </li>
        </ul>
        <p>
          Reliability of alarms in sleeping or closed tabs is explained in the <Link href="/disclaimer">Disclaimer</Link>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
