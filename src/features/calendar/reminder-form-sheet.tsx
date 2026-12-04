import { zodResolver } from "@hookform/resolvers/zod";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { View } from "react-native";

import { AppText, Button, DateField, Input, Sheet, useToast } from "@/components/ui";
import {
  cancelReminderNotification,
  scheduleReminderNotification,
} from "@/features/notifications/notifications";
import { useCreateReminder, useUpdateReminder } from "@/hooks/use-finance";
import { todayISO } from "@/lib/dates";
import { formatCurrency, parseAmountInput } from "@/lib/money";
import { reminderSchema, type ReminderValues } from "@/lib/validation";
import { useTheme } from "@/theme";
import type { FinancialReminder } from "@/types/database";

function timeFromReminder(reminder?: FinancialReminder | null): string {
  if (!reminder?.remind_at) return "09:00";
  const date = new Date(reminder.remind_at);
  if (Number.isNaN(date.getTime())) return "09:00";
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

export function ReminderFormSheet({
  visible,
  reminder,
  onClose,
}: {
  visible: boolean;
  reminder?: FinancialReminder | null;
  onClose: () => void;
}) {
  const { theme } = useTheme();
  const toast = useToast();
  const create = useCreateReminder();
  const update = useUpdateReminder();
  const [error, setError] = useState<string | null>(null);
  const [time, setTime] = useState("09:00");

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReminderValues>({
    resolver: zodResolver(reminderSchema),
    defaultValues: {
      title: "",
      amount: "",
      dueDate: todayISO(),
      remindAt: todayISO(),
      notes: "",
    },
  });

  useEffect(() => {
    if (!visible) return;
    setError(null);
    setTime(timeFromReminder(reminder));
    reset({
      title: reminder?.title ?? "",
      amount: reminder?.amount != null ? String(reminder.amount).replace(".", ",") : "",
      dueDate: reminder?.due_date ?? todayISO(),
      remindAt: reminder?.remind_at ?? todayISO(),
      notes: reminder?.notes ?? "",
    });
  }, [visible, reminder, reset]);

  const onSubmit = async (values: ReminderValues) => {
    setError(null);
    const remindAtDate = new Date(`${values.dueDate}T${time}:00`);
    if (Number.isNaN(remindAtDate.getTime()) || remindAtDate.getTime() < Date.now() - 60_000) {
      setError("La fecha y hora del aviso no son válidas o ya han pasado.");
      return;
    }
    const remindAt = remindAtDate.toISOString();
    const payload = {
      title: values.title.trim(),
      amount: values.amount?.trim() ? parseAmountInput(values.amount) : null,
      dueDate: values.dueDate,
      remindAt,
      notes: values.notes?.trim() || null,
    };
    try {
      if (reminder) {
        await update.mutateAsync({ id: reminder.id, ...payload });
        await cancelReminderNotification(reminder.id);
        await scheduleReminderNotification(
          reminder.id,
          `Recordatorio: ${payload.title}`,
          payload.amount != null
            ? `Vence hoy · ${formatCurrency(payload.amount)}`
            : "Tienes un recordatorio financiero pendiente.",
          remindAt,
        );
        toast.show("Recordatorio actualizado.");
      } else {
        const created = (await create.mutateAsync(payload)) as FinancialReminder;
        await scheduleReminderNotification(
          created.id,
          `Recordatorio: ${payload.title}`,
          payload.amount != null
            ? `Vence hoy · ${formatCurrency(payload.amount)}`
            : "Tienes un recordatorio financiero pendiente.",
          remindAt,
        );
        toast.show("Recordatorio creado. Te avisaremos a la hora indicada.");
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar el recordatorio.");
    }
  };

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title={reminder ? "Editar recordatorio" : "Nuevo recordatorio"}
      subtitle="Te enviaremos una notificación en la fecha y hora indicadas."
      footer={
        <>
          <Button label="Cancelar" variant="ghost" onPress={onClose} />
          <Button
            label={reminder ? "Guardar" : "Crear recordatorio"}
            icon="bell"
            onPress={handleSubmit(onSubmit)}
            loading={isSubmitting || create.isPending || update.isPending}
          />
        </>
      }
    >
      <Controller
        control={control}
        name="title"
        render={({ field: { value, onChange, onBlur } }) => (
          <Input
            label="Título"
            placeholder="Ej. Pagar la luz"
            icon="bell"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.title?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="amount"
        render={({ field: { value, onChange, onBlur } }) => (
          <Input
            label="Importe (opcional)"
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
        name="dueDate"
        render={({ field: { value, onChange } }) => (
          <DateField
            label="Fecha de vencimiento"
            value={value}
            onChange={onChange}
            error={errors.dueDate?.message}
          />
        )}
      />
      <View style={{ flexDirection: "row", gap: 10, alignItems: "flex-end" }}>
        <View style={{ flex: 1 }}>
          <Input
            label="Hora del aviso"
            placeholder="09:00"
            value={time}
            onChangeText={setTime}
            keyboardType="numbers-and-punctuation"
            hint="Formato de 24 horas"
          />
        </View>
        <View style={{ paddingBottom: 6 }}>
          <Button
            label="09:00"
            size="sm"
            variant="secondary"
            onPress={() => setTime("09:00")}
          />
        </View>
      </View>
      <Controller
        control={control}
        name="notes"
        render={({ field: { value, onChange, onBlur } }) => (
          <Input
            label="Notas (opcional)"
            placeholder="Ej. Revisar la factura antes de pagar"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.notes?.message}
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
