import { AlarmPageView } from "@/components/tools/AlarmPageView";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-static";

// Same tool, canonical home page ("/") par point karta hai: duplicate content nahi.
export const metadata = buildMetadata({
  title: "Online Alarm Clock: Free Alarm with Snooze & Sounds",
  description:
    "Set a free online alarm clock with five sounds, snooze, daily repeat, custom labels and browser notifications. Works in any modern browser, no sign-up or download.",
  path: "/alarm-clock",
  canonicalPath: "/",
});

export default function Page() {
  return <AlarmPageView schemaPath="/" />;
}
