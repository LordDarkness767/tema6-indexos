import React from "react";
import { StyleSheet, Text, type TextProps, type TextStyle } from "react-native";

import { useTheme } from "@/theme";

type Variant =
  | "display"
  | "h1"
  | "h2"
  | "h3"
  | "body"
  | "bodyStrong"
  | "small"
  | "smallStrong"
  | "caption"
  | "mono"
  | "amount"
  | "amountLarge";

type Props = TextProps & {
  variant?: Variant;
  color?: string;
  align?: TextStyle["textAlign"];
  numberOfLines?: number;
};

export function AppText({
  variant = "body",
  color,
  align,
  style,
  children,
  ...rest
}: Props) {
  const { theme } = useTheme();
  return (
    <Text
      {...rest}
      style={[
        styles.base,
        variants[theme.mode][variant],
        { color: color ?? theme.colors.text, textAlign: align },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    includeFontPadding: false,
  },
});

const variants: Record<"light" | "dark", Record<Variant, TextStyle>> = {
  dark: buildVariants(),
  light: buildVariants(),
};

function buildVariants(): Record<Variant, TextStyle> {
  return {
    display: { fontFamily: "SpaceGrotesk_700Bold", fontSize: 34, lineHeight: 40, letterSpacing: -1 },
    h1: { fontFamily: "SpaceGrotesk_700Bold", fontSize: 28, lineHeight: 34, letterSpacing: -0.7 },
    h2: { fontFamily: "SpaceGrotesk_600SemiBold", fontSize: 21, lineHeight: 27, letterSpacing: -0.35 },
    h3: { fontFamily: "Inter_600SemiBold", fontSize: 16, lineHeight: 22 },
    body: { fontFamily: "Inter_400Regular", fontSize: 14.5, lineHeight: 22 },
    bodyStrong: { fontFamily: "Inter_600SemiBold", fontSize: 14.5, lineHeight: 22 },
    small: { fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 19 },
    smallStrong: { fontFamily: "Inter_600SemiBold", fontSize: 13, lineHeight: 19 },
    caption: {
      fontFamily: "Inter_500Medium",
      fontSize: 11.5,
      lineHeight: 16,
      letterSpacing: 0.25,
      textTransform: "uppercase",
    },
    mono: { fontFamily: "SpaceGrotesk_600SemiBold", fontSize: 13, letterSpacing: 0.2 },
    amount: {
      fontFamily: "SpaceGrotesk_600SemiBold",
      fontSize: 18,
      lineHeight: 24,
      letterSpacing: -0.2,
      fontVariant: ["tabular-nums"],
    },
    amountLarge: {
      fontFamily: "SpaceGrotesk_700Bold",
      fontSize: 38,
      lineHeight: 44,
      letterSpacing: -1.4,
      fontVariant: ["tabular-nums"],
    },
  };
}
