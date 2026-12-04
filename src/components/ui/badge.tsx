import React from "react";
import { StyleSheet, View } from "react-native";

import { useTheme } from "@/theme";
import { AppText } from "./text";

type Tone = "neutral" | "income" | "expense" | "warning" | "primary" | "info";

export function Badge({
  label,
  tone = "neutral",
  dot,
}: {
  label: string;
  tone?: Tone;
  dot?: boolean;
}) {
  const { theme } = useTheme();
  const palette = {
    neutral: { bg: theme.colors.surfaceRaised, fg: theme.colors.textSecondary },
    income: { bg: theme.colors.incomeSoft, fg: theme.colors.income },
    expense: { bg: theme.colors.expenseSoft, fg: theme.colors.expense },
    warning: { bg: theme.colors.warningSoft, fg: theme.colors.warning },
    primary: { bg: theme.colors.primarySoft, fg: theme.colors.primary },
    info: { bg: theme.colors.infoSoft, fg: theme.colors.info },
  }[tone];

  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      {dot ? <View style={[styles.dot, { backgroundColor: palette.fg }]} /> : null}
      <AppText
        style={{
          color: palette.fg,
          fontFamily: "Inter_600SemiBold",
          fontSize: 11.5,
          lineHeight: 15,
        }}
      >
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
    alignSelf: "flex-start",
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
});
