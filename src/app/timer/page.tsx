import { TimerPageView } from "@/components/tools/TimerPageView";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-static";

export const metadata = buildMetadata({
  title: "Online Timer: Countdown Timer with Alarm Sound",
  description:
    "Free online countdown timer with hours, minutes and seconds, quick presets, a progress ring, alert sounds and optional voice announcement. Full-Screen ready.",
  path: "/timer",
  keywords: ["online timer", "countdown timer", "kitchen timer", "timer with alarm"],
});

export default function Page() {
  return <TimerPageView />;
}
