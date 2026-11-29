import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TimerPageView } from "@/components/tools/TimerPageView";
import { buildMetadata } from "@/lib/seo";
import { TIMER_DURATIONS, durationLabel, parseTimerSlug, timerSlug } from "@/lib/toolUtils";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return TIMER_DURATIONS.map((s) => ({ duration: timerSlug(s) }));
}

export async function generateMetadata({ params }: { params: Promise<{ duration: string }> }): Promise<Metadata> {
  const { duration } = await params;
  const sec = parseTimerSlug(duration);
  if (!sec) return {};
  const label = durationLabel(sec);
  return buildMetadata({
    title: `${label} Timer: Online Countdown`,
    description: `Start a ${label} countdown timer instantly. Progress ring, loud alert sound, optional voice announcement and a live countdown in the browser tab title.`,
    path: `/timer/${timerSlug(sec)}`,
    keywords: [`${label} timer`, `set timer ${label}`, `${label} countdown`],
  });
}

export default async function Page({ params }: { params: Promise<{ duration: string }> }) {
  const { duration } = await params;
  const sec = parseTimerSlug(duration);
  if (!sec) notFound();
  return <TimerPageView seconds={sec} />;
}
