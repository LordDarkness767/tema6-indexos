import {
  addDays,
  addMonths,
  addWeeks,
  addYears,
  differenceInCalendarDays,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
  subDays,
  subMonths,
  subYears,
} from "date-fns";
import { es } from "date-fns/locale";

import type { Period } from "@/types/database";

export function toISODate(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function parseDate(value: string | Date): Date {
  if (value instanceof Date) return value;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
  }
  return parseISO(value);
}

export function monthStart(value: string | Date = new Date()): string {
  return toISODate(startOfMonth(parseDate(value)));
}

export function monthEnd(value: string | Date = new Date()): string {
  return toISODate(endOfMonth(parseDate(value)));
}

export function monthLabel(value: string | Date, short = false): string {
  return format(parseDate(value), short ? "MMM yy" : "MMMM yyyy", { locale: es });
}

export function formatDate(value: string | Date, style: "short" | "long" | "weekday" = "short"): string {
  const date = parseDate(value);
  if (style === "long") return format(date, "d 'de' MMMM 'de' yyyy", { locale: es });
  if (style === "weekday") return format(date, "EEEE, d MMM", { locale: es });
  return format(date, "d MMM", { locale: es });
}

export function formatDateTime(value: string | Date): string {
  return format(parseDate(value), "d MMM yyyy · HH:mm", { locale: es });
}

export function relativeDate(value: string | Date): string {
  const date = parseDate(value);
  const today = new Date();
  const diff = differenceInCalendarDays(date, today);
  if (diff === 0) return "Hoy";
  if (diff === -1) return "Ayer";
  if (diff === 1) return "Mañana";
  if (diff > 1 && diff < 7) return `En ${diff} días`;
  if (diff < -1 && diff > -7) return `Hace ${Math.abs(diff)} días`;
  return formatDate(date);
}

export function daysUntil(value: string | Date): number {
  return differenceInCalendarDays(parseDate(value), new Date());
}

export function isToday(value: string | Date): boolean {
  return isSameDay(parseDate(value), new Date());
}

export function isCurrentMonth(value: string | Date): boolean {
  return isSameMonth(parseDate(value), new Date());
}

export function nextDateForFrequency(
  date: string | Date,
  frequency: "daily" | "weekly" | "monthly" | "yearly" | "custom",
  intervalCount = 1,
  intervalUnit: "days" | "weeks" | "months" | "years" | null = null,
): string {
  const base = parseDate(date);
  if (frequency === "daily") return toISODate(addDays(base, Math.max(1, intervalCount)));
  if (frequency === "weekly") return toISODate(addWeeks(base, Math.max(1, intervalCount)));
  if (frequency === "monthly") return toISODate(addMonths(base, Math.max(1, intervalCount)));
  if (frequency === "yearly") return toISODate(addYears(base, Math.max(1, intervalCount)));
  const count = Math.max(1, intervalCount);
  if (intervalUnit === "days") return toISODate(addDays(base, count));
  if (intervalUnit === "weeks") return toISODate(addWeeks(base, count));
  if (intervalUnit === "years") return toISODate(addYears(base, count));
  return toISODate(addMonths(base, count));
}

export function periodRange(period: Period, custom?: { from: string; to: string }): { from: string; to: string } {
  const now = new Date();
  if (period === "custom" && custom) return custom;
  const to = toISODate(now);
  if (period === "7d") return { from: toISODate(subDays(now, 6)), to };
  if (period === "1m") return { from: monthStart(now), to };
  if (period === "3m") return { from: toISODate(subMonths(now, 2)), to };
  if (period === "6m") return { from: toISODate(subMonths(now, 5)), to };
  return { from: toISODate(subYears(now, 1)), to };
}

export function monthKeysBetween(from: string, to: string): string[] {
  const start = startOfMonth(parseDate(from));
  const end = startOfMonth(parseDate(to));
  const months: string[] = [];
  let cursor = start;
  let guard = 0;
  while (cursor <= end && guard < 120) {
    months.push(toISODate(cursor));
    cursor = addMonths(cursor, 1);
    guard += 1;
  }
  return months;
}

export function calendarDays(month: string | Date): Date[] {
  const start = startOfWeek(startOfMonth(parseDate(month)), { weekStartsOn: 1 });
  const end = endOfWeek(endOfMonth(parseDate(month)), { weekStartsOn: 1 });
  const days: Date[] = [];
  let cursor = start;
  let guard = 0;
  while (cursor <= end && guard < 49) {
    days.push(cursor);
    cursor = addDays(cursor, 1);
    guard += 1;
  }
  return days;
}

export function weekdayLabels(): string[] {
  return ["L", "M", "X", "J", "V", "S", "D"];
}

export function startOfCurrentWeek(): string {
  return toISODate(startOfWeek(new Date(), { weekStartsOn: 1 }));
}
