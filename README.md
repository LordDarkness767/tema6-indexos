# TikTok Downloader

Web estática para descargar **vídeos públicos de TikTok** en MP4: en HD, sin marca de agua o con la marca de agua original. Incluye además una página para consultar las últimas publicaciones públicas de un perfil y ver si hay novedades.

**Demo:** <https://lorddarkness767.github.io/tema6-indexos/>

> **Uso responsable:** descarga únicamente contenido propio o para el que tengas permiso expreso del autor. Esta herramienta no descarga historias, contenido privado ni vídeos eliminados, y no está afiliada a TikTok.

## Qué hace

- Acepta enlaces completos (`tiktok.com/@usuario/video/...`) y cortos (`vm.tiktok.com`, `vt.tiktok.com`, `tiktok.com/t/...`).
- Extrae el enlace aunque lo pegues dentro de un texto compartido.
- Muestra miniatura, autor, descripción, duración y estadísticas del vídeo.
- Permite reproducir una vista previa antes de descargar.
- Descarga en **HD**, **estándar** o **con marca de agua**, con barra de progreso y opción de cancelar.
- Guarda un historial local con las últimas búsquedas.
- Permite consultar perfiles públicos y ver sus últimas publicaciones.
- Compara la última consulta con la anterior y avisa de publicaciones nuevas.
- Funciona en móvil y escritorio, sin registro y sin instalar nada.
- Es 100 % estática: HTML, CSS y JavaScript, sin backend propio ni proceso de build.

## Cómo se usa

1. Abre la [demo](https://lorddarkness767.github.io/tema6-indexos/).
2. Pega el enlace de un vídeo público de TikTok.
3. Pulsa **Buscar vídeo**.
4. Elige la calidad y espera a que empiece la descarga.

El botón **Probar con un ejemplo** carga un vídeo público de demostración. También puedes compartir una búsqueda con `?url=...` en la dirección.

## Consultar un perfil

1. Abre la página de [perfiles](https://lorddarkness767.github.io/tema6-indexos/perfiles.html).
2. Escribe un usuario (`@ivetparera`) o pega la URL de su perfil.
3. Pulsa **Consultar perfil**.

La página muestra la foto, la biografía, las estadísticas y las 10 publicaciones públicas más recientes. La primera consulta guarda una referencia en el `localStorage`; las siguientes indican si hay publicaciones nuevas desde la última vez. Puedes compartir la consulta con `?user=...` en la dirección.

No hay vigilancia automática ni notificaciones: la comprobación solo se ejecuta cuando tú la pides.

## Cómo funciona

El navegador consulta la API pública de [TikWM](https://tikwm.com/) con la URL del vídeo. TikWM devuelve los metadatos y las URLs del MP4 (HD, estándar y con marca de agua). La descarga se hace en el propio navegador con `fetch` + `Blob`, así que el archivo no pasa por ningún servidor nuestro.

Para los perfiles, el navegador pide a [Jina Reader](https://r.jina.ai/) la versión HTML del embed público de TikTok. De esa respuesta se leen los datos públicos del perfil y su lista de publicaciones. La comparación de novedades se hace en tu navegador con `localStorage`; no se envía a ningún servidor nuestro.

TikWM y Jina Reader son servicios de terceros: las URLs que consultas se envían a sus servidores. Si prefieres no depender de ellos, cambia las constantes `API_BASE` de `app.js` y `perfiles.js` por tu propia API compatible.

## Desarrollo local

No hace falta instalar dependencias. Sirve la carpeta con cualquier servidor estático:

```bash
npx serve .
```

O, si tienes Python:

```bash
python -m http.server 4173
```

Después abre <http://localhost:4173>. No uses `file://` para probar el botón de pegar: el portapapeles necesita un contexto seguro o `localhost`.

## Despliegue

El repositorio ya está configurado con **GitHub Pages** desde la rama `main` y la carpeta raíz. Cada push a `main` publica la web automáticamente, sin build. El archivo `.nojekyll` evita que GitHub procese el sitio con Jekyll.

## Estructura

```text
.
├── index.html      # Descargador de vídeos
├── perfiles.html   # Consulta de perfiles públicos
├── styles.css      # Estilos y diseño responsive
├── app.js          # Búsqueda, vista previa, descargas e historial
├── perfiles.js     # Perfiles, novedades y descargas desde el perfil
├── favicon.svg     # Icono
├── .nojekyll       # Publicación directa en GitHub Pages
└── README.md
```

## Limitaciones

- Solo contenido público. No descarga historias, directos, contenido privado ni carruseles de fotos (en los perfiles, los carruseles se abren en TikTok).
- La página de perfiles muestra como máximo las 10 publicaciones públicas más recientes que expone TikTok, no el historial completo.
- Las cuentas privadas no muestran publicaciones.
- No hay monitorización en segundo plano ni notificaciones: cada comprobación es manual.
- Depende de TikTok, TikWM y Jina Reader: si cambian sus protecciones o los servicios no responden, la herramienta puede dejar de funcionar temporalmente.
- Jina Reader limita las consultas sin clave. Si se supera el límite, espera un minuto antes de volver a consultar.
- Los enlaces de descarga caducan; descarga el vídeo en el momento.
- Algunos vídeos no tienen versión HD o sin marca de agua.
- El historial se guarda solo en el `localStorage` de tu navegador.
- En algunos navegadores de iOS, el MP4 puede abrirse en una pestaña nueva en lugar de guardarse directamente.
- Respeta los límites de uso de la API y no la utilices para descargas masivas.

## Aviso legal

Esta herramienta se ofrece únicamente para descargar vídeos públicos propios o con autorización del autor. La consulta de perfiles se limita a datos públicos y no realiza seguimiento automatizado de cuentas. El usuario es responsable de cumplir los derechos de autor, los derechos de imagen y los Términos de Servicio de TikTok. No se ofrece ninguna garantía y el servicio puede cambiar o dejar de estar disponible sin aviso.

## Historial del repositorio

Este proyecto sustituye a la app **Finance Manager** (commit `2c8a715`) y a la web de estudio anterior (etiqueta `estudio-t5-t6-final`). Ambos quedan conservados en el historial de Git y en las etiquetas del repositorio.
