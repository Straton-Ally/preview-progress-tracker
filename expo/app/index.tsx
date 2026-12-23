import { Image } from "expo-image";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SegmentedControl } from "@/components/native";
import { Chips, display, Qty } from "@/components/Qty";
import { SiteHome } from "@/components/site/SiteHome";
import { ViewSwitch } from "@/components/ViewSwitch";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToastClearance } from "@/components/ui/Toast";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { money, tierIndex, tierPrice, TIERS, unitsToNext } from "@/lib/pricing";
import { getQty, lineKey, type Product, products, setQty, setTrade, tradeProducts, useShop } from "@/lib/shop";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { useIsWebsite } from "@/lib/viewMode";

const categories = ["All", "Powder", "Ube products", "Bundles"];

function ShopCard({ product, wide }: { product: Product; wide?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, from ${money(product.weights[0].retail)}`}
      onPress={() => router.push(`/product/${product.id}`)}
      className="flex-1 active:opacity-80"
    >
      <View className="overflow-hidden rounded-card border-hairline border-border bg-card">
        <Image source={product.image} contentFit="cover" transition={200} style={{ width: "100%", aspectRatio: wide ? 1.25 : 1 }} />
        {product.badge ? (
          <View className="absolute left-item top-item rounded-control bg-primary px-3 py-1">
            <Text className="text-[13px] font-semibold text-primary-foreground">{product.badge}</Text>
          </View>
        ) : null}
      </View>
      <Text className={wide ? "mt-item text-[22px]" : "mt-stack text-[17px]"} style={display}>
        {product.name}
      </Text>
      {wide ? <Text className="text-[15px] text-muted-foreground">{product.short}</Text> : null}
      <Text className="mt-inline text-[15px] text-muted-foreground">from {money(product.weights[0].retail)}</Text>
    </Pressable>
  );
}

function TradeCard({ product }: { product: Product }) {
  const weights = product.weights.filter((w) => w.trade !== null);
  const [label, setLabel] = useState(weights[Math.min(1, weights.length - 1)].label);
  useShop();
  const weight = weights.find((w) => w.label === label) ?? weights[0];
  const key = lineKey("trade", product.id, weight.label);
  const qty = getQty(key);
  const base = weight.trade ?? 0;
  const at = tierIndex(Math.max(qty, 1));
  const more = unitsToNext(qty);
  return (
    <View className="rounded-card border-hairline border-border bg-card p-inset">
      <View className="flex-row items-center gap-item">
        <Image source={product.image} contentFit="cover" style={{ width: 56, height: 56, borderRadius: 12 }} />
        <View className="flex-1">
          <Text className="text-[17px]" style={display}>
            {product.name}
          </Text>
          <Text className="text-[15px] text-muted-foreground">{product.short}</Text>
        </View>
      </View>
      <View className="mt-item">
        <Chips options={weights.map((w) => w.label)} value={weight.label} onChange={setLabel} />
      </View>
      <View className="mt-item flex-row gap-inline" accessibilityLabel="Volume prices">
        {TIERS.map((tier, i) => {
          const on = i === at;
          return (
            <View key={tier.min} className={`flex-1 rounded-control px-2 py-2 ${on ? "bg-primary" : "bg-secondary"}`}>
              <Text className={`text-[13px] ${on ? "text-primary-foreground" : "text-muted-foreground"}`}>
                {tier.max ? `${tier.min}–${tier.max}` : `${tier.min}+`}
              </Text>
              <Text className={`text-[15px] font-semibold ${on ? "text-primary-foreground" : "text-foreground"}`} style={{ fontVariant: ["tabular-nums"] }}>
                {money(tierPrice(base, i))}
              </Text>
            </View>
          );
        })}
      </View>
      <View className="mt-item flex-row items-center gap-item">
        <View className="flex-1">
          <Text className="text-[17px] font-semibold" style={{ fontVariant: ["tabular-nums"] }}>
            {qty > 0 ? `${money(tierPrice(base, at) * qty)} total` : `${money(base)} each`}
          </Text>
          <Text className="text-[13px] text-primary">
            {more === null ? "Best trade price unlocked" : `Add ${more} more for ${money(tierPrice(base, tierIndex(qty) + 1))} each`}
          </Text>
        </View>
        <Qty label={`${product.name} ${weight.label} quantity`} value={qty} onChange={(v) => setQty(key, v)} />
      </View>
    </View>
  );
}

export default function Home() {
  return useIsWebsite() ? <SiteHome /> : <MobileHome />;
}

function MobileHome() {
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const shop = useShop();
  const [tab, setTab] = useState<"shop" | "trade">("shop");
  const [category, setCategory] = useState("All");
  useToastClearance(shop.count > 0 ? 68 : 0);

  const top = (
    <View className="mb-inset gap-inset">
      <View className="flex-row items-center justify-between">
        <Text className="text-[28px] text-primary" style={[display, { letterSpacing: -1 }]}>
          ubeba
        </Text>
        <Text className="text-[13px] text-muted-foreground">Sample products and prices</Text>
      </View>
      <SegmentedControl
        options={[
          { label: "Shop", value: "shop" },
          { label: "Trade", value: "trade" },
        ]}
        value={tab}
        onChange={setTab}
      />
    </View>
  );

  const pad = { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 120, paddingHorizontal: 20, ...readable };
  const list = category === "All" ? products : products.filter((p) => p.category === category);
  // An odd card out gets an empty partner, so it keeps half the width instead of stretching across the row.
  const grid: (Product | null)[] = list.length % 2 === 0 ? [...list.slice(1), null] : list.slice(1);

  return (
    <View className="flex-1 bg-background">
      {tab === "shop" ? (
        <FlatList
          key="shop"
          data={grid}
          keyExtractor={(p, i) => p?.id ?? `empty-${i}`}
          numColumns={2}
          columnWrapperStyle={{ gap: 12 }}
          contentContainerStyle={[pad, { gap: 20 }]}
          ListHeaderComponent={
            <View>
              {top}
              <View className="mb-inset">
                <Chips scroll options={categories} value={category} onChange={setCategory} />
              </View>
              {list[0] ? <ShopCard product={list[0]} wide /> : undefined}
            </View>
          }
          ListFooterComponent={
            <View>
              <Text className="mt-item text-[15px] text-muted-foreground">Ready-to-drink ube is coming soon.</Text>
              <ViewSwitch className="mt-group" />
            </View>
          }
          renderItem={({ item }) => (item ? <ShopCard product={item} /> : <View className="flex-1" />)}
        />
      ) : shop.trade ? (
        <FlatList
          key="trade"
          data={tradeProducts}
          keyExtractor={(p) => p.id}
          contentContainerStyle={[pad, { gap: 12 }]}
          ListHeaderComponent={
            <View>
              {top}
              <Text className="text-[28px]" style={[display, { lineHeight: 34 }]}>
                Welcome back, Lola's Café.
              </Text>
              <Text className="mb-stack mt-inline text-[15px] text-muted-foreground">
                Example trade account. The more you order of one size, the lower its price.
              </Text>
            </View>
          }
          ListFooterComponent={
            <View>
              <Button variant="ghost" className="mt-item" onPress={() => setTrade(false)}>
                Leave trade account
              </Button>
              <ViewSwitch className="mt-group" />
            </View>
          }
          renderItem={({ item }) => <TradeCard product={item} />}
        />
      ) : (
        <FlatList
          key="gate"
          data={[
            { icon: "tag" as const, text: "Trade prices on every size" },
            { icon: "chart.bar" as const, text: "Prices drop as your order grows" },
            { icon: "shippingbox" as const, text: "Quick repeat ordering from your phone" },
          ]}
          keyExtractor={(r) => r.text}
          contentContainerStyle={pad}
          ListHeaderComponent={
            <View>
              {top}
              <Image source={require("../assets/latte.jpg")} contentFit="cover" style={{ width: "100%", aspectRatio: 1.6, borderRadius: 22 }} />
              <Text className="mt-inset text-[34px]" style={[display, { lineHeight: 40, letterSpacing: -0.5 }]}>
                Bring something different to your menu.
              </Text>
              <Text className="mb-item mt-stack text-[17px] text-muted-foreground">
                Ube for cafés, bakeries, restaurants and shops, with ordering built around your business.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View className="min-h-[44px] flex-row items-center gap-item">
              <SymbolView {...symbolProps(item.icon)} size={22} tintColor={c.primary} />
              <Text className="flex-1 text-[17px]">{item.text}</Text>
            </View>
          )}
          ListFooterComponent={
            <View>
              <Button
                className="mt-inset min-h-[52px]"
                onPress={() => {
                  success();
                  setTrade(true);
                }}
              >
                Preview approved trade account
              </Button>
              <ViewSwitch className="mt-group" />
            </View>
          }
        />
      )}

      {shop.count > 0 ? (
        <View className="absolute inset-x-0 bottom-0 px-margin" style={{ paddingBottom: insets.bottom + 12 }} pointerEvents="box-none">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Basket, ${shop.count} items, ${money(shop.total)}`}
            onPress={() => router.push("/basket")}
            className="min-h-[56px] flex-row items-center gap-item rounded-card bg-primary px-margin active:opacity-90"
            style={{ ...readable, shadowColor: c.foreground, shadowOpacity: 0.22, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 6 }}
          >
            <SymbolView {...symbolProps("bag.fill")} size={22} tintColor={c.primaryForeground} />
            <Text className="flex-1 text-[17px] font-semibold text-primary-foreground">
              Basket · {shop.count} {shop.count === 1 ? "item" : "items"}
            </Text>
            <Text className="text-[17px] font-semibold text-primary-foreground" style={{ fontVariant: ["tabular-nums"] }}>
              {money(shop.total)}
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
