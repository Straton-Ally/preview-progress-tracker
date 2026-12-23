import { Image } from "expo-image";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import { Pressable, View } from "react-native";

import { Chips, display, Qty } from "@/components/Qty";
import { SiteProductCard } from "@/components/site/SiteProductCard";
import { SITE_MAX, SiteShell, useGoToSection, useSiteLayout } from "@/components/site/SiteShell";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { success } from "@/lib/haptics";
import { money, tierPrice, TIERS } from "@/lib/pricing";
import { getQty, lineKey, type Product, products, setQty } from "@/lib/shop";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

function chunk<T>(items: T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) rows.push(items.slice(i, i + size));
  return rows;
}

export function SiteProduct({ product }: { product: Product }) {
  const { wide, mid, pad } = useSiteLayout();
  const c = useThemeColors();
  const toast = useToast();
  const goTo = useGoToSection();
  const [label, setLabel] = useState(product.weights[0].label);
  const [qty, setCount] = useState(1);

  useEffect(() => {
    setLabel(product.weights[0].label);
    setCount(1);
  }, [product.id, product.weights]);

  const weight = product.weights.find((w) => w.label === label) ?? product.weights[0];
  const lastTier = TIERS.length - 1;
  const related = products.filter((p) => p.id !== product.id).slice(0, 3);
  const relCols = wide ? 3 : mid ? 2 : 1;
  const relRows = chunk(related, relCols);

  const inner = {
    width: "100%" as const,
    maxWidth: SITE_MAX,
    alignSelf: "center" as const,
    paddingHorizontal: pad,
  };

  const add = () => {
    const key = lineKey("retail", product.id, weight.label);
    const before = getQty(key);
    setQty(key, before + qty);
    success();
    toast.show({
      message: `${qty} × ${product.name} ${weight.label} added`,
      action: { label: "Undo", onPress: () => setQty(key, before) },
    });
    setCount(1);
  };

  const infoItems = [
    { icon: "leaf" as const, title: "How to use", body: product.use },
    { icon: "info.circle" as const, title: "Storage", body: product.storage },
    { icon: "shippingbox" as const, title: "Delivery", body: "Delivery cost and timing are shown at checkout." },
  ];

  return (
    <SiteShell>
      <View className={wide ? "py-pause" : "py-group"}>
        <View style={inner}>
          {/* Breadcrumb */}
          <View className="flex-row items-center gap-stack pb-group">
            <Pressable
              accessibilityRole="link"
              onPress={() => router.navigate("/")}
              className="min-h-[36px] justify-center active:opacity-70"
            >
              <Text className="text-[15px] font-semibold text-primary hover:opacity-80">Shop</Text>
            </Pressable>
            <SymbolView {...symbolProps("chevron.right")} size={14} tintColor={c.mutedForeground} />
            <Text className="text-[15px] text-muted-foreground">{product.name}</Text>
          </View>

          {/* Product columns */}
          <View className={wide ? "flex-row items-start" : "gap-group"} style={wide ? { gap: 64 } : undefined}>
            <View style={wide ? { flex: 1 } : undefined}>
              <View className="overflow-hidden rounded-hero border-hairline border-border bg-card">
                <Image
                  source={product.image}
                  contentFit="cover"
                  transition={200}
                  style={{ width: "100%", aspectRatio: 1 }}
                />
              </View>
            </View>

            <View style={wide ? { flex: 1 } : undefined}>
              {product.badge ? (
                <View className="mb-item self-start rounded-full bg-primary px-3 py-1">
                  <Text className="text-[13px] font-semibold text-primary-foreground">{product.badge}</Text>
                </View>
              ) : null}

              <Text
                style={[
                  display,
                  wide
                    ? { fontSize: 48, lineHeight: 52, letterSpacing: -1 }
                    : { fontSize: 36, lineHeight: 40, letterSpacing: -0.6 },
                ]}
              >
                {product.name}
              </Text>
              <Text className="mt-item text-[19px] text-muted-foreground" style={{ lineHeight: 28 }}>
                {product.about}
              </Text>

              <Text className="mb-stack mt-group text-[15px] font-semibold">Size</Text>
              <Chips options={product.weights.map((w) => w.label)} value={weight.label} onChange={setLabel} />

              <View className="mt-group flex-row flex-wrap items-baseline gap-item">
                <Text
                  className="text-[36px]"
                  style={[display, { lineHeight: 40, fontVariant: ["tabular-nums"] }]}
                >
                  {money(weight.retail * qty)}
                </Text>
                <Text className="text-[15px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                  {money(weight.retail)} each
                </Text>
              </View>

              {weight.trade !== null ? (
                <View className="mt-item rounded-control bg-primary/10 p-inset">
                  <Text className="text-[14px] text-foreground" style={{ lineHeight: 20 }}>
                    Trade accounts pay from{" "}
                    <Text className="text-[14px] font-semibold text-primary" style={{ fontVariant: ["tabular-nums"] }}>
                      {money(tierPrice(weight.trade, lastTier))}
                    </Text>{" "}
                    each at {TIERS[lastTier].min}+ units.
                  </Text>
                  <Pressable
                    accessibilityRole="link"
                    onPress={() => goTo("trade")}
                    className="mt-inline self-start active:opacity-70"
                  >
                    <Text className="text-[14px] font-semibold text-primary hover:opacity-80">See trade prices</Text>
                  </Pressable>
                </View>
              ) : null}

              <View className="mt-group flex-row items-center gap-item">
                <Qty label="Quantity" value={qty} min={1} onChange={setCount} />
                <Button className="min-h-[52px] flex-1" onPress={add}>
                  {`Add to basket · ${money(weight.retail * qty)}`}
                </Button>
              </View>

              <View className="mt-group">
                {infoItems.map((item, i) => (
                  <View
                    key={item.title}
                    className={`flex-row items-start gap-item py-inset ${i > 0 ? "border-t-hairline border-border" : ""}`}
                  >
                    <SymbolView {...symbolProps(item.icon)} size={20} tintColor={c.primary} />
                    <View className="flex-1">
                      <Text className="text-[15px] font-semibold">{item.title}</Text>
                      <Text className="mt-inline text-[15px] text-muted-foreground" style={{ lineHeight: 22 }}>
                        {item.body}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>

              <Text className="mt-item text-[13px] text-muted-foreground">
                Sample product details and prices, for demonstration only.
              </Text>
            </View>
          </View>

          {/* You might also like */}
          {related.length > 0 ? (
            <View className={wide ? "mt-hero border-t-hairline border-border pt-pause" : "mt-pause border-t-hairline border-border pt-pause"}>
              <Text
                className="mb-group"
                style={[
                  display,
                  wide ? { fontSize: 32, lineHeight: 38, letterSpacing: -0.5 } : { fontSize: 28, lineHeight: 34 },
                ]}
              >
                You might also like
              </Text>
              <View className="gap-group">
                {relRows.map((row, ri) => (
                  <View key={ri} className="flex-row" style={{ gap: 24 }}>
                    {row.map((item) => (
                      <View key={item.id} className="flex-1">
                        <SiteProductCard product={item} />
                      </View>
                    ))}
                    {Array.from({ length: relCols - row.length }).map((_, ei) => (
                      <View key={`empty-${ei}`} className="flex-1" />
                    ))}
                  </View>
                ))}
              </View>
            </View>
          ) : null}
        </View>
      </View>
    </SiteShell>
  );
}
