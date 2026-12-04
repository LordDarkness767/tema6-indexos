import { addMonths, isSameDay, isSameMonth, subMonths } from "date-fns";
import React, { useState } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";

import { calendarDays, formatDate, monthLabel, parseDate, toISODate, weekdayLabels } from "@/lib/dates";
import { useTheme } from "@/theme";
import { Icon } from "./icon";
import { Sheet } from "./sheet";
import { AppText } from "./text";

export function DateField({
  label,
  value,
  onChange,
  error,
  placeholder = "Selecciona una fecha",
}: {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
}) {
  const { theme } = useTheme();
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(() => parseDate(value || new Date()));

  const days = calendarDays(cursor);
  const today = new Date();

  return (
    <View style={{ gap: 7 }}>
      {label ? (
        <AppText variant="smallStrong" color={theme.colors.textSecondary} style={{ marginLeft: 2 }}>
          {label}
        </AppText>
      ) : null}
      <Pressable
        onPress={() => {
          setCursor(parseDate(value || new Date()));
          setOpen(true);
        }}
        style={[
          styles.trigger,
          {
            backgroundColor: theme.colors.surfaceRaised,
            borderColor: error ? theme.colors.expense : theme.colors.border,
          },
          Platform.select({ web: { cursor: "pointer" } as object }),
        ]}
      >
        <Icon name="calendar" size={18} color={theme.colors.textMuted} />
        <AppText variant="body" color={value ? theme.colors.text : theme.colors.textMuted}>
          {value ? formatDate(value, "long") : placeholder}
        </AppText>
      </Pressable>
      {error ? (
        <AppText variant="small" color={theme.colors.expense}>
          {error}
        </AppText>
      ) : null}

      <Sheet visible={open} onClose={() => setOpen(false)} title="Selecciona una fecha" maxWidth={440}>
        <View style={styles.monthBar}>
          <Pressable
            onPress={() => setCursor((current) => subMonths(current, 1))}
            style={[styles.nav, { backgroundColor: theme.colors.surfaceRaised }]}
          >
            <Icon name="chevron-left" size={18} color={theme.colors.text} />
          </Pressable>
          <AppText variant="h3" style={{ textTransform: "capitalize" }}>
            {monthLabel(cursor)}
          </AppText>
          <Pressable
            onPress={() => setCursor((current) => addMonths(current, 1))}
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

        <View style={styles.grid}>
          {days.map((day) => {
            const selected = value ? isSameDay(day, parseDate(value)) : false;
            const currentMonth = isSameMonth(day, cursor);
            const isToday = isSameDay(day, today);
            return (
              <Pressable
                key={toISODate(day)}
                onPress={() => {
                  onChange(toISODate(day));
                  setOpen(false);
                }}
                style={[
                  styles.day,
                  selected && { backgroundColor: theme.colors.primary },
                  !selected && isToday && { borderColor: theme.colors.primary, borderWidth: 1 },
                ]}
              >
                <AppText
                  variant="small"
                  color={
                    selected
                      ? theme.colors.onPrimary
                      : currentMonth
                        ? theme.colors.text
                        : theme.colors.textMuted
                  }
                  style={{ fontFamily: selected ? "Inter_600SemiBold" : "Inter_400Regular" }}
                >
                  {day.getDate()}
                </AppText>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.quick}>
          {[
            { label: "Hoy", date: new Date() },
            { label: "Mañana", date: new Date(Date.now() + 86_400_000) },
            { label: "En 7 días", date: new Date(Date.now() + 7 * 86_400_000) },
          ].map((item) => (
            <Pressable
              key={item.label}
              onPress={() => {
                onChange(toISODate(item.date));
                setOpen(false);
              }}
              style={[styles.quickBtn, { borderColor: theme.colors.border }]}
            >
              <AppText variant="small" color={theme.colors.textSecondary}>
                {item.label}
              </AppText>
            </Pressable>
          ))}
        </View>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  trigger: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  monthBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  nav: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  weekRow: { flexDirection: "row", marginTop: 4 },
  weekday: { flex: 1, textAlign: "center" },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  day: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
  },
  quick: { flexDirection: "row", gap: 8, marginTop: 4 },
  quickBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: "center",
  },
});
