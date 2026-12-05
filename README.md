# TikTok Downloader

Web estática para descargar **vídeos públicos de TikTok** en MP4: en HD, sin marca de agua o con la marca de agua original.

**Demo:** <https://lorddarkness767.github.io/tema6-indexos/>

> **Uso responsable:** descarga únicamente contenido propio o para el que tengas permiso expreso del autor. Esta herramienta no descarga historias, contenido privado ni vídeos eliminados, y no está afiliada a TikTok.

## Qué hace

- Acepta enlaces completos (`tiktok.com/@usuario/video/...`) y cortos (`vm.tiktok.com`, `vt.tiktok.com`, `tiktok.com/t/...`).
- Extrae el enlace aunque lo pegues dentro de un texto compartido.
- Muestra miniatura, autor, descripción, duración y estadísticas del vídeo.
- Permite reproducir una vista previa antes de descargar.
- Descarga en **HD**, **estándar** o **con marca de agua**, con barra de progreso y opción de cancelar.
- Guarda un historial local con las últimas búsquedas.
- Funciona en móvil y escritorio, sin registro y sin instalar nada.
- Es 100 % estática: HTML, CSS y JavaScript, sin backend propio ni proceso de build.

## Cómo se usa

1. Abre la [demo](https://lorddarkness767.github.io/tema6-indexos/).
2. Pega el enlace de un vídeo público de TikTok.
3. Pulsa **Buscar vídeo**.
4. Elige la calidad y espera a que empiece la descarga.

El botón **Probar con un ejemplo** carga un vídeo público de demostración. También puedes compartir una búsqueda con `?url=...` en la dirección.

## Cómo funciona

El navegador consulta la API pública de [TikWM](https://tikwm.com/) con la URL del vídeo. TikWM devuelve los metadatos y las URLs del MP4 (HD, estándar y con marca de agua). La descarga se hace en el propio navegador con `fetch` + `Blob`, así que el archivo no pasa por ningún servidor nuestro.

TikWM es un servicio de terceros: la URL que pegas se envía a sus servidores. Si prefieres no depender de él, cambia la constante `API_BASE` de `app.js` por tu propia API compatible.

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
├── index.html      # Interfaz
├── styles.css      # Estilos y diseño responsive
├── app.js          # Búsqueda, vista previa, descargas e historial
├── favicon.svg     # Icono
├── .nojekyll       # Publicación directa en GitHub Pages
└── README.md
```

## Limitaciones

- Solo vídeos públicos. No descarga historias, directos, contenido privado ni carruseles de fotos.
- Depende de TikTok y de TikWM: si cambian sus protecciones o la API no responde, la herramienta puede dejar de funcionar temporalmente.
- Los enlaces de descarga caducan; descarga el vídeo en el momento.
- Algunos vídeos no tienen versión HD o sin marca de agua.
- El historial se guarda solo en el `localStorage` de tu navegador.
- En algunos navegadores de iOS, el MP4 puede abrirse en una pestaña nueva en lugar de guardarse directamente.
- Respeta los límites de uso de la API y no la utilices para descargas masivas.

## Aviso legal

Esta herramienta se ofrece únicamente para descargar vídeos públicos propios o con autorización del autor. El usuario es responsable de cumplir los derechos de autor, los derechos de imagen y los Términos de Servicio de TikTok. No se ofrece ninguna garantía y el servicio puede cambiar o dejar de estar disponible sin aviso.

## Historial del repositorio

Este proyecto sustituye a la app **Finance Manager** (commit `2c8a715`) y a la web de estudio anterior (etiqueta `estudio-t5-t6-final`). Ambos quedan conservados en el historial de Git y en las etiquetas del repositorio.
