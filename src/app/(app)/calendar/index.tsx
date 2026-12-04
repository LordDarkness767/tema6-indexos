import { addMonths, isSameMonth } from "date-fns";
import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import {
  AppText,
  Badge,
  Button,
  Card,
  EmptyState,
  Icon,
  Page,
  SectionHeader,
  useToast,
} from "@/components/ui";
import { ReminderFormSheet } from "@/features/calendar/reminder-form-sheet";
import { cancelReminderNotification } from "@/features/notifications/notifications";
import {
  useDeleteReminder,
  useRecurring,
  useReminders,
  useUpdateReminder,
} from "@/hooks/use-finance";
import { confirmAction } from "@/lib/confirm";
import {
  calendarDays,
  formatDate,
  isToday,
  monthEnd,
  monthLabel,
  monthStart,
  nextDateForFrequency,
  parseDate,
  toISODate,
  weekdayLabels,
} from "@/lib/dates";
import { formatCurrency, sumAmounts } from "@/lib/money";
import { useTheme } from "@/theme";
import type { FinancialReminder, RecurringTransaction } from "@/types/database";

type CalendarEvent =
  | {
      kind: "reminder";
      id: string;
      date: string;
      title: string;
      amount: number | null;
      reminder: FinancialReminder;
    }
  | {
      kind: "recurring";
      id: string;
      date: string;
      title: string;
      amount: number;
      recurring: RecurringTransaction;
    };

function expandRecurring(item: RecurringTransaction, from: string, to: string): string[] {
  const dates: string[] = [];
  let cursor = item.next_run_date;
  let guard = 0;
  while (cursor < from && guard < 400) {
    cursor = nextDateForFrequency(cursor, item.frequency, item.interval_count, item.interval_unit);
    guard += 1;
  }
  guard = 0;
  while (cursor <= to && guard < 60) {
    if (!item.end_date || cursor <= item.end_date) dates.push(cursor);
    cursor = nextDateForFrequency(cursor, item.frequency, item.interval_count, item.interval_unit);
    guard += 1;
  }
  return dates;
}

export default function CalendarScreen() {
  const { theme } = useTheme();
  const toast = useToast();
  const [month, setMonth] = useState(() => monthStart());
  const [selected, setSelected] = useState(() => toISODate(new Date()));
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<FinancialReminder | null>(null);
  const { data: reminders = [], isRefetching, refetch } = useReminders();
  const { data: recurring = [] } = useRecurring();
  const update = useUpdateReminder();
  const remove = useDeleteReminder();

  const days = useMemo(() => calendarDays(month), [month]);
  const monthFrom = monthStart(month);
  const monthTo = monthEnd(month);

  const events = useMemo(() => {
    const list: CalendarEvent[] = [];
    reminders.forEach((reminder) => {
      list.push({
        kind: "reminder",
        id: `reminder-${reminder.id}`,
        date: reminder.due_date,
        title: reminder.title,
        amount: reminder.amount,
        reminder,
      });
    });
    recurring
      .filter((item) => item.is_active)
      .forEach((item) => {
        expandRecurring(item, monthFrom, monthTo).forEach((date, index) => {
          list.push({
            kind: "recurring",
            id: `recurring-${item.id}-${date}-${index}`,
            date,
            title: item.concept,
            amount: item.amount,
            recurring: item,
          });
        });
      });
    return list.sort((a, b) => a.date.localeCompare(b.date));
  }, [reminders, recurring, monthFrom, monthTo]);

  const byDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    events.forEach((event) => {
      const list = map.get(event.date) ?? [];
      list.push(event);
      map.set(event.date, list);
    });
    return map;
  }, [events]);

  const selectedEvents = byDate.get(selected) ?? [];
  const upcoming = useMemo(() => {
    const today = toISODate(new Date());
    return events
      .filter((event) => event.date >= today && (event.kind === "recurring" || !event.reminder.is_done))
      .slice(0, 8);
  }, [events]);

  const pendingReminders = reminders.filter((reminder) => !reminder.is_done);
  const pendingAmount = sumAmounts(pendingReminders.map((reminder) => reminder.amount));

  const goMonth = (delta: number) => {
    const next = addMonths(parseDate(month), delta);
    setMonth(toISODate(next));
    setSelected(toISODate(next));
  };

  const openNew = () => {
    setEditing(null);
    setSheetOpen(true);
  };

  const toggleReminder = async (reminder: FinancialReminder) => {
    try {
      await update.mutateAsync({ id: reminder.id, isDone: !reminder.is_done });
      if (!reminder.is_done) await cancelReminderNotification(reminder.id);
      toast.show(reminder.is_done ? "Recordatorio reabierto." : "Recordatorio completado.");
    } catch (error) {
      toast.show(error instanceof Error ? error.message : "No se pudo actualizar.", "error");
    }
  };

  const deleteReminder = async (reminder: FinancialReminder) => {
    const confirmed = await confirmAction({
      title: "Eliminar recordatorio",
      message: "También se cancelará su notificación programada.",
      confirmLabel: "Eliminar",
      destructive: true,
    });
    if (!confirmed) return;
    try {
      await remove.mutateAsync(reminder.id);
      await cancelReminderNotification(reminder.id);
      toast.show("Recordatorio eliminado.");
    } catch (error) {
      toast.show(error instanceof Error ? error.message : "No se pudo eliminar.", "error");
    }
  };

  return (
    <Page
      title="Calendario financiero"
      subtitle="Recordatorios de pagos y previsiones de tus movimientos recurrentes."
      actions={<Button label="Nuevo recordatorio" icon="bell" onPress={openNew} />}
      refreshing={isRefetching}
      onRefresh={refetch}
    >
      <View style={styles.grid}>
        <Card padding={18} tone="primary" style={{ flex: 1, minWidth: 210 }}>
          <AppText variant="caption" color={theme.colors.textMuted}>
            Recordatorios pendientes
          </AppText>
          <AppText variant="amountLarge" style={{ fontSize: 29 }}>
            {pendingReminders.length}
          </AppText>
          <AppText variant="small" color={theme.colors.textMuted}>
            {pendingReminders.length === 1 ? "1 pago por revisar" : `${pendingReminders.length} pagos por revisar`}
          </AppText>
        </Card>
        <Card padding={18} style={{ flex: 1, minWidth: 210 }}>
          <AppText variant="caption" color={theme.colors.textMuted}>
            Importe pendiente
          </AppText>
          <AppText variant="amountLarge" color={theme.colors.warning} style={{ fontSize: 29 }} numberOfLines={1} adjustsFontSizeToFit>
            {formatCurrency(pendingAmount)}
          </AppText>
          <AppText variant="small" color={theme.colors.textMuted}>
            Suma de recordatorios activos
          </AppText>
        </Card>
      </View>

      <Card padding={18}>
        <View style={styles.monthBar}>
          <Pressable
            onPress={() => goMonth(-1)}
            style={[styles.nav, { backgroundColor: theme.colors.surfaceRaised }]}
          >
            <Icon name="chevron-left" size={18} color={theme.colors.text} />
          </Pressable>
          <AppText variant="h2" style={{ textTransform: "capitalize" }}>
            {monthLabel(month)}
          </AppText>
          <Pressable
            onPress={() => goMonth(1)}
            style={[styles.nav, { backgroundColor: theme.colors.surfaceRaised }]}
          >
            <Icon name="chevron-right" size={18} color={theme.colors.text} />
          </Pressable>
        </View>

        <View style={styles.weekRow}>
          {weekdayLabels().map((day) => (
            <AppText key={day} variant="caption" color={theme.colors.textMuted} style={styles.weekday}>
              {day}
            </AppText>
          ))}
        </View>

        <View style={styles.calendarGrid}>
          {days.map((day) => {
            const iso = toISODate(day);
            const dayEvents = byDate.get(iso) ?? [];
            const inMonth = isSameMonth(day, parseDate(month));
            const active = selected === iso;
            const today = isToday(day);
            return (
              <Pressable
                key={iso}
                onPress={() => setSelected(iso)}
                style={[
                  styles.dayCell,
                  active && { backgroundColor: theme.colors.primarySoft, borderColor: theme.colors.primary },
                  !active && today && { borderColor: theme.colors.primary },
                  { borderColor: active ? theme.colors.primary : today ? theme.colors.primary : "transparent" },
                ]}
              >
                <AppText
                  variant="small"
                  color={
                    active
                      ? theme.colors.primary
                      : inMonth
                        ? theme.colors.text
                        : theme.colors.textMuted
                  }
                  style={{ fontFamily: active || today ? "Inter_600SemiBold" : "Inter_400Regular" }}
                >
                  {day.getDate()}
                </AppText>
                <View style={styles.dots}>
                  {dayEvents.slice(0, 3).map((event) => (
                    <View
                      key={event.id}
                      style={[
                        styles.dot,
                        {
                          backgroundColor:
                            event.kind === "reminder"
                              ? event.reminder.is_done
                                ? theme.colors.textMuted
                                : theme.colors.warning
                              : event.recurring.type === "income"
                                ? theme.colors.income
                                : theme.colors.expense,
                        },
                      ]}
                    />
                  ))}
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={[styles.legend, { borderTopColor: theme.colors.border }]}>
          <Legend color={theme.colors.warning} label="Recordatorio" />
          <Legend color={theme.colors.income} label="Ingreso previsto" />
          <Legend color={theme.colors.expense} label="Gasto previsto" />
        </View>
      </Card>

      <Card padding={18}>
        <SectionHeader
          title={formatDate(selected, "long")}
          subtitle={`${selectedEvents.length} ${selectedEvents.length === 1 ? "evento" : "eventos"}`}
          actionLabel="Añadir recordatorio"
          onAction={openNew}
        />
        <View style={{ marginTop: 10 }}>
          {selectedEvents.length === 0 ? (
            <EmptyState
              icon="calendar-days"
              title="Sin eventos este día"
              description="Añade un recordatorio o revisa tus movimientos recurrentes."
            />
          ) : (
            selectedEvents.map((event, index) => (
              <View key={event.id}>
                {index > 0 ? (
                  <View style={{ height: 1, backgroundColor: theme.colors.border, opacity: 0.6 }} />
                ) : null}
                {event.kind === "reminder" ? (
                  <View style={styles.eventRow}>
                    <View style={[styles.eventIcon, { backgroundColor: theme.colors.warningSoft }]}>
                      <Icon name="bell" size={17} color={theme.colors.warning} />
                    </View>
                    <Pressable
                      style={{ flex: 1, minWidth: 0, gap: 2 }}
                      onPress={() => {
                        setEditing(event.reminder);
                        setSheetOpen(true);
                      }}
                    >
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <AppText
                          variant="bodyStrong"
                          numberOfLines={1}
                          style={{
                            textDecorationLine: event.reminder.is_done ? "line-through" : "none",
                            opacity: event.reminder.is_done ? 0.6 : 1,
                          }}
                        >
                          {event.reminder.title}
                        </AppText>
                        {event.reminder.is_done ? <Badge label="Hecho" tone="income" /> : null}
                      </View>
                      <AppText variant="small" color={theme.colors.textMuted} numberOfLines={1}>
                        {event.reminder.notes || "Recordatorio financiero"}
                      </AppText>
                    </Pressable>
                    {event.reminder.amount != null ? (
                      <AppText variant="amount" style={{ fontSize: 15.5 }}>
                        {formatCurrency(event.reminder.amount)}
                      </AppText>
                    ) : null}
                    <Pressable
                      onPress={() => toggleReminder(event.reminder)}
                      style={[styles.smallButton, { borderColor: theme.colors.border }]}
                    >
                      <Icon
                        name={event.reminder.is_done ? "refresh-cw" : "check"}
                        size={15}
                        color={event.reminder.is_done ? theme.colors.textMuted : theme.colors.primary}
                      />
                    </Pressable>
                    <Pressable
                      onPress={() => deleteReminder(event.reminder)}
                      style={[styles.smallButton, { borderColor: theme.colors.border }]}
                    >
                      <Icon name="trash-2" size={15} color={theme.colors.expense} />
                    </Pressable>
                  </View>
                ) : (
                  <View style={styles.eventRow}>
                    <View
                      style={[
                        styles.eventIcon,
                        {
                          backgroundColor:
                            (event.recurring.type === "income"
                              ? theme.colors.income
                              : theme.colors.expense) + "1F",
                        },
                      ]}
                    >
                      <Icon
                        name={event.recurring.category?.icon ?? "repeat"}
                        size={17}
                        color={event.recurring.type === "income" ? theme.colors.income : theme.colors.expense}
                      />
                    </View>
                    <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                      <AppText variant="bodyStrong" numberOfLines={1}>
                        {event.recurring.concept}
                      </AppText>
                      <AppText variant="small" color={theme.colors.textMuted} numberOfLines={1}>
                        Previsión recurrente · {event.recurring.account?.name ?? "Cuenta"}
                      </AppText>
                    </View>
                    <AppText
                      variant="amount"
                      color={event.recurring.type === "income" ? theme.colors.income : theme.colors.expense}
                      style={{ fontSize: 15.5 }}
                    >
                      {event.recurring.type === "income" ? "+" : "−"}
                      {formatCurrency(event.recurring.amount)}
                    </AppText>
                  </View>
                )}
              </View>
            ))
          )}
        </View>
      </Card>

      <Card padding={18}>
        <SectionHeader title="Próximos eventos" subtitle="Lo que viene en los siguientes días" />
        <View style={{ marginTop: 10 }}>
          {upcoming.length === 0 ? (
            <EmptyState
              icon="calendar"
              title="Nada a la vista"
              description="Crea recordatorios o movimientos recurrentes para anticiparte."
            />
          ) : (
            upcoming.map((event, index) => (
              <View key={event.id}>
                {index > 0 ? (
                  <View style={{ height: 1, backgroundColor: theme.colors.border, opacity: 0.6 }} />
                ) : null}
                <View style={styles.upcomingRow}>
                  <View style={{ width: 52 }}>
                    <AppText variant="caption" color={theme.colors.textMuted}>
                      {formatDate(event.date, "short")}
                    </AppText>
                  </View>
                  <View
                    style={[
                      styles.dot,
                      {
                        backgroundColor:
                          event.kind === "reminder"
                            ? theme.colors.warning
                            : event.recurring.type === "income"
                              ? theme.colors.income
                              : theme.colors.expense,
                      },
                    ]}
                  />
                  <AppText variant="small" style={{ flex: 1 }} numberOfLines={1}>
                    {event.title}
                  </AppText>
                  <AppText
                    variant="smallStrong"
                    color={
                      event.kind === "reminder"
                        ? theme.colors.textSecondary
                        : event.recurring.type === "income"
                          ? theme.colors.income
                          : theme.colors.expense
                    }
                  >
                    {event.amount != null ? formatCurrency(event.amount) : "—"}
                  </AppText>
                </View>
              </View>
            ))
          )}
        </View>
      </Card>

      <ReminderFormSheet
        visible={sheetOpen}
        reminder={editing}
        onClose={() => setSheetOpen(false)}
      />
    </Page>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  const { theme } = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <AppText variant="small" color={theme.colors.textMuted}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  monthBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 },
  nav: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  weekRow: { flexDirection: "row", marginTop: 6 },
  weekday: { flex: 1, textAlign: "center" },
  calendarGrid: { flexDirection: "row", flexWrap: "wrap", marginTop: 4 },
  dayCell: {
    width: `${100 / 7}%`,
    minHeight: 54,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 6,
  },
  dots: { flexDirection: "row", gap: 3, height: 6 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  legend: { flexDirection: "row", flexWrap: "wrap", gap: 14, borderTopWidth: 1, marginTop: 12, paddingTop: 12 },
  eventRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10 },
  eventIcon: { width: 38, height: 38, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  smallButton: {
    width: 32,
    height: 32,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  upcomingRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 9 },
});
