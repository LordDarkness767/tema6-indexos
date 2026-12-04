import { zodResolver } from "@hookform/resolvers/zod";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { View } from "react-native";

import { AppText, Button, Input, Select, Sheet, useToast } from "@/components/ui";
import { useCategories, useDeleteBudget, useUpsertBudget } from "@/hooks/use-finance";
import { formatCurrency, parseAmountInput } from "@/lib/money";
import { budgetSchema, type BudgetValues } from "@/lib/validation";
import { useTheme } from "@/theme";
import type { BudgetProgress } from "@/types/database";

export function BudgetFormSheet({
  visible,
  month,
  budget,
  onClose,
}: {
  visible: boolean;
  month: string;
  budget?: BudgetProgress | null;
  onClose: () => void;
}) {
  const { theme } = useTheme();
  const toast = useToast();
  const { data: categories = [] } = useCategories();
  const upsert = useUpsertBudget();
  const remove = useDeleteBudget();
  const [error, setError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BudgetValues>({
    resolver: zodResolver(budgetSchema),
    defaultValues: { categoryId: "", amount: "", month },
  });

  useEffect(() => {
    if (!visible) return;
    setError(null);
    reset({
      categoryId: budget?.category_id ?? "",
      amount: budget ? String(budget.amount).replace(".", ",") : "",
      month,
    });
  }, [visible, budget, month, reset]);

  const onSubmit = async (values: BudgetValues) => {
    setError(null);
    try {
      await upsert.mutateAsync({
        categoryId: values.categoryId,
        amount: parseAmountInput(values.amount),
        month: values.month,
      });
      toast.show(budget ? "Presupuesto actualizado." : "Presupuesto creado.");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar el presupuesto.");
    }
  };

  const onDelete = async () => {
    if (!budget) return;
    try {
      await remove.mutateAsync(budget.id);
      toast.show("Presupuesto eliminado.");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo eliminar el presupuesto.");
    }
  };

  const expenseCategories = categories.filter((category) => category.kind === "expense");

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title={budget ? "Editar presupuesto" : "Nuevo presupuesto"}
      subtitle="Define un límite mensual para una categoría de gasto."
      footer={
        <>
          {budget ? (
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
            label={budget ? "Guardar" : "Crear"}
            icon="check"
            onPress={handleSubmit(onSubmit)}
            loading={isSubmitting || upsert.isPending}
          />
        </>
      }
    >
      <Controller
        control={control}
        name="categoryId"
        render={({ field: { value, onChange } }) => (
          <Select
            label="Categoría"
            value={value}
            onChange={onChange}
            disabled={Boolean(budget)}
            placeholder="Selecciona una categoría"
            options={expenseCategories.map((category) => ({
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
        name="amount"
        render={({ field: { value, onChange, onBlur } }) => (
          <Input
            label="Límite mensual"
            placeholder="0,00"
            prefix="€"
            keyboardType="decimal-pad"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.amount?.message}
            hint="Podrás cambiarlo en cualquier momento."
          />
        )}
      />
      {budget ? (
        <AppText variant="small" color={theme.colors.textMuted}>
          Gastado este mes: {formatCurrency(budget.spent)} de {formatCurrency(budget.amount)}.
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
