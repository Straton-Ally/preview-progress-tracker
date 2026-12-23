# Project rules

- The phone app lives in `expo/` (Expo Router + NativeWind); there is no web app or backend yet. Why: the user asked for an iPhone and Android app only.
- Trade volume pricing rules live only in `expo/lib/pricing.ts` (tested in `pricing.test.ts`); screens never compute discounts themselves. Why: pricing must stay configurable in one place.
- Products, prices and the basket are sample data in `expo/lib/shop.ts`, kept on the phone. Why: this is a demonstration without live orders or payments.
