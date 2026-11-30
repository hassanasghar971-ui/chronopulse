import { siteConfig } from "@/config/siteConfig";

type Params = Record<string, string | number | null | undefined>;

/** Browser mein current origin use hota hai, taaki test/preview deploy par bhi link sahi chale. */
export function buildShareUrl(path: string, params?: Params): string {
  const origin =
    typeof window !== "undefined" ? window.location.origin : siteConfig.url.replace(/\/$/, "");
  const u = new URL(path, origin);
  for (const [k, v] of Object.entries(params ?? {})) {
    if (v !== undefined && v !== null && v !== "") u.searchParams.set(k, String(v));
  }
  return u.toString();
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall back below */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function canNativeShare(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.share === "function";
}

export type ShareResult = "shared" | "copied" | "cancelled" | "failed";

/** Native share sheet (mobile) ya clipboard fallback. */
export async function shareLink(data: { title: string; text?: string; url: string }): Promise<ShareResult> {
  if (canNativeShare()) {
    try {
      await navigator.share(data);
      return "shared";
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return "cancelled";
      /* koi aur error: copy par girao */
    }
  }
  return (await copyText(data.url)) ? "copied" : "failed";
}
