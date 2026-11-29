export type NotifyState = NotificationPermission | "unsupported";

export function notifyPermission(): NotifyState {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  return Notification.permission;
}

export async function requestNotify(): Promise<NotifyState> {
  if (notifyPermission() === "unsupported") return "unsupported";
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export function showNotification(title: string, body: string, tag: string) {
  if (notifyPermission() !== "granted") return;
  try {
    const n = new Notification(title, { body, tag, icon: "/icon.svg", requireInteraction: true });
    n.onclick = () => {
      window.focus();
      n.close();
    };
  } catch {
    /* some mobile browsers need a service worker; ignore */
  }
}
