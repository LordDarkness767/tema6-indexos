import React from "react";
import { StyleSheet, View } from "react-native";

import { AppText, Badge, Card, Icon, ProgressBar } from "@/components/ui";
import { formatCurrency } from "@/lib/money";
import { useTheme } from "@/theme";
import type { BudgetProgress } from "@/types/database";

export function BudgetCard({ budget, onPress }: { budget: BudgetProgress; onPress?: () => void }) {
  const { theme } = useTheme();
  const over = budget.spent > budget.amount;
  const tone = over ? theme.colors.expense : budget.percent >= 80 ? theme.colors.warning : theme.colors.primary;

  return (
    <Card onPress={onPress} padding={16} style={{ flex: 1, minWidth: 240 }}>
      <View style={styles.top}>
        <View style={[styles.icon, { backgroundColor: budget.category_color + "20" }]}>
          <Icon name={budget.category_icon} size={18} color={budget.category_color} />
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="bodyStrong" numberOfLines={1}>
            {budget.category_name}
          </AppText>
          <AppText variant="small" color={theme.colors.textMuted}>
            {formatCurrency(budget.spent)} de {formatCurrency(budget.amount)}
          </AppText>
        </View>
        <Badge
          label={over ? "Excedido" : `${Math.round(budget.percent)}%`}
          tone={over ? "expense" : budget.percent >= 80 ? "warning" : "primary"}
        />
      </View>
      <ProgressBar percent={budget.percent} color={tone} height={7} />
      <View style={styles.footer}>
        <AppText variant="small" color={theme.colors.textMuted}>
          {over ? "Te has pasado" : "Te quedan"}
        </AppText>
        <AppText variant="smallStrong" color={tone}>
          {formatCurrency(Math.abs(budget.remaining))}
        </AppText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 13 },
  icon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  footer: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8 },
});
