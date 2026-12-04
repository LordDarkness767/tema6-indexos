import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Pressable, StyleSheet, View, useWindowDimensions } from "react-native";

import { BarsChart, TrendChart } from "@/components/charts";
import {
  AccountCard,
  BudgetCard,
  GoalCard,
  KpiCard,
  TransactionRow,
} from "@/components/finance";
import {
  AppText,
  Badge,
  Button,
  Card,
  EmptyState,
  Icon,
  ListSkeleton,
  Page,
  ProgressBar,
  SectionHeader,
  Skeleton,
} from "@/components/ui";
import { useAuth } from "@/features/auth/auth-provider";
import { useDashboard } from "@/hooks/use-finance";
import { formatDate } from "@/lib/dates";
import { greeting } from "@/lib/format";
import { formatCurrency, formatPercent } from "@/lib/money";
import { useTheme } from "@/theme";

export default function DashboardScreen() {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const router = useRouter();
  const { profile, user } = useAuth();
  const { summary, monthlyPoints, recent, budgets, goals, accounts, isLoading, isRefreshing, refetch } =
    useDashboard();
  const [hidden, setHidden] = useState(false);
  const wide = width >= 1080;
  const firstName = (profile?.full_name ?? user?.email ?? "").split(" ")[0] || "de nuevo";

  const money = (value: number) => (hidden ? "••••••" : formatCurrency(value));
  const overBudget = budgets.filter((budget) => budget.percent >= 80).slice(0, 3);
  const topGoals = goals.filter((goal) => !goal.is_completed).slice(0, 2);

  return (
    <Page
      eyebrow={formatDate(new Date(), "weekday")}
      title={`${greeting()}, ${firstName}`}
      subtitle="Este es el resumen de tu situación financiera."
      actions={
        <>
          <Button
            label="Nuevo movimiento"
            icon="plus"
            onPress={() => router.push("/transactions/new")}
          />
        </>
      }
      refreshing={isRefreshing}
      onRefresh={refetch}
    >
      {accounts.length === 0 && !isLoading ? (
        <Card padding={24} tone="primary">
          <View style={{ gap: 18 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
              <View style={[styles.bigIcon, { backgroundColor: theme.colors.primarySoft }]}>
                <Icon name="wallet-cards" size={28} color={theme.colors.primary} />
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <AppText variant="h2">Empieza por tu primera cuenta</AppText>
                <AppText variant="small" color={theme.colors.textMuted}>
                  Añade una cuenta bancaria, efectivo o de ahorro. Después podrás registrar ingresos,
                  gastos y presupuestos.
                </AppText>
              </View>
            </View>
            <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap" }}>
              <Button label="Crear cuenta" icon="plus" onPress={() => router.push("/accounts?new=1")} />
              <Button
                label="Ver cómo funciona"
                icon="circle-help"
                variant="secondary"
                onPress={() => router.push("/more")}
              />
            </View>
          </View>
        </Card>
      ) : null}

      <View style={[styles.heroRow, wide && { flexDirection: "row" }]}>
        <LinearGradient
          colors={["#0D3B2E", "#0A2C24", "#0B1C1A"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={[styles.heroGlow, { backgroundColor: "#2DD4A7" }]} />
          <View style={styles.heroTop}>
            <View style={{ gap: 4 }}>
              <AppText variant="caption" color="#8FD8C2">
                Saldo total disponible
              </AppText>
              {isLoading ? (
                <Skeleton height={42} width={220} />
              ) : (
                <AppText
                  style={{
                    color: "#F2FBF7",
                    fontFamily: "SpaceGrotesk_700Bold",
                    fontSize: wide ? 42 : 36,
                    lineHeight: wide ? 48 : 42,
                    letterSpacing: -1.5,
                  }}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {money(summary.totalBalance)}
                </AppText>
              )}
            </View>
            <Pressable
              onPress={() => setHidden((current) => !current)}
              style={[styles.eye, { borderColor: "rgba(255,255,255,0.15)" }]}
              accessibilityLabel={hidden ? "Mostrar importes" : "Ocultar importes"}
            >
              <Icon name={hidden ? "eye-off" : "eye"} size={19} color="#CDEFE3" />
            </Pressable>
          </View>

          <View style={styles.heroStats}>
            <View style={{ gap: 2 }}>
              <AppText variant="small" color="#8FD8C2">
                Balance del mes
              </AppText>
              <AppText
                variant="amount"
                style={{ color: summary.monthBalance >= 0 ? "#7EF0C8" : "#FCA5A5", fontSize: 19 }}
              >
                {money(summary.monthBalance)}
              </AppText>
            </View>
            <View style={styles.heroDivider} />
            <View style={{ gap: 2 }}>
              <AppText variant="small" color="#8FD8C2">
                Tasa de ahorro
              </AppText>
              <AppText variant="amount" style={{ color: "#F2FBF7", fontSize: 19 }}>
                {formatPercent(summary.savingsRate, 1)}
              </AppText>
            </View>
            <View style={styles.heroDivider} />
            <View style={{ gap: 2 }}>
              <AppText variant="small" color="#8FD8C2">
                En ahorro
              </AppText>
              <AppText variant="amount" style={{ color: "#F2FBF7", fontSize: 19 }}>
                {money(summary.savingsBalance)}
              </AppText>
            </View>
          </View>

          <View style={styles.heroFooter}>
            <Badge label={`${accounts.length} ${accounts.length === 1 ? "cuenta" : "cuentas"}`} tone="primary" dot />
            <AppText variant="small" color="#8FD8C2">
              {summary.totalGoalsTarget > 0
                ? `Objetivos: ${Math.round(
                    (summary.totalGoalsSaved / summary.totalGoalsTarget) * 100,
                  )}% completados`
                : "Sin objetivos todavía"}
            </AppText>
          </View>
        </LinearGradient>

        <View style={styles.kpiGrid}>
          <KpiCard
            label="Ingresos del mes"
            value={money(summary.monthIncome)}
            icon="arrow-down-right"
            tone="income"
          />
          <KpiCard
            label="Gastos del mes"
            value={money(summary.monthExpense)}
            icon="arrow-up-right"
            tone="expense"
          />
          <KpiCard
            label="Gastos pendientes"
            value={money(summary.pendingExpenses)}
            icon="clock"
            tone="warning"
            hint="Movimientos marcados como pendientes"
          />
          <KpiCard
            label="Objetivos ahorrados"
            value={money(summary.totalGoalsSaved)}
            icon="target"
            tone="primary"
            hint={
              summary.totalGoalsTarget > 0
                ? `de ${formatCurrency(summary.totalGoalsTarget)}`
                : "Crea tu primer objetivo"
            }
          />
        </View>
      </View>

      <Card padding={18}>
        <SectionHeader
          title="Evolución financiera"
          subtitle="Ingresos y gastos de los últimos 6 meses"
          actionLabel="Estadísticas"
          onAction={() => router.push("/stats")}
        />
        <View style={{ marginTop: 10 }}>
          {isLoading ? (
            <Skeleton height={230} radius={12} />
          ) : monthlyPoints.length ? (
            <TrendChart data={monthlyPoints} height={wide ? 250 : 220} />
          ) : (
            <EmptyState
              icon="trending-up"
              title="Aún no hay datos"
              description="Registra tu primer ingreso o gasto para ver la evolución."
              actionLabel="Añadir movimiento"
              onAction={() => router.push("/transactions/new")}
            />
          )}
        </View>
      </Card>

      <View style={[styles.twoCols, wide && { flexDirection: "row" }]}>
        <Card padding={18} style={{ flex: 1 }}>
          <SectionHeader
            title="Presupuestos"
            subtitle="Categorías con más consumo"
            actionLabel="Ver todos"
            onAction={() => router.push("/budgets")}
          />
          <View style={{ marginTop: 14, gap: 10 }}>
            {overBudget.length ? (
              overBudget.map((budget) => (
                <View key={budget.id} style={{ gap: 7 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <View style={[styles.smallIcon, { backgroundColor: budget.category_color + "20" }]}>
                      <Icon name={budget.category_icon} size={14} color={budget.category_color} />
                    </View>
                    <AppText variant="smallStrong" style={{ flex: 1 }} numberOfLines={1}>
                      {budget.category_name}
                    </AppText>
                    <AppText
                      variant="small"
                      color={budget.percent >= 100 ? theme.colors.expense : theme.colors.textMuted}
                    >
                      {formatCurrency(budget.spent)} / {formatCurrency(budget.amount)}
                    </AppText>
                  </View>
                  <ProgressBar
                    percent={budget.percent}
                    color={
                      budget.percent >= 100
                        ? theme.colors.expense
                        : budget.percent >= 80
                          ? theme.colors.warning
                          : theme.colors.primary
                    }
                    height={6}
                  />
                </View>
              ))
            ) : (
              <EmptyState
                icon="chart-pie"
                title="Sin presupuestos"
                description="Define límites mensuales para controlar tus gastos."
                actionLabel="Crear presupuesto"
                onAction={() => router.push("/budgets?new=1")}
              />
            )}
          </View>
        </Card>

        <Card padding={18} style={{ flex: 1 }}>
          <SectionHeader
            title="Objetivos de ahorro"
            subtitle="Tu progreso hacia lo que importa"
            actionLabel="Ver todos"
            onAction={() => router.push("/goals")}
          />
          <View style={{ marginTop: 14, gap: 12 }}>
            {topGoals.length ? (
              topGoals.map((goal) => (
                <Pressable key={goal.id} onPress={() => router.push(`/goals/${goal.id}`)}>
                  <View style={{ gap: 7 }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                      <View style={[styles.smallIcon, { backgroundColor: goal.color + "20" }]}>
                        <Icon name={goal.icon} size={14} color={goal.color} />
                      </View>
                      <AppText variant="smallStrong" style={{ flex: 1 }} numberOfLines={1}>
                        {goal.name}
                      </AppText>
                      <AppText variant="small" color={theme.colors.textMuted}>
                        {Math.round(goal.percent)}%
                      </AppText>
                    </View>
                    <ProgressBar percent={goal.percent} color={goal.color} height={6} />
                    <AppText variant="small" color={theme.colors.textMuted}>
                      {formatCurrency(goal.saved_amount)} de {formatCurrency(goal.target_amount)}
                    </AppText>
                  </View>
                </Pressable>
              ))
            ) : (
              <EmptyState
                icon="target"
                title="Sin objetivos"
                description="Ahorra para un viaje, un ordenador o tu fondo de emergencia."
                actionLabel="Crear objetivo"
                onAction={() => router.push("/goals?new=1")}
              />
            )}
          </View>
        </Card>
      </View>

      <Card padding={18}>
        <SectionHeader
          title="Últimos movimientos"
          subtitle="Lo más reciente de todas tus cuentas"
          actionLabel="Ver todos"
          onAction={() => router.push("/transactions")}
        />
        <View style={{ marginTop: 8 }}>
          {isLoading ? (
            <ListSkeleton rows={4} />
          ) : recent.length ? (
            recent.map((tx, index) => (
              <View key={tx.id}>
                {index > 0 ? (
                  <View style={{ height: 1, backgroundColor: theme.colors.border, opacity: 0.6 }} />
                ) : null}
                <TransactionRow tx={tx} onPress={() => router.push(`/transactions/${tx.id}`)} />
              </View>
            ))
          ) : (
            <EmptyState
              icon="arrow-left-right"
              title="Todavía no hay movimientos"
              description="Registra un ingreso o gasto y aparecerá aquí al instante."
              actionLabel="Añadir movimiento"
              onAction={() => router.push("/transactions/new")}
            />
          )}
        </View>
      </Card>

      {accounts.length > 0 ? (
        <View style={{ gap: 12 }}>
          <SectionHeader
            title="Tus cuentas"
            actionLabel="Gestionar"
            onAction={() => router.push("/accounts")}
          />
          <View style={styles.accountsGrid}>
            {accounts.slice(0, 4).map((account) => (
              <AccountCard
                key={account.id}
                account={account}
                onPress={() => router.push(`/accounts/${account.id}`)}
              />
            ))}
          </View>
        </View>
      ) : null}
    </Page>
  );
}

const styles = StyleSheet.create({
  heroRow: { gap: 14 },
  hero: {
    flex: 1.15,
    minHeight: 244,
    borderRadius: 22,
    padding: 24,
    overflow: "hidden",
    justifyContent: "space-between",
  },
  heroGlow: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: 130,
    opacity: 0.12,
    top: -110,
    right: -60,
  },
  heroTop: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 12 },
  eye: {
    width: 38,
    height: 38,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  heroStats: { flexDirection: "row", alignItems: "center", gap: 14, flexWrap: "wrap", marginTop: 22 },
  heroDivider: { width: 1, height: 30, backgroundColor: "rgba(255,255,255,0.14)" },
  heroFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 20,
    flexWrap: "wrap",
  },
  kpiGrid: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    alignContent: "stretch",
  },
  twoCols: { gap: 14 },
  accountsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  bigIcon: { width: 54, height: 54, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  smallIcon: { width: 26, height: 26, borderRadius: 8, alignItems: "center", justifyContent: "center" },
});
