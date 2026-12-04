import { zodResolver } from "@hookform/resolvers/zod";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Pressable, StyleSheet, View } from "react-native";

import { AppText, Button, DateField, Icon, Input, Select, Sheet, useToast } from "@/components/ui";
import { useAccounts, useCreateGoal, useUpdateGoal } from "@/hooks/use-finance";
import { CATEGORY_COLORS } from "@/lib/constants";
import { parseAmountInput } from "@/lib/money";
import { goalSchema, type GoalValues } from "@/lib/validation";
import { useTheme } from "@/theme";
import type { SavingsGoalProgress } from "@/types/database";

const GOAL_ICONS = [
  "target",
  "piggy-bank",
  "plane",
  "home",
  "car",
  "laptop",
  "gift",
  "heart-pulse",
  "graduation-cap",
  "baby",
  "briefcase",
  "sparkles",
];

export function GoalFormSheet({
  visible,
  goal,
  onClose,
}: {
  visible: boolean;
  goal?: SavingsGoalProgress | null;
  onClose: () => void;
}) {
  const { theme } = useTheme();
  const toast = useToast();
  const { data: accounts = [] } = useAccounts();
  const create = useCreateGoal();
  const update = useUpdateGoal();
  const [error, setError] = useState<string | null>(null);
  const savingsAccounts = accounts.filter((account) => account.type === "savings");
  const defaultAccountId = savingsAccounts[0]?.id ?? "";

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<GoalValues>({
    resolver: zodResolver(goalSchema),
    defaultValues: {
      name: "",
      targetAmount: "",
      accountId: "",
      deadline: "",
      color: CATEGORY_COLORS[0],
      icon: "target",
    },
  });

  useEffect(() => {
    if (!visible) return;
    setError(null);
    reset({
      name: goal?.name ?? "",
      targetAmount: goal ? String(goal.target_amount).replace(".", ",") : "",
      accountId: goal?.account_id ?? defaultAccountId,
      deadline: goal?.deadline ?? "",
      color: goal?.color ?? CATEGORY_COLORS[0],
      icon: goal?.icon ?? "target",
    });
  }, [visible, goal, reset, defaultAccountId]);

  const color = watch("color");
  const icon = watch("icon");

  const onSubmit = async (values: GoalValues) => {
    setError(null);
    const payload = {
      name: values.name.trim(),
      targetAmount: parseAmountInput(values.targetAmount),
      accountId: values.accountId,
      deadline: values.deadline || null,
      color: values.color,
      icon: values.icon,
    };
    try {
      if (goal) {
        await update.mutateAsync({ id: goal.id, ...payload });
        toast.show("Objetivo actualizado.");
      } else {
        await create.mutateAsync(payload);
        toast.show("Objetivo creado.");
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar el objetivo.");
    }
  };

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title={goal ? "Editar objetivo" : "Nuevo objetivo de ahorro"}
      subtitle="Define cuánto quieres ahorrar y para cuándo."
      footer={
        <>
          <Button label="Cancelar" variant="ghost" onPress={onClose} />
          <Button
            label={goal ? "Guardar" : "Crear objetivo"}
            icon="check"
            onPress={handleSubmit(onSubmit)}
            loading={isSubmitting || create.isPending || update.isPending}
          />
        </>
      }
    >
      <Controller
        control={control}
        name="name"
        render={({ field: { value, onChange, onBlur } }) => (
          <Input
            label="Nombre del objetivo"
            placeholder="Ej. Viaje a Japón"
            icon="target"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.name?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="targetAmount"
        render={({ field: { value, onChange, onBlur } }) => (
          <Input
            label="Cantidad objetivo"
            placeholder="0,00"
            prefix="€"
            keyboardType="decimal-pad"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.targetAmount?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="accountId"
        render={({ field: { value, onChange } }) => (
          <Select
            label="Cuenta de ahorro"
            value={value}
            onChange={onChange}
            placeholder="Selecciona una cuenta"
            options={savingsAccounts.map((account) => ({
              value: account.id,
              label: account.name,
              icon: account.icon,
              color: account.color,
              description: "Cuenta de ahorro",
            }))}
            error={errors.accountId?.message}
          />
        )}
      />
      {savingsAccounts.length === 0 ? (
        <AppText variant="small" color={theme.colors.warning}>
          Necesitas una cuenta de tipo ahorro. Créala desde la sección Cuentas.
        </AppText>
      ) : null}
      <Controller
        control={control}
        name="deadline"
        render={({ field: { value, onChange } }) => (
          <DateField
            label="Fecha límite (opcional)"
            value={value ?? ""}
            onChange={onChange}
            placeholder="Sin fecha límite"
            error={errors.deadline?.message}
          />
        )}
      />
      <View style={{ gap: 8 }}>
        <AppText variant="smallStrong" color={theme.colors.textSecondary}>
          Icono
        </AppText>
        <View style={styles.grid}>
          {GOAL_ICONS.map((option) => {
            const active = option === icon;
            return (
              <Pressable
                key={option}
                onPress={() => setValue("icon", option)}
                style={[
                  styles.iconCell,
                  {
                    backgroundColor: active ? color + "22" : theme.colors.surfaceRaised,
                    borderColor: active ? color : theme.colors.border,
                  },
                ]}
              >
                <Icon name={option} size={18} color={active ? color : theme.colors.textSecondary} />
              </Pressable>
            );
          })}
        </View>
      </View>
      <View style={{ gap: 8 }}>
        <AppText variant="smallStrong" color={theme.colors.textSecondary}>
          Color
        </AppText>
        <View style={styles.grid}>
          {CATEGORY_COLORS.map((option) => (
            <Pressable
              key={option}
              onPress={() => setValue("color", option)}
              style={[
                styles.colorCell,
                {
                  backgroundColor: option,
                  borderColor: option === color ? theme.colors.text : "transparent",
                },
              ]}
            >
              {option === color ? <Icon name="check" size={14} color="#081512" /> : null}
            </Pressable>
          ))}
        </View>
      </View>
      {error ? (
        <AppText variant="small" color={theme.colors.expense}>
          {error}
        </AppText>
      ) : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  iconCell: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  colorCell: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
});
