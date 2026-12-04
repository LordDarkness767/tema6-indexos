-- ============================================================================
-- Finance Manager · Esquema completo de Supabase
-- Ejecutar en el SQL Editor de un proyecto nuevo (o con la CLI de Supabase).
-- Todas las cantidades monetarias usan NUMERIC(14,2), nunca FLOAT.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- Tipos
-- ----------------------------------------------------------------------------
do $$ begin
  create type public.account_type as enum ('bank', 'cash', 'savings', 'card', 'investment', 'other');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.transaction_type as enum ('income', 'expense', 'transfer');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.transaction_status as enum ('completed', 'pending');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.category_kind as enum ('income', 'expense');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.recurrence_frequency as enum ('daily', 'weekly', 'monthly', 'yearly', 'custom');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.recurrence_unit as enum ('days', 'weeks', 'months', 'years');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.theme_preference as enum ('system', 'light', 'dark');
exception when duplicate_object then null; end $$;

-- ----------------------------------------------------------------------------
-- Utilidades
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- Perfiles
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null default '',
  full_name text,
  avatar_url text,
  currency text not null default 'EUR',
  locale text not null default 'es-ES',
  theme public.theme_preference not null default 'system',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Cuentas
-- ----------------------------------------------------------------------------
create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 60),
  type public.account_type not null default 'bank',
  initial_balance numeric(14, 2) not null default 0,
  currency char(3) not null default 'EUR',
  color text not null default '#2DD4A7',
  icon text not null default 'landmark',
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Categorías
-- ----------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 60),
  kind public.category_kind not null,
  icon text not null default 'ellipsis',
  color text not null default '#94A3B8',
  is_system boolean not null default false,
  created_at timestamptz not null default now(),
  constraint categories_user_name_unique unique (user_id, kind, name)
);

-- ----------------------------------------------------------------------------
-- Movimientos recurrentes (antes de transactions por la FK)
-- ----------------------------------------------------------------------------
create table if not exists public.recurring_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  account_id uuid not null references public.accounts (id) on delete restrict,
  type public.transaction_type not null check (type <> 'transfer'),
  amount numeric(14, 2) not null check (amount > 0),
  concept text not null check (char_length(trim(concept)) between 1 and 80),
  category_id uuid references public.categories (id) on delete set null,
  description text,
  frequency public.recurrence_frequency not null default 'monthly',
  interval_count integer not null default 1 check (interval_count between 1 and 99),
  interval_unit public.recurrence_unit,
  start_date date not null default current_date,
  end_date date,
  next_run_date date not null default current_date,
  last_run_date date,
  is_active boolean not null default true,
  auto_create boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint recurring_dates_check check (end_date is null or end_date >= start_date),
  constraint recurring_custom_unit_check check (frequency <> 'custom' or interval_unit is not null)
);

-- ----------------------------------------------------------------------------
-- Movimientos
-- ----------------------------------------------------------------------------
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  account_id uuid not null references public.accounts (id) on delete restrict,
  type public.transaction_type not null,
  amount numeric(14, 2) not null check (amount > 0),
  concept text not null check (char_length(trim(concept)) between 1 and 80),
  category_id uuid references public.categories (id) on delete set null,
  transfer_account_id uuid references public.accounts (id) on delete restrict,
  description text,
  occurred_on date not null default current_date,
  status public.transaction_status not null default 'completed',
  recurring_id uuid references public.recurring_transactions (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint transactions_transfer_fields_check check (
    (
      type = 'transfer'
      and category_id is null
      and transfer_account_id is not null
      and transfer_account_id <> account_id
    )
    or (
      type <> 'transfer'
      and transfer_account_id is null
    )
  )
);

create unique index if not exists transactions_recurring_date_unique
  on public.transactions (recurring_id, occurred_on);

-- ----------------------------------------------------------------------------
-- Presupuestos
-- ----------------------------------------------------------------------------
create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete cascade,
  month date not null,
  amount numeric(14, 2) not null check (amount >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint budgets_month_start_check check (month = date_trunc('month', month)::date),
  constraint budgets_user_category_month_unique unique (user_id, category_id, month)
);

-- ----------------------------------------------------------------------------
-- Objetivos de ahorro y aportaciones
-- ----------------------------------------------------------------------------
create table if not exists public.savings_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 80),
  target_amount numeric(14, 2) not null check (target_amount > 0),
  account_id uuid not null references public.accounts (id) on delete restrict,
  deadline date,
  color text not null default '#2DD4A7',
  icon text not null default 'target',
  is_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.savings_contributions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  goal_id uuid not null references public.savings_goals (id) on delete cascade,
  account_id uuid not null references public.accounts (id) on delete restrict,
  transaction_id uuid references public.transactions (id) on delete restrict,
  amount numeric(14, 2) not null check (amount > 0),
  contributed_on date not null default current_date,
  note text,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Recordatorios y notificaciones
-- ----------------------------------------------------------------------------
create table if not exists public.financial_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 80),
  notes text,
  amount numeric(14, 2) check (amount is null or amount > 0),
  due_date date not null default current_date,
  remind_at timestamptz not null default now(),
  account_id uuid references public.accounts (id) on delete set null,
  is_done boolean not null default false,
  notification_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notification_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  push_enabled boolean not null default true,
  budgets_enabled boolean not null default true,
  budget_threshold integer not null default 80 check (budget_threshold between 1 and 100),
  recurring_enabled boolean not null default true,
  reminders_enabled boolean not null default true,
  goals_enabled boolean not null default true,
  low_balance_enabled boolean not null default false,
  low_balance_threshold numeric(14, 2) not null default 0 check (low_balance_threshold >= 0),
  quiet_hours_start integer not null default 22 check (quiet_hours_start between 0 and 23),
  quiet_hours_end integer not null default 8 check (quiet_hours_end between 0 and 23),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  expo_push_token text not null,
  platform text not null check (platform in ('android', 'ios', 'web')),
  device_name text,
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint devices_user_token_unique unique (user_id, expo_push_token)
);

-- ----------------------------------------------------------------------------
-- Índices
-- ----------------------------------------------------------------------------
create index if not exists accounts_user_idx on public.accounts (user_id);
create index if not exists categories_user_kind_idx on public.categories (user_id, kind);
create index if not exists transactions_user_date_idx on public.transactions (user_id, occurred_on desc);
create index if not exists transactions_account_idx on public.transactions (account_id);
create index if not exists transactions_transfer_account_idx on public.transactions (transfer_account_id);
create index if not exists transactions_category_idx on public.transactions (category_id);
create index if not exists transactions_recurring_idx on public.transactions (recurring_id);
create index if not exists budgets_user_month_idx on public.budgets (user_id, month);
create index if not exists savings_goals_user_idx on public.savings_goals (user_id);
create index if not exists savings_contributions_goal_idx on public.savings_contributions (goal_id);
create index if not exists savings_contributions_account_idx on public.savings_contributions (account_id);
create index if not exists recurring_user_next_idx on public.recurring_transactions (user_id, next_run_date);
create index if not exists reminders_user_due_idx on public.financial_reminders (user_id, due_date);
create index if not exists devices_user_idx on public.devices (user_id);

-- ----------------------------------------------------------------------------
-- Triggers updated_at
-- ----------------------------------------------------------------------------
drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists accounts_updated_at on public.accounts;
create trigger accounts_updated_at before update on public.accounts
  for each row execute function public.set_updated_at();

drop trigger if exists transactions_updated_at on public.transactions;
create trigger transactions_updated_at before update on public.transactions
  for each row execute function public.set_updated_at();

drop trigger if exists budgets_updated_at on public.budgets;
create trigger budgets_updated_at before update on public.budgets
  for each row execute function public.set_updated_at();

drop trigger if exists goals_updated_at on public.savings_goals;
create trigger goals_updated_at before update on public.savings_goals
  for each row execute function public.set_updated_at();

drop trigger if exists recurring_updated_at on public.recurring_transactions;
create trigger recurring_updated_at before update on public.recurring_transactions
  for each row execute function public.set_updated_at();

drop trigger if exists reminders_updated_at on public.financial_reminders;
create trigger reminders_updated_at before update on public.financial_reminders
  for each row execute function public.set_updated_at();

drop trigger if exists notification_preferences_updated_at on public.notification_preferences;
create trigger notification_preferences_updated_at before update on public.notification_preferences
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Validación de propiedad de las referencias
-- ----------------------------------------------------------------------------
create or replace function public.validate_transaction_references()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from accounts where id = new.account_id and user_id = new.user_id) then
    raise exception 'La cuenta de origen no pertenece al usuario';
  end if;
  if new.transfer_account_id is not null
     and not exists (select 1 from accounts where id = new.transfer_account_id and user_id = new.user_id) then
    raise exception 'La cuenta de destino no pertenece al usuario';
  end if;
  if new.category_id is not null
     and not exists (select 1 from categories where id = new.category_id and user_id = new.user_id) then
    raise exception 'La categoría no pertenece al usuario';
  end if;
  if new.recurring_id is not null
     and not exists (select 1 from recurring_transactions where id = new.recurring_id and user_id = new.user_id) then
    raise exception 'El recurrente no pertenece al usuario';
  end if;
  return new;
end;
$$;

drop trigger if exists transactions_validate_references on public.transactions;
create trigger transactions_validate_references
  before insert or update on public.transactions
  for each row execute function public.validate_transaction_references();

create or replace function public.validate_budget_references()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from categories where id = new.category_id and user_id = new.user_id) then
    raise exception 'La categoría no pertenece al usuario';
  end if;
  return new;
end;
$$;

drop trigger if exists budgets_validate_references on public.budgets;
create trigger budgets_validate_references
  before insert or update on public.budgets
  for each row execute function public.validate_budget_references();

create or replace function public.validate_goal_references()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from accounts where id = new.account_id and user_id = new.user_id) then
    raise exception 'La cuenta de ahorro no pertenece al usuario';
  end if;
  return new;
end;
$$;

drop trigger if exists goals_validate_references on public.savings_goals;
create trigger goals_validate_references
  before insert or update on public.savings_goals
  for each row execute function public.validate_goal_references();

create or replace function public.validate_contribution_references()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from savings_goals where id = new.goal_id and user_id = new.user_id) then
    raise exception 'El objetivo no pertenece al usuario';
  end if;
  if not exists (select 1 from accounts where id = new.account_id and user_id = new.user_id) then
    raise exception 'La cuenta de origen no pertenece al usuario';
  end if;
  return new;
end;
$$;

drop trigger if exists contributions_validate_references on public.savings_contributions;
create trigger contributions_validate_references
  before insert or update on public.savings_contributions
  for each row execute function public.validate_contribution_references();

create or replace function public.validate_recurring_references()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from accounts where id = new.account_id and user_id = new.user_id) then
    raise exception 'La cuenta no pertenece al usuario';
  end if;
  if new.category_id is not null
     and not exists (select 1 from categories where id = new.category_id and user_id = new.user_id) then
    raise exception 'La categoría no pertenece al usuario';
  end if;
  return new;
end;
$$;

drop trigger if exists recurring_validate_references on public.recurring_transactions;
create trigger recurring_validate_references
  before insert or update on public.recurring_transactions
  for each row execute function public.validate_recurring_references();

-- ----------------------------------------------------------------------------
-- Aportaciones: se registran como transferencia desde la cuenta de origen
-- hasta la cuenta de ahorro del objetivo. Nunca duplican ingresos/gastos.
-- ----------------------------------------------------------------------------
create or replace function public.handle_savings_contribution()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  goal public.savings_goals%rowtype;
  tx_id uuid;
begin
  select * into goal from public.savings_goals where id = new.goal_id and user_id = new.user_id;
  if goal.id is null then
    raise exception 'El objetivo no existe';
  end if;

  if new.account_id <> goal.account_id then
    insert into public.transactions (
      user_id, account_id, type, amount, concept, category_id,
      transfer_account_id, occurred_on, status, description
    ) values (
      new.user_id,
      new.account_id,
      'transfer',
      new.amount,
      left('Aportación: ' || goal.name, 80),
      null,
      goal.account_id,
      new.contributed_on,
      'completed',
      new.note
    )
    returning id into tx_id;

    update public.savings_contributions set transaction_id = tx_id where id = new.id;
  end if;

  return new;
end;
$$;

drop trigger if exists contributions_create_transfer on public.savings_contributions;
create trigger contributions_create_transfer
  after insert on public.savings_contributions
  for each row execute function public.handle_savings_contribution();

create or replace function public.handle_savings_contribution_delete()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.transaction_id is not null then
    delete from public.transactions where id = old.transaction_id;
  end if;
  return old;
end;
$$;

drop trigger if exists contributions_delete_transfer on public.savings_contributions;
create trigger contributions_delete_transfer
  after delete on public.savings_contributions
  for each row execute function public.handle_savings_contribution_delete();

-- La transferencia de una aportación no se puede editar ni borrar por separado:
-- se gestiona siempre desde la aportación para no desincronizar el objetivo.
create or replace function public.protect_contribution_transfer()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (
    select 1 from public.savings_contributions where transaction_id = old.id
  ) then
    raise exception 'No puedes modificar ni eliminar la transferencia de una aportación. Elimínala desde el objetivo de ahorro.';
  end if;
  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

drop trigger if exists transactions_protect_contribution_transfer on public.transactions;
create trigger transactions_protect_contribution_transfer
  before update or delete on public.transactions
  for each row execute function public.protect_contribution_transfer();

-- ----------------------------------------------------------------------------
-- Recurrentes: siguiente fecha y generación sin duplicados
-- ----------------------------------------------------------------------------
create or replace function public.next_recurring_date(
  p_date date,
  p_frequency public.recurrence_frequency,
  p_interval integer,
  p_unit public.recurrence_unit
)
returns date
language sql
immutable
as $$
  select (
    case p_frequency
      when 'daily' then p_date + make_interval(days => greatest(p_interval, 1))
      when 'weekly' then p_date + make_interval(weeks => greatest(p_interval, 1))
      when 'monthly' then p_date + make_interval(months => greatest(p_interval, 1))
      when 'yearly' then p_date + make_interval(years => greatest(p_interval, 1))
      else p_date + case coalesce(p_unit, 'months')
        when 'days' then make_interval(days => greatest(p_interval, 1))
        when 'weeks' then make_interval(weeks => greatest(p_interval, 1))
        when 'years' then make_interval(years => greatest(p_interval, 1))
        else make_interval(months => greatest(p_interval, 1))
      end
    end
  )::date;
$$;

create or replace function public.generate_recurring_transactions()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.recurring_transactions%rowtype;
  run_date date;
  inserted_count integer := 0;
  affected integer;
  guard integer;
begin
  if auth.uid() is null then
    raise exception 'No hay una sesión activa';
  end if;

  for r in
    select *
    from public.recurring_transactions
    where user_id = auth.uid()
      and is_active
      and auto_create
      and next_run_date <= current_date
    order by next_run_date asc
  loop
    run_date := r.next_run_date;
    guard := 0;

    while run_date <= current_date and guard < 366 loop
      exit when r.end_date is not null and run_date > r.end_date;

      insert into public.transactions (
        user_id, account_id, type, amount, concept, category_id,
        occurred_on, status, recurring_id
      ) values (
        r.user_id, r.account_id, r.type, r.amount, r.concept, r.category_id,
        run_date, 'completed', r.id
      )
      on conflict (recurring_id, occurred_on) do nothing;

      get diagnostics affected = row_count;
      if affected > 0 then
        inserted_count := inserted_count + 1;
      end if;

      run_date := public.next_recurring_date(run_date, r.frequency, r.interval_count, r.interval_unit);
      guard := guard + 1;
    end loop;

    update public.recurring_transactions
    set last_run_date = current_date,
        next_run_date = run_date,
        is_active = case
          when end_date is not null and run_date > end_date then false
          else is_active
        end,
        updated_at = now()
    where id = r.id;
  end loop;

  return inserted_count;
end;
$$;

-- ----------------------------------------------------------------------------
-- Perfil y datos iniciales al registrarse
-- ----------------------------------------------------------------------------
create or replace function public.seed_default_categories(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.categories (user_id, name, kind, icon, color, is_system)
  values
    (p_user_id, 'Alimentación', 'expense', 'utensils', '#F97316', true),
    (p_user_id, 'Transporte', 'expense', 'car', '#60A5FA', true),
    (p_user_id, 'Vivienda', 'expense', 'home', '#A78BFA', true),
    (p_user_id, 'Ocio', 'expense', 'ticket', '#F472B6', true),
    (p_user_id, 'Compras', 'expense', 'shopping-bag', '#FBBF24', true),
    (p_user_id, 'Salud', 'expense', 'heart-pulse', '#F87171', true),
    (p_user_id, 'Educación', 'expense', 'graduation-cap', '#38BDF8', true),
    (p_user_id, 'Suscripciones', 'expense', 'repeat', '#34D399', true),
    (p_user_id, 'Viajes', 'expense', 'plane', '#2DD4A7', true),
    (p_user_id, 'Mascotas', 'expense', 'paw-print', '#FB923C', true),
    (p_user_id, 'Otros gastos', 'expense', 'ellipsis', '#94A3B8', true),
    (p_user_id, 'Nómina', 'income', 'briefcase', '#34D399', true),
    (p_user_id, 'Freelance', 'income', 'laptop', '#60A5FA', true),
    (p_user_id, 'Inversiones', 'income', 'trending-up', '#2DD4A7', true),
    (p_user_id, 'Regalos', 'income', 'gift', '#F472B6', true),
    (p_user_id, 'Otros ingresos', 'income', 'hand-coins', '#94A3B8', true)
  on conflict (user_id, kind, name) do nothing;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), '')
  )
  on conflict (id) do nothing;

  insert into public.notification_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  perform public.seed_default_categories(new.id);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- Vistas (respetan RLS de las tablas base)
-- ----------------------------------------------------------------------------
create or replace view public.account_balances
with (security_invoker = true)
as
select
  a.id,
  a.user_id,
  a.name,
  a.type,
  a.initial_balance,
  a.currency,
  a.color,
  a.icon,
  a.is_archived,
  a.created_at,
  a.updated_at,
  (
    a.initial_balance + coalesce(sum(
      case
        when t.status <> 'completed' then 0
        when t.type = 'income' and t.account_id = a.id then t.amount
        when t.type = 'expense' and t.account_id = a.id then -t.amount
        when t.type = 'transfer' and t.account_id = a.id then -t.amount
        when t.type = 'transfer' and t.transfer_account_id = a.id then t.amount
        else 0
      end
    ), 0)
  )::numeric(14, 2) as balance
from public.accounts a
left join public.transactions t
  on t.user_id = a.user_id
 and (t.account_id = a.id or t.transfer_account_id = a.id)
group by a.id;

create or replace view public.budget_progress
with (security_invoker = true)
as
select
  b.id,
  b.user_id,
  b.category_id,
  b.month,
  b.amount,
  b.created_at,
  b.updated_at,
  c.name as category_name,
  c.color as category_color,
  c.icon as category_icon,
  coalesce(s.spent, 0)::numeric(14, 2) as spent,
  (b.amount - coalesce(s.spent, 0))::numeric(14, 2) as remaining,
  case
    when b.amount > 0 then round((coalesce(s.spent, 0) / b.amount) * 100, 1)
    else 0
  end as percent
from public.budgets b
join public.categories c on c.id = b.category_id
left join lateral (
  select sum(t.amount) as spent
  from public.transactions t
  where t.user_id = b.user_id
    and t.category_id = b.category_id
    and t.type = 'expense'
    and t.status = 'completed'
    and t.occurred_on >= b.month
    and t.occurred_on < (b.month + interval '1 month')::date
) s on true;

create or replace view public.savings_goal_progress
with (security_invoker = true)
as
select
  g.id,
  g.user_id,
  g.name,
  g.target_amount,
  g.account_id,
  g.deadline,
  g.color,
  g.icon,
  g.is_completed,
  g.created_at,
  g.updated_at,
  a.name as account_name,
  coalesce(s.saved, 0)::numeric(14, 2) as saved_amount,
  greatest(g.target_amount - coalesce(s.saved, 0), 0)::numeric(14, 2) as remaining_amount,
  case
    when g.target_amount > 0 then round((coalesce(s.saved, 0) / g.target_amount) * 100, 1)
    else 0
  end as percent
from public.savings_goals g
left join public.accounts a on a.id = g.account_id
left join lateral (
  select sum(c.amount) as saved
  from public.savings_contributions c
  where c.goal_id = g.id
) s on true;

-- ----------------------------------------------------------------------------
-- RLS
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.accounts enable row level security;
alter table public.categories enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets enable row level security;
alter table public.savings_goals enable row level security;
alter table public.savings_contributions enable row level security;
alter table public.recurring_transactions enable row level security;
alter table public.financial_reminders enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.devices enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (id = auth.uid());
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check (id = auth.uid());

do $$
declare
  t text;
begin
  foreach t in array array[
    'accounts', 'categories', 'transactions', 'budgets',
    'savings_goals', 'savings_contributions', 'recurring_transactions',
    'financial_reminders', 'notification_preferences', 'devices'
  ] loop
    execute format('drop policy if exists "%s_select_own" on public.%I', t, t);
    execute format('drop policy if exists "%s_insert_own" on public.%I', t, t);
    execute format('drop policy if exists "%s_update_own" on public.%I', t, t);
    execute format('drop policy if exists "%s_delete_own" on public.%I', t, t);
    execute format('create policy "%s_select_own" on public.%I for select using (auth.uid() = user_id)', t, t);
    execute format('create policy "%s_insert_own" on public.%I for insert with check (auth.uid() = user_id)', t, t);
    execute format('create policy "%s_update_own" on public.%I for update using (auth.uid() = user_id) with check (auth.uid() = user_id)', t, t);
    execute format('create policy "%s_delete_own" on public.%I for delete using (auth.uid() = user_id)', t, t);
  end loop;
end $$;

-- ----------------------------------------------------------------------------
-- Permisos
-- ----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select on public.account_balances to authenticated;
grant select on public.budget_progress to authenticated;
grant select on public.savings_goal_progress to authenticated;

revoke all on function public.generate_recurring_transactions() from public;
grant execute on function public.generate_recurring_transactions() to authenticated;

revoke all on function public.seed_default_categories(uuid) from public;
revoke all on function public.handle_new_user() from public;
revoke all on function public.handle_savings_contribution() from public;
revoke all on function public.handle_savings_contribution_delete() from public;
revoke all on function public.protect_contribution_transfer() from public;
revoke all on function public.validate_transaction_references() from public;
revoke all on function public.validate_budget_references() from public;
revoke all on function public.validate_goal_references() from public;
revoke all on function public.validate_contribution_references() from public;
revoke all on function public.validate_recurring_references() from public;

-- ----------------------------------------------------------------------------
-- Realtime
-- ----------------------------------------------------------------------------
do $$
declare
  t text;
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach t in array array[
      'accounts', 'categories', 'transactions', 'budgets', 'savings_goals',
      'savings_contributions', 'recurring_transactions', 'financial_reminders',
      'notification_preferences'
    ] loop
      if not exists (
        select 1 from pg_publication_tables
        where pubname = 'supabase_realtime'
          and schemaname = 'public'
          and tablename = t
      ) then
        execute format('alter publication supabase_realtime add table public.%I', t);
      end if;
    end loop;
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- Backfill para usuarios que ya existieran antes de aplicar esta migración
-- ----------------------------------------------------------------------------
do $$
declare
  u record;
begin
  for u in select id, email, raw_user_meta_data from auth.users loop
    insert into public.profiles (id, email, full_name)
    values (
      u.id,
      coalesce(u.email, ''),
      nullif(trim(coalesce(u.raw_user_meta_data ->> 'full_name', '')), '')
    )
    on conflict (id) do nothing;

    insert into public.notification_preferences (user_id)
    values (u.id)
    on conflict (user_id) do nothing;

    perform public.seed_default_categories(u.id);
  end loop;
end $$;
