import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, View } from "react-native";

import { initials } from "@/lib/format";
import { useTheme } from "@/theme";
import { AppText } from "./text";

export function Avatar({
  name,
  email,
  size = 38,
}: {
  name?: string | null;
  email?: string | null;
  size?: number;
}) {
  const { theme } = useTheme();
  return (
    <LinearGradient
      colors={[theme.colors.primary, theme.colors.violet]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <AppText
        style={{
          color: "#04120D",
          fontFamily: "Inter_700Bold",
          fontSize: size * 0.34,
          lineHeight: size * 0.42,
        }}
      >
        {initials(name, email)}
      </AppText>
    </LinearGradient>
  );
}
