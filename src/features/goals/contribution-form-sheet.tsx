import { zodResolver } from "@hookform/resolvers/zod";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";

import { AppText, Button, DateField, Input, Select, Sheet, useToast } from "@/components/ui";
import { useAccounts, useCreateContribution } from "@/hooks/use-finance";
import { todayISO } from "@/lib/dates";
import { formatCurrency, parseAmountInput } from "@/lib/money";
import { contributionSchema, type ContributionValues } from "@/lib/validation";
import { useTheme } from "@/theme";
import type { SavingsGoalProgress } from "@/types/database";

export function ContributionFormSheet({
  visible,
  goal,
  onClose,
}: {
  visible: boolean;
  goal: SavingsGoalProgress;
  onClose: () => void;
}) {
  const { theme } = useTheme();
  const toast = useToast();
  const { data: accounts = [] } = useAccounts();
  const create = useCreateContribution();
  const [error, setError] = useState<string | null>(null);
  const sourceAccounts = accounts.filter((account) => account.id !== goal.account_id);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContributionValues>({
    resolver: zodResolver(contributionSchema),
    defaultValues: { accountId: "", amount: "", contributedOn: todayISO(), note: "" },
  });

  useEffect(() => {
    if (!visible) return;
    setError(null);
    reset({
      accountId: sourceAccounts[0]?.id ?? "",
      amount: "",
      contributedOn: todayISO(),
      note: "",
    });
    // Solo al abrir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, reset]);

  const onSubmit = async (values: ContributionValues) => {
    setError(null);
    try {
      await create.mutateAsync({
        goalId: goal.id,
        accountId: values.accountId,
        amount: parseAmountInput(values.amount),
        contributedOn: values.contributedOn,
        note: values.note?.trim() || null,
      });
      toast.show("Aportación registrada. El dinero se ha movido a tu cuenta de ahorro.");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo registrar la aportación.");
    }
  };

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title="Nueva aportación"
      subtitle={`Ahorra para ${goal.name}. Se moverá como transferencia, sin duplicar ingresos.`}
      footer={
        <>
          <Button label="Cancelar" variant="ghost" onPress={onClose} />
          <Button
            label="Aportar"
            icon="check"
            onPress={handleSubmit(onSubmit)}
            loading={isSubmitting || create.isPending}
          />
        </>
      }
    >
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
            hint={`Te faltan ${formatCurrency(goal.remaining_amount)} para completar el objetivo.`}
          />
        )}
      />
      <Controller
        control={control}
        name="accountId"
        render={({ field: { value, onChange } }) => (
          <Select
            label="Cuenta de origen"
            value={value}
            onChange={onChange}
            placeholder="Selecciona una cuenta"
            options={sourceAccounts.map((account) => ({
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
      {sourceAccounts.length === 0 ? (
        <AppText variant="small" color={theme.colors.warning}>
          Necesitas otra cuenta desde la que mover el dinero. La cuenta del objetivo no puede ser el
          origen.
        </AppText>
      ) : null}
      <Controller
        control={control}
        name="contributedOn"
        render={({ field: { value, onChange } }) => (
          <DateField
            label="Fecha"
            value={value}
            onChange={onChange}
            error={errors.contributedOn?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="note"
        render={({ field: { value, onChange, onBlur } }) => (
          <Input
            label="Nota (opcional)"
            placeholder="Ej. Ahorro de la nómina de marzo"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.note?.message}
          />
        )}
      />
      {error ? (
        <AppText variant="small" color={theme.colors.expense}>
          {error}
        </AppText>
      ) : null}
    </Sheet>
  );
}
