import type { AccountType, RecurrenceFrequency } from "@/types/database";

export const ACCOUNT_TYPES: Array<{
  value: AccountType;
  label: string;
  icon: string;
  color: string;
  hint: string;
}> = [
  { value: "bank", label: "Cuenta bancaria", icon: "landmark", color: "#60A5FA", hint: "Nómina y pagos" },
  { value: "cash", label: "Efectivo", icon: "banknote", color: "#FBBF24", hint: "Dinero en mano" },
  { value: "savings", label: "Ahorro", icon: "piggy-bank", color: "#2DD4A7", hint: "Fondo y objetivos" },
  { value: "card", label: "Tarjeta", icon: "credit-card", color: "#A78BFA", hint: "Crédito o débito" },
  { value: "investment", label: "Inversión", icon: "trending-up", color: "#F472B6", hint: "Bolsa y fondos" },
  { value: "other", label: "Otra", icon: "wallet", color: "#94A3B8", hint: "Otra cuenta" },
];

export const ACCOUNT_COLORS = [
  "#2DD4A7",
  "#60A5FA",
  "#A78BFA",
  "#F472B6",
  "#FBBF24",
  "#F87171",
  "#34D399",
  "#38BDF8",
  "#FB923C",
  "#94A3B8",
];

export const CATEGORY_ICONS = [
  "utensils",
  "car",
  "home",
  "coffee",
  "shopping-bag",
  "laptop",
  "repeat",
  "ticket",
  "heart-pulse",
  "graduation-cap",
  "dumbbell",
  "ellipsis",
  "briefcase",
  "gift",
  "badge-euro",
  "hand-coins",
  "plane",
  "paw-print",
  "baby",
  "wrench",
  "music",
  "smartphone",
  "fuel",
  "bus",
];

export const CATEGORY_COLORS = [
  "#F97316",
  "#60A5FA",
  "#A78BFA",
  "#F472B6",
  "#FBBF24",
  "#38BDF8",
  "#F87171",
  "#34D399",
  "#2DD4A7",
  "#FB923C",
  "#94A3B8",
  "#E879F9",
];

export const FREQUENCIES: Array<{ value: RecurrenceFrequency; label: string }> = [
  { value: "daily", label: "Diaria" },
  { value: "weekly", label: "Semanal" },
  { value: "monthly", label: "Mensual" },
  { value: "yearly", label: "Anual" },
  { value: "custom", label: "Personalizada" },
];

export const PERIOD_OPTIONS = [
  { value: "7d", label: "7 días" },
  { value: "1m", label: "1 mes" },
  { value: "3m", label: "3 meses" },
  { value: "6m", label: "6 meses" },
  { value: "1y", label: "1 año" },
  { value: "custom", label: "Personalizado" },
] as const;

export const APP_NAME = "Finance Manager";
export const DEFAULT_CURRENCY = "EUR";
export const DEFAULT_LOCALE = "es-ES";
