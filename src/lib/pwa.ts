export type InstallChoice = "accepted" | "dismissed" | "unavailable";

export type BipEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

type Snap = { deferred: BipEvent | null; installed: boolean };

export const SERVER_SNAP: Snap = { deferred: null, installed: false };

let snap: Snap = SERVER_SNAP;
let attached = false;
const subs = new Set<() => void>();

function set(next: Partial<Snap>) {
  snap = { ...snap, ...next };
  subs.forEach((f) => f());
}

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

/** Idempotent: PwaRegister (layout) aur hook dono call kar sakte hain. */
export function attachInstallCapture() {
  if (attached || typeof window === "undefined") return;
  attached = true;
  if (isStandalone()) set({ installed: true });
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    set({ deferred: e as BipEvent });
  });
  window.addEventListener("appinstalled", () => set({ installed: true, deferred: null }));
}

export function subscribeInstall(fn: () => void) {
  subs.add(fn);
  return () => {
    subs.delete(fn);
  };
}

export const getInstallSnapshot = () => snap;

export async function promptInstall(): Promise<InstallChoice> {
  const e = snap.deferred;
  if (!e) return "unavailable";
  try {
    await e.prompt();
    const { outcome } = await e.userChoice;
    set({ deferred: null });
    return outcome;
  } catch {
    return "unavailable";
  }
}
