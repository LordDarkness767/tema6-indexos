# Configurar Supabase

Finance Manager usa Supabase para autenticación, base de datos PostgreSQL y Realtime. Todo el esquema, las políticas RLS, las vistas y los triggers están en un único archivo:

```
supabase/migrations/202612040001_init.sql
```

## 1. Crear el proyecto

1. Entra en <https://supabase.com/dashboard> y crea un proyecto nuevo.
2. Elige una región europea (por ejemplo, `eu-west-1`) y guarda la contraseña de la base de datos.
3. Espera a que termine el aprovisionamiento.

## 2. Aplicar la migración

### Opción A · SQL Editor (recomendada si no tienes la CLI)

1. Abre **SQL Editor → New query**.
2. Copia todo el contenido de `supabase/migrations/202612040001_init.sql`.
3. Pega y pulsa **Run**. El script es idempotente: puedes volver a ejecutarlo sin duplicar datos.
4. Revisa que no haya errores. Al final deben existir las tablas `profiles`, `accounts`, `categories`, `transactions`, `budgets`, `savings_goals`, `savings_contributions`, `recurring_transactions`, `financial_reminders`, `notification_preferences` y `devices`.

### Opción B · Supabase CLI

```bash
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase db push
```

## 3. Copiar las credenciales

En **Project Settings → API** copia:

- **Project URL** → `EXPO_PUBLIC_SUPABASE_URL`
- **anon public key** → `EXPO_PUBLIC_SUPABASE_ANON_KEY`

Crea el archivo `.env` en la raíz:

```env
EXPO_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
EXPO_PUBLIC_APP_URL=http://localhost:8081
```

> La `service_role` key **nunca** debe ir en la app ni en variables `EXPO_PUBLIC_*`.

Reinicia Metro después de cambiar `.env`:

```bash
npm start -- --clear
```

## 4. Autenticación

En **Authentication → URL Configuration**:

- **Site URL**: `https://tu-dominio.vercel.app` (o `http://localhost:8081` mientras desarrollas).
- **Redirect URLs**:
  - `http://localhost:8081/auth/callback`
  - `https://tu-dominio.vercel.app/auth/callback`
  - `financemanager://auth/callback`
  - `exp://*/--/auth/callback` (solo desarrollo con Expo Go)

En **Authentication → Providers → Email**:

- Activa **Email**.
- Para probar rápido puedes desactivar **Confirm email**. En producción se recomienda activarlo y configurar SMTP propio en **Authentication → Emails**.
- La recuperación de contraseña usa la plantilla **Reset password**; no cambies `{{ .ConfirmationURL }}`.

El registro guarda `full_name` en `raw_user_meta_data`; el trigger `handle_new_user` crea el perfil, las preferencias de notificación y las categorías por defecto.

## 5. Qué crea la migración

- Enums: `account_type`, `transaction_type`, `transaction_status`, `category_kind`, `recurrence_frequency`, `recurrence_unit`, `theme_preference`.
- Tablas con claves foráneas, `CHECK` e índices.
- `updated_at` automático en las tablas que lo necesitan.
- Validación de propiedad de cuentas, categorías, objetivos y recurrentes.
- Trigger de aportaciones: crea una transferencia desde la cuenta de origen a la cuenta de ahorro y la elimina si se borra la aportación. La transferencia queda protegida: no se puede editar ni borrar por separado para no desincronizar el objetivo.
- `generate_recurring_transactions()`: genera movimientos pendientes sin duplicados usando el índice único `(recurring_id, occurred_on)`.
- Vistas `account_balances`, `budget_progress` y `savings_goal_progress` con `security_invoker = true` (respetan RLS).
- RLS activo en todas las tablas: cada fila solo es visible para su `user_id`.
- Publicación Realtime para las tablas principales.
- Backfill para usuarios que ya existieran antes de aplicar la migración.

## 6. Realtime

La migración añade las tablas a la publicación `supabase_realtime`. Comprueba en **Database → Replication** que aparecen `transactions`, `accounts`, `budgets`, `savings_goals`, `savings_contributions`, `recurring_transactions`, `financial_reminders`, `categories` y `notification_preferences`.

La app se suscribe a los cambios e invalida la caché de TanStack Query, de modo que web y móvil se actualizan sin recargar.

## 7. Verificación rápida en SQL

```sql
-- Debe devolver 11 tablas
select table_name
from information_schema.tables
where table_schema = 'public'
order by table_name;

-- Debe devolver 11 tablas con RLS activo
select relname, relrowsecurity
from pg_class
where relnamespace = 'public'::regnamespace and relkind = 'r';

-- Categorías creadas al registrarte (16)
select kind, count(*) from public.categories group by kind;

-- Saldo reconstruido por cuenta
select name, initial_balance, balance from public.account_balances;
```

## 8. Prueba de aislamiento (RLS)

1. Registra el usuario A y crea una cuenta y un movimiento.
2. Cierra sesión, registra el usuario B.
3. El usuario B no debe ver ninguna cuenta, movimiento ni presupuesto del usuario A.
4. Desde el SQL Editor (rol `postgres`) puedes comprobar que ambas filas existen; desde la app cada usuario solo ve las suyas.

## 9. Problemas habituales

| Síntoma | Causa / solución |
| --- | --- |
| La app muestra “Falta configurar Supabase” | `.env` ausente, valores de ejemplo o Metro sin reiniciar. |
| `new row violates row-level security policy` | El `user_id` insertado no coincide con `auth.uid()` o falta la sesión. |
| El correo de confirmación abre una página en blanco | Falta la URL `/auth/callback` en Redirect URLs. |
| No llegan notificaciones push | Falta `extra.eas.projectId` (ver [EAS](EAS.md)) o el dispositivo es un emulador. |
| Realtime no actualiza | La tabla no está en la publicación o RLS impide la lectura. |

Cuando tengas la URL y la `anon key`, guárdalas en `.env` y ejecuta `npm run typecheck && npm test && npm run export:web`.
