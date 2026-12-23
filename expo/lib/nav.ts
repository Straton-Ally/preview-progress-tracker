import { router } from "expo-router";

/**
 * Goes back, or to the shop when there is nothing to go back to: a page opened straight from a link or a
 * refresh on the web has no history, and `router.back()` would do nothing there.
 */
export function goBack() {
  let canGoBack = false;
  try {
    canGoBack = router.canGoBack();
  } catch {}
  if (canGoBack) router.back();
  else router.replace("/");
}
