import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Pressable, StyleSheet, View } from "react-native";

import {
  AppText,
  Button,
  Card,
  DateField,
  EmptyState,
  Icon,
  Input,
  Page,
  Segmented,
  Select,
  TextArea,
  useToast,
} from "@/components/ui";
import { useAccounts, useCategories, useCreateTransaction, useDeleteTransaction, useTransaction, useUpdateTransaction } from "@/hooks/use-finance";
import { confirmAction } from "@/lib/confirm";
import { todayISO } from "@/lib/dates";
import { formatCurrency, parseAmountInput } from "@/lib/money";
import { transactionSchema, type TransactionValues } from "@/lib/validation";
import { useTheme } from "@/theme";
import type { Category } from "@/types/database";
import { CategoryFormSheet } from "@/features/transactions/category-form-sheet";

const DEFAULT_VALUES: TransactionValues = {
  type: "expense",
  amount: "",
  concept: "",
  categoryId: null,
  accountId: "",
  transferAccountId: null,
  occurredOn: todayISO(),
  status: "completed",
  description: "",
};

export function TransactionFormScreen({
  id,
  initialType = "expense",
  initialAccountId,
}: {
  id?: string;
  initialType?: "income" | "expense" | "transfer";
  initialAccountId?: string;
}) {
  const { theme } = useTheme();
  const router = useRouter();
  const toast = useToast();
  const editing = Boolean(id);
  const txQuery = useTransaction(id);
  const { data: accounts = [] } = useAccounts();
  const { data: categories = [] } = useCategories();
  const create = useCreateTransaction();
  const update = useUpdateTransaction();
  const remove = useDeleteTransaction();
  const [categorySheet, setCategorySheet] = useState(false);
  const loadedRef = useRef<string | null>(null);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TransactionValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      ...DEFAULT_VALUES,
      type: initialType,
      accountId: initialAccountId ?? "",
      occurredOn: todayISO(),
    },
  });

  const type = watch("type");
  const accountId = watch("accountId");
  const categoryId = watch("categoryId");
  const isTransfer = type === "transfer";
  const kind = type === "income" ? "income" : "expense";

  useEffect(() => {
    const tx = txQuery.data;
    if (!tx || loadedRef.current === tx.id) return;
    loadedRef.current = tx.id;
    reset({
      type: tx.type,
      amount: String(tx.amount).replace(".", ","),
      concept: tx.concept,
      categoryId: tx.category_id,
      accountId: tx.account_id,
      transferAccountId: tx.transfer_account_id,
      occurredOn: tx.occurred_on,
      status: tx.status,
      description: tx.description ?? "",
    });
  }, [txQuery.data, reset]);

  const onSubmit = async (values: TransactionValues) => {
    const payload = {
      type: values.type,
      amount: parseAmountInput(values.amount),
      concept: values.concept.trim(),
      categoryId: values.categoryId ?? null,
      accountId: values.accountId,
      transferAccountId: values.transferAccountId ?? null,
      occurredOn: values.occurredOn,
      status: values.status,
      description: values.description?.trim() || null,
    };

    try {
      if (editing && id) {
        await update.mutateAsync({ id, ...payload });
        toast.show("Movimiento actualizado.");
      } else {
        await create.mutateAsync(payload);
        toast.show("Movimiento guardado.");
      }
      router.replace("/transactions");
    } catch (error) {
      toast.show(error instanceof Error ? error.message : "No se pudo guardar.", "error");
    }
  };

  const onDelete = async () => {
    if (!id) return;
    const confirmed = await confirmAction({
      title: "Eliminar movimiento",
      message: "Se recalcularán todos los saldos y estadísticas. Esta acción no se puede deshacer.",
      confirmLabel: "Eliminar",
      destructive: true,
    });
    if (!confirmed) return;
    try {
      await remove.mutateAsync(id);
      toast.show("Movimiento eliminado.");
      router.replace("/transactions");
    } catch (error) {
      toast.show(error instanceof Error ? error.message : "No se pudo eliminar.", "error");
    }
  };

  if (editing && txQuery.isLoading) {
    return (
      <Page title="Editar movimiento">
        <Card padding={20}>
          <AppText variant="small" color={theme.colors.textMuted}>
            Cargando movimiento...
          </AppText>
        </Card>
      </Page>
    );
  }

  if (accounts.length === 0) {
    return (
      <Page title={editing ? "Editar movimiento" : "Nuevo movimiento"}>
        <Card padding={18}>
          <EmptyState
            icon="wallet-cards"
            title="Primero crea una cuenta"
            description="Los movimientos necesitan una cuenta de origen o destino."
            actionLabel="Crear cuenta"
            onAction={() => router.replace("/accounts?new=1")}
          />
        </Card>
      </Page>
    );
  }

  const categoryOptions = categories
    .filter((category) => category.kind === kind)
    .map((category) => ({
      value: category.id,
      label: category.name,
      icon: category.icon,
      color: category.color,
    }));

  const accountOptions = accounts.map((account) => ({
    value: account.id,
    label: account.name,
    icon: account.icon,
    color: account.color,
    description: formatCurrency(account.balance),
  }));

  return (
    <Page
      title={editing ? "Editar movimiento" : "Nuevo movimiento"}
      subtitle={
        isTransfer
          ? "Mueve dinero entre cuentas sin alterar tu patrimonio."
          : "Registra un ingreso o gasto y actualiza tus saldos al instante."
      }
      actions={
        <>
          <Button
            label="Cancelar"
            variant="ghost"
            onPress={() => (router.canGoBack() ? router.back() : router.replace("/transactions"))}
          />
          <Button
            label={editing ? "Guardar cambios" : "Guardar"}
            icon="check"
            onPress={handleSubmit(onSubmit)}
            loading={isSubmitting || create.isPending || update.isPending}
          />
        </>
      }
    >
      <View style={{ maxWidth: 720, width: "100%", alignSelf: "center", gap: 16 }}>
        <Card padding={18}>
          <View style={{ gap: 14 }}>
            <Segmented
              options={[
                { value: "expense", label: "Gasto" },
                { value: "income", label: "Ingreso" },
                { value: "transfer", label: "Transferencia" },
              ]}
              value={type}
              onChange={(next) => {
                setValue("type", next);
                if (next === "transfer") {
                  setValue("categoryId", null);
                } else {
                  const current = categories.find((category) => category.id === categoryId);
                  if (current && current.kind !== next) setValue("categoryId", null);
                }
              }}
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
                  style={{
                    fontSize: 32,
                    lineHeight: 40,
                    fontFamily: "SpaceGrotesk_700Bold",
                    letterSpacing: -1,
                  }}
                />
              )}
            />

            <Controller
              control={control}
              name="concept"
              render={({ field: { value, onChange, onBlur } }) => (
                <Input
                  label="Concepto"
                  placeholder={isTransfer ? "Traspaso a ahorro" : "Ej. Compra del supermercado"}
                  icon="pencil"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.concept?.message}
                />
              )}
            />
          </View>
        </Card>

        <Card padding={18}>
          <View style={{ gap: 14 }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
              <AppText variant="h3">Clasificación</AppText>
              {isTransfer ? (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Icon name="info" size={14} color={theme.colors.info} />
                  <AppText variant="small" color={theme.colors.info}>
                    No cuenta como ingreso ni gasto
                  </AppText>
                </View>
              ) : null}
            </View>

            <Controller
              control={control}
              name="accountId"
              render={({ field: { value, onChange } }) => (
                <Select
                  label={isTransfer ? "Cuenta de origen" : "Cuenta"}
                  value={value}
                  onChange={onChange}
                  options={accountOptions}
                  placeholder="Selecciona una cuenta"
                  error={errors.accountId?.message}
                />
              )}
            />

            {isTransfer ? (
              <Controller
                control={control}
                name="transferAccountId"
                render={({ field: { value, onChange } }) => (
                  <Select
                    label="Cuenta de destino"
                    value={value}
                    onChange={onChange}
                    options={accountOptions.filter((option) => option.value !== accountId)}
                    placeholder="Selecciona el destino"
                    error={errors.transferAccountId?.message}
                  />
                )}
              />
            ) : (
              <View style={{ gap: 7 }}>
                <Controller
                  control={control}
                  name="categoryId"
                  render={({ field: { value, onChange } }) => (
                    <Select
                      label="Categoría"
                      value={value}
                      onChange={onChange}
                      options={categoryOptions}
                      placeholder="Selecciona una categoría"
                      error={errors.categoryId?.message}
                    />
                  )}
                />
                <Pressable
                  onPress={() => setCategorySheet(true)}
                  style={{ flexDirection: "row", alignItems: "center", gap: 5, alignSelf: "flex-start" }}
                >
                  <Icon name="plus" size={13} color={theme.colors.primary} />
                  <AppText variant="smallStrong" color={theme.colors.primary}>
                    Crear categoría personalizada
                  </AppText>
                </Pressable>
              </View>
            )}

            <Controller
              control={control}
              name="occurredOn"
              render={({ field: { value, onChange } }) => (
                <DateField
                  label="Fecha"
                  value={value}
                  onChange={onChange}
                  error={errors.occurredOn?.message}
                />
              )}
            />

            <View style={{ gap: 8 }}>
              <AppText variant="smallStrong" color={theme.colors.textSecondary} style={{ marginLeft: 2 }}>
                Estado
              </AppText>
              <Controller
                control={control}
                name="status"
                render={({ field: { value, onChange } }) => (
                  <Segmented
                    options={[
                      { value: "completed", label: "Completado" },
                      { value: "pending", label: "Pendiente" },
                    ]}
                    value={value}
                    onChange={onChange}
                  />
                )}
              />
              <AppText variant="small" color={theme.colors.textMuted}>
                Los pendientes se muestran en el dashboard pero no modifican el saldo hasta completarse.
              </AppText>
            </View>
          </View>
        </Card>

        <Card padding={18}>
          <Controller
            control={control}
            name="description"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextArea
                label="Descripción (opcional)"
                placeholder="Añade una nota para recordar este movimiento..."
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.description?.message}
              />
            )}
          />
        </Card>

        {editing ? (
          <Card padding={16} tone="danger">
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <View style={{ flex: 1, gap: 2 }}>
                <AppText variant="bodyStrong" color={theme.colors.expense}>
                  Eliminar movimiento
                </AppText>
                <AppText variant="small" color={theme.colors.textMuted}>
                  Se actualizarán saldos, presupuestos y estadísticas.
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
        ) : null}
      </View>

      <CategoryFormSheet
        visible={categorySheet}
        kind={kind}
        onClose={() => setCategorySheet(false)}
        onCreated={(category: Category) => setValue("categoryId", category.id)}
      />
    </Page>
  );
}

const styles = StyleSheet.create({});
