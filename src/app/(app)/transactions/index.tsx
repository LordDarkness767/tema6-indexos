import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, View, useWindowDimensions } from "react-native";

import { TransactionRow } from "@/components/finance";
import {
  AppText,
  Badge,
  Button,
  Card,
  DateField,
  EmptyState,
  Icon,
  Input,
  ListSkeleton,
  Page,
  Segmented,
  Select,
  Sheet,
} from "@/components/ui";
import { useAccounts, useCategories, useTransactions } from "@/hooks/use-finance";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { formatDate, parseDate, todayISO } from "@/lib/dates";
import { TRANSACTION_TYPE_LABEL } from "@/lib/format";
import { formatCurrency, parseAmountInput, toCents } from "@/lib/money";
import { useTheme } from "@/theme";

type TypeFilter = "all" | "income" | "expense" | "transfer";

export default function TransactionsScreen() {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const router = useRouter();
  const { data: accounts = [] } = useAccounts();
  const { data: categories = [] } = useCategories();

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 250);
  const [type, setType] = useState<TypeFilter>("all");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [accountId, setAccountId] = useState<string | null>(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filters = useMemo(
    () => ({
      from: from || undefined,
      to: to || undefined,
      type: type === "all" ? undefined : type,
      categoryId: categoryId || undefined,
      accountId: accountId || undefined,
      query: debouncedSearch || undefined,
      minAmount: minAmount ? parseAmountInput(minAmount) : undefined,
      maxAmount: maxAmount ? parseAmountInput(maxAmount) : undefined,
      limit: 500,
    }),
    [from, to, type, categoryId, accountId, debouncedSearch, minAmount, maxAmount],
  );

  const { data: transactions = [], isLoading, isRefetching, refetch } = useTransactions(filters);

  const totals = useMemo(() => {
    const completed = transactions.filter((tx) => tx.status === "completed");
    const income = completed
      .filter((tx) => tx.type === "income")
      .reduce((acc, tx) => acc + toCents(tx.amount), 0);
    const expense = completed
      .filter((tx) => tx.type === "expense")
      .reduce((acc, tx) => acc + toCents(tx.amount), 0);
    return {
      income: income / 100,
      expense: expense / 100,
      balance: (income - expense) / 100,
    };
  }, [transactions]);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof transactions>();
    transactions.forEach((tx) => {
      const list = map.get(tx.occurred_on) ?? [];
      list.push(tx);
      map.set(tx.occurred_on, list);
    });
    return Array.from(map.entries()).sort((a, b) => (a[0] < b[0] ? 1 : -1));
  }, [transactions]);

  const activeFilters = [
    type !== "all" ? { key: "type", label: TRANSACTION_TYPE_LABEL[type] } : null,
    categoryId
      ? {
          key: "category",
          label: categories.find((category) => category.id === categoryId)?.name ?? "Categoría",
        }
      : null,
    accountId
      ? { key: "account", label: accounts.find((account) => account.id === accountId)?.name ?? "Cuenta" }
      : null,
    from ? { key: "from", label: `Desde ${formatDate(from)}` } : null,
    to ? { key: "to", label: `Hasta ${formatDate(to)}` } : null,
    minAmount ? { key: "min", label: `Mín. ${formatCurrency(parseAmountInput(minAmount))}` } : null,
    maxAmount ? { key: "max", label: `Máx. ${formatCurrency(parseAmountInput(maxAmount))}` } : null,
  ].filter(Boolean) as Array<{ key: string; label: string }>;

  const clearFilter = (key: string) => {
    if (key === "type") setType("all");
    if (key === "category") setCategoryId(null);
    if (key === "account") setAccountId(null);
    if (key === "from") setFrom("");
    if (key === "to") setTo("");
    if (key === "min") setMinAmount("");
    if (key === "max") setMaxAmount("");
  };

  const clearAll = () => {
    setType("all");
    setCategoryId(null);
    setAccountId(null);
    setFrom("");
    setTo("");
    setMinAmount("");
    setMaxAmount("");
    setSearch("");
  };

  const isFiltered = activeFilters.length > 0 || search.length > 0;
  const compact = width < 760;

  return (
    <Page
      title="Movimientos"
      subtitle={`${transactions.length} movimientos · Filtra y encuentra cualquier operación`}
      actions={<Button label="Nuevo" icon="plus" onPress={() => router.push("/transactions/new")} />}
      refreshing={isRefetching}
      onRefresh={refetch}
    >
      <View style={styles.summary}>
        <Card padding={14} style={{ flex: 1, minWidth: 150 }}>
          <AppText variant="caption" color={theme.colors.textMuted}>
            Ingresos
          </AppText>
          <AppText variant="amount" color={theme.colors.income} style={{ fontSize: 19 }}>
            {formatCurrency(totals.income)}
          </AppText>
        </Card>
        <Card padding={14} style={{ flex: 1, minWidth: 150 }}>
          <AppText variant="caption" color={theme.colors.textMuted}>
            Gastos
          </AppText>
          <AppText variant="amount" color={theme.colors.expense} style={{ fontSize: 19 }}>
            {formatCurrency(totals.expense)}
          </AppText>
        </Card>
        <Card padding={14} style={{ flex: 1, minWidth: 150 }}>
          <AppText variant="caption" color={theme.colors.textMuted}>
            Balance
          </AppText>
          <AppText
            variant="amount"
            color={totals.balance >= 0 ? theme.colors.text : theme.colors.expense}
            style={{ fontSize: 19 }}
          >
            {formatCurrency(totals.balance)}
          </AppText>
        </Card>
      </View>

      <View style={[styles.toolbar, compact && { flexDirection: "column", alignItems: "stretch" }]}>
        <View style={{ flex: 1 }}>
          <Input
            icon="search"
            placeholder="Buscar por concepto o descripción..."
            value={search}
            onChangeText={setSearch}
            autoCapitalize="none"
          />
        </View>
        <Button
          label={activeFilters.length ? `Filtros (${activeFilters.length})` : "Filtros"}
          icon="sliders"
          variant="secondary"
          onPress={() => setFiltersOpen(true)}
        />
      </View>

      {activeFilters.length ? (
        <View style={styles.chips}>
          {activeFilters.map((filter) => (
            <Pressable
              key={filter.key}
              onPress={() => clearFilter(filter.key)}
              style={[styles.chip, { backgroundColor: theme.colors.primarySoft }]}
            >
              <AppText variant="small" color={theme.colors.primary}>
                {filter.label}
              </AppText>
              <Icon name="x" size={13} color={theme.colors.primary} />
            </Pressable>
          ))}
          <Pressable onPress={clearAll}>
            <AppText variant="smallStrong" color={theme.colors.textMuted}>
              Limpiar todo
            </AppText>
          </Pressable>
        </View>
      ) : null}

      {isLoading ? (
        <Card padding={18}>
          <ListSkeleton rows={6} />
        </Card>
      ) : transactions.length === 0 ? (
        <Card padding={18}>
          <EmptyState
            icon="arrow-left-right"
            title={isFiltered ? "Sin resultados" : "Sin movimientos"}
            description={
              isFiltered
                ? "Prueba a cambiar la búsqueda o los filtros."
                : "Registra tu primer ingreso o gasto para empezar."
            }
            actionLabel={isFiltered ? "Limpiar filtros" : "Añadir movimiento"}
            onAction={isFiltered ? clearAll : () => router.push("/transactions/new")}
          />
        </Card>
      ) : (
        <View style={{ gap: 14 }}>
          {grouped.map(([date, rows]) => {
            const dayTotal = rows.reduce((acc, tx) => {
              if (tx.type === "income") return acc + toCents(tx.amount);
              if (tx.type === "expense") return acc - toCents(tx.amount);
              return acc;
            }, 0);
            return (
              <Card key={date} padding={16}>
                <View style={styles.dateHeader}>
                  <AppText variant="smallStrong" color={theme.colors.textSecondary}>
                    {formatDate(date, parseDate(date).getFullYear() === new Date().getFullYear() ? "weekday" : "long")}
                  </AppText>
                  <AppText
                    variant="smallStrong"
                    color={dayTotal >= 0 ? theme.colors.income : theme.colors.expense}
                  >
                    {dayTotal >= 0 ? "+" : "−"}
                    {formatCurrency(Math.abs(dayTotal) / 100)}
                  </AppText>
                </View>
                <View style={{ marginTop: 4 }}>
                  {rows.map((tx, index) => (
                    <View key={tx.id}>
                      {index > 0 ? (
                        <View style={{ height: 1, backgroundColor: theme.colors.border, opacity: 0.6 }} />
                      ) : null}
                      <TransactionRow
                        tx={tx}
                        onPress={() => router.push(`/transactions/${tx.id}`)}
                      />
                    </View>
                  ))}
                </View>
              </Card>
            );
          })}
        </View>
      )}

      <Sheet
        visible={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title="Filtrar movimientos"
        subtitle="Combina los filtros que necesites."
        footer={
          <>
            <Button label="Limpiar" variant="ghost" onPress={clearAll} />
            <Button label="Aplicar" icon="check" onPress={() => setFiltersOpen(false)} />
          </>
        }
      >
        <View style={{ gap: 8 }}>
          <AppText variant="smallStrong" color={theme.colors.textSecondary}>
            Tipo de movimiento
          </AppText>
          <Segmented
            options={[
              { value: "all", label: "Todos" },
              { value: "income", label: "Ingresos" },
              { value: "expense", label: "Gastos" },
              { value: "transfer", label: "Transf." },
            ]}
            value={type}
            onChange={setType}
          />
        </View>
        <Select
          label="Categoría"
          value={categoryId}
          onChange={setCategoryId}
          placeholder="Todas las categorías"
          options={categories.map((category) => ({
            value: category.id,
            label: category.name,
            icon: category.icon,
            color: category.color,
            description: category.kind === "income" ? "Ingreso" : "Gasto",
          }))}
        />
        <Select
          label="Cuenta"
          value={accountId}
          onChange={setAccountId}
          placeholder="Todas las cuentas"
          options={accounts.map((account) => ({
            value: account.id,
            label: account.name,
            icon: account.icon,
            color: account.color,
            description: formatCurrency(account.balance),
          }))}
        />
        <View style={{ flexDirection: "row", gap: 10 }}>
          <View style={{ flex: 1 }}>
            <DateField label="Desde" value={from} onChange={setFrom} placeholder="Sin límite" />
          </View>
          <View style={{ flex: 1 }}>
            <DateField label="Hasta" value={to} onChange={setTo} placeholder="Sin límite" />
          </View>
        </View>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Input
              label="Importe mínimo"
              placeholder="0,00"
              prefix="€"
              keyboardType="decimal-pad"
              value={minAmount}
              onChangeText={setMinAmount}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Input
              label="Importe máximo"
              placeholder="Sin límite"
              prefix="€"
              keyboardType="decimal-pad"
              value={maxAmount}
              onChangeText={setMaxAmount}
            />
          </View>
        </View>
        <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
          <Button
            label="Este mes"
            size="sm"
            variant="secondary"
            onPress={() => {
              const now = new Date();
              setFrom(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`);
              setTo(todayISO());
            }}
          />
          <Button
            label="Últimos 30 días"
            size="sm"
            variant="secondary"
            onPress={() => {
              const date = new Date();
              date.setDate(date.getDate() - 29);
              setFrom(date.toISOString().slice(0, 10));
              setTo(todayISO());
            }}
          />
        </View>
      </Sheet>
    </Page>
  );
}

const styles = StyleSheet.create({
  summary: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  toolbar: { flexDirection: "row", alignItems: "flex-end", gap: 10 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  dateHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
});
