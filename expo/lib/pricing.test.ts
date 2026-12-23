import { expect, test } from "bun:test";

import { tradeUnit, unitsToNext } from "./pricing";

test("trade unit price follows the volume ladder", () => {
  expect(tradeUnit(1200, 3)).toBe(1200);
  expect(tradeUnit(1200, 6)).toBe(1080);
  expect(tradeUnit(1200, 12)).toBe(960);
  expect(tradeUnit(1200, 20)).toBe(840);
});

test("units needed for the next trade price", () => {
  expect(unitsToNext(3)).toBe(2);
  expect(unitsToNext(20)).toBeNull();
});
