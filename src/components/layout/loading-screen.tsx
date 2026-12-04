import React from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { AppText } from "@/components/ui";
import { Logo } from "@/components/layout/logo";
import { useTheme } from "@/theme";

export function LoadingScreen({ label = "Cargando tus finanzas..." }: { label?: string }) {
  const { theme } = useTheme();
  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      <Logo size={54} />
      <ActivityIndicator color={theme.colors.primary} />
      <AppText variant="small" color={theme.colors.textMuted}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
});
