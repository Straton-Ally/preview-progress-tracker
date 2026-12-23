import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, View } from "react-native";

import { display } from "@/components/Qty";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { success } from "@/lib/haptics";
import { money } from "@/lib/pricing";
import { getQty, lineKey, type Product, setQty } from "@/lib/shop";

export function SiteProductCard({ product }: { product: Product }) {
  const toast = useToast();
  const first = product.weights[0];
  const sizeCount = product.weights.length;

  const add = () => {
    const key = lineKey("retail", product.id, first.label);
    const before = getQty(key);
    setQty(key, before + 1);
    success();
    toast.show({
      message: `${product.name} ${first.label} added`,
      action: { label: "Undo", onPress: () => setQty(key, before) },
    });
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, from ${money(first.retail)}`}
      onPress={() => router.push(`/product/${product.id}`)}
      className="flex-1 hover:opacity-95 active:opacity-90"
    >
      <View className="overflow-hidden rounded-card border-hairline border-border bg-card">
        <Image source={product.image} contentFit="cover" transition={200} style={{ width: "100%", aspectRatio: 1 }} />
        {product.badge ? (
          <View className="absolute left-item top-item rounded-full bg-primary px-3 py-1">
            <Text className="text-[13px] font-semibold text-primary-foreground">{product.badge}</Text>
          </View>
        ) : null}
      </View>

      <Text className="mt-item text-[20px]" style={[display, { lineHeight: 26 }]}>
        {product.name}
      </Text>
      <Text className="mt-inline text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>
        {product.short}
      </Text>

      {/* Pushes the price row to the bottom, so prices line up across a row whose descriptions wrap differently. */}
      <View className="min-h-[12px] flex-1" />
      <View className="flex-row items-center justify-between gap-stack pt-inline">
        <View>
          <Text className="text-[17px] font-semibold" style={{ fontVariant: ["tabular-nums"] }}>
            from {money(first.retail)}
          </Text>
          <Text className="text-[13px] text-muted-foreground">
            {sizeCount} {sizeCount === 1 ? "size" : "sizes"}
          </Text>
        </View>
        <Button
          variant="tinted"
          accessibilityLabel={`Add ${product.name} ${first.label}`}
          className="px-4 py-2"
          onPress={(e) => {
            e.stopPropagation?.();
            add();
          }}
        >
          Add
        </Button>
      </View>
    </Pressable>
  );
}
