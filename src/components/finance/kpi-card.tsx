import React from "react";
import { StyleSheet, View } from "react-native";

import { AppText, Card, Icon } from "@/components/ui";
import { formatCurrency } from "@/lib/money";
import { useTheme } from "@/theme";

export function KpiCard({
  label,
  value,
  icon,
  tone = "neutral",
  hint,
}: {
  label: string;
  value: string;
  icon: string;
  tone?: "neutral" | "income" | "expense" | "primary" | "warning";
  hint?: string;
}) {
  const { theme } = useTheme();
  const palette = {
    neutral: theme.colors.textSecondary,
    income: theme.colors.income,
    expense: theme.colors.expense,
    primary: theme.colors.primary,
    warning: theme.colors.warning,
  }[tone];
  const soft = {
    neutral: theme.colors.surfaceRaised,
    income: theme.colors.incomeSoft,
    expense: theme.colors.expenseSoft,
    primary: theme.colors.primarySoft,
    warning: theme.colors.warningSoft,
  }[tone];

  return (
    <Card padding={16} style={{ flex: 1, minWidth: 160 }}>
      <View style={styles.top}>
        <View style={[styles.icon, { backgroundColor: soft }]}>
          <Icon name={icon} size={17} color={palette} />
        </View>
        <AppText variant="caption" color={theme.colors.textMuted} numberOfLines={1}>
          {label}
        </AppText>
      </View>
      <AppText variant="amount" style={{ fontSize: 21 }} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </AppText>
      {hint ? (
        <AppText variant="small" color={theme.colors.textMuted} numberOfLines={1}>
          {hint}
        </AppText>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  icon: { width: 30, height: 30, borderRadius: 9, alignItems: "center", justifyContent: "center" },
});
