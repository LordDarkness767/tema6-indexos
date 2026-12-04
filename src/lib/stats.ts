import type { CategoryTotal, MonthlyPoint, TransactionWithRelations } from "@/types/database";

import { monthLabel } from "./dates";
import { fromCents, safeRatio, sumAmounts, toCents } from "./money";

/**
 * Cálculos puros sobre movimientos. Se mantienen fuera de los hooks para
 * poder probarlos y reutilizarlos desde el dashboard y las estadísticas.
 */

export type Totals = {
  income: number;
  expense: number;
  balance: number;
  savingsRate: number;
  transactionCount: number;
};

export function completedRows(rows: TransactionWithRelations[]): TransactionWithRelations[] {
  return rows.filter((tx) => tx.status === "completed");
}

export function computeTotals(rows: TransactionWithRelations[]): Totals {
  const completed = completedRows(rows);
  const income = sumAmounts(completed.filter((tx) => tx.type === "income").map((tx) => tx.amount));
  const expense = sumAmounts(completed.filter((tx) => tx.type === "expense").map((tx) => tx.amount));
  const balance = fromCents(toCents(income) - toCents(expense));
  return {
    income,
    expense,
    balance,
    savingsRate: safeRatio(toCents(income) - toCents(expense), toCents(income)),
    transactionCount: completed.length,
  };
}

export function groupByCategory(rows: TransactionWithRelations[]): CategoryTotal[] {
  const total = sumAmounts(rows.map((tx) => tx.amount));
  const map = new Map<string, CategoryTotal>();

  rows.forEach((tx) => {
    const key = tx.category_id ?? "sin-categoria";
    const current = map.get(key) ?? {
      categoryId: tx.category_id,
      name: tx.category?.name ?? "Sin categoría",
      color: tx.category?.color ?? "#94A3B8",
      icon: tx.category?.icon ?? "ellipsis",
      amount: 0,
      percent: 0,
    };
    current.amount = fromCents(toCents(current.amount) + toCents(tx.amount));
    map.set(key, current);
  });

  return Array.from(map.values())
    .map((item) => ({ ...item, percent: safeRatio(toCents(item.amount), toCents(total)) }))
    .sort((a, b) => b.amount - a.amount);
}

export function buildMonthlyPoints(
  rows: TransactionWithRelations[],
  months: string[],
): MonthlyPoint[] {
  return months.map((month) => {
    const monthRows = rows.filter((tx) => tx.occurred_on.slice(0, 7) === month.slice(0, 7));
    const income = sumAmounts(
      monthRows.filter((tx) => tx.type === "income").map((tx) => tx.amount),
    );
    const expense = sumAmounts(
      monthRows.filter((tx) => tx.type === "expense").map((tx) => tx.amount),
    );
    return {
      month,
      label: monthLabel(month, true),
      income,
      expense,
      balance: fromCents(toCents(income) - toCents(expense)),
    };
  });
}

export function averageMonthly(rows: TransactionWithRelations[], monthCount: number): Totals {
  const totals = computeTotals(rows);
  if (monthCount <= 0) return { ...totals, income: 0, expense: 0, balance: 0 };
  return {
    ...totals,
    income: fromCents(toCents(totals.income) / monthCount),
    expense: fromCents(toCents(totals.expense) / monthCount),
    balance: fromCents(toCents(totals.balance) / monthCount),
  };
}
