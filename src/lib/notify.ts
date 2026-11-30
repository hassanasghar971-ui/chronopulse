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

/**
 * Pehle Service Worker se (mobile + background tab ke liye behtar),
 * warna classic `new Notification`. Click par existing window focus hoti hai.
 */
export async function showNotification(title: string, body: string, tag: string): Promise<void> {
  if (notifyPermission() !== "granted") return;
  const options: NotificationOptions = {
    body,
    tag,
    icon: "/apple-icon",
    requireInteraction: true,
    data: { url: window.location.pathname },
  };

  try {
    if ("serviceWorker" in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.showNotification(title, options);
        return;
      }
    }
  } catch {
    /* fall through to classic API */
  }

  try {
    const n = new Notification(title, options);
    n.onclick = () => {
      window.focus();
      n.close();
    };
  } catch {
    /* some mobile browsers need a service worker; ignore */
  }
}

/** Alarm stop hone par persistent notification band karne ke liye. */
export async function clearNotifications(tag: string): Promise<void> {
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    const list = await reg?.getNotifications({ tag });
    list?.forEach((n) => n.close());
  } catch {
    /* ignore */
  }
}
