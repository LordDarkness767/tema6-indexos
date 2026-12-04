import { addMonths } from "date-fns";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";

import { BudgetCard, MonthSwitcher } from "@/components/finance";
import {
  AppText,
  Button,
  Card,
  EmptyState,
  ListSkeleton,
  Page,
  ProgressBar,
  SectionHeader,
} from "@/components/ui";
import { BudgetFormSheet } from "@/features/budgets/budget-form-sheet";
import { useBudgets } from "@/hooks/use-finance";
import { monthLabel, monthStart, parseDate, toISODate } from "@/lib/dates";
import { formatCurrency, toCents } from "@/lib/money";
import { useTheme } from "@/theme";
import type { BudgetProgress } from "@/types/database";

export default function BudgetsScreen() {
  const { theme } = useTheme();
  const params = useLocalSearchParams<{ new?: string }>();
  const [month, setMonth] = useState(() => monthStart());
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<BudgetProgress | null>(null);
  const { data: budgets = [], isLoading, isRefetching, refetch } = useBudgets(month);

  useEffect(() => {
    if (params.new === "1") {
      setEditing(null);
      setSheetOpen(true);
    }
  }, [params.new]);

  const totals = useMemo(() => {
    const budgeted = budgets.reduce((acc, budget) => acc + toCents(budget.amount), 0);
    const spent = budgets.reduce((acc, budget) => acc + toCents(budget.spent), 0);
    return {
      budgeted: budgeted / 100,
      spent: spent / 100,
      remaining: (budgeted - spent) / 100,
      percent: budgeted ? (spent / budgeted) * 100 : 0,
    };
  }, [budgets]);

  const over = budgets.filter((budget) => budget.percent >= 100);
  const warning = budgets.filter((budget) => budget.percent >= 80 && budget.percent < 100);
  const nextDisabled = month >= monthStart();

  const openNew = () => {
    setEditing(null);
    setSheetOpen(true);
  };

  return (
    <Page
      title="Presupuestos"
      subtitle="Pon un límite a cada categoría y descubre dónde se va el dinero."
      actions={<Button label="Nuevo presupuesto" icon="plus" onPress={openNew} />}
      refreshing={isRefetching}
      onRefresh={refetch}
    >
      <View style={[styles.toolbar, { borderColor: theme.colors.border }]}>
        <MonthSwitcher
          label={monthLabel(month)}
          onPrevious={() => setMonth(toISODate(addMonths(parseDate(month), -1)))}
          onNext={() => setMonth(toISODate(addMonths(parseDate(month), 1)))}
          disableNext={nextDisabled}
        />
        <AppText variant="small" color={theme.colors.textMuted}>
          {budgets.length} {budgets.length === 1 ? "categoría presupuestada" : "categorías presupuestadas"}
        </AppText>
      </View>

      <View style={styles.grid}>
        <Card padding={18} tone="primary" style={{ flex: 1, minWidth: 220 }}>
          <AppText variant="caption" color={theme.colors.textMuted}>
            Presupuesto total
          </AppText>
          <AppText variant="amountLarge" style={{ fontSize: 29 }} numberOfLines={1} adjustsFontSizeToFit>
            {formatCurrency(totals.budgeted)}
          </AppText>
          <AppText variant="small" color={theme.colors.textMuted}>
            {budgets.length} categorías
          </AppText>
        </Card>
        <Card padding={18} style={{ flex: 1, minWidth: 220 }}>
          <AppText variant="caption" color={theme.colors.textMuted}>
            Gastado
          </AppText>
          <AppText
            variant="amountLarge"
            color={totals.percent >= 100 ? theme.colors.expense : theme.colors.text}
            style={{ fontSize: 29 }}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {formatCurrency(totals.spent)}
          </AppText>
          <ProgressBar percent={totals.percent} height={7} />
        </Card>
        <Card padding={18} style={{ flex: 1, minWidth: 220 }}>
          <AppText variant="caption" color={theme.colors.textMuted}>
            Disponible
          </AppText>
          <AppText
            variant="amountLarge"
            color={totals.remaining < 0 ? theme.colors.expense : theme.colors.income}
            style={{ fontSize: 29 }}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {formatCurrency(totals.remaining)}
          </AppText>
          <AppText variant="small" color={theme.colors.textMuted}>
            {over.length
              ? `${over.length} ${over.length === 1 ? "categoría excedida" : "categorías excedidas"}`
              : warning.length
                ? `${warning.length} cerca del límite`
                : "Todo bajo control"}
          </AppText>
        </Card>
      </View>

      {over.length || warning.length ? (
        <Card padding={16} tone={over.length ? "danger" : "primary"}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <View
              style={[
                styles.alertIcon,
                {
                  backgroundColor: over.length ? theme.colors.expenseSoft : theme.colors.warningSoft,
                },
              ]}
            >
              <AppText
                variant="bodyStrong"
                color={over.length ? theme.colors.expense : theme.colors.warning}
              >
                !
              </AppText>
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="bodyStrong">
                {over.length ? "Hay presupuestos excedidos" : "Vas cerca del límite"}
              </AppText>
              <AppText variant="small" color={theme.colors.textMuted}>
                {over.length
                  ? `Revisa ${over.map((budget) => budget.category_name).join(", ")}.`
                  : `Vigila ${warning.map((budget) => budget.category_name).join(", ")}.`}
              </AppText>
            </View>
          </View>
        </Card>
      ) : null}

      <SectionHeader
        title="Presupuestos del mes"
        subtitle="Toca una categoría para ajustar el límite"
      />

      {isLoading ? (
        <Card padding={18}>
          <ListSkeleton rows={4} />
        </Card>
      ) : budgets.length === 0 ? (
        <Card padding={18}>
          <EmptyState
            icon="chart-pie"
            title="Aún no tienes presupuestos"
            description="Crea un límite para tus categorías de gasto y controla cuánto llevas gastado."
            actionLabel="Crear presupuesto"
            onAction={openNew}
          />
        </Card>
      ) : (
        <View style={styles.cards}>
          {budgets.map((budget) => (
            <BudgetCard
              key={budget.id}
              budget={budget}
              onPress={() => {
                setEditing(budget);
                setSheetOpen(true);
              }}
            />
          ))}
        </View>
      )}

      <BudgetFormSheet
        visible={sheetOpen}
        month={month}
        budget={editing}
        onClose={() => setSheetOpen(false)}
      />
    </Page>
  );
}

const styles = StyleSheet.create({
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    flexWrap: "wrap",
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  cards: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  alertIcon: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
});
