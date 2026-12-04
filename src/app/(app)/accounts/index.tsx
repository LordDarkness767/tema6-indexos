import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";

import { AccountCard } from "@/components/finance";
import {
  AppText,
  Button,
  Card,
  EmptyState,
  Icon,
  ListSkeleton,
  Page,
  SectionHeader,
} from "@/components/ui";
import { AccountFormSheet } from "@/features/accounts/account-form-sheet";
import { useAccounts } from "@/hooks/use-finance";
import { formatCurrency } from "@/lib/money";
import { useTheme } from "@/theme";

export default function AccountsScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ new?: string }>();
  const { data: accounts = [], isLoading, isRefetching, refetch } = useAccounts();
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    if (params.new === "1") setSheetOpen(true);
  }, [params.new]);

  const total = accounts.reduce((acc, account) => acc + Number(account.balance), 0);
  const savings = accounts
    .filter((account) => account.type === "savings")
    .reduce((acc, account) => acc + Number(account.balance), 0);

  return (
    <Page
      title="Cuentas"
      subtitle="Todo el dinero que tienes, en un solo lugar."
      actions={<Button label="Nueva cuenta" icon="plus" onPress={() => setSheetOpen(true)} />}
      refreshing={isRefetching}
      onRefresh={refetch}
    >
      <View style={{ flexDirection: "row", gap: 12, flexWrap: "wrap" }}>
        <Card padding={18} tone="primary" style={{ flex: 1, minWidth: 240 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View style={[styles.bigIcon, { backgroundColor: theme.colors.primarySoft }]}>
              <Icon name="wallet-cards" size={20} color={theme.colors.primary} />
            </View>
            <AppText variant="caption" color={theme.colors.textMuted}>
              Patrimonio total
            </AppText>
          </View>
          <AppText variant="amountLarge" style={{ fontSize: 32, marginTop: 10 }}>
            {formatCurrency(total)}
          </AppText>
          <AppText variant="small" color={theme.colors.textMuted}>
            {accounts.length} {accounts.length === 1 ? "cuenta activa" : "cuentas activas"}
          </AppText>
        </Card>
        <Card padding={18} style={{ flex: 1, minWidth: 200 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View style={[styles.bigIcon, { backgroundColor: theme.colors.incomeSoft }]}>
              <Icon name="piggy-bank" size={20} color={theme.colors.income} />
            </View>
            <AppText variant="caption" color={theme.colors.textMuted}>
              En cuentas de ahorro
            </AppText>
          </View>
          <AppText variant="amountLarge" style={{ fontSize: 32, marginTop: 10 }}>
            {formatCurrency(savings)}
          </AppText>
          <AppText variant="small" color={theme.colors.textMuted}>
            {total > 0 ? `${Math.round((savings / total) * 100)} % de tu patrimonio` : "Sin datos"}
          </AppText>
        </Card>
      </View>

      <SectionHeader title="Todas las cuentas" subtitle="Toca una cuenta para ver su historial" />

      {isLoading ? (
        <Card padding={18}>
          <ListSkeleton rows={4} />
        </Card>
      ) : accounts.length === 0 ? (
        <Card padding={18}>
          <EmptyState
            icon="wallet-cards"
            title="Todavía no tienes cuentas"
            description="Crea tu cuenta bancaria, el efectivo que llevas encima o una cuenta de ahorro."
            actionLabel="Crear mi primera cuenta"
            onAction={() => setSheetOpen(true)}
          />
        </Card>
      ) : (
        <View style={styles.grid}>
          {accounts.map((account) => (
            <AccountCard
              key={account.id}
              account={account}
              onPress={() => router.push(`/accounts/${account.id}`)}
            />
          ))}
        </View>
      )}

      <AccountFormSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onSaved={() => setSheetOpen(false)}
      />
    </Page>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  bigIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
});
