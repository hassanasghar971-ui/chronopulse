"use client";

import Link from "next/link";
import { RelatedTools } from "@/components/RelatedTools";
import { useTr } from "@/hooks/useTr";
import type { DocFaq, DocShortcut, DocUse } from "@/lib/toolContentPart2";

type Props = {
  howTo: string[];
  uses: DocUse[];
  shortcuts: DocShortcut[];
  faqs: DocFaq[];
  related?: { href: string; label: string }[];
};

export function ToolDocs({ howTo, uses, shortcuts, faqs, related }: Props) {
  const tr = useTr();
  return (
    <div className="fs-hide mt-12 flex flex-col gap-10">
      <section aria-labelledby="doc-how">
        <h2 id="doc-how" className="text-xl font-semibold text-ink">{tr("docs.howTo", "How to use")}</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-muted">
          {howTo.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="doc-uses">
        <h2 id="doc-uses" className="text-xl font-semibold text-ink">{tr("docs.uses", "Everyday use cases")}</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {uses.map((u) => (
            <div key={u.title} className="card p-4">
              <h3 className="font-semibold text-ink">{u.title}</h3>
              <p className="mt-1 text-sm text-muted">{u.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="doc-keys">
        <h2 id="doc-keys" className="text-xl font-semibold text-ink">{tr("docs.shortcuts", "Keyboard shortcuts")}</h2>
        <ul className="mt-3 space-y-2">
          {shortcuts.map((s) => (
            <li key={s.action} className="flex items-center gap-3 text-sm text-muted">
              <span className="flex gap-1">
                {s.keys.map((k) => (
                  <kbd key={k} className="chip font-mono text-ink">{k}</kbd>
                ))}
              </span>
              <span>{s.action}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="doc-faq">
        <h2 id="doc-faq" className="text-xl font-semibold text-ink">{tr("docs.faq", "Frequently asked questions")}</h2>
        <div className="mt-3 space-y-2">
          {faqs.map((f) => (
            <details key={f.q} className="card p-4">
              <summary className="cursor-pointer font-medium text-ink">{f.q}</summary>
              <p className="mt-2 text-sm text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {related && related.length > 0 ? (
        <nav aria-label={tr("docs.related", "More tools")}>
          <h2 className="text-xl font-semibold text-ink">{tr("docs.related", "More tools")}</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {related.map((r) => (
              <li key={r.href}>
                <Link href={r.href} className="chip hover:text-accent">{r.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      <RelatedTools />
    </div>
  );
}

export default ToolDocs;
