"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTr } from "@/hooks/useTr";
import {
  alarmPresetLinks,
  cityLinks,
  relatedTools,
  timerPresetLinks,
  type LinkItem,
} from "@/lib/internalLinks";

function Group({ title, items }: { title: string; items: LinkItem[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold text-ink">{title}</h3>
      <ul className="flex flex-wrap gap-2">
        {items.map((i) => (
          <li key={i.href}>
            <Link href={i.href} className="chip">
              {i.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function RelatedTools() {
  const tr = useTr();
  const pathname = usePathname() || "/";
  const isAlarm = pathname === "/" || pathname.startsWith("/alarm");
  const isTimer = pathname.startsWith("/timer");

  return (
    <nav
      aria-label={tr("related.aria", "Related tools and pages")}
      className="fs-hide mt-10 space-y-5 border-t border-line pt-6"
    >
      <Group title={tr("related.tools", "More tools")} items={relatedTools(pathname)} />
      {isAlarm ? <Group title={tr("related.alarms", "Popular alarm times")} items={alarmPresetLinks(8)} /> : null}
      {isTimer ? <Group title={tr("related.timers", "Popular timers")} items={timerPresetLinks(8)} /> : null}
      <Group
        title={tr("related.zones", "Popular time zones")}
        items={cityLinks(6).filter((l) => l.href !== pathname)}
      />
    </nav>
  );
}

export default RelatedTools;
