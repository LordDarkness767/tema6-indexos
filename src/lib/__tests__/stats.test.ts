import { describe, expect, it } from "vitest";

import type { TransactionWithRelations } from "@/types/database";

import {
  averageMonthly,
  buildMonthlyPoints,
  computeTotals,
  groupByCategory,
} from "../stats";

function makeTransaction(
  overrides: Partial<TransactionWithRelations> = {},
): TransactionWithRelations {
  return {
    id: Math.random().toString(36).slice(2),
    user_id: "user-1",
    account_id: "account-1",
    type: "expense",
    amount: 10,
    concept: "Movimiento",
    category_id: null,
    transfer_account_id: null,
    description: null,
    occurred_on: "2026-01-15",
    status: "completed",
    recurring_id: null,
    created_at: "2026-01-15T10:00:00.000Z",
    updated_at: "2026-01-15T10:00:00.000Z",
    category: null,
    account: { id: "account-1", name: "Cuenta", color: "#2DD4A7", type: "bank" },
    transfer_account: null,
    ...overrides,
  };
}

describe("stats", () => {
  it("suma ingresos y gastos ignorando transferencias y pendientes", () => {
    const rows = [
      makeTransaction({ type: "income", amount: 1000 }),
      makeTransaction({ type: "expense", amount: 250.5 }),
      makeTransaction({ type: "transfer", amount: 500, transfer_account_id: "account-2" }),
      makeTransaction({ type: "expense", amount: 99, status: "pending" }),
    ];

    const totals = computeTotals(rows);
    expect(totals.income).toBe(1000);
    expect(totals.expense).toBe(250.5);
    expect(totals.balance).toBe(749.5);
    expect(totals.savingsRate).toBeCloseTo(74.95, 2);
    expect(totals.transactionCount).toBe(3);
  });

  it("agrupa por categoría, ordena y calcula porcentajes", () => {
    const rows = [
      makeTransaction({
        amount: 30,
        category_id: "food",
        category: { id: "food", name: "Comida", color: "#F97316", icon: "utensils" },
      }),
      makeTransaction({
        amount: 10,
        category_id: "food",
        category: { id: "food", name: "Comida", color: "#F97316", icon: "utensils" },
      }),
      makeTransaction({
        amount: 60,
        category_id: "transport",
        category: { id: "transport", name: "Transporte", color: "#60A5FA", icon: "car" },
      }),
    ];

    const grouped = groupByCategory(rows);
    expect(grouped).toHaveLength(2);
    expect(grouped[0]).toMatchObject({ name: "Transporte", amount: 60, percent: 60 });
    expect(grouped[1]).toMatchObject({ name: "Comida", amount: 40, percent: 40 });
  });

  it("usa una categoría por defecto cuando el movimiento no tiene ninguna", () => {
    const grouped = groupByCategory([makeTransaction({ amount: 15 })]);
    expect(grouped[0]).toMatchObject({
      categoryId: null,
      name: "Sin categoría",
      amount: 15,
      percent: 100,
    });
  });

  it("construye puntos mensuales incluyendo meses sin movimientos", () => {
    const rows = [
      makeTransaction({ type: "income", amount: 100, occurred_on: "2026-01-03" }),
      makeTransaction({ type: "expense", amount: 40, occurred_on: "2026-01-20" }),
      makeTransaction({ type: "expense", amount: 10, occurred_on: "2026-02-11" }),
    ];

    const points = buildMonthlyPoints(rows, ["2026-01-01", "2026-02-01", "2026-03-01"]);
    expect(points).toHaveLength(3);
    expect(points[0]).toMatchObject({ income: 100, expense: 40, balance: 60 });
    expect(points[1]).toMatchObject({ income: 0, expense: 10, balance: -10 });
    expect(points[2]).toMatchObject({ income: 0, expense: 0, balance: 0 });
  });

  it("calcula las medias mensuales con precisión decimal", () => {
    const rows = [
      makeTransaction({ type: "income", amount: 1200 }),
      makeTransaction({ type: "expense", amount: 300 }),
    ];
    const averages = averageMonthly(rows, 3);
    expect(averages.income).toBe(400);
    expect(averages.expense).toBe(100);
    expect(averages.balance).toBe(300);
    expect(averageMonthly(rows, 0).income).toBe(0);
  });
});
