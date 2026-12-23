import { type ComponentRef } from "react";
import { router, usePathname } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, ScrollView, useWindowDimensions, View } from "react-native";

import { display } from "@/components/Qty";
import { Text } from "@/components/ui/Text";
import { ViewSwitch } from "@/components/ViewSwitch";
import { money } from "@/lib/pricing";
import { products, useShop } from "@/lib/shop";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

export const SITE_MAX = 1200;

export function useSiteLayout() {
  const { width } = useWindowDimensions();
  const wide = width >= 1024;
  const mid = width >= 768;
  const pad = wide ? 48 : mid ? 32 : 20;
  return { width, wide, mid, pad };
}

export type SiteSection = "top" | "products" | "trade" | "use";
const sectionListeners = new Set<(section: SiteSection) => void>();

/** SiteHome listens here, so links to a section scroll the open home page instead of opening a second one. */
export function onSectionRequest(listener: (section: SiteSection) => void) {
  sectionListeners.add(listener);
  return () => {
    sectionListeners.delete(listener);
  };
}

/** Goes to a section of the home page: scrolls when it is open, otherwise opens it at that section. */
export function useGoToSection() {
  const pathname = usePathname();
  return (section: SiteSection) => {
    if (pathname === "/") sectionListeners.forEach((listener) => listener(section));
    else router.navigate(section === "top" ? "/" : `/?section=${section}`);
  };
}

const navLinks: { label: string; section: SiteSection }[] = [
  { label: "Shop", section: "products" },
  { label: "Trade", section: "trade" },
  { label: "How to use", section: "use" },
];

export function SiteShell({
  children,
  scrollRef,
}: {
  children: React.ReactNode;
  scrollRef?: React.RefObject<ComponentRef<typeof ScrollView> | null>;
}) {
  const { wide, mid, pad } = useSiteLayout();
  const c = useThemeColors();
  const goTo = useGoToSection();
  const { count, total } = useShop();
  const inner = {
    width: "100%" as const,
    maxWidth: SITE_MAX,
    alignSelf: "center" as const,
    paddingHorizontal: pad,
  };

  return (
    <View className="flex-1 bg-background">
      <View className="border-b-hairline border-border bg-background" style={{ height: 72 }}>
        <View style={[inner, { height: "100%" }]} className="flex-row items-center justify-between gap-inset">
          <Pressable
            accessibilityRole="link"
            accessibilityLabel="ubeba home"
            onPress={() => goTo("top")}
            className="min-h-[44px] justify-center hover:opacity-80 active:opacity-70"
          >
            <Text className="text-[28px] text-primary" style={[display, { letterSpacing: -1, lineHeight: 32 }]}>
              ubeba
            </Text>
          </Pressable>

          {mid ? (
            <View className="flex-row items-center gap-group">
              {navLinks.map((link) => (
                <Pressable
                  key={link.label}
                  accessibilityRole="link"
                  onPress={() => goTo(link.section)}
                  className="min-h-[44px] justify-center active:opacity-70"
                >
                  <Text className="text-[15px] font-semibold text-foreground hover:text-primary">{link.label}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              count > 0 ? `Basket, ${count} ${count === 1 ? "item" : "items"}, ${money(total)}` : "Basket"
            }
            onPress={() => router.push("/basket")}
            className="min-h-[44px] flex-row items-center gap-stack rounded-full border-hairline border-border bg-card px-4 hover:border-primary/40 active:opacity-80"
          >
            <SymbolView
              {...symbolProps(count > 0 ? "bag.fill" : "bag")}
              size={18}
              tintColor={count > 0 ? c.primary : c.foreground}
            />
            <Text className="text-[15px] font-semibold text-foreground">Basket</Text>
            {count > 0 ? (
              <View className="h-[22px] min-w-[22px] items-center justify-center rounded-full bg-primary px-1.5">
                <Text
                  className="text-[12px] font-semibold text-primary-foreground"
                  style={{ fontVariant: ["tabular-nums"] }}
                >
                  {count}
                </Text>
              </View>
            ) : null}
            {count > 0 && mid ? (
              <Text
                className="text-[15px] font-semibold text-muted-foreground"
                style={{ fontVariant: ["tabular-nums"] }}
              >
                {money(total)}
              </Text>
            ) : null}
          </Pressable>
        </View>
      </View>

      <ScrollView ref={scrollRef} className="flex-1" contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1">{children}</View>

        <View className={`bg-[#24102f] ${wide ? "pb-pause pt-hero" : "py-pause"}`}>
          <View style={inner}>
            <View className={mid ? "flex-row gap-pause" : "gap-group"}>
              <View style={mid ? { flex: 1.5 } : undefined}>
                <Text className="text-[28px] text-white" style={[display, { letterSpacing: -1, lineHeight: 32 }]}>
                  ubeba
                </Text>
                <Text className="mt-item max-w-[320px] text-[15px] text-white/70" style={{ lineHeight: 23 }}>
                  Ube powder, latte mix and spread for home kitchens, cafés and bakeries.
                </Text>
              </View>

              <View style={mid ? { flex: 1 } : undefined} className="gap-stack">
                <Text className="mb-inline text-[15px] font-semibold text-white">Shop</Text>
                {products.map((product) => (
                  <Pressable
                    key={product.id}
                    accessibilityRole="link"
                    onPress={() => router.push(`/product/${product.id}`)}
                    className="self-start py-1 active:opacity-70"
                  >
                    <Text className="text-[15px] text-white/70 hover:text-white">{product.name}</Text>
                  </Pressable>
                ))}
              </View>

              <View style={mid ? { flex: 1 } : undefined} className="gap-stack">
                <Text className="mb-inline text-[15px] font-semibold text-white">Help</Text>
                {[
                  { label: "Trade accounts", go: () => goTo("trade") },
                  { label: "How to use", go: () => goTo("use") },
                  { label: "Basket", go: () => router.push("/basket") },
                ].map((item) => (
                  <Pressable
                    key={item.label}
                    accessibilityRole="link"
                    onPress={item.go}
                    className="self-start py-1 active:opacity-70"
                  >
                    <Text className="text-[15px] text-white/70 hover:text-white">{item.label}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View
              className={`mt-pause border-t-hairline border-white/15 pt-group ${
                mid ? "flex-row items-center justify-between gap-inset" : "items-center gap-inset"
              }`}
            >
              <Text className={`text-[13px] text-white/60 ${mid ? "" : "text-center"}`}>
                Sample products and prices, for demonstration only. No payment is taken.
              </Text>
              <ViewSwitch tone="dark" />
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
