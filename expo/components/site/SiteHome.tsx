import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { type ComponentRef, useEffect, useRef, useState } from "react";
import { type LayoutChangeEvent, ScrollView, View } from "react-native";

import { Chips, display, Qty } from "@/components/Qty";
import { SiteProductCard } from "@/components/site/SiteProductCard";
import { onSectionRequest, SITE_MAX, SiteShell, useSiteLayout } from "@/components/site/SiteShell";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { success } from "@/lib/haptics";
import { money, tierIndex, tierPrice, TIERS, unitsToNext } from "@/lib/pricing";
import { getQty, lineKey, type Product, products, setQty, setTrade, tradeProducts, useShop } from "@/lib/shop";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

type SectionKey = "products" | "trade" | "use";

const categories = ["All", "Powder", "Ube products", "Bundles"];

const values = [
  {
    icon: "leaf" as const,
    title: "Naturally purple",
    body: "Colour and a gentle, nutty sweetness from ube.",
  },
  {
    icon: "cup.and.saucer" as const,
    title: "Lattes in a minute",
    body: "Stir into warm or iced milk.",
  },
  {
    icon: "storefront" as const,
    title: "Made for cafés",
    body: "Trade prices on every size.",
  },
  {
    icon: "shippingbox" as const,
    title: "Delivered",
    body: "Delivery cost and timing shown at checkout.",
  },
];

const trustPoints = ["Naturally purple colour", "Recipes on every pack", "Volume prices for cafés"];

const tradeBenefits = [
  "Trade prices on every size",
  "Prices drop as your order grows",
  "Quick repeat ordering",
];

function chunk<T>(items: T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) rows.push(items.slice(i, i + size));
  return rows;
}

function TradeRow({ product }: { product: Product }) {
  const { wide, mid } = useSiteLayout();
  const weights = product.weights.filter((w) => w.trade !== null);
  const [label, setLabel] = useState(weights[Math.min(1, weights.length - 1)].label);
  useShop();
  const weight = weights.find((w) => w.label === label) ?? weights[0];
  const key = lineKey("trade", product.id, weight.label);
  const qty = getQty(key);
  const base = weight.trade ?? 0;
  const at = tierIndex(Math.max(qty, 1));
  const more = unitsToNext(qty);

  const infoBlock = (
    <View className="flex-row items-center gap-item" style={wide ? { flex: 1.2 } : undefined}>
      <Image source={product.image} contentFit="cover" style={{ width: 72, height: 72, borderRadius: 14 }} />
      <View className="flex-1">
        <Text className="text-[18px]" style={[display, { lineHeight: 24 }]}>
          {product.name}
        </Text>
        <Text className="mt-inline text-[14px] text-muted-foreground">{product.short}</Text>
      </View>
    </View>
  );

  const chipsBlock = (
    <View style={wide ? { flex: 0.9 } : undefined}>
      <Chips options={weights.map((w) => w.label)} value={weight.label} onChange={setLabel} />
    </View>
  );

  const pillsBlock = (
    <View className="flex-row gap-inline" style={wide ? { flex: 1.4 } : undefined} accessibilityLabel="Volume prices">
      {TIERS.map((tier, i) => {
        const on = i === at;
        return (
          <View key={tier.min} className={`flex-1 rounded-control px-2 py-2 ${on ? "bg-primary" : "bg-secondary"}`}>
            <Text className={`text-[12px] ${on ? "text-primary-foreground" : "text-muted-foreground"}`}>
              {tier.max ? `${tier.min}–${tier.max}` : `${tier.min}+`}
            </Text>
            <Text
              className={`text-[14px] font-semibold ${on ? "text-primary-foreground" : "text-foreground"}`}
              style={{ fontVariant: ["tabular-nums"] }}
            >
              {money(tierPrice(base, i))}
            </Text>
          </View>
        );
      })}
    </View>
  );

  const qtyBlock = (
    <View
      className={wide ? "items-end gap-stack" : "flex-row flex-wrap items-center justify-between gap-item"}
      style={wide ? { flex: 1 } : undefined}
    >
      <View className={wide ? "items-end" : "flex-1"}>
        <Text className="text-[17px] font-semibold" style={{ fontVariant: ["tabular-nums"] }}>
          {qty > 0 ? `${money(tierPrice(base, at) * qty)} total` : `${money(base)} each`}
        </Text>
        <Text className={`text-[13px] text-primary ${wide ? "text-right" : ""}`}>
          {more === null ? "Best trade price unlocked" : `Add ${more} more for ${money(tierPrice(base, tierIndex(qty) + 1))} each`}
        </Text>
      </View>
      <Qty label={`${product.name} ${weight.label} quantity`} value={qty} onChange={(v) => setQty(key, v)} />
    </View>
  );

  return (
    <View className="rounded-card border-hairline border-border bg-card p-inset">
      {wide ? (
        <View className="flex-row items-center gap-group">
          {infoBlock}
          {chipsBlock}
          {pillsBlock}
          {qtyBlock}
        </View>
      ) : (
        <View className="gap-item">
          <View className={mid ? "flex-row items-center justify-between gap-inset" : "gap-item"}>
            {infoBlock}
            {chipsBlock}
          </View>
          {pillsBlock}
          {qtyBlock}
        </View>
      )}
    </View>
  );
}

export function SiteHome() {
  const { wide, mid, pad } = useSiteLayout();
  const c = useThemeColors();
  const shop = useShop();
  const scrollRef = useRef<ComponentRef<typeof ScrollView> | null>(null);
  const { section } = useLocalSearchParams<{ section?: string }>();
  const [category, setCategory] = useState("All");
  const [offsets, setOffsets] = useState<Partial<Record<SectionKey, number>>>({});
  const scrolledRef = useRef<string | null>(null);

  const inner = {
    width: "100%" as const,
    maxWidth: SITE_MAX,
    alignSelf: "center" as const,
    paddingHorizontal: pad,
  };

  const record = (key: SectionKey) => (e: LayoutChangeEvent) => {
    const y = e.nativeEvent.layout.y;
    setOffsets((prev) => (prev[key] === y ? prev : { ...prev, [key]: y }));
  };

  const scrollToSection = (key: SectionKey) => {
    const y = offsets[key];
    if (y !== undefined) scrollRef.current?.scrollTo({ y, animated: true });
  };

  // Header and footer links on this page scroll it, rather than opening the home page again.
  const offsetsRef = useRef(offsets);
  offsetsRef.current = offsets;
  useEffect(
    () =>
      onSectionRequest((target) => {
        const y = target === "top" ? 0 : offsetsRef.current[target];
        if (y !== undefined) scrollRef.current?.scrollTo({ y, animated: true });
      }),
    [],
  );

  useEffect(() => {
    if (section !== "products" && section !== "trade" && section !== "use") {
      scrolledRef.current = null;
      return;
    }
    const y = offsets[section];
    if (y === undefined || scrolledRef.current === section) return;
    scrolledRef.current = section;
    scrollRef.current?.scrollTo({ y, animated: true });
  }, [section, offsets]);

  const filtered = category === "All" ? products : products.filter((p) => p.category === category);
  const cols = wide ? 4 : mid ? 2 : 1;
  const productRows = chunk(filtered, cols);
  const exampleBase = products[0].weights.find((w) => w.label === "1kg")?.trade ?? 0;
  const tierCols = mid ? 4 : 2;
  const tierRows = chunk(TIERS, tierCols);
  const valueCols = wide ? 4 : mid ? 2 : 1;
  const valueRows = chunk(values, valueCols);

  return (
    <SiteShell scrollRef={scrollRef}>
      {/* Hero */}
      <View className={wide ? "py-hero" : "py-pause"}>
        <View style={inner}>
          <View className={wide ? "flex-row items-center gap-pause" : "gap-group"}>
            <View style={wide ? { flex: 55 } : undefined}>
              <View className="self-start rounded-full bg-primary/10 px-4 py-1.5">
                <Text className="text-[13px] font-semibold text-primary">Sample shop · Purple yam, made easy</Text>
              </View>

              <Text
                className="mt-inset text-foreground"
                style={[
                  display,
                  wide
                    ? { fontSize: 60, lineHeight: 64, letterSpacing: -1.2 }
                    : mid
                      ? { fontSize: 44, lineHeight: 48, letterSpacing: -0.8 }
                      : { fontSize: 36, lineHeight: 40, letterSpacing: -0.6 },
                ]}
              >
                Bring ube to every cup, cake and counter.
              </Text>

              <Text className="mt-inset max-w-[520px] text-[19px] text-muted-foreground" style={{ lineHeight: 29 }}>
                Ubeba makes ube easy to use: a fine powder for baking and drinks, a ready latte mix and a glossy spread.
                For your kitchen at home, or your café menu.
              </Text>

              <View className="mt-group flex-row flex-wrap gap-item">
                <Button className="min-h-[52px] px-6" onPress={() => scrollToSection("products")}>
                  Shop the range
                </Button>
                <Button variant="tinted" className="min-h-[52px] px-6" onPress={() => scrollToSection("trade")}>
                  Trade prices
                </Button>
              </View>

              <View className="mt-group flex-row flex-wrap gap-x-inset gap-y-stack">
                {trustPoints.map((point) => (
                  <View key={point} className="flex-row items-center gap-stack">
                    <SymbolView {...symbolProps("checkmark")} size={16} tintColor={c.primary} />
                    <Text className="text-[14px] text-muted-foreground">{point}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={wide ? { flex: 45 } : undefined}>
              <View className="relative">
                <View className="overflow-hidden rounded-hero border-hairline border-border bg-card">
                  <Image
                    source={require("@/assets/powder.jpg")}
                    contentFit="cover"
                    transition={200}
                    style={{ width: "100%", aspectRatio: wide ? 1 : 1.2 }}
                  />
                </View>
                <View
                  className="absolute bottom-inset left-inset rounded-card border-hairline border-border bg-card px-inset py-item"
                  style={{
                    shadowColor: "#24102f",
                    shadowOpacity: 0.14,
                    shadowRadius: 18,
                    shadowOffset: { width: 0, height: 8 },
                    elevation: 6,
                  }}
                >
                  <Text className="text-[16px]" style={display}>
                    {products[0].name}
                  </Text>
                  <Text className="text-[14px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                    from {money(products[0].weights[0].retail)}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Value strip */}
      <View className="border-b-hairline border-t-hairline border-border bg-card py-group">
        <View style={inner} className="gap-group">
          {valueRows.map((row, ri) => (
            <View key={ri} className="flex-row gap-group">
              {row.map((item) => (
                <View key={item.title} className="flex-1 flex-row items-start gap-item">
                  <View className="h-[44px] w-[44px] items-center justify-center rounded-full bg-primary/10">
                    <SymbolView {...symbolProps(item.icon)} size={22} tintColor={c.primary} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-[17px] font-semibold">{item.title}</Text>
                    <Text className="mt-inline text-[15px] text-muted-foreground" style={{ lineHeight: 22 }}>
                      {item.body}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          ))}
        </View>
      </View>

      {/* Products */}
      <View onLayout={record("products")} className={wide ? "py-hero" : "py-pause"}>
        <View style={inner}>
          <View className={mid ? "flex-row items-end justify-between gap-group" : "gap-inset"}>
            <View>
              <Text
                style={[
                  display,
                  wide ? { fontSize: 40, lineHeight: 46, letterSpacing: -0.8 } : { fontSize: 32, lineHeight: 38, letterSpacing: -0.5 },
                ]}
              >
                Shop the range
              </Text>
              <Text className="mt-inline text-[15px] text-muted-foreground">Sample products and prices.</Text>
            </View>
            <Chips options={categories} value={category} onChange={setCategory} />
          </View>

          <View className="mt-group gap-group">
            {productRows.map((row, ri) => (
              <View key={ri} className="flex-row" style={{ gap: 24 }}>
                {row.map((product) => (
                  <View key={product.id} className="flex-1">
                    <SiteProductCard product={product} />
                  </View>
                ))}
                {Array.from({ length: cols - row.length }).map((_, ei) => (
                  <View key={`empty-${ei}`} className="flex-1" />
                ))}
              </View>
            ))}
          </View>

          <Text className="mt-group text-[15px] text-muted-foreground">Ready-to-drink ube is coming soon.</Text>
        </View>
      </View>

      {/* How to use */}
      <View onLayout={record("use")} className="pb-pause">
        <View style={inner}>
          <View className={`rounded-hero bg-secondary/60 ${wide ? "p-pause" : "p-group"}`}>
            <View className={wide ? "flex-row items-center gap-pause" : "gap-group"}>
              <View style={wide ? { flex: 45 } : undefined}>
                <View className="overflow-hidden rounded-card border-hairline border-border bg-card">
                  <Image
                    source={require("@/assets/latte.jpg")}
                    contentFit="cover"
                    transition={200}
                    style={{ width: "100%", aspectRatio: wide ? 4 / 5 : 16 / 10 }}
                  />
                </View>
              </View>

              <View style={wide ? { flex: 55 } : undefined}>
                <Text
                  style={[
                    display,
                    wide ? { fontSize: 40, lineHeight: 46, letterSpacing: -0.8 } : { fontSize: 32, lineHeight: 38, letterSpacing: -0.5 },
                  ]}
                >
                  From jar to cup in a minute.
                </Text>

                <View className="mt-group">
                  {products
                    .filter((p) => Boolean(p.use))
                    .map((product, i) => (
                      <View
                        key={product.id}
                        className={`py-inset ${i > 0 ? "border-t-hairline border-border" : ""}`}
                      >
                        <Text className="text-[17px] font-semibold">{product.name}</Text>
                        <Text className="mt-inline text-[17px] text-muted-foreground" style={{ lineHeight: 25 }}>
                          {product.use}
                        </Text>
                      </View>
                    ))}
                </View>

                <View className="mt-item self-start">
                  <Button variant="tinted" className="min-h-[48px] px-6" onPress={() => router.push("/product/latte")}>
                    Shop Ube Latte Mix
                  </Button>
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Trade */}
      <View onLayout={record("trade")} className={wide ? "py-hero" : "py-pause"}>
        <View style={inner}>
          <Text
            style={[
              display,
              wide ? { fontSize: 40, lineHeight: 46, letterSpacing: -0.8 } : { fontSize: 32, lineHeight: 38, letterSpacing: -0.5 },
            ]}
          >
            Trade prices that drop as you order more.
          </Text>
          <Text className="mt-stack max-w-[640px] text-[17px] text-muted-foreground" style={{ lineHeight: 26 }}>
            For cafés, bakeries, restaurants and shops. The more you order of one size, the lower its price.
          </Text>

          <View className="mt-group gap-item">
            {tierRows.map((row, ri) => (
              <View key={ri} className="flex-row gap-item">
                {row.map((tier) => {
                  const i = TIERS.indexOf(tier);
                  return (
                    <View
                      key={tier.min}
                      className="flex-1 rounded-card border-hairline border-border bg-card p-inset"
                    >
                      <Text className="text-[14px] font-semibold text-muted-foreground">
                        {tier.max ? `${tier.min}–${tier.max} units` : `${tier.min}+ units`}
                      </Text>
                      <Text
                        className={`mt-stack text-primary ${mid ? "text-[32px]" : "text-[26px]"}`}
                        style={[display, { lineHeight: mid ? 38 : 32 }]}
                      >
                        {tier.offPct === 0 ? "Trade price" : `${tier.offPct}% off`}
                      </Text>
                      <Text
                        className="mt-stack text-[14px] text-muted-foreground"
                        style={{ fontVariant: ["tabular-nums"] }}
                      >
                        Ube Powder 1kg: {money(tierPrice(exampleBase, i))} each
                      </Text>
                    </View>
                  );
                })}
              </View>
            ))}
          </View>

          {shop.trade ? (
            <View className="mt-group">
              <Text className="text-[28px]" style={[display, { lineHeight: 34 }]}>
                Welcome back, Lola's Café.
              </Text>
              <Text className="mt-inline text-[15px] text-muted-foreground">Example trade account.</Text>

              <View className="mt-inset gap-item">
                {tradeProducts.map((product) => (
                  <TradeRow key={product.id} product={product} />
                ))}
              </View>

              <View className="mt-inset self-start">
                <Button variant="ghost" onPress={() => setTrade(false)}>
                  Leave trade account
                </Button>
              </View>
            </View>
          ) : (
            <View className="mt-group rounded-card border-hairline border-border bg-card p-group">
              <View className={mid ? "flex-row items-center justify-between gap-group" : "gap-inset"}>
                <View className="gap-item">
                  {tradeBenefits.map((benefit) => (
                    <View key={benefit} className="flex-row items-center gap-item">
                      <SymbolView {...symbolProps("checkmark")} size={18} tintColor={c.primary} />
                      <Text className="text-[17px]">{benefit}</Text>
                    </View>
                  ))}
                </View>
                <Button
                  className="min-h-[52px] px-6"
                  onPress={() => {
                    success();
                    setTrade(true);
                  }}
                >
                  Preview approved trade account
                </Button>
              </View>
            </View>
          )}
        </View>
      </View>
    </SiteShell>
  );
}
