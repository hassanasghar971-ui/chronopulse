"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { buildShareUrl, canNativeShare, copyText, shareLink } from "@/lib/share";

type Props = {
  path: string;
  params?: Record<string, string | number | null | undefined>;
  title: string;
  text?: string;
};

type State = "idle" | "copied" | "shared" | "failed";

export function ShareButton({ path, params, title, text }: Props) {
  const { t } = useLanguage();
  const [state, setState] = useState<State>("idle");
  const [native, setNative] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    setNative(canNativeShare());
    return () => window.clearTimeout(timer.current);
  }, []);

  const flash = (s: State) => {
    setState(s);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2000);
  };

  const copy = async () => flash((await copyText(buildShareUrl(path, params))) ? "copied" : "failed");

  const share = async () => {
    const r = await shareLink({ title, text, url: buildShareUrl(path, params) });
    if (r === "shared") flash("shared");
    else if (r === "copied") flash("copied");
    else if (r === "failed") flash("failed");
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" className="chip" onClick={copy}>
        {state === "copied" ? t("share.copied") : t("share.copy")}
      </button>
      {native && (
        <button type="button" className="chip" onClick={share}>
          {state === "shared" ? t("share.shared") : t("share.share")}
        </button>
      )}
      <span role="status" className="text-sm text-muted">
        {state === "failed" ? t("share.failed") : ""}
      </span>
    </div>
  );
}
