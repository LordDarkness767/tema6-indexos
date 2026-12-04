import { z } from "zod";

import { parseAmountInput } from "@/lib/money";

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Selecciona una fecha válida");

const amount = z
  .string()
  .min(1, "Introduce un importe")
  .refine((value) => parseAmountInput(value) > 0, "El importe debe ser mayor que 0")
  .refine((value) => parseAmountInput(value) <= 999_999_999, "El importe es demasiado alto");

export const loginSchema = z.object({
  email: z.string().min(1, "Introduce tu correo").email("Correo no válido"),
  password: z.string().min(1, "Introduce tu contraseña"),
});
export type LoginValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Escribe tu nombre").max(80, "Máximo 80 caracteres"),
    email: z.string().min(1, "Introduce tu correo").email("Correo no válido"),
    password: z
      .string()
      .min(8, "Mínimo 8 caracteres")
      .regex(/[A-Za-z]/, "Debe incluir una letra")
      .regex(/[0-9]/, "Debe incluir un número"),
    confirmPassword: z.string().min(1, "Repite la contraseña"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Las contraseñas no coinciden",
  });
export type RegisterValues = z.infer<typeof registerSchema>;

export const forgotSchema = z.object({
  email: z.string().min(1, "Introduce tu correo").email("Correo no válido"),
});
export type ForgotValues = z.infer<typeof forgotSchema>;

export const resetSchema = z
  .object({
    password: z
      .string()
      .min(8, "Mínimo 8 caracteres")
      .regex(/[A-Za-z]/, "Debe incluir una letra")
      .regex(/[0-9]/, "Debe incluir un número"),
    confirmPassword: z.string().min(1, "Repite la contraseña"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Las contraseñas no coinciden",
  });
export type ResetValues = z.infer<typeof resetSchema>;

export const transactionSchema = z
  .object({
    type: z.enum(["income", "expense", "transfer"]),
    amount,
    concept: z.string().trim().min(2, "Escribe un concepto").max(80, "Máximo 80 caracteres"),
    categoryId: z.string().nullable().optional(),
    accountId: z.string().min(1, "Selecciona una cuenta"),
    transferAccountId: z.string().nullable().optional(),
    occurredOn: isoDate,
    status: z.enum(["completed", "pending"]),
    description: z.string().max(500, "Máximo 500 caracteres").optional(),
  })
  .superRefine((values, ctx) => {
    if (values.type !== "transfer" && !values.categoryId) {
      ctx.addIssue({ code: "custom", path: ["categoryId"], message: "Selecciona una categoría" });
    }
    if (values.type === "transfer") {
      if (!values.transferAccountId) {
        ctx.addIssue({
          code: "custom",
          path: ["transferAccountId"],
          message: "Selecciona la cuenta de destino",
        });
      } else if (values.transferAccountId === values.accountId) {
        ctx.addIssue({
          code: "custom",
          path: ["transferAccountId"],
          message: "Las cuentas deben ser distintas",
        });
      }
    }
  });
export type TransactionValues = z.infer<typeof transactionSchema>;

export const accountSchema = z.object({
  name: z.string().trim().min(2, "Ponle un nombre").max(60, "Máximo 60 caracteres"),
  type: z.enum(["bank", "cash", "savings", "card", "investment", "other"]),
  initialBalance: z
    .string()
    .refine((value) => Number.isFinite(parseAmountInput(value)), "Importe no válido"),
  color: z.string(),
  icon: z.string(),
});
export type AccountValues = z.infer<typeof accountSchema>;

export const budgetSchema = z.object({
  categoryId: z.string().min(1, "Selecciona una categoría"),
  amount,
  month: isoDate,
});
export type BudgetValues = z.infer<typeof budgetSchema>;

export const goalSchema = z.object({
  name: z.string().trim().min(2, "Ponle un nombre").max(80, "Máximo 80 caracteres"),
  targetAmount: amount,
  accountId: z.string().min(1, "Selecciona una cuenta de ahorro"),
  deadline: z.string().optional(),
  color: z.string(),
  icon: z.string(),
});
export type GoalValues = z.infer<typeof goalSchema>;

export const contributionSchema = z.object({
  accountId: z.string().min(1, "Selecciona la cuenta de origen"),
  amount,
  contributedOn: isoDate,
  note: z.string().max(200, "Máximo 200 caracteres").optional(),
});
export type ContributionValues = z.infer<typeof contributionSchema>;

export const recurringSchema = z
  .object({
    type: z.enum(["income", "expense"]),
    amount,
    concept: z.string().trim().min(2, "Escribe un concepto").max(80, "Máximo 80 caracteres"),
    categoryId: z.string().min(1, "Selecciona una categoría"),
    accountId: z.string().min(1, "Selecciona una cuenta"),
    frequency: z.enum(["daily", "weekly", "monthly", "yearly", "custom"]),
    intervalCount: z.number().int().min(1).max(99),
    intervalUnit: z.enum(["days", "weeks", "months", "years"]).nullable().optional(),
    startDate: isoDate,
    endDate: z.string().optional(),
    autoCreate: z.boolean(),
  })
  .superRefine((values, ctx) => {
    if (values.endDate && values.endDate < values.startDate) {
      ctx.addIssue({ code: "custom", path: ["endDate"], message: "Debe ser posterior al inicio" });
    }
    if (values.frequency === "custom" && !values.intervalUnit) {
      ctx.addIssue({ code: "custom", path: ["intervalUnit"], message: "Selecciona una unidad" });
    }
  });
export type RecurringValues = z.infer<typeof recurringSchema>;

export const reminderSchema = z.object({
  title: z.string().trim().min(2, "Escribe un título").max(80, "Máximo 80 caracteres"),
  amount: z.string().optional(),
  dueDate: isoDate,
  remindAt: z.string().min(1, "Selecciona cuándo avisar"),
  notes: z.string().max(300, "Máximo 300 caracteres").optional(),
});
export type ReminderValues = z.infer<typeof reminderSchema>;

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, "Escribe tu nombre").max(80, "Máximo 80 caracteres"),
});
export type ProfileValues = z.infer<typeof profileSchema>;
