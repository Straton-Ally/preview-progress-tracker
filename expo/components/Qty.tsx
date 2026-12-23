import { SymbolView } from "expo-symbols";
import { Pressable, ScrollView, View } from "react-native";

import { Text } from "@/components/ui/Text";
import { tick } from "@/lib/haptics";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

export function Qty({ value, onChange, min = 0, label }: { value: number; onChange: (v: number) => void; min?: number; label: string }) {
  const c = useThemeColors();
  const step = (d: number) => {
    const next = Math.max(min, value + d);
    if (next === value) return;
    tick();
    onChange(next);
  };
  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: String(value) }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(e) => step(e.nativeEvent.actionName === "increment" ? 1 : -1)}
      className="flex-row items-center rounded-control bg-secondary"
    >
      <Pressable onPress={() => step(-1)} disabled={value <= min} className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-50" style={{ opacity: value <= min ? 0.35 : 1 }}>
        <SymbolView {...symbolProps("minus")} size={18} tintColor={c.foreground} />
      </Pressable>
      <Text className="min-w-[32px] text-center text-[17px] font-semibold" style={{ fontVariant: ["tabular-nums"] }}>
        {value}
      </Text>
      <Pressable onPress={() => step(1)} className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-50">
        <SymbolView {...symbolProps("plus")} size={18} tintColor={c.foreground} />
      </Pressable>
    </View>
  );
}

/** `scroll` keeps the chips on one line that scrolls sideways, for rows that would otherwise wrap on narrow phones. */
export function Chips({ options, value, onChange, scroll }: { options: string[]; value: string; onChange: (v: string) => void; scroll?: boolean }) {
  const chips = options.map((o) => {
        const on = o === value;
        return (
          <Pressable
            key={o}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => {
              if (!on) tick();
              onChange(o);
            }}
            className={`min-h-[44px] min-w-[44px] items-center justify-center rounded-control px-4 active:opacity-70 ${on ? "bg-primary" : "bg-secondary"}`}
          >
            <Text className={`text-[15px] font-semibold ${on ? "text-primary-foreground" : "text-foreground"}`}>{o}</Text>
          </Pressable>
        );
  });
  if (scroll) {
    return (
      // Bleeds to the screen edges (-mx-margin) so chips scroll under the page margin instead of being cut at it.
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-margin" contentContainerClassName="gap-stack px-margin">
        {chips}
      </ScrollView>
    );
  }
  return <View className="flex-row flex-wrap gap-stack">{chips}</View>;
}

export const display = { fontFamily: "BricolageGrotesque_700Bold" } as const;
