import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Ubeba: an ube jar on a cream counter. Deep ube purple on warm cream, Bricolage Grotesque for display, motion settles like a spoon set down.
// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#faf4ec",
    foreground: "#24102f",
    card: "#ffffff",
    cardForeground: "#24102f",
    primary: "#5b2a86",
    primaryForeground: "#ffffff",
    secondary: "#ece3e0",
    secondaryForeground: "#24102f",
    muted: "#ece3e0",
    mutedForeground: "#685771",
    destructive: "#be182b",
    destructiveForeground: "#ffffff",
    border: "#e4dad9",
    input: "#ece3e0",
  },
  dark: {
    background: "#160b1e",
    foreground: "#f6eef9",
    card: "#24142f",
    cardForeground: "#f6eef9",
    primary: "#c79bf2",
    primaryForeground: "#1e0b2b",
    secondary: "#2e1d3a",
    secondaryForeground: "#f6eef9",
    muted: "#2e1d3a",
    mutedForeground: "#b5a3c0",
    destructive: "#ff6b6b",
    destructiveForeground: "#000000",
    border: "#3a2847",
    input: "#2e1d3a",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
