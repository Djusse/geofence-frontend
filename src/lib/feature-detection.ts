/**
 * Cross-browser feature detection — Requirements 17.2, 17.4
 */

export interface BrowserCapabilities {
  supportsServiceWorker: boolean;
  supportsIntersectionObserver: boolean;
  supportsFetch: boolean;
  supportsLocalStorage: boolean;
  isSupportedBrowser: boolean;
  browserName: string;
}

function detectBrowserName(): string {
  if (typeof navigator === "undefined") return "unknown";
  const ua = navigator.userAgent;
  if (ua.includes("Firefox")) return "Firefox";
  if (ua.includes("Edg/")) return "Edge";
  if (ua.includes("Chrome")) return "Chrome";
  if (ua.includes("Safari")) return "Safari";
  return "unknown";
}

export function detectCapabilities(): BrowserCapabilities {
  const supportsServiceWorker =
    typeof window !== "undefined" && "serviceWorker" in navigator;
  const supportsIntersectionObserver =
    typeof window !== "undefined" && "IntersectionObserver" in window;
  const supportsFetch = typeof window !== "undefined" && "fetch" in window;
  let supportsLocalStorage = false;
  try {
    localStorage.setItem("__gf_test", "1");
    localStorage.removeItem("__gf_test");
    supportsLocalStorage = true;
  } catch {
    supportsLocalStorage = false;
  }

  const browserName = detectBrowserName();
  const isSupportedBrowser =
    supportsFetch &&
    supportsLocalStorage &&
  (browserName === "Chrome" ||
    browserName === "Firefox" ||
    browserName === "Safari" ||
    browserName === "Edge" ||
    browserName === "unknown");

  return {
    supportsServiceWorker,
    supportsIntersectionObserver,
    supportsFetch,
    supportsLocalStorage,
    isSupportedBrowser,
    browserName,
  };
}
