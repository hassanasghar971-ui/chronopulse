export default function FaqList({
  faqs,
  title = "Frequently asked questions",
}: {
  faqs: { q: string; a: string }[];
  title?: string;
}) {
  return (
    <section aria-labelledby="faq-heading" className="mt-12">
      <h2 id="faq-heading" className="text-xl font-bold text-ink">{title}</h2>
      <div className="card mt-4 divide-y divide-line">
        {faqs.map((f) => (
          <details key={f.q} className="group p-4">
            <summary className="cursor-pointer list-none font-semibold text-ink marker:hidden">
              <span className="me-2 text-accent group-open:hidden">+</span>
              <span className="me-2 hidden text-accent group-open:inline">−</span>
              {f.q}
            </summary>
            <p className="mt-2 leading-relaxed text-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
