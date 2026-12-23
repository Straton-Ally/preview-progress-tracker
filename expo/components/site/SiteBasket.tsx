import { Image } from "expo-image";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { display, Qty } from "@/components/Qty";
import { SITE_MAX, SiteShell, useSiteLayout } from "@/components/site/SiteShell";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { success } from "@/lib/haptics";
import { money } from "@/lib/pricing";
import { clearBasket, type Line, setQty, useShop } from "@/lib/shop";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

const tab = { fontVariant: ["tabular-nums" as const] };

function BasketRow({ line, mid }: { line: Line; mid: boolean }) {
  const c = useThemeColors();
  const remove = () => setQty(line.key, 0);

  if (!mid) {
    return (
      <View className="gap-item py-inset">
        <View className="flex-row items-center gap-item">
          <Image source={line.product.image} contentFit="cover" style={{ width: 80, height: 80, borderRadius: 14 }} />
          <View className="flex-1">
            <Text className="text-[17px] font-semibold">
              {line.product.name} {line.weight.label}
            </Text>
            <Text className="mt-inline text-[15px] text-muted-foreground" style={tab}>
              {money(line.unit)} each
            </Text>
            {line.saved > 0 ? (
              <Text className="mt-inline text-[13px] text-primary" style={tab}>
                Volume price saves {money(line.saved)}
              </Text>
            ) : null}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remove ${line.product.name} ${line.weight.label}`}
            onPress={remove}
            className="min-h-[44px] min-w-[44px] items-center justify-center rounded-control active:bg-secondary"
          >
            <SymbolView {...symbolProps("trash")} size={20} tintColor={c.mutedForeground} />
          </Pressable>
        </View>
        <View className="flex-row items-center justify-between gap-item">
          <Qty
            label={`${line.product.name} ${line.weight.label} quantity`}
            value={line.qty}
            onChange={(v) => setQty(line.key, v)}
          />
          <Text className="text-[17px] font-semibold" style={tab}>
            {money(line.total)}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-row items-center gap-inset py-inset">
      <Image source={line.product.image} contentFit="cover" style={{ width: 80, height: 80, borderRadius: 14 }} />
      <View className="flex-1">
        <Text className="text-[17px] font-semibold">
          {line.product.name} {line.weight.label}
        </Text>
        <Text className="mt-inline text-[15px] text-muted-foreground" style={tab}>
          {money(line.unit)} each
        </Text>
        {line.saved > 0 ? (
          <Text className="mt-inline text-[13px] text-primary" style={tab}>
            Volume price saves {money(line.saved)}
          </Text>
        ) : null}
      </View>
      <Qty
        label={`${line.product.name} ${line.weight.label} quantity`}
        value={line.qty}
        onChange={(v) => setQty(line.key, v)}
      />
      <Text className="text-right text-[17px] font-semibold" style={[tab, { minWidth: 90 }]}>
        {money(line.total)}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Remove ${line.product.name} ${line.weight.label}`}
        onPress={remove}
        className="min-h-[44px] min-w-[44px] items-center justify-center rounded-control active:bg-secondary"
      >
        <SymbolView {...symbolProps("trash")} size={20} tintColor={c.mutedForeground} />
      </Pressable>
    </View>
  );
}

export function SiteBasket() {
  const { wide, mid, pad } = useSiteLayout();
  const c = useThemeColors();
  const shop = useShop();
  const [done, setDone] = useState<"retail" | "trade" | "both" | null>(null);

  const retail = shop.lines.filter((l) => l.mode === "retail");
  const trade = shop.lines.filter((l) => l.mode === "trade");
  const sections = [
    ...(retail.length ? [{ title: "Shop basket", data: retail }] : []),
    ...(trade.length ? [{ title: "Trade order", data: trade }] : []),
  ];
  const saved = trade.reduce((n, l) => n + l.saved, 0);

  const inner = {
    width: "100%" as const,
    maxWidth: SITE_MAX,
    alignSelf: "center" as const,
    paddingHorizontal: pad,
  };

  return (
    <SiteShell>
      <View className={wide ? "py-pause" : "py-group"}>
        <View style={inner}>
          <Text
            style={[
              display,
              wide
                ? { fontSize: 48, lineHeight: 52, letterSpacing: -1 }
                : { fontSize: 36, lineHeight: 40, letterSpacing: -0.6 },
            ]}
          >
            Your basket
          </Text>

          {done || sections.length === 0 ? (
            <View
              className="mx-auto my-pause items-center rounded-card border-hairline border-border bg-card p-group"
              style={{ width: "100%", maxWidth: 520, alignSelf: "center" }}
            >
              <SymbolView {...symbolProps(done ? "checkmark.circle.fill" : "bag")} size={56} tintColor={c.primary} />
              <Text className="mt-inset text-center text-[28px]" style={[display, { lineHeight: 34 }]}>
                {done === "retail"
                  ? "Your order has been prepared."
                  : done
                    ? "Your wholesale order has been prepared successfully."
                    : "Your basket is empty"}
              </Text>
              <Text className="mt-stack text-center text-[17px] text-muted-foreground" style={{ lineHeight: 25 }}>
                {done
                  ? "This is a demonstration: nothing was charged and no order was sent."
                  : "Add something from the shop to see it here."}
              </Text>
              <Button className="mt-group min-h-[52px] px-6" onPress={() => router.navigate("/")}>
                Continue shopping
              </Button>
            </View>
          ) : (
            <View className={`mt-group ${wide ? "flex-row items-start" : "gap-group"}`} style={wide ? { gap: 48 } : undefined}>
              <View style={wide ? { flex: 1.6 } : undefined} className="gap-group">
                {sections.map((section) => (
                  <View key={section.title}>
                    <Text className="mb-stack text-[24px]" style={[display, { lineHeight: 30 }]}>
                      {section.title}
                    </Text>
                    <View className="border-t-hairline border-border">
                      {section.data.map((line) => (
                        <View key={line.key} className="border-b-hairline border-border">
                          <BasketRow line={line} mid={mid} />
                        </View>
                      ))}
                    </View>
                  </View>
                ))}
              </View>

              <View
                style={wide ? { flex: 1 } : undefined}
                className="rounded-card border-hairline border-border bg-card p-group"
              >
                <Text className="text-[22px]" style={[display, { lineHeight: 28 }]}>
                  Order summary
                </Text>

                <View className="mt-inset gap-item">
                  <View className="flex-row justify-between">
                    <Text className="text-[16px] text-muted-foreground">Items</Text>
                    <Text className="text-[16px] font-semibold" style={tab}>
                      {shop.count}
                    </Text>
                  </View>
                  {saved > 0 ? (
                    <View className="flex-row justify-between">
                      <Text className="text-[16px] text-muted-foreground">Volume discount</Text>
                      <Text className="text-[16px] font-semibold text-primary" style={tab}>
                        −{money(saved)}
                      </Text>
                    </View>
                  ) : null}
                  <View className="flex-row justify-between">
                    <Text className="text-[16px] text-muted-foreground">
                      Delivery{trade.length ? " and VAT" : ""}
                    </Text>
                    <Text className="text-[16px] text-muted-foreground">Added at checkout</Text>
                  </View>
                </View>

                <View className="my-inset h-hairline bg-border" />

                <View className="flex-row items-baseline justify-between">
                  <Text className="text-[17px] font-semibold">Subtotal</Text>
                  <Text className="text-[32px]" style={[display, tab, { lineHeight: 36 }]}>
                    {money(shop.total)}
                  </Text>
                </View>

                <Button
                  className="mt-group min-h-[52px]"
                  onPress={() => {
                    success();
                    setDone(trade.length ? (retail.length ? "both" : "trade") : "retail");
                    clearBasket();
                  }}
                >
                  {trade.length ? "Submit demo order" : "Demo checkout"}
                </Button>
                <Text className="mt-item text-center text-[13px] text-muted-foreground">
                  Demonstration only. No payment is taken.
                </Text>
                <Button variant="ghost" className="mt-stack" onPress={() => router.navigate("/")}>
                  Continue shopping
                </Button>
              </View>
            </View>
          )}
        </View>
      </View>
    </SiteShell>
  );
}
