import { AlarmPageView } from "@/components/tools/AlarmPageView";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-static";

export const metadata = buildMetadata({
  title: "Online Alarm Clock: Free Alarm with Snooze & Sounds",
  description:
    "Set a free online alarm clock with five sounds, snooze, daily repeat, custom labels and browser notifications. Works in any modern browser, no sign-up or download.",
  path: "/",
  keywords: ["online alarm clock", "free alarm", "alarm with snooze", "web alarm"],
});

export default function Page() {
  return <AlarmPageView />;
}
