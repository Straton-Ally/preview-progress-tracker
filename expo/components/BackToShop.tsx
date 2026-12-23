import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Platform, Pressable } from "react-native";

import { Text } from "@/components/ui/Text";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

/** A "Shop" back button for a web page opened straight from a link, where the header has no back button of its own. */
export function BackToShop() {
  const c = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Back to the shop"
      onPress={() => router.replace("/")}
      className="min-h-[44px] flex-row items-center gap-inline pl-stack pr-item active:opacity-60"
    >
      <SymbolView {...symbolProps("chevron.left")} size={22} tintColor={c.primary} />
      <Text className="text-[17px] text-primary">Shop</Text>
    </Pressable>
  );
}

/** headerLeft for a stack screen: the back button only when the web page has no history to go back to. */
BackToShop.when = () => (Platform.OS === "web" && !canGoBack() ? () => <BackToShop /> : undefined);

// The router is not ready during the first render of a page opened from a link; it has no history then either.
function canGoBack() {
  try {
    return router.canGoBack();
  } catch {
    return false;
  }
}
