import AsyncStorage from "@react-native-async-storage/async-storage";

import { useSyncExternalStore } from "react";

import { tradeUnit } from "./pricing";

export type Weight = { label: string; retail: number; trade: number | null };
export type Product = {
  id: string;
  name: string;
  short: string;
  category: "Powder" | "Ube products" | "Bundles";
  badge?: string;
  image: number;
  about: string;
  use: string;
  storage: string;
  weights: Weight[];
};

// Sample products and prices in pence, for demonstration only: not confirmed Ubeba products or pricing.
export const products: Product[] = [
  {
    id: "powder",
    name: "Ube Powder",
    short: "Fine purple yam powder for drinks and baking",
    category: "Powder",
    badge: "Favourite",
    image: require("../assets/powder.jpg"),
    about: "A fine ube powder that stirs into milk, batters and creams for colour and a gentle, nutty sweetness.",
    use: "Whisk 1–2 teaspoons into warm milk, or fold into cake batter, pancakes and frosting.",
    storage: "Keep sealed in a cool, dry place away from sunlight.",
    weights: [
      { label: "100g", retail: 650, trade: 520 },
      { label: "250g", retail: 1400, trade: 1200 },
      { label: "500g", retail: 2500, trade: 2100 },
      { label: "1kg", retail: 4500, trade: 3800 },
    ],
  },
  {
    id: "latte",
    name: "Ube Latte Mix",
    short: "Just add milk, hot or over ice",
    category: "Ube products",
    badge: "New",
    image: require("../assets/latte.jpg"),
    about: "A ready-to-stir blend for a purple latte at home or behind the bar.",
    use: "Stir 2 tablespoons into 200ml of milk. Pour over ice, or steam for a hot latte.",
    storage: "Keep sealed in a cool, dry place.",
    weights: [
      { label: "200g", retail: 950, trade: 760 },
      { label: "500g", retail: 2100, trade: 1700 },
    ],
  },
  {
    id: "spread",
    name: "Ube Spread",
    short: "Thick, glossy and ready for toast",
    category: "Ube products",
    image: require("../assets/spread.jpg"),
    about: "A smooth ube spread for toast, pastries, fillings and swirls through cheesecake.",
    use: "Spread straight from the jar, or warm gently to drizzle over desserts.",
    storage: "Refrigerate after opening.",
    weights: [
      { label: "220g", retail: 750, trade: 600 },
      { label: "450g", retail: 1350, trade: 1080 },
    ],
  },
  {
    id: "bundle",
    name: "Ube Starter Set",
    short: "Powder, spread and latte mix together",
    category: "Bundles",
    badge: "Bundle",
    image: require("../assets/bundle.jpg"),
    about: "One of each to start with: powder, spread and latte mix in a gift box.",
    use: "Start with a latte, then bake with whatever is left.",
    storage: "See each item for storage.",
    weights: [{ label: "Set of 3", retail: 2800, trade: null }],
  },
];

export const tradeProducts = products.filter((p) => p.weights.some((w) => w.trade !== null));

export type Mode = "retail" | "trade";
export type Line = { key: string; mode: Mode; product: Product; weight: Weight; qty: number; unit: number; saved: number; total: number };

type State = { qty: Record<string, number>; trade: boolean };
let state: State = { qty: {}, trade: false };
const listeners = new Set<() => void>();
const STORE = "ubeba-basket-v1";

function set(next: State) {
  state = next;
  listeners.forEach((l) => l());
  AsyncStorage.setItem(STORE, JSON.stringify(next)).catch(() => {});
}

AsyncStorage.getItem(STORE)
  .then((raw) => {
    if (!raw) return;
    const saved = JSON.parse(raw) as State;
    state = { qty: saved.qty ?? {}, trade: !!saved.trade };
    listeners.forEach((l) => l());
  })
  .catch(() => {});

export const lineKey = (mode: Mode, productId: string, weight: string) => `${mode}|${productId}|${weight}`;

export function setQty(key: string, qty: number) {
  const next = { ...state.qty };
  if (qty <= 0) delete next[key];
  else next[key] = Math.min(999, Math.round(qty));
  set({ ...state, qty: next });
}
export const getQty = (key: string) => state.qty[key] ?? 0;
export function setTrade(trade: boolean) {
  set({ ...state, trade });
}
export function clearBasket() {
  set({ ...state, qty: {} });
}

export function useShop() {
  const s = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state,
  );
  const lines: Line[] = [];
  for (const [key, qty] of Object.entries(s.qty)) {
    const [mode, id, label] = key.split("|") as [Mode, string, string];
    const product = products.find((p) => p.id === id);
    const weight = product?.weights.find((w) => w.label === label);
    if (!product || !weight) continue;
    const base = mode === "trade" ? (weight.trade ?? weight.retail) : weight.retail;
    const unit = mode === "trade" ? tradeUnit(base, qty) : base;
    lines.push({ key, mode, product, weight, qty, unit, saved: (base - unit) * qty, total: unit * qty });
  }
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const total = lines.reduce((n, l) => n + l.total, 0);
  return { qty: s.qty, trade: s.trade, lines, count, total };
}
