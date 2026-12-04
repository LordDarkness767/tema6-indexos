# Finance Manager

Aplicación de finanzas personales con una única base de código **Expo / React Native** para **Android y web**, backend en **Supabase** y persistencia real. Interfaz en español, moneda **EUR** y arquitectura multi-moneda.

## Funcionalidad

- **Autenticación**: registro, inicio y cierre de sesión, recuperación de contraseña, sesión persistente y perfil privado.
- **Dashboard**: saldo total, ingresos, gastos, balance, ahorro, tasa de ahorro, gastos pendientes, evolución mensual, presupuestos, objetivos, últimos movimientos y cuentas.
- **Movimientos**: ingresos, gastos y transferencias con importe, concepto, categoría, cuenta, fecha, descripción y estado; búsqueda, filtros y CRUD.
- **Categorías**: predeterminadas y personalizadas, con icono y color.
- **Cuentas**: banco, efectivo, ahorro, tarjeta, inversión y otras; saldo inicial y calculado, historial y transferencias neutras para el patrimonio.
- **Presupuestos**: límites mensuales por categoría con gastado, restante, porcentaje y alertas de exceso.
- **Objetivos de ahorro**: aportaciones con transferencia automática, progreso y fecha límite.
- **Recurrentes**: frecuencia diaria, semanal, mensual, anual o personalizada; generación automática sin duplicados.
- **Estadísticas**: periodos 7d/1m/3m/6m/1 año/personalizado, evolución, categorías, medias y comparativas.
- **Calendario**: recordatorios, notificaciones locales programadas y previsiones de recurrentes.
- **Tiempo real**: sincronización web ↔ móvil mediante Supabase Realtime.
- **Diseño**: modo claro/oscuro/sistema, sidebar en escritorio, navegación inferior en móvil y gráficos SVG propios.

## Stack

| Capa | Tecnología |
| --- | --- |
| App | Expo SDK 58, React Native 0.88, Expo Router, React Native Web, TypeScript |
| Datos | Supabase (PostgreSQL, Auth, Realtime) |
| Estado servidor | TanStack Query |
| Formularios | React Hook Form + Zod |
| Estado UI | Zustand |
| Gráficos | react-native-svg |
| Notificaciones | Expo Notifications + Expo Push |
| Despliegue | Vercel (web) + EAS Build (Android) |

## Puesta en marcha

```bash
npm install
cp .env.example .env   # en Windows: copy .env.example .env
npm start
```

Rellena `.env` con la URL y la `anon key` de tu proyecto Supabase y aplica la migración de `supabase/migrations/202612040001_init.sql` (ver [docs/SUPABASE.md](docs/SUPABASE.md)).

```bash
npm run web        # web en http://localhost:8081
npm run android    # Android
npm run typecheck  # TypeScript
npm test           # Vitest
npm run export:web # build estático en dist/
```

## Estructura

```
src/
  app/                 Rutas de Expo Router (auth y app)
  components/          UI base, layout, gráficos y tarjetas
  features/            Auth, finanzas, objetivos, recurrentes, calendario y notificaciones
  hooks/use-finance.ts Consultas, mutaciones y cálculos
  lib/                 Dinero, fechas, estadísticas, validaciones, Supabase
  theme/               Tokens y proveedor de tema
  types/               Tipos del dominio
supabase/migrations/   Esquema SQL completo, RLS, vistas y triggers
docs/                  Guías de Supabase, Vercel, EAS y verificación
scripts/               Generación de iconos
```

## Reglas de negocio

- Los importes se guardan como `NUMERIC(14,2)` y se calculan en céntimos; nunca `FLOAT`.
- Los ingresos suman, los gastos restan y las transferencias no alteran el patrimonio total.
- Las aportaciones a objetivos se registran como transferencia desde la cuenta de origen a la cuenta de ahorro del objetivo, sin duplicar ingresos ni gastos.
- Los saldos se reconstruyen a partir del saldo inicial y los movimientos completados.
- Los recurrentes usan un índice único `(recurring_id, occurred_on)` para evitar duplicados.
- Todas las tablas tienen RLS: cada usuario solo accede a sus propios datos.

## Documentación

- [Supabase](docs/SUPABASE.md): proyecto, migración, auth, RLS, Realtime y verificación.
- [Vercel](docs/VERCEL.md): despliegue de la web.
- [EAS Build](docs/EAS.md): APK/AAB para Android y notificaciones push.
- [Verificación](docs/VERIFICACION.md): checklist funcional y pruebas.

## Estado

La app compila (`typecheck`, tests y export web). Para completar la verificación end-to-end hace falta conectar un proyecto Supabase real y aplicar la migración.
