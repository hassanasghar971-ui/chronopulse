import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/siteConfig";
import { autoMetadata } from "@/lib/seoAuto";
import { CONTACT } from "@/config/contactInfo";
import { TOOL_LINKS } from "@/lib/internalLinks";
import { ContactList, LegalPage, LegalSection } from "@/components/legal/LegalPage";

export const dynamic = "force-static";

export const metadata: Metadata = autoMetadata({
  title: `About ${siteConfig.name}`,
  description: `${siteConfig.name} is a free, privacy-friendly set of world clock, alarm, timer, stopwatch and time zone tools, built by ${CONTACT.founder}.`,
  path: "/about",
});

export default function AboutPage() {
  const B = siteConfig.name;
  return (
    <LegalPage
      title={`About ${B}`}
      path="/about"
      showUpdated={false}
      intro={`${B} is a free collection of time tools that run entirely in your browser: world clocks, alarms, timers, a stopwatch, countdowns, a time zone map, a Pomodoro timer and a time zone converter.`}
    >
      <LegalSection title="Why this site exists">
        <p>
          Checking the time in another country, setting a quick alarm or running a focus timer should not need an
          account, an app download or a wall of pop-ups. {B} puts these tools on fast, clean pages that work on
          phones, tablets and desktops, and keep working offline once installed.
        </p>
      </LegalSection>

      <LegalSection title="What you can do here">
        <ul>
          {TOOL_LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href}>{l.label}</Link>
            </li>
          ))}
        </ul>
        <p>
          Every tool has its own page with a short guide, everyday use cases, keyboard shortcuts and answers to
          common questions.
        </p>
      </LegalSection>

      <LegalSection title="How we build it">
        <ul>
          <li>Original code and original written content. Nothing is copied from other clock websites.</li>
          <li>No sign-up. Your alarms, timers and settings stay in your own browser storage.</li>
          <li>Time and date maths use your device clock and the standard IANA time zone database built into modern browsers.</li>
          <li>City guides and tool articles are written and reviewed by us, then expanded over time.</li>
          <li>
            Advertising is optional on your side: see the <Link href="/cookie-policy">Cookie Policy</Link> and the
            consent banner for your choices.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="About the founder">
        <p>
          {B} is created and maintained by <strong>{CONTACT.founder}</strong>, an independent developer who builds
          small, fast web tools. Feedback from real users decides what gets built next.
        </p>
      </LegalSection>

      <LegalSection title="Get in touch">
        <p>Bug reports, feature ideas, privacy requests and business enquiries are all welcome.</p>
        <ContactList />
        <p>
          More options are on the <Link href="/contact">Contact page</Link>. Please also read our{" "}
          <Link href="/privacy-policy">Privacy Policy</Link>, <Link href="/terms-of-service">Terms of Service</Link>{" "}
          and <Link href="/disclaimer">Disclaimer</Link>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
