import Link from "next/link";
import type { ReactNode } from "react";
import { siteConfig } from "@/config/siteConfig";
import { CONTACT, LEGAL_UPDATED, waLink } from "@/config/contactInfo";
import { LEGAL_LINKS, TOOL_LINKS } from "@/lib/internalLinks";

const origin = () => String(siteConfig.url).replace(/\/+$/, "");

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-ink sm:text-xl">{title}</h2>
      <div className="space-y-3 text-sm leading-relaxed text-muted [&_a]:text-accent [&_a]:underline [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}

export function ContactList() {
  return (
    <ul>
      <li>
        Email: <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
      </li>
      {CONTACT.phones.map((p) => (
        <li key={p.wa}>
          WhatsApp:{" "}
          <a href={waLink(p.wa, "Hello ChronoPulse")} target="_blank" rel="noopener noreferrer">
            {p.display}
          </a>{" "}
          (<a href={`tel:+${p.wa}`}>call</a>)
        </li>
      ))}
    </ul>
  );
}

interface Props {
  title: string;
  intro: string;
  path: string;
  children: ReactNode;
  showUpdated?: boolean;
}

export function LegalPage({ title, intro, path, children, showUpdated = true }: Props) {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: title, path },
  ];
  const ld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: c.path === "/" ? `${origin()}/` : `${origin()}${c.path}`,
    })),
  };
  const others = LEGAL_LINKS.filter((l) => l.href !== path);

  return (
    <article className="mx-auto w-full max-w-3xl space-y-8 px-4 py-8 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }}
      />
      <nav aria-label="Breadcrumb" className="text-xs text-muted">
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link href="/" className="hover:text-ink">
              Home
            </Link>
          </li>
          <li aria-hidden="true">›</li>
          <li aria-current="page" className="text-ink">
            {title}
          </li>
        </ol>
      </nav>

      <header className="space-y-3">
        <h1 className="text-3xl font-semibold text-ink sm:text-4xl">{title}</h1>
        <p className="text-base leading-relaxed text-muted">{intro}</p>
        {showUpdated ? (
          <p className="text-xs text-muted">
            Last updated: <time dateTime={LEGAL_UPDATED.iso}>{LEGAL_UPDATED.label}</time>
          </p>
        ) : null}
      </header>

      <div className="space-y-8">{children}</div>

      <nav aria-label="Related pages" className="card space-y-4 p-4 sm:p-6">
        <div>
          <h2 className="mb-2 text-sm font-semibold text-ink">More about {siteConfig.name}</h2>
          <ul className="flex flex-wrap gap-2">
            {others.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="chip">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-2 text-sm font-semibold text-ink">Explore the tools</h2>
          <ul className="flex flex-wrap gap-2">
            {TOOL_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="chip">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-muted">
          Questions? Write to <a className="underline" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
        </p>
      </nav>
    </article>
  );
}

export default LegalPage;
