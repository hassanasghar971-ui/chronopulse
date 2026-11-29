import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AlarmPageView } from "@/components/tools/AlarmPageView";
import { buildMetadata } from "@/lib/seo";
import { ALARM_BY_SLUG, ALARM_PRESETS } from "@/lib/toolUtils";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return ALARM_PRESETS.map((p) => ({ time: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ time: string }> }): Promise<Metadata> {
  const { time } = await params;
  const p = ALARM_BY_SLUG[time];
  if (!p) return {};
  return buildMetadata({
    title: `Set Alarm for ${p.label}: Free Online Alarm`,
    description: `Set an online alarm for ${p.label} in one click. Choose a sound, add a label, snooze 5 or 10 minutes and see exactly how long until it rings.`,
    path: `/alarm/${p.slug}`,
    keywords: [`alarm for ${p.label}`, `set alarm ${p.label}`, `${p.label} alarm clock`],
  });
}

export default async function Page({ params }: { params: Promise<{ time: string }> }) {
  const { time } = await params;
  const preset = ALARM_BY_SLUG[time];
  if (!preset) notFound();
  return <AlarmPageView preset={preset} />;
}
