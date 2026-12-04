import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";

import { GoalCard } from "@/components/finance";
import {
  AppText,
  Button,
  Card,
  EmptyState,
  Icon,
  ListSkeleton,
  Page,
  ProgressBar,
  SectionHeader,
} from "@/components/ui";
import { GoalFormSheet } from "@/features/goals/goal-form-sheet";
import { useAccounts, useGoals } from "@/hooks/use-finance";
import { daysUntil } from "@/lib/dates";
import { formatCurrency, safeRatio, sumAmounts } from "@/lib/money";
import { useTheme } from "@/theme";

export default function GoalsScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ new?: string }>();
  const { data: goals = [], isLoading, isRefetching, refetch } = useGoals();
  const { data: accounts = [] } = useAccounts();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<(typeof goals)[number] | null>(null);
  const savingsAccounts = accounts.filter((account) => account.type === "savings");

  useEffect(() => {
    if (params.new === "1") {
      setEditing(null);
      setSheetOpen(true);
    }
  }, [params.new]);

  const totals = useMemo(() => {
    const saved = sumAmounts(goals.map((goal) => goal.saved_amount));
    const target = sumAmounts(goals.map((goal) => goal.target_amount));
    const completed = goals.filter((goal) => goal.is_completed || goal.percent >= 100);
    const active = goals.filter((goal) => !goal.is_completed && goal.percent < 100);
    const urgent = active
      .filter((goal) => goal.deadline && daysUntil(goal.deadline) <= 30)
      .sort((a, b) => (a.deadline ?? "").localeCompare(b.deadline ?? ""));
    return { saved, target, completed, active, urgent, percent: safeRatio(saved, target) };
  }, [goals]);

  const openNew = () => {
    setEditing(null);
    setSheetOpen(true);
  };

  return (
    <Page
      title="Objetivos de ahorro"
      subtitle="Ahorra con un propósito y sigue tu progreso mes a mes."
      actions={<Button label="Nuevo objetivo" icon="plus" onPress={openNew} />}
      refreshing={isRefetching}
      onRefresh={refetch}
    >
      <View style={styles.grid}>
        <Card padding={18} tone="primary" style={{ flex: 1, minWidth: 220 }}>
          <AppText variant="caption" color={theme.colors.textMuted}>
            Ahorrado
          </AppText>
          <AppText variant="amountLarge" style={{ fontSize: 29 }} numberOfLines={1} adjustsFontSizeToFit>
            {formatCurrency(totals.saved)}
          </AppText>
          <ProgressBar percent={totals.percent} height={7} />
        </Card>
        <Card padding={18} style={{ flex: 1, minWidth: 220 }}>
          <AppText variant="caption" color={theme.colors.textMuted}>
            Objetivo total
          </AppText>
          <AppText variant="amountLarge" style={{ fontSize: 29 }} numberOfLines={1} adjustsFontSizeToFit>
            {formatCurrency(totals.target)}
          </AppText>
          <AppText variant="small" color={theme.colors.textMuted}>
            {goals.length} {goals.length === 1 ? "objetivo" : "objetivos"}
          </AppText>
        </Card>
        <Card padding={18} style={{ flex: 1, minWidth: 220 }}>
          <AppText variant="caption" color={theme.colors.textMuted}>
            Completados
          </AppText>
          <AppText variant="amountLarge" style={{ fontSize: 29 }}>
            {totals.completed.length}
          </AppText>
          <AppText variant="small" color={theme.colors.textMuted}>
            {totals.active.length} en curso
          </AppText>
        </Card>
      </View>

      {savingsAccounts.length === 0 ? (
        <Card padding={18}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
            <View style={[styles.icon, { backgroundColor: theme.colors.warningSoft }]}>
              <Icon name="piggy-bank" size={22} color={theme.colors.warning} />
            </View>
            <View style={{ flex: 1, minWidth: 220, gap: 2 }}>
              <AppText variant="bodyStrong">Necesitas una cuenta de ahorro</AppText>
              <AppText variant="small" color={theme.colors.textMuted}>
                Los objetivos guardan el dinero en una cuenta de tipo ahorro. Crea una para empezar.
              </AppText>
            </View>
            <Button label="Crear cuenta" icon="plus" onPress={() => router.push("/accounts?new=1")} />
          </View>
        </Card>
      ) : null}

      {totals.urgent.length ? (
        <Card padding={16} tone="primary">
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <View style={[styles.icon, { backgroundColor: theme.colors.warningSoft }]}>
              <Icon name="clock" size={19} color={theme.colors.warning} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <AppText variant="bodyStrong">Objetivos que vencen pronto</AppText>
              <AppText variant="small" color={theme.colors.textMuted}>
                {totals.urgent
                  .map((goal) => `${goal.name} (${daysUntil(goal.deadline!)} días)`)
                  .join(" · ")}
              </AppText>
            </View>
          </View>
        </Card>
      ) : null}

      <SectionHeader
        title="Todos tus objetivos"
        subtitle="Toca un objetivo para ver sus aportaciones"
      />

      {isLoading ? (
        <Card padding={18}>
          <ListSkeleton rows={4} />
        </Card>
      ) : goals.length === 0 ? (
        <Card padding={18}>
          <EmptyState
            icon="target"
            title="Todavía no tienes objetivos"
            description="Crea un objetivo para un viaje, un fondo de emergencia o cualquier meta que te importe."
            actionLabel="Crear mi primer objetivo"
            onAction={openNew}
          />
        </Card>
      ) : (
        <View style={styles.grid}>
          {goals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              onPress={() => router.push(`/goals/${goal.id}`)}
            />
          ))}
        </View>
      )}

      <GoalFormSheet
        visible={sheetOpen}
        goal={editing}
        onClose={() => setSheetOpen(false)}
      />
    </Page>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  icon: { width: 42, height: 42, borderRadius: 12, alignItems: "center", justifyContent: "center" },
});
