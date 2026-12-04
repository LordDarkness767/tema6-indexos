import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Switch, View } from "react-native";

import {
  AppText,
  Badge,
  Button,
  Card,
  EmptyState,
  Icon,
  ListSkeleton,
  Page,
  SectionHeader,
  useToast,
} from "@/components/ui";
import { RecurringFormSheet } from "@/features/recurring/recurring-form-sheet";
import { useGenerateRecurring, useRecurring, useUpdateRecurring } from "@/hooks/use-finance";
import { formatDate, relativeDate } from "@/lib/dates";
import { frequencyDescription } from "@/lib/format";
import { formatCurrency } from "@/lib/money";
import { useTheme } from "@/theme";
import type { RecurringTransaction } from "@/types/database";

export default function RecurringScreen() {
  const { theme } = useTheme();
  const toast = useToast();
  const { data: recurring = [], isLoading, isRefetching, refetch } = useRecurring();
  const update = useUpdateRecurring();
  const generate = useGenerateRecurring();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<RecurringTransaction | null>(null);

  const { active, inactive } = useMemo(
    () => ({
      active: recurring.filter((item) => item.is_active),
      inactive: recurring.filter((item) => !item.is_active),
    }),
    [recurring],
  );

  const monthlyEstimate = useMemo(() => {
    return active.reduce((acc, item) => {
      const factor =
        item.frequency === "daily"
          ? 30 / item.interval_count
          : item.frequency === "weekly"
            ? 4.345 / item.interval_count
            : item.frequency === "yearly"
              ? 1 / (12 * item.interval_count)
              : item.frequency === "monthly"
                ? 1 / item.interval_count
                : 1;
      const signed = item.type === "income" ? item.amount * factor : -item.amount * factor;
      return acc + signed;
    }, 0);
  }, [active]);

  const runNow = async () => {
    try {
      const count = await generate.mutateAsync();
      toast.show(
        count > 0
          ? `Se ${count === 1 ? "ha generado 1 movimiento" : `han generado ${count} movimientos`}.`
          : "No había movimientos pendientes de generar.",
        count > 0 ? "success" : "info",
      );
    } catch (error) {
      toast.show(error instanceof Error ? error.message : "No se pudieron generar.", "error");
    }
  };

  const toggle = async (item: RecurringTransaction) => {
    try {
      await update.mutateAsync({ id: item.id, isActive: !item.is_active });
      toast.show(item.is_active ? "Recurrente pausado." : "Recurrente activado.");
    } catch (error) {
      toast.show(error instanceof Error ? error.message : "No se pudo actualizar.", "error");
    }
  };

  const openNew = () => {
    setEditing(null);
    setSheetOpen(true);
  };

  const renderRow = (item: RecurringTransaction) => {
    const color = item.category?.color ?? (item.type === "income" ? theme.colors.income : theme.colors.expense);
    return (
      <View
        key={item.id}
        style={[styles.row, { borderBottomColor: theme.colors.border }]}
      >
        <View style={[styles.icon, { backgroundColor: color + "1F" }]}>
          <Icon name={item.category?.icon ?? "repeat"} size={19} color={color} />
        </View>
        <Pressable
          style={{ flex: 1, minWidth: 0, gap: 3 }}
          onPress={() => {
            setEditing(item);
            setSheetOpen(true);
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <AppText variant="bodyStrong" numberOfLines={1}>
              {item.concept}
            </AppText>
            {!item.is_active ? <Badge label="Pausado" tone="neutral" /> : null}
            {!item.auto_create ? <Badge label="Solo aviso" tone="info" /> : null}
          </View>
          <AppText variant="small" color={theme.colors.textMuted} numberOfLines={1}>
            {frequencyDescription(item.frequency, item.interval_count, item.interval_unit)}
            {" · "}
            {item.account?.name ?? "Cuenta"}
            {item.is_active
              ? ` · Próximo: ${formatDate(item.next_run_date)} (${relativeDate(item.next_run_date)})`
              : ""}
          </AppText>
        </Pressable>
        <View style={{ alignItems: "flex-end", gap: 6 }}>
          <AppText
            variant="amount"
            color={item.type === "income" ? theme.colors.income : theme.colors.expense}
            style={{ fontSize: 15.5 }}
          >
            {item.type === "income" ? "+" : "−"}
            {formatCurrency(item.amount)}
          </AppText>
          <Switch
            value={item.is_active}
            onValueChange={() => toggle(item)}
            trackColor={{ false: theme.colors.skeleton, true: theme.colors.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>
    );
  };

  return (
    <Page
      title="Movimientos recurrentes"
      subtitle="Nóminas, alquileres y suscripciones que se repiten solos."
      actions={
        <>
          <Button
            label="Generar ahora"
            icon="refresh-cw"
            variant="secondary"
            onPress={runNow}
            loading={generate.isPending}
          />
          <Button label="Nuevo" icon="plus" onPress={openNew} />
        </>
      }
      refreshing={isRefetching}
      onRefresh={refetch}
    >
      <View style={styles.grid}>
        <Card padding={18} tone="primary" style={{ flex: 1, minWidth: 220 }}>
          <AppText variant="caption" color={theme.colors.textMuted}>
            Recurrentes activos
          </AppText>
          <AppText variant="amountLarge" style={{ fontSize: 29 }}>
            {active.length}
          </AppText>
          <AppText variant="small" color={theme.colors.textMuted}>
            {inactive.length} pausados
          </AppText>
        </Card>
        <Card padding={18} style={{ flex: 1, minWidth: 220 }}>
          <AppText variant="caption" color={theme.colors.textMuted}>
            Impacto mensual estimado
          </AppText>
          <AppText
            variant="amountLarge"
            color={monthlyEstimate >= 0 ? theme.colors.income : theme.colors.expense}
            style={{ fontSize: 29 }}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {formatCurrency(monthlyEstimate)}
          </AppText>
          <AppText variant="small" color={theme.colors.textMuted}>
            Según la frecuencia de cada recurrente
          </AppText>
        </Card>
      </View>

      <Card padding={16}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <View style={[styles.infoIcon, { backgroundColor: theme.colors.infoSoft }]}>
            <Icon name="info" size={18} color={theme.colors.info} />
          </View>
          <View style={{ flex: 1 }}>
            <AppText variant="small" color={theme.colors.textSecondary}>
              Los movimientos se generan al abrir la app y también desde el botón «Generar ahora».
              Nunca se duplica un movimiento para la misma fecha.
            </AppText>
          </View>
        </View>
      </Card>

      <SectionHeader title="Activos" subtitle="Se generarán automáticamente" />
      {isLoading ? (
        <Card padding={18}>
          <ListSkeleton rows={4} />
        </Card>
      ) : active.length === 0 ? (
        <Card padding={18}>
          <EmptyState
            icon="repeat"
            title="Sin recurrentes activos"
            description="Añade tu nómina, el alquiler o tus suscripciones para no olvidarte de nada."
            actionLabel="Crear recurrente"
            onAction={openNew}
          />
        </Card>
      ) : (
        <Card padding={16}>{active.map(renderRow)}</Card>
      )}

      {inactive.length ? (
        <>
          <SectionHeader title="Pausados" subtitle="No generan movimientos hasta reactivarlos" />
          <Card padding={16}>{inactive.map(renderRow)}</Card>
        </>
      ) : null}

      <RecurringFormSheet
        visible={sheetOpen}
        recurring={editing}
        onClose={() => setSheetOpen(false)}
      />
    </Page>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  icon: { width: 42, height: 42, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  infoIcon: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
});
