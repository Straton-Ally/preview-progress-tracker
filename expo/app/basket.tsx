import { Image } from "expo-image";
import { Stack } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Platform, SectionList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BackToShop } from "@/components/BackToShop";
import { display, Qty } from "@/components/Qty";
import { SiteBasket } from "@/components/site/SiteBasket";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { goBack } from "@/lib/nav";
import { money } from "@/lib/pricing";
import { clearBasket, type Line, setQty, useShop } from "@/lib/shop";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { useIsWebsite } from "@/lib/viewMode";

const tab = { fontVariant: ["tabular-nums" as const] };

function Row({ line }: { line: Line }) {
  return (
    <View className="flex-row items-center gap-item py-item">
      <Image source={line.product.image} contentFit="cover" style={{ width: 56, height: 56, borderRadius: 12 }} />
      <View className="flex-1">
        <Text className="text-[17px] font-semibold">
          {line.product.name} {line.weight.label}
        </Text>
        <Text className="text-[15px] text-muted-foreground" style={tab}>
          {money(line.unit)} each · {money(line.total)}
        </Text>
        {line.saved > 0 ? (
          <Text className="text-[13px] text-primary" style={tab}>
            Volume price saves {money(line.saved)}
          </Text>
        ) : null}
      </View>
      <Qty label={`${line.product.name} ${line.weight.label} quantity`} value={line.qty} onChange={(v) => setQty(line.key, v)} />
    </View>
  );
}

export default function Basket() {
  return useIsWebsite() ? <SiteBasket /> : <MobileBasket />;
}

function MobileBasket() {
  const insets = useSafeAreaInsets();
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

  const header = (
    <Stack.Screen
      options={{
        headerShown: true,
        title: "Basket",
        headerBackTitle: "Back",
        headerShadowVisible: false,
        headerTintColor: c.primary,
        headerTitleStyle: { color: c.foreground },
        headerStyle: Platform.OS === "web" ? { backgroundColor: c.background } : undefined,
        headerLeft: BackToShop.when(),
      }}
    />
  );

  if (done || sections.length === 0) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-margin" style={{ paddingBottom: insets.bottom }}>
        {header}
        <SymbolView {...symbolProps(done ? "checkmark.circle.fill" : "bag")} size={56} tintColor={c.primary} />
        <Text className="mt-inset text-center text-[28px]" style={[display, { lineHeight: 34 }]}>
          {done === "retail" ? "Your order has been prepared." : done ? "Your wholesale order has been prepared successfully." : "Your basket is empty"}
        </Text>
        <Text className="mt-stack text-center text-[17px] text-muted-foreground">
          {done ? "This is a demonstration: nothing was charged and no order was sent." : "Add something from the shop to see it here."}
        </Text>
        <Button className="mt-group min-h-[52px] self-stretch" onPress={goBack}>
          Back to the shop
        </Button>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      {header}
      <SectionList
        sections={sections}
        keyExtractor={(l) => l.key}
        contentInsetAdjustmentBehavior="automatic"
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 32, ...readable }}
        renderSectionHeader={({ section }) => (
          <Text className="mt-inset text-[22px]" style={display}>
            {section.title}
          </Text>
        )}
        ItemSeparatorComponent={() => <View className="h-hairline bg-border" />}
        renderItem={({ item }) => <Row line={item} />}
        ListFooterComponent={
          <View className="mt-group gap-stack">
            {saved > 0 ? (
              <View className="flex-row justify-between">
                <Text className="text-[17px] text-muted-foreground">Volume discount</Text>
                <Text className="text-[17px] text-primary" style={tab}>
                  −{money(saved)}
                </Text>
              </View>
            ) : null}
            <View className="flex-row justify-between">
              <Text className="text-[17px] text-muted-foreground">Delivery{trade.length ? " and VAT" : ""}</Text>
              <Text className="text-[17px] text-muted-foreground">Added at checkout</Text>
            </View>
            <View className="flex-row items-baseline justify-between">
              <Text className="text-[17px] font-semibold">Subtotal</Text>
              <Text className="text-[28px]" style={[display, tab]}>
                {money(shop.total)}
              </Text>
            </View>
            <Button
              className="mt-inset min-h-[52px]"
              onPress={() => {
                success();
                setDone(trade.length ? (retail.length ? "both" : "trade") : "retail");
                clearBasket();
              }}
            >
              {trade.length ? "Submit demo order" : "Demo checkout"}
            </Button>
            <Text className="text-center text-[13px] text-muted-foreground">Demonstration only. No payment is taken.</Text>
          </View>
        }
      />
    </View>
  );
}
