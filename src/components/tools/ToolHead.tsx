import Link from "next/link";
import { siteConfig } from "@/config/siteConfig";
import { webAppSchema } from "@/lib/schema";
import type { Faq } from "@/lib/toolContent";

export type Crumb = { name: string; path: string };

function Ld({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

/** Visible breadcrumbs + WebApplication + BreadcrumbList + FAQPage JSON-LD (har ek sirf ek baar). */
export function ToolHead({
  name,
  description,
  path,
  crumbs,
  faqs,
}: {
  name: string;
  description: string;
  path: string;
  crumbs: Crumb[];
  faqs: Faq[];
}) {
  const base = siteConfig.url.replace(/\/$/, "");
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: `${base}${c.path}`,
    })),
  };
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <>
      <Ld data={webAppSchema({ name, description, path })} />
      <Ld data={breadcrumb} />
      <Ld data={faq} />
      <nav aria-label="Breadcrumb" className="fs-hide mb-4 text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-2">
          {crumbs.map((c, i) => (
            <li key={c.path} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden="true">/</span>}
              {i === crumbs.length - 1 ? (
                <span aria-current="page" className="text-ink">
                  {c.name}
                </span>
              ) : (
                <Link href={c.path} className="hover:text-ink">
                  {c.name}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
