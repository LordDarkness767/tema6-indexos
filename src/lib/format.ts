import type {
  AccountType,
  CategoryKind,
  RecurrenceFrequency,
  TransactionStatus,
  TransactionType,
} from "@/types/database";

export const ACCOUNT_TYPE_LABEL: Record<AccountType, string> = {
  bank: "Cuenta bancaria",
  cash: "Efectivo",
  savings: "Ahorro",
  card: "Tarjeta",
  investment: "Inversión",
  other: "Otra",
};

export const TRANSACTION_TYPE_LABEL: Record<TransactionType, string> = {
  income: "Ingreso",
  expense: "Gasto",
  transfer: "Transferencia",
};

export const CATEGORY_KIND_LABEL: Record<CategoryKind, string> = {
  income: "Ingreso",
  expense: "Gasto",
};

export const STATUS_LABEL: Record<TransactionStatus, string> = {
  completed: "Completado",
  pending: "Pendiente",
};

export const FREQUENCY_LABEL: Record<RecurrenceFrequency, string> = {
  daily: "Diaria",
  weekly: "Semanal",
  monthly: "Mensual",
  yearly: "Anual",
  custom: "Personalizada",
};

export function frequencyDescription(
  frequency: RecurrenceFrequency,
  intervalCount: number,
  unit: string | null,
): string {
  if (frequency !== "custom") {
    if (intervalCount === 1) return FREQUENCY_LABEL[frequency];
    return `Cada ${intervalCount} ${FREQUENCY_LABEL[frequency].toLowerCase()}s`;
  }
  const units: Record<string, string> = {
    days: "días",
    weeks: "semanas",
    months: "meses",
    years: "años",
  };
  return `Cada ${intervalCount} ${units[unit ?? "months"] ?? "meses"}`;
}

export function initials(name?: string | null, email?: string | null): string {
  const source = (name ?? "").trim() || (email ?? "").split("@")[0] || "FM";
  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function greeting(date = new Date()): string {
  const hour = date.getHours();
  if (hour < 6) return "Buenas noches";
  if (hour < 13) return "Buenos días";
  if (hour < 20) return "Buenas tardes";
  return "Buenas noches";
}

export function signedCurrency(value: number, formatter: (n: number) => string): string {
  if (value === 0) return formatter(0);
  return `${value > 0 ? "+" : "−"}${formatter(Math.abs(value))}`;
}

export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function clampText(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}
