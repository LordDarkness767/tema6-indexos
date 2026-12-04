export type AccountType = "bank" | "cash" | "savings" | "card" | "investment" | "other";
export type TransactionType = "income" | "expense" | "transfer";
export type TransactionStatus = "completed" | "pending";
export type CategoryKind = "income" | "expense";
export type RecurrenceFrequency = "daily" | "weekly" | "monthly" | "yearly" | "custom";
export type RecurrenceUnit = "days" | "weeks" | "months" | "years";

export type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  currency: string;
  locale: string;
  theme: "system" | "light" | "dark";
  created_at: string;
  updated_at: string;
};

export type Account = {
  id: string;
  user_id: string;
  name: string;
  type: AccountType;
  initial_balance: number;
  currency: string;
  color: string;
  icon: string;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
};

export type AccountBalance = Account & {
  balance: number;
};

export type Category = {
  id: string;
  user_id: string;
  name: string;
  kind: CategoryKind;
  icon: string;
  color: string;
  is_system: boolean;
  created_at: string;
};

export type Transaction = {
  id: string;
  user_id: string;
  account_id: string;
  type: TransactionType;
  amount: number;
  concept: string;
  category_id: string | null;
  transfer_account_id: string | null;
  description: string | null;
  occurred_on: string;
  status: TransactionStatus;
  recurring_id: string | null;
  created_at: string;
  updated_at: string;
};

export type TransactionWithRelations = Transaction & {
  category: Pick<Category, "id" | "name" | "color" | "icon"> | null;
  account: Pick<Account, "id" | "name" | "color" | "type"> | null;
  transfer_account: Pick<Account, "id" | "name" | "color" | "type"> | null;
};

export type Budget = {
  id: string;
  user_id: string;
  category_id: string;
  month: string;
  amount: number;
  created_at: string;
  updated_at: string;
};

export type BudgetProgress = Budget & {
  category_name: string;
  category_color: string;
  category_icon: string;
  spent: number;
  remaining: number;
  percent: number;
};

export type SavingsGoal = {
  id: string;
  user_id: string;
  name: string;
  target_amount: number;
  account_id: string;
  deadline: string | null;
  color: string;
  icon: string;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
};

export type SavingsGoalProgress = SavingsGoal & {
  saved_amount: number;
  remaining_amount: number;
  percent: number;
  account_name: string | null;
};

export type SavingsContribution = {
  id: string;
  user_id: string;
  goal_id: string;
  account_id: string;
  transaction_id: string | null;
  amount: number;
  contributed_on: string;
  note: string | null;
  created_at: string;
};

export type RecurringTransaction = {
  id: string;
  user_id: string;
  account_id: string;
  type: Exclude<TransactionType, "transfer">;
  amount: number;
  concept: string;
  category_id: string | null;
  description: string | null;
  frequency: RecurrenceFrequency;
  interval_count: number;
  interval_unit: RecurrenceUnit | null;
  start_date: string;
  end_date: string | null;
  next_run_date: string;
  last_run_date: string | null;
  is_active: boolean;
  auto_create: boolean;
  created_at: string;
  updated_at: string;
  category?: Pick<Category, "id" | "name" | "color" | "icon"> | null;
  account?: Pick<Account, "id" | "name" | "color" | "type"> | null;
};

export type FinancialReminder = {
  id: string;
  user_id: string;
  title: string;
  notes: string | null;
  amount: number | null;
  due_date: string;
  remind_at: string;
  account_id: string | null;
  is_done: boolean;
  notification_sent_at: string | null;
  created_at: string;
  updated_at: string;
};

export type NotificationPreferences = {
  user_id: string;
  push_enabled: boolean;
  budgets_enabled: boolean;
  budget_threshold: number;
  recurring_enabled: boolean;
  reminders_enabled: boolean;
  goals_enabled: boolean;
  low_balance_enabled: boolean;
  low_balance_threshold: number;
  quiet_hours_start: number;
  quiet_hours_end: number;
  created_at: string;
  updated_at: string;
};

export type Device = {
  id: string;
  user_id: string;
  expo_push_token: string;
  platform: "android" | "ios" | "web";
  device_name: string | null;
  last_seen_at: string;
  created_at: string;
};

export type Period = "7d" | "1m" | "3m" | "6m" | "1y" | "custom";

export type MonthlyPoint = {
  month: string;
  label: string;
  income: number;
  expense: number;
  balance: number;
};

export type CategoryTotal = {
  categoryId: string | null;
  name: string;
  color: string;
  icon: string;
  amount: number;
  percent: number;
};

export type DashboardSummary = {
  totalBalance: number;
  monthIncome: number;
  monthExpense: number;
  monthBalance: number;
  savingsRate: number;
  savingsBalance: number;
  pendingExpenses: number;
  totalGoalsSaved: number;
  totalGoalsTarget: number;
};
