"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { InstallAppButton } from "@/components/InstallAppButton";
import { RelatedTools } from "@/components/RelatedTools";
import { useLanguage } from "@/context/LanguageContext";
import type { Faq, Use } from "@/lib/toolContent";

type Props = {
  howTo: string[];
  uses: Use[];
  shortcuts: [string, string][];
  faqs: Faq[];
  related?: { href: string; title: string }[];
  children?: ReactNode;
};

export function ToolArticle({ howTo, uses, shortcuts, faqs, related, children }: Props) {
  const { t } = useLanguage();
  const h2 = "text-2xl font-semibold text-ink";
  return (
    <div className="fs-hide mt-14 grid gap-12">
      {children}

      <section aria-labelledby="how">
        <h2 id="how" className={h2}>{t("tool.howTo")}</h2>
        <ol className="mt-4 list-decimal space-y-2 ps-6 text-muted">
          {howTo.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="uses">
        <h2 id="uses" className={h2}>{t("tool.uses")}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {uses.map((u) => (
            <div key={u.title} className="card p-5">
              <h3 className="font-semibold text-ink">{u.title}</h3>
              <p className="mt-1 text-sm text-muted">{u.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="keys">
        <h2 id="keys" className={h2}>{t("tool.shortcuts")}</h2>
        <table className="mt-4 w-full max-w-xl text-left text-sm">
          <thead>
            <tr className="border-b border-line text-muted">
              <th className="py-2 pe-4 font-medium">{t("tool.key")}</th>
              <th className="py-2 font-medium">{t("tool.action")}</th>
            </tr>
          </thead>
          <tbody>
            {shortcuts.map(([k, a]) => (
              <tr key={k} className="border-b border-line">
                <td className="py-2 pe-4">
                  <kbd className="rounded border border-line bg-elevated px-2 py-0.5 font-mono text-xs">{k}</kbd>
                </td>
                <td className="py-2 text-muted">{a}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="faq">
        <h2 id="faq" className={h2}>{t("tool.faq")}</h2>
        <div className="mt-4 grid gap-3">
          {faqs.map((f) => (
            <details key={f.q} className="card group p-4">
              <summary className="cursor-pointer font-medium text-ink">{f.q}</summary>
              <p className="mt-2 text-sm text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {related && related.length > 0 && (
        <section aria-labelledby="rel">
          <h2 id="rel" className={h2}>{t("tool.related")}</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {related.map((r) => (
              <Link key={r.href} href={r.href} className="chip">
                {r.title}
              </Link>
            ))}
          </div>
        </section>
      )}

      <RelatedTools />

      <InstallAppButton />
    </div>
  );
}
