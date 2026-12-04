# Compilar Android con EAS

El proyecto incluye `eas.json` con tres perfiles:

- `development`: development client.
- `preview`: APK instalable directamente.
- `production`: AAB para Google Play.

## 1. Iniciar sesión y vincular el proyecto

```bash
eas login
eas init
```

`eas init` crea el proyecto en Expo y añade `extra.eas.projectId` a `app.json`. Ese identificador es obligatorio para obtener el token de Expo Push.

> Si no quieres publicar en Expo, puedes crear el proyecto manualmente en <https://expo.dev> y copiar el `projectId` en `app.json`:
>
> ```json
> "extra": { "eas": { "projectId": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" } }
> ```

## 2. Variables de entorno

Las variables `EXPO_PUBLIC_*` deben existir también en el build. Con EAS:

```bash
eas env:create --name EXPO_PUBLIC_SUPABASE_URL --value "https://..." --environment preview --visibility plaintext
eas env:create --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "eyJ..." --environment preview --visibility sensitive
eas env:create --name EXPO_PUBLIC_APP_URL --value "https://tu-dominio.vercel.app" --environment preview --visibility plaintext
```

Repite con `--environment production` para el perfil de producción. También puedes usar un archivo `.env` local: EAS lo lee al compilar si no está en `.gitignore`. La opción recomendada son las variables de entorno de EAS.

## 3. Generar el APK de prueba

```bash
eas build --platform android --profile preview
```

Al terminar, EAS muestra un enlace de descarga. Instala el APK en el móvil (activa “Instalar apps desconocidas” si hace falta).

## 4. Generar el AAB de producción

```bash
eas build --platform android --profile production
eas submit --platform android --profile production
```

Para publicar en Google Play necesitas una cuenta de desarrollador y el primer envío manual del AAB.

## 5. Notificaciones push

1. Comprueba que `app.json` tiene `extra.eas.projectId`.
2. En Android, EAS necesita credenciales FCM v1:
   ```bash
   eas credentials
   ```
   Sube el archivo de cuenta de servicio de Firebase (FCM v1).
3. En la app, entra en **Ajustes → Activar en este dispositivo**.
4. Acepta el permiso de notificaciones.
5. El token se guarda en la tabla `devices` con `user_id`, `expo_push_token`, plataforma y última conexión.

Los recordatorios del calendario se programan localmente en el dispositivo con Expo Notifications. El registro de tokens deja preparada la infraestructura para enviar push desde una Edge Function o desde el servidor.

> Los emuladores no reciben push reales. Usa un dispositivo físico con Google Play Services.

## 6. Firma

EAS gestiona la keystore automáticamente. Para conservarla:

```bash
eas credentials
```

Descarga y guarda la keystore en un lugar seguro. Si la pierdes, no podrás actualizar la app publicada con la misma identidad.

## 7. Comprobaciones en el móvil

- Login, registro y recuperación de contraseña.
- Deep link `financemanager://auth/callback`.
- Crear movimiento en el móvil y verlo en la web (Realtime).
- Transferencia entre cuentas: el patrimonio total no cambia.
- Aportación a objetivo: aparece la transferencia y el saldo del objetivo sube.
- Recurrente: se genera una sola vez por fecha.
- Recordatorio: llega la notificación a la hora indicada.
- Modo oscuro/claro y persistencia al reiniciar.
