import { zodResolver } from "@hookform/resolvers/zod";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Pressable, StyleSheet, View } from "react-native";

import { AppText, Button, Icon, Input, Select, Sheet, useToast } from "@/components/ui";
import { useCreateAccount, useUpdateAccount } from "@/hooks/use-finance";
import { ACCOUNT_COLORS, ACCOUNT_TYPES } from "@/lib/constants";
import { parseAmountInput } from "@/lib/money";
import { accountSchema, type AccountValues } from "@/lib/validation";
import { useTheme } from "@/theme";
import type { AccountBalance } from "@/types/database";

const ACCOUNT_ICONS = ["wallet", "landmark", "banknote", "piggy-bank", "credit-card", "trending-up", "wallet-cards"];

export function AccountFormSheet({
  visible,
  account,
  onClose,
  onSaved,
}: {
  visible: boolean;
  account?: AccountBalance | null;
  onClose: () => void;
  onSaved?: (id: string) => void;
}) {
  const { theme } = useTheme();
  const toast = useToast();
  const create = useCreateAccount();
  const update = useUpdateAccount();
  const [error, setError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<AccountValues>({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      name: "",
      type: "bank",
      initialBalance: "0",
      color: ACCOUNT_COLORS[0],
      icon: "landmark",
    },
  });

  useEffect(() => {
    if (!visible) return;
    setError(null);
    if (account) {
      reset({
        name: account.name,
        type: account.type,
        initialBalance: String(account.initial_balance).replace(".", ","),
        color: account.color,
        icon: account.icon,
      });
    } else {
      reset({
        name: "",
        type: "bank",
        initialBalance: "0",
        color: ACCOUNT_COLORS[0],
        icon: "landmark",
      });
    }
  }, [visible, account, reset]);

  const color = watch("color");
  const icon = watch("icon");
  const type = watch("type");

  const onSubmit = async (values: AccountValues) => {
    setError(null);
    const payload = {
      name: values.name.trim(),
      type: values.type,
      initialBalance: parseAmountInput(values.initialBalance),
      color: values.color,
      icon: values.icon,
    };
    try {
      if (account) {
        await update.mutateAsync({ id: account.id, ...payload });
        toast.show("Cuenta actualizada.");
        onSaved?.(account.id);
      } else {
        const created = (await create.mutateAsync(payload)) as { id: string };
        toast.show("Cuenta creada.");
        onSaved?.(created.id);
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar la cuenta.");
    }
  };

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title={account ? "Editar cuenta" : "Nueva cuenta"}
      subtitle="Puedes crear tantas cuentas como necesites."
      footer={
        <>
          <Button label="Cancelar" variant="ghost" onPress={onClose} />
          <Button
            label={account ? "Guardar" : "Crear cuenta"}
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
            label="Nombre"
            placeholder="Ej. Cuenta principal"
            icon="wallet"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.name?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="type"
        render={({ field: { value, onChange } }) => (
          <Select
            label="Tipo de cuenta"
            value={value}
            onChange={onChange}
            options={ACCOUNT_TYPES.map((option) => ({
              value: option.value,
              label: option.label,
              description: option.hint,
              icon: option.icon,
              color: option.color,
            }))}
          />
        )}
      />
      <Controller
        control={control}
        name="initialBalance"
        render={({ field: { value, onChange, onBlur } }) => (
          <Input
            label="Saldo inicial"
            placeholder="0,00"
            prefix="€"
            keyboardType="decimal-pad"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.initialBalance?.message}
            hint="El saldo actual se calcula con este importe y todos los movimientos."
          />
        )}
      />
      <View style={{ gap: 8 }}>
        <AppText variant="smallStrong" color={theme.colors.textSecondary}>
          Icono
        </AppText>
        <View style={styles.grid}>
          {ACCOUNT_ICONS.map((option) => {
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
                <Icon name={option} size={19} color={active ? color : theme.colors.textSecondary} />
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
          {ACCOUNT_COLORS.map((option) => (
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
      <View
        style={[
          styles.preview,
          { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border },
        ]}
      >
        <View style={[styles.previewIcon, { backgroundColor: color + "20" }]}>
          <Icon name={icon} size={20} color={color} />
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="bodyStrong">{watch("name") || "Nombre de la cuenta"}</AppText>
          <AppText variant="small" color={theme.colors.textMuted}>
            {ACCOUNT_TYPES.find((option) => option.value === type)?.label}
          </AppText>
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
  preview: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  previewIcon: { width: 40, height: 40, borderRadius: 11, alignItems: "center", justifyContent: "center" },
});
