import { useSyncExternalStore } from "react";
import { Platform } from "react-native";

// Web only: show the phone app ("mobile") or the full website ("website"). Native apps are always "mobile".
export type ViewMode = "mobile" | "website";

const KEY = "ubeba-view-mode";
// The phone's type check has no DOM types, so the few browser calls used here are typed inline.
type Browser = {
  innerWidth: number;
  localStorage: { getItem(key: string): string | null; setItem(key: string, value: string): void };
  scrollTo?: (x: number, y: number) => void;
  document: { documentElement: { classList: { toggle(token: string, force?: boolean): void } } };
};
const browser = Platform.OS === "web" && typeof globalThis !== "undefined" && "document" in globalThis ? (globalThis as unknown as Browser) : null;
const isWeb = browser !== null;

// public/index.html runs the same choice before the app loads and sets the class on <html>, so the first paint matches.
function initial(): ViewMode {
  if (!isWeb) return "mobile";
  try {
    const saved = browser!.localStorage.getItem(KEY);
    if (saved === "mobile" || saved === "website") return saved;
  } catch {}
  return browser!.innerWidth >= 900 ? "website" : "mobile";
}

let mode: ViewMode = initial();
const listeners = new Set<() => void>();

function applyClass(next: ViewMode) {
  if (!isWeb) return;
  const html = browser!.document.documentElement;
  html.classList.toggle("view-website", next === "website");
  html.classList.toggle("view-mobile", next === "mobile");
}
applyClass(mode);

export function setViewMode(next: ViewMode) {
  if (!isWeb || next === mode) return;
  mode = next;
  try {
    browser!.localStorage.setItem(KEY, next);
  } catch {}
  applyClass(next);
  browser!.scrollTo?.(0, 0);
  listeners.forEach((l) => l());
}

export function useViewMode(): ViewMode {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => mode,
    () => mode,
  );
}

/** True when the website layout should replace the phone screens. */
export function useIsWebsite(): boolean {
  return useViewMode() === "website";
}
