export function toCents(value: number | string | null | undefined): number {
  if (value === null || value === undefined || value === "") return 0;
  const numeric = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(numeric)) return 0;
  return Math.round((numeric + Number.EPSILON) * 100);
}

export function fromCents(cents: number): number {
  return Math.round(cents) / 100;
}

/**
 * Acepta "1234,56", "1.234,56", "1234.56" y "1,234.56".
 * Devuelve el valor en euros con dos decimales.
 */
export function parseAmountInput(input: string): number {
  const raw = String(input ?? "").trim().replace(/[€\s]/g, "");
  if (!raw) return 0;

  const lastComma = raw.lastIndexOf(",");
  const lastDot = raw.lastIndexOf(".");
  let normalized = raw;

  if (lastComma !== -1 && lastDot !== -1) {
    const decimalSeparator = lastComma > lastDot ? "," : ".";
    const thousandsSeparator = decimalSeparator === "," ? "." : ",";
    normalized = raw.split(thousandsSeparator).join("");
    if (decimalSeparator === ",") normalized = normalized.replace(",", ".");
  } else if (lastComma !== -1) {
    const decimals = raw.length - lastComma - 1;
    normalized = decimals <= 2 ? raw.replace(",", ".") : raw.split(",").join("");
  } else if (lastDot !== -1) {
    const decimals = raw.length - lastDot - 1;
    const dots = raw.split(".").length - 1;
    normalized = dots > 1 || decimals === 3 ? raw.split(".").join("") : raw;
  }

  const value = Number(normalized);
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * 100) / 100;
}

export function formatCurrency(
  value: number | string | null | undefined,
  options: { currency?: string; locale?: string; compact?: boolean; signed?: boolean } = {},
): string {
  const amount = typeof value === "string" ? Number(value) : (value ?? 0);
  const formatter = new Intl.NumberFormat(options.locale ?? "es-ES", {
    style: "currency",
    currency: options.currency ?? "EUR",
    notation: options.compact ? "compact" : "standard",
    minimumFractionDigits: options.compact ? 0 : 2,
    maximumFractionDigits: options.compact ? 1 : 2,
    signDisplay: options.signed ? "exceptZero" : "auto",
  });
  return formatter.format(Number.isFinite(amount) ? amount : 0);
}

export function formatNumber(value: number, maximumFractionDigits = 0): string {
  return new Intl.NumberFormat("es-ES", { maximumFractionDigits }).format(value);
}

export function formatPercent(value: number, digits = 0): string {
  if (!Number.isFinite(value)) return "0 %";
  return `${value.toFixed(digits).replace(".", ",")} %`;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function safeRatio(part: number, total: number): number {
  if (!total) return 0;
  return (part / total) * 100;
}

export function sumAmounts(values: Array<number | string | null | undefined>): number {
  return fromCents(values.reduce<number>((acc, value) => acc + toCents(value), 0));
}

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
