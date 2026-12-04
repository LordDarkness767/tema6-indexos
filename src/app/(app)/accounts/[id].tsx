import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";

import { TransactionRow } from "@/components/finance";
import {
  AppText,
  Button,
  Card,
  EmptyState,
  Icon,
  ListSkeleton,
  Page,
  SectionHeader,
  useToast,
} from "@/components/ui";
import { AccountFormSheet } from "@/features/accounts/account-form-sheet";
import { useAccounts, useDeleteAccount, useTransactions } from "@/hooks/use-finance";
import { confirmAction } from "@/lib/confirm";
import { formatDate } from "@/lib/dates";
import { ACCOUNT_TYPE_LABEL } from "@/lib/format";
import { formatCurrency, toCents } from "@/lib/money";
import { useTheme } from "@/theme";

export default function AccountDetailScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const toast = useToast();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: accounts = [], isLoading } = useAccounts(true);
  const account = accounts.find((item) => item.id === id);
  const { data: transactions = [], isLoading: loadingTx, isRefetching, refetch } = useTransactions({
    accountId: id,
    limit: 300,
  });
  const remove = useDeleteAccount();
  const [editOpen, setEditOpen] = useState(false);

  const stats = useMemo(() => {
    const rows = transactions.filter((tx) => tx.status === "completed");
    const income = rows
      .filter((tx) => tx.type === "income" && tx.account_id === id)
      .reduce((acc, tx) => acc + toCents(tx.amount), 0);
    const expense = rows
      .filter((tx) => tx.type === "expense" && tx.account_id === id)
      .reduce((acc, tx) => acc + toCents(tx.amount), 0);
    return { income: income / 100, expense: expense / 100 };
  }, [transactions, id]);

  const onDelete = async () => {
    if (!account) return;
    const confirmed = await confirmAction({
      title: "Eliminar cuenta",
      message:
        "Solo se puede eliminar una cuenta sin movimientos. Si tiene historial, archívala o elimina antes sus movimientos.",
      confirmLabel: "Eliminar cuenta",
      destructive: true,
    });
    if (!confirmed) return;
    try {
      await remove.mutateAsync(account.id);
      toast.show("Cuenta eliminada.");
      router.replace("/accounts");
    } catch (error) {
      toast.show(
        error instanceof Error
          ? "No se pudo eliminar: la cuenta tiene movimientos asociados."
          : "No se pudo eliminar la cuenta.",
        "error",
      );
    }
  };

  if (isLoading) {
    return (
      <Page title="Cuenta">
        <Card padding={18}>
          <ListSkeleton rows={3} />
        </Card>
      </Page>
    );
  }

  if (!account) {
    return (
      <Page title="Cuenta no encontrada">
        <Card padding={18}>
          <EmptyState
            icon="wallet"
            title="Esta cuenta no existe"
            description="Puede que se haya eliminado o que no tengas acceso."
            actionLabel="Volver a cuentas"
            onAction={() => router.replace("/accounts")}
          />
        </Card>
      </Page>
    );
  }

  return (
    <Page
      eyebrow="Cuenta"
      title={account.name}
      subtitle={`${ACCOUNT_TYPE_LABEL[account.type]} · Creada el ${formatDate(account.created_at)}`}
      actions={
        <>
          <Button label="Editar" icon="pencil" variant="secondary" onPress={() => setEditOpen(true)} />
          <Button
            label="Transferir"
            icon="arrow-left-right"
            variant="secondary"
            onPress={() => router.push(`/transactions/new?type=transfer&accountId=${account.id}`)}
          />
          <Button
            label="Movimiento"
            icon="plus"
            onPress={() => router.push(`/transactions/new?accountId=${account.id}`)}
          />
        </>
      }
      refreshing={isRefetching}
      onRefresh={refetch}
    >
      <Card padding={22} tone="primary">
        <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
          <View style={[styles.icon, { backgroundColor: account.color + "20" }]}>
            <Icon name={account.icon} size={28} color={account.color} />
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <AppText variant="caption" color={theme.colors.textMuted}>
              Saldo actual
            </AppText>
            <AppText variant="amountLarge" style={{ fontSize: 34 }} numberOfLines={1} adjustsFontSizeToFit>
              {formatCurrency(account.balance)}
            </AppText>
          </View>
        </View>
        <View style={[styles.stats, { borderTopColor: theme.colors.border }]}>
          <View style={{ flex: 1 }}>
            <AppText variant="small" color={theme.colors.textMuted}>
              Saldo inicial
            </AppText>
            <AppText variant="bodyStrong">{formatCurrency(account.initial_balance)}</AppText>
          </View>
          <View style={{ flex: 1 }}>
            <AppText variant="small" color={theme.colors.textMuted}>
              Ingresos
            </AppText>
            <AppText variant="bodyStrong" color={theme.colors.income}>
              {formatCurrency(stats.income)}
            </AppText>
          </View>
          <View style={{ flex: 1 }}>
            <AppText variant="small" color={theme.colors.textMuted}>
              Gastos
            </AppText>
            <AppText variant="bodyStrong" color={theme.colors.expense}>
              {formatCurrency(stats.expense)}
            </AppText>
          </View>
        </View>
      </Card>

      <Card padding={18}>
        <SectionHeader
          title="Historial de movimientos"
          subtitle={`${transactions.length} operaciones en esta cuenta`}
          actionLabel="Ver todos"
          onAction={() => router.push("/transactions")}
        />
        <View style={{ marginTop: 8 }}>
          {loadingTx ? (
            <ListSkeleton rows={4} />
          ) : transactions.length === 0 ? (
            <EmptyState
              icon="arrow-left-right"
              title="Sin movimientos"
              description="Cuando registres un ingreso, gasto o transferencia aparecerá aquí."
              actionLabel="Añadir movimiento"
              onAction={() => router.push(`/transactions/new?accountId=${account.id}`)}
            />
          ) : (
            transactions.map((tx, index) => (
              <View key={tx.id}>
                {index > 0 ? (
                  <View style={{ height: 1, backgroundColor: theme.colors.border, opacity: 0.6 }} />
                ) : null}
                <TransactionRow tx={tx} onPress={() => router.push(`/transactions/${tx.id}`)} />
              </View>
            ))
          )}
        </View>
      </Card>

      <Card padding={16} tone="danger">
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <View style={{ flex: 1, gap: 2 }}>
            <AppText variant="bodyStrong" color={theme.colors.expense}>
              Eliminar cuenta
            </AppText>
            <AppText variant="small" color={theme.colors.textMuted}>
              Solo si no tiene movimientos asociados.
            </AppText>
          </View>
          <Button
            label="Eliminar"
            icon="trash-2"
            variant="danger"
            onPress={onDelete}
            loading={remove.isPending}
          />
        </View>
      </Card>

      <AccountFormSheet
        visible={editOpen}
        account={account}
        onClose={() => setEditOpen(false)}
        onSaved={() => setEditOpen(false)}
      />
    </Page>
  );
}

const styles = StyleSheet.create({
  icon: { width: 58, height: 58, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  stats: { flexDirection: "row", gap: 12, borderTopWidth: 1, marginTop: 18, paddingTop: 14, flexWrap: "wrap" },
});
