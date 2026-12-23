// Volume pricing for trade orders. Sample rules: edit TIERS to change every trade price in the app.
export type Tier = { min: number; max: number | null; offPct: number };

export const TIERS: Tier[] = [
  { min: 1, max: 4, offPct: 0 },
  { min: 5, max: 9, offPct: 10 },
  { min: 10, max: 19, offPct: 20 },
  { min: 20, max: null, offPct: 30 },
];

export function tierIndex(qty: number): number {
  let index = 0;
  TIERS.forEach((tier, i) => {
    if (qty >= tier.min) index = i;
  });
  return index;
}

/** Unit price in pence for a tier, from the standard trade price in pence. */
export function tierPrice(basePence: number, index: number): number {
  return Math.round((basePence * (100 - TIERS[index].offPct)) / 100);
}

/** Unit price in pence at this quantity. */
export function tradeUnit(basePence: number, qty: number): number {
  return tierPrice(basePence, tierIndex(qty));
}

/** How many more units reach the next price, or null at the best price. */
export function unitsToNext(qty: number): number | null {
  const next = TIERS[tierIndex(qty) + 1];
  return next ? next.min - Math.max(qty, 0) : null;
}

export function money(pence: number): string {
  return `£${(pence / 100).toFixed(2)}`;
}
