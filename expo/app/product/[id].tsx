import { Image } from "expo-image";
import { Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BackToShop } from "@/components/BackToShop";
import { Chips, display, Qty } from "@/components/Qty";
import { SiteProduct } from "@/components/site/SiteProduct";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { goBack } from "@/lib/nav";
import { money } from "@/lib/pricing";
import { getQty, lineKey, type Product, products, setQty } from "@/lib/shop";
import { useThemeColors } from "@/lib/theme";
import { useIsWebsite } from "@/lib/viewMode";

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const product = products.find((p) => p.id === id) ?? products[0];
  return useIsWebsite() ? <SiteProduct product={product} /> : <MobileProduct key={product.id} product={product} />;
}

function MobileProduct({ product }: { product: Product }) {
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const toast = useToast();
  const [label, setLabel] = useState(product.weights[0].label);
  const [qty, setCount] = useState(1);
  const weight = product.weights.find((w) => w.label === label) ?? product.weights[0];

  const add = () => {
    const key = lineKey("retail", product.id, weight.label);
    const before = getQty(key);
    setQty(key, before + qty);
    success();
    toast.show({ message: `${qty} × ${product.name} ${weight.label} added`, action: { label: "Undo", onPress: () => setQty(key, before) } });
    goBack();
  };

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          headerShown: true,
          title: "",
          headerBackTitle: "Shop",
          headerShadowVisible: false,
          headerTintColor: c.primary,
          headerStyle: Platform.OS === "web" ? { backgroundColor: c.background } : undefined,
          headerLeft: BackToShop.when(),
        }}
      />
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 140, ...readable }}>
        <Image source={product.image} contentFit="cover" transition={200} style={{ width: "100%", aspectRatio: 1, borderRadius: 28 }} />
        <Text className="mt-inset text-[34px]" style={[display, { lineHeight: 40, letterSpacing: -0.5 }]}>
          {product.name}
        </Text>
        <Text className="mt-inline text-[17px] text-muted-foreground">{product.about}</Text>

        <Text className="mb-stack mt-group text-[15px] font-semibold">Size</Text>
        <Chips options={product.weights.map((w) => w.label)} value={weight.label} onChange={setLabel} />

        {[
          ["How to use", product.use],
          ["Storage", product.storage],
          ["Delivery", "Delivery cost and timing are shown at checkout."],
        ].map(([title, body]) => (
          <View key={title} className="mt-group">
            <Text className="text-[15px] font-semibold">{title}</Text>
            <Text className="mt-inline text-[17px] text-muted-foreground">{body}</Text>
          </View>
        ))}
        <Text className="mt-group text-[13px] text-muted-foreground">Sample product details and prices, for demonstration only.</Text>
      </ScrollView>

      <View className="absolute inset-x-0 bottom-0 border-t-hairline border-border bg-background px-margin pt-item" style={{ paddingBottom: insets.bottom + 12 }}>
        <View className="flex-row items-center gap-item" style={readable}>
          <Qty label="Quantity" value={qty} min={1} onChange={setCount} />
          <Button className="min-h-[52px] flex-1" onPress={add}>
            {`Add · ${money(weight.retail * qty)}`}
          </Button>
        </View>
      </View>
    </View>
  );
}
