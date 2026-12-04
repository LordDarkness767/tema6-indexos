import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";

import { monthKeysBetween, monthLabel, monthStart, periodRange, todayISO } from "@/lib/dates";
import { fromCents, safeRatio, sumAmounts, toCents } from "@/lib/money";
import { queryKeys } from "@/lib/query-client";
import { averageMonthly, buildMonthlyPoints, completedRows, computeTotals, groupByCategory } from "@/lib/stats";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import type {
  AccountBalance,
  BudgetProgress,
  Category,
  DashboardSummary,
  Device,
  FinancialReminder,
  MonthlyPoint,
  NotificationPreferences,
  Period,
  RecurringTransaction,
  SavingsContribution,
  SavingsGoalProgress,
  TransactionWithRelations,
} from "@/types/database";

import { useAuth } from "@/features/auth/auth-provider";

const enabled = isSupabaseConfigured;

function throwIfError(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

function invalidateFinance(client: ReturnType<typeof useQueryClient>) {
  const keys = [
    queryKeys.accounts,
    ["transactions"],
    ["transaction"],
    ["budgets"],
    ["goals"],
    ["goal"],
    ["contributions"],
    ["recurring"],
    ["reminders"],
    ["dashboard"],
    ["stats"],
    ["notification-preferences"],
    ["devices"],
  ];
  keys.forEach((key) => void client.invalidateQueries({ queryKey: key as readonly unknown[] }));
}

export type TransactionFilters = {
  from?: string;
  to?: string;
  type?: "income" | "expense" | "transfer";
  categoryId?: string;
  accountId?: string;
  query?: string;
  minAmount?: number;
  maxAmount?: number;
  limit?: number;
};

export function useAccounts(includeArchived = false) {
  return useQuery({
    queryKey: [...queryKeys.accounts, includeArchived],
    enabled,
    queryFn: async () => {
      let request = supabase.from("account_balances").select("*").order("created_at", { ascending: true });
      if (!includeArchived) request = request.eq("is_archived", false);
      const { data, error } = await request;
      throwIfError(error);
      return (data ?? []) as AccountBalance[];
    },
  });
}

export function useCategories() {
  return useQuery({
    queryKey: queryKeys.categories,
    enabled,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .order("kind", { ascending: true })
        .order("name", { ascending: true });
      throwIfError(error);
      return (data ?? []) as Category[];
    },
  });
}

export function useTransactions(filters: TransactionFilters = {}) {
  return useQuery({
    queryKey: queryKeys.transactions(filters),
    enabled,
    queryFn: async () => {
      let request = supabase
        .from("transactions")
        .select(
          "*, category:categories(id,name,color,icon), account:accounts!transactions_account_id_fkey(id,name,color,type), transfer_account:accounts!transactions_transfer_account_id_fkey(id,name,color,type)",
        )
        .order("occurred_on", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(filters.limit ?? 500);

      if (filters.from) request = request.gte("occurred_on", filters.from);
      if (filters.to) request = request.lte("occurred_on", filters.to);
      if (filters.type) request = request.eq("type", filters.type);
      if (filters.categoryId) request = request.eq("category_id", filters.categoryId);
      if (filters.accountId) {
        request = request.or(
          `account_id.eq.${filters.accountId},transfer_account_id.eq.${filters.accountId}`,
        );
      }
      if (typeof filters.minAmount === "number") request = request.gte("amount", filters.minAmount);
      if (typeof filters.maxAmount === "number") request = request.lte("amount", filters.maxAmount);
      if (filters.query?.trim()) {
        const term = filters.query.trim().replace(/[%,()]/g, " ");
        request = request.or(`concept.ilike.%${term}%,description.ilike.%${term}%`);
      }

      const { data, error } = await request;
      throwIfError(error);
      return (data ?? []) as TransactionWithRelations[];
    },
  });
}

export function useTransaction(id?: string) {
  return useQuery({
    queryKey: queryKeys.transaction(id ?? "none"),
    enabled: enabled && Boolean(id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("transactions")
        .select(
          "*, category:categories(id,name,color,icon), account:accounts!transactions_account_id_fkey(id,name,color,type), transfer_account:accounts!transactions_transfer_account_id_fkey(id,name,color,type)",
        )
        .eq("id", id!)
        .single();
      throwIfError(error);
      return data as TransactionWithRelations;
    },
  });
}

export function useBudgets(month: string) {
  return useQuery({
    queryKey: queryKeys.budgets(month),
    enabled,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("budget_progress")
        .select("*")
        .eq("month", month)
        .order("category_name", { ascending: true });
      throwIfError(error);
      return (data ?? []) as BudgetProgress[];
    },
  });
}

export function useGoals() {
  return useQuery({
    queryKey: queryKeys.goals,
    enabled,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("savings_goal_progress")
        .select("*")
        .order("created_at", { ascending: true });
      throwIfError(error);
      return (data ?? []) as SavingsGoalProgress[];
    },
  });
}

export function useGoal(id?: string) {
  return useQuery({
    queryKey: queryKeys.goal(id ?? "none"),
    enabled: enabled && Boolean(id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("savings_goal_progress")
        .select("*")
        .eq("id", id!)
        .single();
      throwIfError(error);
      return data as SavingsGoalProgress;
    },
  });
}

export function useContributions(goalId?: string) {
  return useQuery({
    queryKey: queryKeys.contributions(goalId ?? "none"),
    enabled: enabled && Boolean(goalId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("savings_contributions")
        .select("*, account:accounts!savings_contributions_account_id_fkey(id,name,color,icon,type)")
        .eq("goal_id", goalId!)
        .order("contributed_on", { ascending: false });
      throwIfError(error);
      return (data ?? []) as Array<
        SavingsContribution & {
          account: { id: string; name: string; color: string; icon: string; type: string } | null;
        }
      >;
    },
  });
}

export function useRecurring() {
  return useQuery({
    queryKey: queryKeys.recurring,
    enabled,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("recurring_transactions")
        .select(
          "*, category:categories(id,name,color,icon), account:accounts!recurring_transactions_account_id_fkey(id,name,color,type)",
        )
        .order("next_run_date", { ascending: true });
      throwIfError(error);
      return (data ?? []) as RecurringTransaction[];
    },
  });
}

export function useReminders() {
  return useQuery({
    queryKey: queryKeys.reminders,
    enabled,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("financial_reminders")
        .select("*")
        .order("due_date", { ascending: true });
      throwIfError(error);
      return (data ?? []) as FinancialReminder[];
    },
  });
}

export function useNotificationPreferences() {
  return useQuery({
    queryKey: queryKeys.notificationPreferences,
    enabled,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("notification_preferences")
        .select("*")
        .maybeSingle();
      throwIfError(error);
      return data as NotificationPreferences | null;
    },
  });
}

export function useDevices() {
  return useQuery({
    queryKey: queryKeys.devices,
    enabled,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("devices")
        .select("*")
        .order("last_seen_at", { ascending: false });
      throwIfError(error);
      return (data ?? []) as Device[];
    },
  });
}

export function useDashboard() {
  const currentMonth = monthStart();
  const rangeStart = monthStart(new Date(new Date().getFullYear(), new Date().getMonth() - 5, 1));
  const accountsQuery = useAccounts();
  const transactionsQuery = useTransactions({ from: rangeStart, to: todayISO(), limit: 5000 });
  const goalsQuery = useGoals();
  const budgetsQuery = useBudgets(currentMonth);

  const summary: DashboardSummary = useMemo(() => {
    const accounts = accountsQuery.data ?? [];
    const transactions = transactionsQuery.data ?? [];
    const goals = goalsQuery.data ?? [];

    const totalCents = accounts.reduce((acc, account) => acc + toCents(account.balance), 0);
    const savingsCents = accounts
      .filter((account) => account.type === "savings")
      .reduce((acc, account) => acc + toCents(account.balance), 0);

    const monthTransactions = transactions.filter(
      (tx) => tx.occurred_on >= currentMonth && tx.status === "completed",
    );
    const incomeCents = monthTransactions
      .filter((tx) => tx.type === "income")
      .reduce((acc, tx) => acc + toCents(tx.amount), 0);
    const expenseCents = monthTransactions
      .filter((tx) => tx.type === "expense")
      .reduce((acc, tx) => acc + toCents(tx.amount), 0);
    const pendingCents = transactions
      .filter((tx) => tx.type === "expense" && tx.status === "pending")
      .reduce((acc, tx) => acc + toCents(tx.amount), 0);

    return {
      totalBalance: fromCents(totalCents),
      monthIncome: fromCents(incomeCents),
      monthExpense: fromCents(expenseCents),
      monthBalance: fromCents(incomeCents - expenseCents),
      savingsRate: safeRatio(incomeCents - expenseCents, incomeCents),
      savingsBalance: fromCents(savingsCents),
      pendingExpenses: fromCents(pendingCents),
      totalGoalsSaved: sumAmounts(goals.map((goal) => goal.saved_amount)),
      totalGoalsTarget: sumAmounts(goals.map((goal) => goal.target_amount)),
    };
  }, [accountsQuery.data, transactionsQuery.data, goalsQuery.data, currentMonth]);

  const monthlyPoints: MonthlyPoint[] = useMemo(() => {
    const months = monthKeysBetween(rangeStart, currentMonth);
    return buildMonthlyPoints(completedRows(transactionsQuery.data ?? []), months);
  }, [transactionsQuery.data, rangeStart, currentMonth]);

  const recent = (transactionsQuery.data ?? []).slice(0, 6);

  return {
    summary,
    monthlyPoints,
    recent,
    budgets: budgetsQuery.data ?? [],
    goals: goalsQuery.data ?? [],
    accounts: accountsQuery.data ?? [],
    isLoading:
      accountsQuery.isLoading || transactionsQuery.isLoading || goalsQuery.isLoading || budgetsQuery.isLoading,
    isRefreshing:
      accountsQuery.isRefetching || transactionsQuery.isRefetching || goalsQuery.isRefetching,
    error:
      accountsQuery.error ?? transactionsQuery.error ?? goalsQuery.error ?? budgetsQuery.error ?? null,
    refetch: () => {
      void accountsQuery.refetch();
      void transactionsQuery.refetch();
      void goalsQuery.refetch();
      void budgetsQuery.refetch();
    },
  };
}

export function useStats(period: Period, custom?: { from: string; to: string }) {
  const range = periodRange(period, custom);
  const query = useTransactions({ from: range.from, to: range.to, limit: 5000 });

  const stats = useMemo(() => {
    const rows = completedRows(query.data ?? []);
    const totals = computeTotals(rows);
    const months = monthKeysBetween(range.from, range.to);
    const monthly = buildMonthlyPoints(rows, months);
    const expenseByCategory = groupByCategory(rows.filter((tx) => tx.type === "expense"));
    const incomeByCategory = groupByCategory(rows.filter((tx) => tx.type === "income"));
    const averages = averageMonthly(rows, months.length);

    return {
      income: totals.income,
      expense: totals.expense,
      balance: totals.balance,
      savingsRate: totals.savingsRate,
      monthly,
      expenseByCategory,
      incomeByCategory,
      averageMonthlyExpense: averages.expense,
      averageMonthlyIncome: averages.income,
      transactionCount: totals.transactionCount,
      topExpenseCategory: expenseByCategory[0] ?? null,
      range,
    };
  }, [query.data, range.from, range.to]);

  return { ...query, stats };
}

export function useCreateTransaction() {
  const client = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (payload: {
      type: "income" | "expense" | "transfer";
      amount: number;
      concept: string;
      categoryId?: string | null;
      accountId: string;
      transferAccountId?: string | null;
      occurredOn: string;
      status: "completed" | "pending";
      description?: string | null;
    }) => {
      if (!user) throw new Error("Sesión no válida");
      const { data, error } = await supabase
        .from("transactions")
        .insert({
          user_id: user.id,
          account_id: payload.accountId,
          type: payload.type,
          amount: payload.amount,
          concept: payload.concept,
          category_id: payload.type === "transfer" ? null : payload.categoryId,
          transfer_account_id: payload.type === "transfer" ? payload.transferAccountId : null,
          description: payload.description ?? null,
          occurred_on: payload.occurredOn,
          status: payload.status,
        })
        .select("*")
        .single();
      throwIfError(error);
      return data;
    },
    onSuccess: () => invalidateFinance(client),
  });
}

export function useUpdateTransaction() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      id: string;
      type: "income" | "expense" | "transfer";
      amount: number;
      concept: string;
      categoryId?: string | null;
      accountId: string;
      transferAccountId?: string | null;
      occurredOn: string;
      status: "completed" | "pending";
      description?: string | null;
    }) => {
      const { data, error } = await supabase
        .from("transactions")
        .update({
          account_id: payload.accountId,
          type: payload.type,
          amount: payload.amount,
          concept: payload.concept,
          category_id: payload.type === "transfer" ? null : payload.categoryId,
          transfer_account_id: payload.type === "transfer" ? payload.transferAccountId : null,
          description: payload.description ?? null,
          occurred_on: payload.occurredOn,
          status: payload.status,
        })
        .eq("id", payload.id)
        .select("*")
        .single();
      throwIfError(error);
      return data;
    },
    onSuccess: () => invalidateFinance(client),
  });
}

export function useDeleteTransaction() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("transactions").delete().eq("id", id);
      throwIfError(error);
    },
    onSuccess: () => invalidateFinance(client),
  });
}

export function useCreateAccount() {
  const client = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (payload: {
      name: string;
      type: string;
      initialBalance: number;
      color: string;
      icon: string;
    }) => {
      if (!user) throw new Error("Sesión no válida");
      const { data, error } = await supabase
        .from("accounts")
        .insert({
          user_id: user.id,
          name: payload.name,
          type: payload.type,
          initial_balance: payload.initialBalance,
          color: payload.color,
          icon: payload.icon,
          currency: "EUR",
        })
        .select("*")
        .single();
      throwIfError(error);
      return data;
    },
    onSuccess: () => invalidateFinance(client),
  });
}

export function useUpdateAccount() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      id: string;
      name: string;
      type: string;
      initialBalance: number;
      color: string;
      icon: string;
      isArchived?: boolean;
    }) => {
      const { data, error } = await supabase
        .from("accounts")
        .update({
          name: payload.name,
          type: payload.type,
          initial_balance: payload.initialBalance,
          color: payload.color,
          icon: payload.icon,
          ...(typeof payload.isArchived === "boolean" ? { is_archived: payload.isArchived } : {}),
        })
        .eq("id", payload.id)
        .select("*")
        .single();
      throwIfError(error);
      return data;
    },
    onSuccess: () => invalidateFinance(client),
  });
}

export function useDeleteAccount() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("accounts").delete().eq("id", id);
      throwIfError(error);
    },
    onSuccess: () => invalidateFinance(client),
  });
}

export function useCreateCategory() {
  const client = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (payload: {
      name: string;
      kind: "income" | "expense";
      icon: string;
      color: string;
    }) => {
      if (!user) throw new Error("Sesión no válida");
      const { data, error } = await supabase
        .from("categories")
        .insert({
          user_id: user.id,
          name: payload.name,
          kind: payload.kind,
          icon: payload.icon,
          color: payload.color,
        })
        .select("*")
        .single();
      throwIfError(error);
      return data;
    },
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.categories });
    },
  });
}

export function useUpdateCategory() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      id: string;
      name: string;
      kind: "income" | "expense";
      icon: string;
      color: string;
    }) => {
      const { data, error } = await supabase
        .from("categories")
        .update({
          name: payload.name,
          kind: payload.kind,
          icon: payload.icon,
          color: payload.color,
        })
        .eq("id", payload.id)
        .select("*")
        .single();
      throwIfError(error);
      return data;
    },
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.categories });
      invalidateFinance(client);
    },
  });
}

export function useDeleteCategory() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("categories").delete().eq("id", id);
      throwIfError(error);
    },
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.categories });
      invalidateFinance(client);
    },
  });
}

export function useUpsertBudget() {
  const client = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (payload: { categoryId: string; amount: number; month: string }) => {
      if (!user) throw new Error("Sesión no válida");
      const { data, error } = await supabase
        .from("budgets")
        .upsert(
          {
            user_id: user.id,
            category_id: payload.categoryId,
            amount: payload.amount,
            month: payload.month,
          },
          { onConflict: "user_id,category_id,month" },
        )
        .select("*")
        .single();
      throwIfError(error);
      return data;
    },
    onSuccess: () => invalidateFinance(client),
  });
}

export function useDeleteBudget() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("budgets").delete().eq("id", id);
      throwIfError(error);
    },
    onSuccess: () => invalidateFinance(client),
  });
}

export function useCreateGoal() {
  const client = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (payload: {
      name: string;
      targetAmount: number;
      accountId: string;
      deadline?: string | null;
      color: string;
      icon: string;
    }) => {
      if (!user) throw new Error("Sesión no válida");
      const { data, error } = await supabase
        .from("savings_goals")
        .insert({
          user_id: user.id,
          name: payload.name,
          target_amount: payload.targetAmount,
          account_id: payload.accountId,
          deadline: payload.deadline || null,
          color: payload.color,
          icon: payload.icon,
        })
        .select("*")
        .single();
      throwIfError(error);
      return data;
    },
    onSuccess: () => invalidateFinance(client),
  });
}

export function useUpdateGoal() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      id: string;
      name: string;
      targetAmount: number;
      accountId: string;
      deadline?: string | null;
      color: string;
      icon: string;
      isCompleted?: boolean;
    }) => {
      const { data, error } = await supabase
        .from("savings_goals")
        .update({
          name: payload.name,
          target_amount: payload.targetAmount,
          account_id: payload.accountId,
          deadline: payload.deadline || null,
          color: payload.color,
          icon: payload.icon,
          ...(typeof payload.isCompleted === "boolean" ? { is_completed: payload.isCompleted } : {}),
        })
        .eq("id", payload.id)
        .select("*")
        .single();
      throwIfError(error);
      return data;
    },
    onSuccess: () => invalidateFinance(client),
  });
}

export function useDeleteGoal() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("savings_goals").delete().eq("id", id);
      throwIfError(error);
    },
    onSuccess: () => invalidateFinance(client),
  });
}

export function useCreateContribution() {
  const client = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (payload: {
      goalId: string;
      accountId: string;
      amount: number;
      contributedOn: string;
      note?: string | null;
    }) => {
      if (!user) throw new Error("Sesión no válida");
      const { data, error } = await supabase
        .from("savings_contributions")
        .insert({
          user_id: user.id,
          goal_id: payload.goalId,
          account_id: payload.accountId,
          amount: payload.amount,
          contributed_on: payload.contributedOn,
          note: payload.note ?? null,
        })
        .select("*")
        .single();
      throwIfError(error);
      return data;
    },
    onSuccess: () => invalidateFinance(client),
  });
}

export function useDeleteContribution() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("savings_contributions").delete().eq("id", id);
      throwIfError(error);
    },
    onSuccess: () => invalidateFinance(client),
  });
}

export function useCreateRecurring() {
  const client = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (payload: {
      type: "income" | "expense";
      amount: number;
      concept: string;
      categoryId: string;
      accountId: string;
      frequency: string;
      intervalCount: number;
      intervalUnit?: string | null;
      startDate: string;
      endDate?: string | null;
      autoCreate: boolean;
    }) => {
      if (!user) throw new Error("Sesión no válida");
      const { data, error } = await supabase
        .from("recurring_transactions")
        .insert({
          user_id: user.id,
          type: payload.type,
          amount: payload.amount,
          concept: payload.concept,
          category_id: payload.categoryId,
          account_id: payload.accountId,
          frequency: payload.frequency,
          interval_count: payload.intervalCount,
          interval_unit: payload.intervalUnit || null,
          start_date: payload.startDate,
          end_date: payload.endDate || null,
          next_run_date: payload.startDate,
          auto_create: payload.autoCreate,
          is_active: true,
        })
        .select("*")
        .single();
      throwIfError(error);
      return data;
    },
    onSuccess: () => invalidateFinance(client),
  });
}

export function useUpdateRecurring() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      id: string;
      isActive?: boolean;
      autoCreate?: boolean;
      amount?: number;
      concept?: string;
      categoryId?: string;
      accountId?: string;
      frequency?: string;
      intervalCount?: number;
      intervalUnit?: string | null;
      startDate?: string;
      endDate?: string | null;
      nextRunDate?: string;
    }) => {
      const { data, error } = await supabase
        .from("recurring_transactions")
        .update({
          ...(typeof payload.isActive === "boolean" ? { is_active: payload.isActive } : {}),
          ...(typeof payload.autoCreate === "boolean" ? { auto_create: payload.autoCreate } : {}),
          ...(payload.amount !== undefined ? { amount: payload.amount } : {}),
          ...(payload.concept !== undefined ? { concept: payload.concept } : {}),
          ...(payload.categoryId !== undefined ? { category_id: payload.categoryId } : {}),
          ...(payload.accountId !== undefined ? { account_id: payload.accountId } : {}),
          ...(payload.frequency !== undefined ? { frequency: payload.frequency } : {}),
          ...(payload.intervalCount !== undefined ? { interval_count: payload.intervalCount } : {}),
          ...(payload.intervalUnit !== undefined ? { interval_unit: payload.intervalUnit } : {}),
          ...(payload.startDate !== undefined ? { start_date: payload.startDate } : {}),
          ...(payload.endDate !== undefined ? { end_date: payload.endDate } : {}),
          ...(payload.nextRunDate !== undefined ? { next_run_date: payload.nextRunDate } : {}),
        })
        .eq("id", payload.id)
        .select("*")
        .single();
      throwIfError(error);
      return data;
    },
    onSuccess: () => invalidateFinance(client),
  });
}

export function useDeleteRecurring() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("recurring_transactions").delete().eq("id", id);
      throwIfError(error);
    },
    onSuccess: () => invalidateFinance(client),
  });
}

export function useCreateReminder() {
  const client = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (payload: {
      title: string;
      amount?: number | null;
      dueDate: string;
      remindAt: string;
      notes?: string | null;
    }) => {
      if (!user) throw new Error("Sesión no válida");
      const { data, error } = await supabase
        .from("financial_reminders")
        .insert({
          user_id: user.id,
          title: payload.title,
          amount: payload.amount ?? null,
          due_date: payload.dueDate,
          remind_at: payload.remindAt,
          notes: payload.notes ?? null,
        })
        .select("*")
        .single();
      throwIfError(error);
      return data;
    },
    onSuccess: () => invalidateFinance(client),
  });
}

export function useUpdateReminder() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      id: string;
      isDone?: boolean;
      title?: string;
      amount?: number | null;
      dueDate?: string;
      remindAt?: string;
      notes?: string | null;
    }) => {
      const { data, error } = await supabase
        .from("financial_reminders")
        .update({
          ...(typeof payload.isDone === "boolean" ? { is_done: payload.isDone } : {}),
          ...(payload.title !== undefined ? { title: payload.title } : {}),
          ...(payload.amount !== undefined ? { amount: payload.amount } : {}),
          ...(payload.dueDate !== undefined ? { due_date: payload.dueDate } : {}),
          ...(payload.remindAt !== undefined ? { remind_at: payload.remindAt } : {}),
          ...(payload.notes !== undefined ? { notes: payload.notes } : {}),
        })
        .eq("id", payload.id)
        .select("*")
        .single();
      throwIfError(error);
      return data;
    },
    onSuccess: () => invalidateFinance(client),
  });
}

export function useDeleteReminder() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("financial_reminders").delete().eq("id", id);
      throwIfError(error);
    },
    onSuccess: () => invalidateFinance(client),
  });
}

export function useUpdateNotificationPreferences() {
  const client = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (payload: Partial<NotificationPreferences>) => {
      if (!user) throw new Error("Sesión no válida");
      const { data, error } = await supabase
        .from("notification_preferences")
        .upsert({ user_id: user.id, ...payload }, { onConflict: "user_id" })
        .select("*")
        .single();
      throwIfError(error);
      return data;
    },
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.notificationPreferences });
    },
  });
}

export function useGenerateRecurring() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc("generate_recurring_transactions");
      throwIfError(error);
      return (data ?? 0) as number;
    },
    onSuccess: (count) => {
      if (count > 0) invalidateFinance(client);
    },
  });
}
