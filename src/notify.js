// 请求浏览器通知权限
export async function requestNotifyPermission() {
  if (!("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  const result = await Notification.requestPermission();
  return result === "granted";
}

// 显示系统通知（优先通过 Service Worker）
export function showNotify(title, options = {}) {
  if (!("Notification" in window)) return;
  if (Notification.permission !== "granted") return;

  const defaults = {
    icon: "/icons/icon.svg",
    badge: "/icons/icon.svg",
    vibrate: [200, 100, 200],
    tag: "love-dining",
    renotify: true,
  };

  if (navigator.serviceWorker?.controller) {
    navigator.serviceWorker.ready.then((reg) => {
      reg.showNotification(title, { ...defaults, ...options });
    });
  } else {
    new Notification(title, { ...defaults, ...options });
  }
}