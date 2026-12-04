# Verificación funcional

Checklist para comprobar la app contra un proyecto Supabase real. Marca cada punto después de probarlo en web y en Android.

## Automática

```bash
npm run typecheck
npm test
npm run export:web
```

- [x] TypeScript sin errores.
- [x] 16 tests de dinero, fechas y estadísticas.
- [x] Export web en `dist/`.

## 1. Autenticación

- [ ] Registro con nombre, correo y contraseña.
- [ ] Correo de confirmación (si está activo) vuelve a `/auth/callback`.
- [ ] Login con credenciales correctas.
- [ ] Login con contraseña incorrecta muestra error en español.
- [ ] Recuperación de contraseña envía el correo.
- [ ] El enlace de recuperación permite establecer una contraseña nueva.
- [ ] Cerrar sesión y volver a abrir mantiene la sesión cerrada.
- [ ] Al reiniciar la app con sesión activa no se pide login.
- [ ] Cada usuario ve solo su perfil y sus datos.

## 2. Cuentas

- [ ] Crear cuenta de banco, efectivo, ahorro y tarjeta.
- [ ] El saldo inicial aparece en el dashboard.
- [ ] Crear ingreso: sube el saldo de la cuenta y el patrimonio.
- [ ] Crear gasto: baja el saldo de la cuenta y el patrimonio.
- [ ] Transferencia entre cuentas: los saldos cambian, el patrimonio total no.
- [ ] Editar y eliminar cuenta (con movimientos asociados debe impedirse o avisar).
- [ ] Historial de la cuenta muestra solo sus movimientos.

## 3. Movimientos y categorías

- [ ] Crear ingreso y gasto con importe, concepto, categoría, cuenta, fecha, descripción y estado.
- [ ] Editar un movimiento recalcula saldos.
- [ ] Eliminar un movimiento recalcula saldos.
- [ ] Buscador por concepto.
- [ ] Filtros por tipo, cuenta, categoría y fechas.
- [ ] Crear categoría personalizada de gasto y de ingreso.
- [ ] Editar categoría; los movimientos existentes muestran el nuevo nombre.
- [ ] Eliminar categoría personalizada; los movimientos quedan “Sin categoría”.
- [ ] Las categorías predeterminadas no se eliminan.

## 4. Presupuestos

- [ ] Crear presupuesto mensual por categoría.
- [ ] El gastado suma solo gastos completados del mes y la categoría.
- [ ] Restante y porcentaje coinciden con el cálculo manual.
- [ ] Al superar el 100 % aparece el indicador de exceso.
- [ ] Cambiar de mes muestra los presupuestos de ese mes.
- [ ] Editar y eliminar presupuesto.

## 5. Objetivos de ahorro

- [ ] Crear objetivo con importe, cuenta de ahorro, fecha límite, color e icono.
- [ ] Aportar desde otra cuenta crea una transferencia y sube el ahorrado.
- [ ] La aportación **no** aumenta ingresos ni disminuye el patrimonio total.
- [ ] Eliminar la aportación elimina la transferencia y recalcula el objetivo.
- [ ] El porcentaje y el restante coinciden con el cálculo manual.
- [ ] Marcar como completado y reabrir.
- [ ] Eliminar objetivo elimina aportaciones y transferencias asociadas.

## 6. Recurrentes

- [ ] Crear recurrente diario, semanal, mensual, anual y personalizado.
- [ ] Pausar y reactivar.
- [ ] “Generar ahora” crea los movimientos pendientes.
- [ ] Volver a generar no duplica movimientos de la misma fecha.
- [ ] La fecha del próximo movimiento avanza según la frecuencia.
- [ ] Editar importe, concepto, cuenta, categoría, frecuencia y fecha.
- [ ] Desactivar “Crear automáticamente” evita generar movimientos.

## 7. Estadísticas

- [ ] Periodos 7d, 1m, 3m, 6m, 1 año y personalizado.
- [ ] Ingresos, gastos, balance y tasa de ahorro correctos.
- [ ] Evolución mensual y comparativa de barras.
- [ ] Gastos e ingresos por categoría con porcentajes.
- [ ] Medias mensuales y número de movimientos.
- [ ] Las transferencias no aparecen como ingreso ni gasto.

## 8. Calendario y notificaciones

- [ ] Crear recordatorio con fecha, hora, importe y notas.
- [ ] Aparece en el día correcto del calendario.
- [ ] Marcar como hecho y reabrir.
- [ ] Eliminar recordatorio cancela la notificación programada.
- [ ] La notificación local llega a la hora indicada en un dispositivo físico.
- [ ] Las previsiones de recurrentes aparecen en los días correspondientes.
- [ ] Ajustes → “Activar en este dispositivo” registra el token en `devices`.
- [ ] Las preferencias de notificación persisten.

## 9. Sincronización en tiempo real

- [ ] Abrir la web y el móvil con el mismo usuario.
- [ ] Crear un movimiento en el móvil y verlo en la web sin recargar.
- [ ] Editar un presupuesto en la web y verlo en el móvil.
- [ ] Crear una aportación y ver el objetivo actualizado en ambos.

## 10. Diseño y responsive

- [ ] Sidebar en escritorio.
- [ ] Navegación inferior en móvil.
- [ ] Modo sistema, claro y oscuro.
- [ ] El tema persiste al reiniciar.
- [ ] Formularios utilizables con teclado y pantalla pequeña.
- [ ] Gráficos legibles en ambos tamaños.
- [ ] Textos en español y moneda en EUR.

## 11. Seguridad

- [ ] Un usuario no puede leer datos de otro cambiando el `user_id` en una petición.
- [ ] La `anon key` es la única clave en el cliente.
- [ ] No hay `service_role` en el repositorio ni en `.env`.
- [ ] Las políticas RLS están activas en todas las tablas.

## Registro de resultados

| Fecha | Módulo | Resultado | Notas |
| --- | --- | --- | --- |
|  |  |  |  |

## Pendiente de infraestructura

- Conectar el proyecto Supabase y aplicar `supabase/migrations/202612040001_init.sql`.
- Definir `EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
- Ejecutar `eas init` para obtener `extra.eas.projectId` y compilar el APK.
- Desplegar la web en Vercel y añadir el dominio a las Redirect URLs de Supabase.
