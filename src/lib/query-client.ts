import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 20_000,
      gcTime: 10 * 60_000,
      retry: 1,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 0,
    },
  },
});

export const queryKeys = {
  profile: ["profile"] as const,
  accounts: ["accounts"] as const,
  account: (id: string) => ["account", id] as const,
  categories: ["categories"] as const,
  transactions: (filters?: unknown) => ["transactions", filters ?? {}] as const,
  transaction: (id: string) => ["transaction", id] as const,
  budgets: (month: string) => ["budgets", month] as const,
  goals: ["goals"] as const,
  goal: (id: string) => ["goal", id] as const,
  contributions: (goalId: string) => ["contributions", goalId] as const,
  recurring: ["recurring"] as const,
  reminders: ["reminders"] as const,
  notificationPreferences: ["notification-preferences"] as const,
  devices: ["devices"] as const,
  dashboard: ["dashboard"] as const,
  stats: (period: unknown) => ["stats", period] as const,
};
