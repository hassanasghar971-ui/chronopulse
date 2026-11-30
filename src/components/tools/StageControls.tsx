"use client";

import type { ReactNode } from "react";
import { useTr } from "@/hooks/useTr";

type Wake = {
  supported: boolean;
  active: boolean;
  toggle: () => unknown;
  error?: unknown;
};

type Props = {
  isFs: boolean;
  onFullscreen: () => void;
  wake?: Wake;
  children?: ReactNode;
};

export function StageControls({ isFs, onFullscreen, wake, children }: Props) {
  const tr = useTr();
  return (
    <div className="chrome-hide flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2" role="toolbar" aria-label="Controls">
        {children}
        {wake?.supported ? (
          <button
            type="button"
            className={`btn ${wake.active ? "btn-primary" : "btn-ghost"}`}
            aria-pressed={wake.active}
            onClick={() => void wake.toggle()}
          >
            {wake.active ? tr("stage.awakeOn", "Screen stays on") : tr("stage.keepAwake", "Keep screen on")}
          </button>
        ) : null}
        <button type="button" className="btn btn-ghost" onClick={onFullscreen}>
          {isFs ? tr("stage.exitFullscreen", "Exit Full Screen") : tr("stage.fullscreen", "Full Screen")}
          <span className="ml-1 text-muted">(F)</span>
        </button>
      </div>
      {wake?.error ? (
        <p className="text-xs text-muted" role="status">
          {tr("tool.wakeBlocked", "Your browser blocked keeping the screen on. Try again after tapping the page.")}
        </p>
      ) : null}
    </div>
  );
}

export default StageControls;
