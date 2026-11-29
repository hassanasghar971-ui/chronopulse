import type { Metadata } from "next";

export const dynamic = "force-static";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-20 text-center">
      <p className="digits text-6xl sm:text-8xl">12:34:56</p>
      <h1 className="mt-6 text-2xl font-bold">Phase 1 shell is running</h1>
      <p className="mt-2 text-muted">
        Open Settings to try themes, digital fonts and languages. The Alarm home page arrives in Phase 3.
      </p>
    </section>
  );
}
