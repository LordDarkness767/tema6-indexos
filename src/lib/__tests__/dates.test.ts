import { afterEach, describe, expect, it, vi } from "vitest";

import {
  calendarDays,
  daysUntil,
  formatDate,
  monthEnd,
  monthKeysBetween,
  monthStart,
  nextDateForFrequency,
  parseDate,
  toISODate,
} from "../dates";

afterEach(() => {
  vi.useRealTimers();
});

describe("dates", () => {
  it("convierte fechas ISO sin desfase de zona horaria", () => {
    expect(toISODate(parseDate("2026-02-17"))).toBe("2026-02-17");
    expect(parseDate("2026-02-17").getDate()).toBe(17);
  });

  it("calcula inicio y fin de mes", () => {
    expect(monthStart("2026-02-17")).toBe("2026-02-01");
    expect(monthEnd("2026-02-17")).toBe("2026-02-28");
    expect(monthEnd("2024-02-10")).toBe("2024-02-29");
  });

  it("avanza según cada frecuencia", () => {
    expect(nextDateForFrequency("2026-01-31", "monthly")).toBe("2026-02-28");
    expect(nextDateForFrequency("2026-01-01", "weekly", 2)).toBe("2026-01-15");
    expect(nextDateForFrequency("2026-12-31", "yearly")).toBe("2027-12-31");
    expect(nextDateForFrequency("2026-03-01", "daily", 10)).toBe("2026-03-11");
    expect(nextDateForFrequency("2026-01-10", "custom", 3, "weeks")).toBe("2026-01-31");
  });

  it("lista los meses incluidos entre dos fechas", () => {
    expect(monthKeysBetween("2026-01-15", "2026-04-02")).toEqual([
      "2026-01-01",
      "2026-02-01",
      "2026-03-01",
      "2026-04-01",
    ]);
    expect(monthKeysBetween("2026-05-01", "2026-05-31")).toEqual(["2026-05-01"]);
  });

  it("genera el calendario de un mes empezando en lunes", () => {
    const days = calendarDays("2026-02-01");
    expect(days).toHaveLength(35);
    expect(toISODate(days[0])).toBe("2026-01-26");
    expect(toISODate(days[days.length - 1])).toBe("2026-03-01");
  });

  it("calcula días restantes y formatea en español", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 1, 10));
    expect(daysUntil("2026-02-15")).toBe(5);
    expect(daysUntil("2026-02-01")).toBe(-9);
    expect(formatDate("2026-02-17", "long")).toBe("17 de febrero de 2026");
  });
});
