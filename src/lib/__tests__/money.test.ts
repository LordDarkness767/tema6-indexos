import { describe, expect, it } from "vitest";

import {
  clamp,
  formatPercent,
  fromCents,
  parseAmountInput,
  roundMoney,
  safeRatio,
  sumAmounts,
  toCents,
} from "../money";

describe("money", () => {
  it("convierte euros a céntimos sin errores de coma flotante", () => {
    expect(toCents(19.99)).toBe(1999);
    expect(toCents("0.1")).toBe(10);
    expect(toCents(null)).toBe(0);
    expect(fromCents(1999)).toBe(19.99);
  });

  it("suma importes con precisión decimal", () => {
    expect(sumAmounts([0.1, 0.2])).toBe(0.3);
    expect(sumAmounts([10.005, 2.005])).toBe(12.02);
    expect(sumAmounts([null, undefined, 5])).toBe(5);
  });

  it("interpreta formatos españoles e internacionales", () => {
    expect(parseAmountInput("1.234,56")).toBe(1234.56);
    expect(parseAmountInput("1234,56")).toBe(1234.56);
    expect(parseAmountInput("1234.56")).toBe(1234.56);
    expect(parseAmountInput("1,234.56")).toBe(1234.56);
    expect(parseAmountInput("12,5")).toBe(12.5);
    expect(parseAmountInput("1.234")).toBe(1234);
    expect(parseAmountInput("€ 25,00")).toBe(25);
    expect(parseAmountInput("")).toBe(0);
    expect(parseAmountInput("no es un número")).toBe(0);
  });

  it("formatea porcentajes y redondea dinero", () => {
    expect(formatPercent(12.345, 1)).toBe("12,3 %");
    expect(formatPercent(0)).toBe("0 %");
    expect(roundMoney(12.345)).toBe(12.35);
    expect(clamp(120, 0, 100)).toBe(100);
    expect(clamp(-5, 0, 100)).toBe(0);
  });

  it("calcula ratios seguros sin dividir por cero", () => {
    expect(safeRatio(25, 200)).toBe(12.5);
    expect(safeRatio(10, 0)).toBe(0);
  });
});
