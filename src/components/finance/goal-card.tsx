import React from "react";
import { StyleSheet, View } from "react-native";

import { AppText, Card, Icon, ProgressRing } from "@/components/ui";
import { daysUntil, formatDate } from "@/lib/dates";
import { formatCurrency } from "@/lib/money";
import { useTheme } from "@/theme";
import type { SavingsGoalProgress } from "@/types/database";

export function GoalCard({ goal, onPress }: { goal: SavingsGoalProgress; onPress?: () => void }) {
  const { theme } = useTheme();
  const completed = goal.percent >= 100 || goal.is_completed;
  const days = goal.deadline ? daysUntil(goal.deadline) : null;

  return (
    <Card onPress={onPress} padding={16} style={{ flex: 1, minWidth: 260 }}>
      <View style={styles.top}>
        <View style={[styles.icon, { backgroundColor: goal.color + "20" }]}>
          <Icon name={goal.icon} size={18} color={goal.color} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <AppText variant="bodyStrong" numberOfLines={1}>
            {goal.name}
          </AppText>
          <AppText variant="small" color={theme.colors.textMuted} numberOfLines={1}>
            {completed
              ? "Objetivo completado"
              : goal.deadline
                ? days !== null && days >= 0
                  ? `Quedan ${days} días`
                  : `Venció el ${formatDate(goal.deadline)}`
                : "Sin fecha límite"}
          </AppText>
        </View>
        <ProgressRing percent={goal.percent} size={52} strokeWidth={6} color={goal.color} />
      </View>
      <View style={styles.amounts}>
        <AppText variant="amount" style={{ fontSize: 19 }}>
          {formatCurrency(goal.saved_amount)}
        </AppText>
        <AppText variant="small" color={theme.colors.textMuted}>
          de {formatCurrency(goal.target_amount)}
        </AppText>
      </View>
      <View style={styles.bar}>
        <View
          style={[
            styles.fill,
            {
              width: `${Math.min(100, goal.percent)}%`,
              backgroundColor: completed ? theme.colors.income : goal.color,
            },
          ]}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12 },
  icon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  amounts: { flexDirection: "row", alignItems: "baseline", gap: 5, marginBottom: 8 },
  bar: { height: 6, borderRadius: 3, backgroundColor: "rgba(148,163,184,0.18)", overflow: "hidden" },
  fill: { height: 6, borderRadius: 3 },
});
