import React from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { AppText, Icon } from "@/components/ui";
import { useTheme } from "@/theme";

export function MonthSwitcher({
  label,
  onPrevious,
  onNext,
  disableNext,
}: {
  label: string;
  onPrevious: () => void;
  onNext: () => void;
  disableNext?: boolean;
}) {
  const { theme } = useTheme();
  return (
    <View
      style={[
        styles.wrap,
        { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
      ]}
    >
      <Pressable onPress={onPrevious} style={styles.button} accessibilityLabel="Mes anterior">
        <Icon name="chevron-left" size={17} color={theme.colors.textSecondary} />
      </Pressable>
      <AppText variant="smallStrong" style={{ textTransform: "capitalize", minWidth: 118, textAlign: "center" }}>
        {label}
      </AppText>
      <Pressable
        onPress={onNext}
        disabled={disableNext}
        style={[styles.button, { opacity: disableNext ? 0.35 : 1 }]}
        accessibilityLabel="Mes siguiente"
      >
        <Icon name="chevron-right" size={17} color={theme.colors.textSecondary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 10,
    padding: 3,
  },
  button: { width: 30, height: 30, alignItems: "center", justifyContent: "center", borderRadius: 7 },
});
