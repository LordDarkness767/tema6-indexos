# Desplegar la web en Vercel

La web se genera con Expo Router en modo `single` (SPA) y se publica como archivos estáticos.

## 1. Subir el repositorio

El proyecto ya incluye `vercel.json`:

```json
{
  "buildCommand": "npm run export:web",
  "outputDirectory": "dist",
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

La regla de rewrite permite que rutas como `/login` o `/goals/123` funcionen al recargar. Vercel sirve primero los archivos estáticos y solo aplica el rewrite cuando no existe el archivo.

## 2. Importar en Vercel

1. Entra en <https://vercel.com/new> e importa el repositorio de GitHub.
2. Framework preset: **Other**.
3. Build command: `npm run export:web`.
4. Output directory: `dist`.
5. En **Environment Variables** añade:
   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY`
   - `EXPO_PUBLIC_APP_URL` = `https://tu-dominio.vercel.app`
6. Pulsa **Deploy**.

## 3. Después del primer despliegue

1. Copia el dominio final (`https://<proyecto>.vercel.app`).
2. En Supabase → **Authentication → URL Configuration**:
   - Site URL: `https://<proyecto>.vercel.app`
   - Redirect URL: `https://<proyecto>.vercel.app/auth/callback`
3. Vuelve a desplegar si cambiaste `EXPO_PUBLIC_APP_URL` (las variables `EXPO_PUBLIC_*` se incrustan en el build).

## 4. Comprobaciones

- `/login` y `/register` cargan directamente.
- Al recargar `/stats` o `/goals/<id>` no aparece 404.
- El registro envía el correo y el enlace vuelve a `/auth/callback`.
- Los datos creados en la web aparecen en el móvil (Realtime).
- La consola del navegador no muestra errores de CORS ni de clave anon.

## 5. Dominio propio

En **Settings → Domains** añade tu dominio y actualiza en Supabase la Site URL y la Redirect URL con ese dominio. Cambia también `EXPO_PUBLIC_APP_URL` en Vercel y redespliega.

## 6. Solución de problemas

| Problema | Solución |
| --- | --- |
| 404 al recargar una ruta | Falta `vercel.json` o el rewrite no se aplicó. |
| `supabaseUrl is required` | Variables no definidas en Vercel o build antiguo. |
| El enlace del correo va a localhost | `EXPO_PUBLIC_APP_URL` o Site URL siguen apuntando a localhost. |
| La web funciona pero no sincroniza | Realtime no está activo en Supabase (ver [SUPABASE.md](SUPABASE.md)). |
