import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { BarsChart, DonutChart, TrendChart } from "@/components/charts";
import { KpiCard } from "@/components/finance";
import {
  AppText,
  Card,
  DateField,
  EmptyState,
  Icon,
  Page,
  ProgressBar,
  SectionHeader,
  Skeleton,
} from "@/components/ui";
import { useStats } from "@/hooks/use-finance";
import { PERIOD_OPTIONS } from "@/lib/constants";
import { monthStart, todayISO } from "@/lib/dates";
import { formatCurrency, formatPercent } from "@/lib/money";
import { useTheme } from "@/theme";
import type { CategoryTotal, Period } from "@/types/database";

export default function StatsScreen() {
  const { theme } = useTheme();
  const [period, setPeriod] = useState<Period>("6m");
  const [custom, setCustom] = useState({ from: monthStart(), to: todayISO() });
  const { data, stats, isLoading, isRefetching, refetch } = useStats(period, custom);

  const rangeLabel = useMemo(() => {
    if (period === "custom") return "Periodo personalizado";
    return PERIOD_OPTIONS.find((option) => option.value === period)?.label ?? "Periodo";
  }, [period]);

  const transactions = data ?? [];
  const hasData = transactions.length > 0;

  return (
    <Page
      title="Estadísticas"
      subtitle="Entiende tu evolución, tus categorías y tus hábitos de gasto."
      refreshing={isRefetching}
      onRefresh={refetch}
    >
      <View style={styles.chips}>
        {PERIOD_OPTIONS.map((option) => {
          const active = period === option.value;
          return (
            <Pressable
              key={option.value}
              onPress={() => setPeriod(option.value)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? theme.colors.primarySoft : theme.colors.surface,
                  borderColor: active ? "rgba(45,212,167,0.4)" : theme.colors.border,
                },
              ]}
            >
              <AppText
                variant="smallStrong"
                color={active ? theme.colors.primary : theme.colors.textSecondary}
              >
                {option.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      {period === "custom" ? (
        <Card padding={16}>
          <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap" }}>
            <View style={{ flex: 1, minWidth: 180 }}>
              <DateField
                label="Desde"
                value={custom.from}
                onChange={(value) => setCustom((current) => ({ ...current, from: value }))}
              />
            </View>
            <View style={{ flex: 1, minWidth: 180 }}>
              <DateField
                label="Hasta"
                value={custom.to}
                onChange={(value) => setCustom((current) => ({ ...current, to: value }))}
              />
            </View>
          </View>
        </Card>
      ) : null}

      <View style={styles.kpis}>
        <KpiCard
          label="Ingresos"
          value={formatCurrency(stats.income)}
          icon="arrow-down-right"
          tone="income"
          hint={`Media: ${formatCurrency(stats.averageMonthlyIncome)}/mes`}
        />
        <KpiCard
          label="Gastos"
          value={formatCurrency(stats.expense)}
          icon="arrow-up-right"
          tone="expense"
          hint={`Media: ${formatCurrency(stats.averageMonthlyExpense)}/mes`}
        />
        <KpiCard
          label="Balance"
          value={formatCurrency(stats.balance)}
          icon="trending-up"
          tone={stats.balance >= 0 ? "primary" : "expense"}
          hint={`${stats.transactionCount} movimientos`}
        />
        <KpiCard
          label="Tasa de ahorro"
          value={formatPercent(stats.savingsRate, 1)}
          icon="piggy-bank"
          tone="warning"
          hint="Balance sobre ingresos"
        />
      </View>

      {isLoading ? (
        <Card padding={18}>
          <Skeleton height={240} radius={12} />
        </Card>
      ) : !hasData ? (
        <Card padding={18}>
          <EmptyState
            icon="trending-up"
            title="Sin datos en este periodo"
            description="Prueba con otro rango de fechas o registra nuevos movimientos."
          />
        </Card>
      ) : (
        <>
          <Card padding={18}>
            <SectionHeader
              title="Evolución"
              subtitle={`Ingresos, gastos y balance · ${rangeLabel.toLowerCase()}`}
            />
            <View style={{ marginTop: 10 }}>
              <TrendChart data={stats.monthly} series={["income", "expense", "balance"]} height={260} />
            </View>
          </Card>

          <View style={styles.twoCols}>
            <Card padding={18} style={{ flex: 1, minWidth: 300 }}>
              <SectionHeader title="Ingresos y gastos" subtitle="Comparativa por mes" />
              <View style={{ marginTop: 10 }}>
                <BarsChart data={stats.monthly} height={240} />
              </View>
            </Card>

            <Card padding={18} style={{ flex: 1, minWidth: 300 }}>
              <SectionHeader title="Gastos por categoría" subtitle="Dónde se va tu dinero" />
              <View style={styles.donutRow}>
                <DonutChart data={stats.expenseByCategory} size={170} strokeWidth={22} />
                <View style={{ flex: 1, minWidth: 180, gap: 8 }}>
                  {stats.expenseByCategory.slice(0, 6).map((item) => (
                    <CategoryLine key={item.categoryId ?? item.name} item={item} />
                  ))}
                  {stats.expenseByCategory.length === 0 ? (
                    <AppText variant="small" color={theme.colors.textMuted}>
                      Sin gastos en el periodo.
                    </AppText>
                  ) : null}
                </View>
              </View>
            </Card>
          </View>

          <View style={styles.twoCols}>
            <Card padding={18} style={{ flex: 1, minWidth: 300 }}>
              <SectionHeader title="Ingresos por categoría" subtitle="De dónde viene el dinero" />
              <View style={{ marginTop: 12, gap: 10 }}>
                {stats.incomeByCategory.length ? (
                  stats.incomeByCategory.map((item) => (
                    <View key={item.categoryId ?? item.name} style={{ gap: 6 }}>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                        <View style={[styles.dotIcon, { backgroundColor: item.color + "22" }]}>
                          <Icon name={item.icon} size={14} color={item.color} />
                        </View>
                        <AppText variant="smallStrong" style={{ flex: 1 }} numberOfLines={1}>
                          {item.name}
                        </AppText>
                        <AppText variant="small" color={theme.colors.textMuted}>
                          {formatCurrency(item.amount)}
                        </AppText>
                        <AppText variant="smallStrong" color={theme.colors.income} style={{ width: 46, textAlign: "right" }}>
                          {Math.round(item.percent)} %
                        </AppText>
                      </View>
                      <ProgressBar percent={item.percent} color={item.color} height={6} />
                    </View>
                  ))
                ) : (
                  <AppText variant="small" color={theme.colors.textMuted}>
                    Sin ingresos en el periodo.
                  </AppText>
                )}
              </View>
            </Card>

            <Card padding={18} style={{ flex: 1, minWidth: 300 }}>
              <SectionHeader title="Datos clave" subtitle="Resumen del periodo" />
              <View style={{ marginTop: 12, gap: 14 }}>
                <SummaryRow
                  label="Categoría con más gasto"
                  value={stats.topExpenseCategory ? stats.topExpenseCategory.name : "Sin datos"}
                  detail={
                    stats.topExpenseCategory
                      ? `${formatCurrency(stats.topExpenseCategory.amount)} · ${Math.round(stats.topExpenseCategory.percent)} %`
                      : undefined
                  }
                  icon="chart-pie"
                  color={stats.topExpenseCategory?.color ?? theme.colors.textMuted}
                />
                <SummaryRow
                  label="Gasto medio mensual"
                  value={formatCurrency(stats.averageMonthlyExpense)}
                  icon="calendar-days"
                  color={theme.colors.expense}
                />
                <SummaryRow
                  label="Ingreso medio mensual"
                  value={formatCurrency(stats.averageMonthlyIncome)}
                  icon="calendar-days"
                  color={theme.colors.income}
                />
                <SummaryRow
                  label="Número de movimientos"
                  value={`${stats.transactionCount}`}
                  icon="arrow-left-right"
                  color={theme.colors.info}
                />
              </View>
            </Card>
          </View>
        </>
      )}
    </Page>
  );
}

function CategoryLine({ item }: { item: CategoryTotal }) {
  const { theme } = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      <View style={[styles.dot, { backgroundColor: item.color }]} />
      <AppText variant="small" style={{ flex: 1 }} numberOfLines={1}>
        {item.name}
      </AppText>
      <AppText variant="small" color={theme.colors.textMuted}>
        {Math.round(item.percent)} %
      </AppText>
    </View>
  );
}

function SummaryRow({
  label,
  value,
  detail,
  icon,
  color,
}: {
  label: string;
  value: string;
  detail?: string;
  icon: string;
  color: string;
}) {
  const { theme } = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <View style={[styles.dotIcon, { backgroundColor: color + "1F" }]}>
        <Icon name={icon} size={15} color={color} />
      </View>
      <View style={{ flex: 1, gap: 1 }}>
        <AppText variant="small" color={theme.colors.textMuted}>
          {label}
        </AppText>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {value}
        </AppText>
      </View>
      {detail ? (
        <AppText variant="small" color={theme.colors.textMuted}>
          {detail}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 13, paddingVertical: 8 },
  kpis: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  twoCols: { flexDirection: "row", flexWrap: "wrap", gap: 14 },
  donutRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 18, marginTop: 12 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotIcon: { width: 28, height: 28, borderRadius: 8, alignItems: "center", justifyContent: "center" },
});
