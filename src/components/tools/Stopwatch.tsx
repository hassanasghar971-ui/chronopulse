"use client";

import { useEffect, useMemo, useState } from "react";
import { useSettings } from "@/context/SettingsContext";
import { useLanguage } from "@/context/LanguageContext";
import { useFullscreen } from "@/hooks/useFullscreen";
import { useLiveTitle } from "@/hooks/useLiveTitle";
import { useHotkeys } from "@/hooks/useHotkeys";
import { usePersistentState } from "@/hooks/usePersistentState";
import { useWakeLock } from "@/hooks/useWakeLock";
import { elapsedText, formatElapsed, type Precision } from "@/lib/toolUtils";
import { StageBar } from "./StageBar";

type Status = "idle" | "running" | "stopped";
type Store = { status: Status; startedAt: number | null; accMs: number; laps: number[] };

const DEFAULT: Store = { status: "idle", startedAt: null, accMs: 0, laps: [] };
const MAX_LAPS = 1000;

function sanitize(raw: unknown): Store | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const status: Status = r.status === "running" || r.status === "stopped" ? r.status : "idle";
  const startedAt = typeof r.startedAt === "number" ? r.startedAt : null;
  if (status === "running" && startedAt === null) return null;
  return {
    status,
    startedAt: status === "running" ? startedAt : null,
    accMs: typeof r.accMs === "number" && r.accMs >= 0 ? r.accMs : 0,
    laps: Array.isArray(r.laps) ? r.laps.filter((x): x is number => typeof x === "number").slice(0, MAX_LAPS) : [],
  };
}

/** Sirf ye component har frame re-render hota hai, lap table nahi. */
function Display({
  running,
  startedAt,
  accMs,
  precision,
  active,
}: {
  running: boolean;
  startedAt: number | null;
  accMs: number;
  precision: Precision;
  active: boolean;
}) {
  const [ms, setMs] = useState(accMs);

  useEffect(() => {
    if (!running || startedAt === null) {
      setMs(accMs);
      return;
    }
    const calc = () => accMs + (Date.now() - startedAt);
    let raf = 0;
    const loop = () => {
      setMs(calc());
      raf = requestAnimationFrame(loop);
    };
    loop();
    // Background tab me rAF ruk jata hai; interval title ko zinda rakhta hai.
    const iv = window.setInterval(() => setMs(calc()), 500);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(iv);
    };
  }, [running, startedAt, accMs]);

  const e = formatElapsed(ms, precision);
  useLiveTitle(active ? `${e.days ? `${e.days}d ` : ""}${e.hms}` : null);

  return (
    <div
      role="timer"
      className="digits fs-big text-center text-[clamp(2.4rem,11vw,6.5rem)] leading-none text-digits"
    >
      {e.days > 0 && <span className="me-3 text-[0.5em] text-muted">{e.days}d</span>}
      {e.hms}
      <span className="text-[0.55em] text-muted">.{e.frac}</span>
    </div>
  );
}

export function Stopwatch() {
  const { settings, update } = useSettings();
  const { t } = useLanguage();
  const { isFs, toggle: toggleFs } = useFullscreen();
  const wake = useWakeLock();
  const [sw, setSw] = usePersistentState<Store>("cp:stopwatch:v1", DEFAULT, sanitize);
  const [copied, setCopied] = useState(false);
  const precision = settings.precision as Precision;

  const start = () => setSw((p) => ({ ...p, status: "running", startedAt: Date.now() }));
  const stop = () =>
    setSw((p) =>
      p.status !== "running" || p.startedAt === null
        ? p
        : { ...p, status: "stopped", startedAt: null, accMs: p.accMs + (Date.now() - p.startedAt) }
    );
  const lap = () =>
    setSw((p) => {
      if (p.status !== "running" || p.startedAt === null || p.laps.length >= MAX_LAPS) return p;
      return { ...p, laps: [...p.laps, p.accMs + (Date.now() - p.startedAt)] };
    });
  const reset = () => setSw(DEFAULT);

  const running = sw.status === "running";

  useHotkeys({
    " ": () => (running ? stop() : start()),
    l: () => lap(),
    r: () => {
      if (!running) reset();
    },
  });

  const rows = useMemo(
    () => sw.laps.map((total, i) => ({ n: i + 1, total, split: total - (i ? sw.laps[i - 1] : 0) })),
    [sw.laps]
  );
  const { fast, slow } = useMemo(() => {
    if (rows.length < 2) return { fast: -1, slow: -1 };
    const splits = rows.map((r) => r.split);
    const mn = Math.min(...splits);
    const mx = Math.max(...splits);
    return mn === mx ? { fast: -1, slow: -1 } : { fast: mn, slow: mx };
  }, [rows]);

  const copy = async () => {
    const text = rows
      .map((r) => `${t("sw.lap")} ${r.n}\t${elapsedText(r.split, precision)}\t${elapsedText(r.total, precision)}`)
      .join("\n");
    try {
      await navigator.clipboard.writeText(`#\t${t("sw.split")}\t${t("sw.total")}\n${text}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked */
    }
  };

  const exportCsv = () => {
    const csv = [
      "Lap,Split,Total",
      ...rows.map((r) => `${r.n},${elapsedText(r.split, precision)},${elapsedText(r.total, precision)}`),
    ].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "chronopulse-laps.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="fs-stage card p-5 sm:p-8">
        <StageBar isFs={isFs} onFs={toggleFs} wake={wake} />
        <div className="mt-6">
          <Display
            running={running}
            startedAt={sw.startedAt}
            accMs={sw.accMs}
            precision={precision}
            active={sw.status !== "idle"}
          />
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {running ? (
            <>
              <button type="button" className="btn btn-primary min-w-28" onClick={stop}>
                {t("tool.stop")}
              </button>
              <button type="button" className="btn min-w-28" onClick={lap}>
                {t("sw.lap")}
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn btn-primary min-w-28" onClick={start}>
                {sw.status === "stopped" ? t("tool.resume") : t("tool.start")}
              </button>
              {sw.status === "stopped" && (
                <button type="button" className="btn min-w-28" onClick={reset}>
                  {t("tool.reset")}
                </button>
              )}
            </>
          )}
        </div>

        <div className="fs-hide mt-6 flex flex-wrap items-center justify-center gap-2">
          <span className="text-sm text-muted">{t("sw.precision")}:</span>
          {([1, 2, 3] as const).map((p) => (
            <button
              key={p}
              type="button"
              className="chip"
              aria-pressed={precision === p}
              onClick={() => update({ precision: p })}
            >
              .{"0".repeat(p)}
            </button>
          ))}
        </div>
      </div>

      <section className="fs-hide card mt-6 p-5 sm:p-6" aria-labelledby="laps">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="laps" className="text-lg font-semibold text-ink">
            {t("sw.laps")} {rows.length > 0 && <span className="text-muted">({rows.length})</span>}
          </h2>
          {rows.length > 0 && (
            <div className="flex gap-2">
              <button type="button" className="chip" onClick={copy}>
                {copied ? t("sw.copied") : t("sw.copy")}
              </button>
              <button type="button" className="chip" onClick={exportCsv}>
                {t("sw.csv")}
              </button>
            </div>
          )}
        </div>

        {rows.length === 0 ? (
          <p className="mt-3 text-sm text-muted">{t("sw.noLaps")}</p>
        ) : (
          <div className="mt-4 max-h-96 overflow-auto">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-surface text-muted">
                <tr className="border-b border-line">
                  <th className="py-2 pe-3 font-medium">#</th>
                  <th className="py-2 pe-3 font-medium">{t("sw.split")}</th>
                  <th className="py-2 font-medium">{t("sw.total")}</th>
                </tr>
              </thead>
              <tbody>
                {[...rows].reverse().map((r) => (
                  <tr key={r.n} className="border-b border-line">
                    <td className="py-2 pe-3 digits text-muted">{r.n}</td>
                    <td className="py-2 pe-3 digits text-ink">
                      {elapsedText(r.split, precision)}
                      {r.split === fast && (
                        <span className="ms-2 rounded bg-elevated px-1.5 py-0.5 text-xs text-accent">{t("sw.fastest")}</span>
                      )}
                      {r.split === slow && (
                        <span className="ms-2 rounded bg-elevated px-1.5 py-0.5 text-xs text-muted">{t("sw.slowest")}</span>
                      )}
                    </td>
                    <td className="py-2 digits text-muted">{elapsedText(r.total, precision)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
