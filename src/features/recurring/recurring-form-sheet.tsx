import { zodResolver } from "@hookform/resolvers/zod";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { StyleSheet, Switch, View } from "react-native";

import {
  AppText,
  Button,
  DateField,
  Input,
  Segmented,
  Select,
  Sheet,
  useToast,
} from "@/components/ui";
import {
  useAccounts,
  useCategories,
  useCreateRecurring,
  useDeleteRecurring,
  useUpdateRecurring,
} from "@/hooks/use-finance";
import { FREQUENCIES } from "@/lib/constants";
import { todayISO } from "@/lib/dates";
import { formatCurrency, parseAmountInput } from "@/lib/money";
import { recurringSchema, type RecurringValues } from "@/lib/validation";
import { useTheme } from "@/theme";
import type { RecurrenceFrequency, RecurrenceUnit, RecurringTransaction } from "@/types/database";

const UNITS: Array<{ value: RecurrenceUnit; label: string }> = [
  { value: "days", label: "Días" },
  { value: "weeks", label: "Semanas" },
  { value: "months", label: "Meses" },
  { value: "years", label: "Años" },
];

export function RecurringFormSheet({
  visible,
  recurring,
  onClose,
}: {
  visible: boolean;
  recurring?: RecurringTransaction | null;
  onClose: () => void;
}) {
  const { theme } = useTheme();
  const toast = useToast();
  const { data: accounts = [] } = useAccounts();
  const { data: categories = [] } = useCategories();
  const create = useCreateRecurring();
  const update = useUpdateRecurring();
  const remove = useDeleteRecurring();
  const [error, setError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RecurringValues>({
    resolver: zodResolver(recurringSchema),
    defaultValues: {
      type: "expense",
      amount: "",
      concept: "",
      categoryId: "",
      accountId: "",
      frequency: "monthly",
      intervalCount: 1,
      intervalUnit: "months",
      startDate: todayISO(),
      endDate: "",
      autoCreate: true,
    },
  });

  useEffect(() => {
    if (!visible) return;
    setError(null);
    reset({
      type: recurring?.type ?? "expense",
      amount: recurring ? String(recurring.amount).replace(".", ",") : "",
      concept: recurring?.concept ?? "",
      categoryId: recurring?.category_id ?? "",
      accountId: recurring?.account_id ?? accounts[0]?.id ?? "",
      frequency: recurring?.frequency ?? "monthly",
      intervalCount: recurring?.interval_count ?? 1,
      intervalUnit: recurring?.interval_unit ?? "months",
      startDate: recurring?.start_date ?? todayISO(),
      endDate: recurring?.end_date ?? "",
      autoCreate: recurring?.auto_create ?? true,
    });
    // Solo al abrir o cambiar de elemento.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, recurring, reset]);

  const type = watch("type");
  const frequency = watch("frequency");
  const autoCreate = watch("autoCreate");
  const kind = type === "income" ? "income" : "expense";

  const onSubmit = async (values: RecurringValues) => {
    setError(null);
    const payload = {
      type: values.type,
      amount: parseAmountInput(values.amount),
      concept: values.concept.trim(),
      categoryId: values.categoryId,
      accountId: values.accountId,
      frequency: values.frequency,
      intervalCount: values.intervalCount,
      intervalUnit: values.intervalUnit ?? null,
      startDate: values.startDate,
      endDate: values.endDate || null,
      autoCreate: values.autoCreate,
    };
    try {
      if (recurring) {
        await update.mutateAsync({
          id: recurring.id,
          ...payload,
          nextRunDate:
            values.startDate !== recurring.start_date ? values.startDate : recurring.next_run_date,
        });
        toast.show("Movimiento recurrente actualizado.");
      } else {
        await create.mutateAsync(payload);
        toast.show("Movimiento recurrente creado.");
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar el movimiento recurrente.");
    }
  };

  const onDelete = async () => {
    if (!recurring) return;
    try {
      await remove.mutateAsync(recurring.id);
      toast.show("Movimiento recurrente eliminado.");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo eliminar.");
    }
  };

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title={recurring ? "Editar recurrente" : "Nuevo movimiento recurrente"}
      subtitle="La app generará los movimientos automáticamente según la frecuencia."
      footer={
        <>
          {recurring ? (
            <Button
              label="Eliminar"
              icon="trash-2"
              variant="danger"
              onPress={onDelete}
              loading={remove.isPending}
            />
          ) : null}
          <View style={{ flex: 1 }} />
          <Button label="Cancelar" variant="ghost" onPress={onClose} />
          <Button
            label={recurring ? "Guardar" : "Crear"}
            icon="check"
            onPress={handleSubmit(onSubmit)}
            loading={isSubmitting || create.isPending || update.isPending}
          />
        </>
      }
    >
      <Controller
        control={control}
        name="type"
        render={({ field: { value, onChange } }) => (
          <Segmented
            options={[
              { value: "expense", label: "Gasto" },
              { value: "income", label: "Ingreso" },
            ]}
            value={value}
            onChange={onChange}
          />
        )}
      />
      <Controller
        control={control}
        name="amount"
        render={({ field: { value, onChange, onBlur } }) => (
          <Input
            label="Importe"
            placeholder="0,00"
            prefix="€"
            keyboardType="decimal-pad"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.amount?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="concept"
        render={({ field: { value, onChange, onBlur } }) => (
          <Input
            label="Concepto"
            placeholder="Ej. Alquiler, nómina, suscripción..."
            icon="repeat"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.concept?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="categoryId"
        render={({ field: { value, onChange } }) => (
          <Select
            label="Categoría"
            value={value}
            onChange={onChange}
            placeholder="Selecciona una categoría"
            options={categories
              .filter((category) => category.kind === kind)
              .map((category) => ({
                value: category.id,
                label: category.name,
                icon: category.icon,
                color: category.color,
              }))}
            error={errors.categoryId?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="accountId"
        render={({ field: { value, onChange } }) => (
          <Select
            label="Cuenta"
            value={value}
            onChange={onChange}
            placeholder="Selecciona una cuenta"
            options={accounts.map((account) => ({
              value: account.id,
              label: account.name,
              icon: account.icon,
              color: account.color,
              description: formatCurrency(account.balance),
            }))}
            error={errors.accountId?.message}
          />
        )}
      />
      <View style={{ gap: 8 }}>
        <AppText variant="smallStrong" color={theme.colors.textSecondary}>
          Frecuencia
        </AppText>
        <Controller
          control={control}
          name="frequency"
          render={({ field: { value, onChange } }) => (
            <Segmented
              options={FREQUENCIES.map((frequencyOption) => ({
                value: frequencyOption.value,
                label: frequencyOption.label,
              }))}
              value={value}
              onChange={onChange}
            />
          )}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Controller
            control={control}
            name="intervalCount"
            render={({ field: { value, onChange, onBlur } }) => (
              <Input
                label="Cada"
                keyboardType="number-pad"
                value={String(value)}
                onChangeText={(text) => onChange(Math.max(1, Number(text.replace(/\D/g, "")) || 1))}
                onBlur={onBlur}
                error={errors.intervalCount?.message}
              />
            )}
          />
        </View>
        {frequency === "custom" ? (
          <View style={{ flex: 1.4 }}>
            <Controller
              control={control}
              name="intervalUnit"
              render={({ field: { value, onChange } }) => (
                <Select
                  label="Unidad"
                  value={value ?? "months"}
                  onChange={(next) => onChange(next as RecurrenceUnit)}
                  options={UNITS.map((unit) => ({ value: unit.value, label: unit.label }))}
                  error={errors.intervalUnit?.message}
                />
              )}
            />
          </View>
        ) : null}
      </View>
      <Controller
        control={control}
        name="startDate"
        render={({ field: { value, onChange } }) => (
          <DateField label="Primer movimiento" value={value} onChange={onChange} error={errors.startDate?.message} />
        )}
      />
      <Controller
        control={control}
        name="endDate"
        render={({ field: { value, onChange } }) => (
          <DateField
            label="Fecha fin (opcional)"
            value={value ?? ""}
            onChange={onChange}
            placeholder="Sin fecha fin"
            error={errors.endDate?.message}
          />
        )}
      />
      <View style={[styles.switchRow, { borderColor: theme.colors.border }]}>
        <View style={{ flex: 1, gap: 2 }}>
          <AppText variant="bodyStrong">Crear movimientos automáticamente</AppText>
          <AppText variant="small" color={theme.colors.textMuted}>
            Si lo desactivas, el recurrente quedará solo como recordatorio.
          </AppText>
        </View>
        <Controller
          control={control}
          name="autoCreate"
          render={({ field: { value, onChange } }) => (
            <Switch
              value={value}
              onValueChange={onChange}
              trackColor={{ false: theme.colors.skeleton, true: theme.colors.primary }}
              thumbColor="#FFFFFF"
            />
          )}
        />
      </View>
      {!autoCreate ? (
        <AppText variant="small" color={theme.colors.warning}>
          Este recurrente no creará movimientos hasta que lo actives de nuevo.
        </AppText>
      ) : null}
      {error ? (
        <AppText variant="small" color={theme.colors.expense}>
          {error}
        </AppText>
      ) : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
});
