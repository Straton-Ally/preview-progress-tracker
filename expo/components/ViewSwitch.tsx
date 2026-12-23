import { SymbolView } from "expo-symbols";
import { Platform, Pressable, View } from "react-native";

import { Text } from "@/components/ui/Text";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { setViewMode, useViewMode } from "@/lib/viewMode";

/**
 * Web only: switches between the phone app and the full website. Renders nothing in the native apps.
 * `tone="dark"` is for the website footer's dark band.
 */
export function ViewSwitch({ tone = "light", className }: { tone?: "light" | "dark"; className?: string }) {
  const mode = useViewMode();
  const c = useThemeColors();
  if (Platform.OS !== "web") return null;

  const toWebsite = mode === "mobile";
  const label = toWebsite ? "Switch to website view" : "Switch to mobile view";
  const hint = toWebsite ? "See Ubeba as a full desktop website" : "See Ubeba as the phone app";
  const dark = tone === "dark";

  return (
    <View className={className}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={hint}
        onPress={() => setViewMode(toWebsite ? "website" : "mobile")}
        className={`min-h-[48px] flex-row items-center justify-center gap-stack self-center rounded-full border px-5 active:opacity-70 ${
          dark ? "border-white/30 bg-white/10" : "border-primary/30 bg-primary/10"
        }`}
      >
        <SymbolView {...symbolProps(toWebsite ? "desktopcomputer" : "iphone", { android: toWebsite ? "computer" : "smartphone" })} size={18} tintColor={dark ? "#ffffff" : c.primary} />
        <Text className={`text-[15px] font-semibold ${dark ? "text-white" : "text-primary"}`}>{label}</Text>
      </Pressable>
    </View>
  );
}
