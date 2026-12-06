(() => {
  "use strict";

  // Proxies públicos que añaden cabeceras CORS. Se prueban en orden y se usa el
  // primero que responda con contenido; si todos fallan, la página muestra un
  // aviso claro en lugar de un error de consola sin explicación.
  const PROXIES = [
    (url) => "https://api.allorigins.win/raw?url=" + encodeURIComponent(url),
    (url) => "https://api.codetabs.com/v1/proxy?quest=" + encodeURIComponent(url),
    (url) => "https://cors.eu.org/" + url,
    (url) => "https://api.cors.lol/?url=" + encodeURIComponent(url)
  ];

  function decodeEscapes(value) {
    return String(value || "")
      .replace(/\\u002F/gi, "/")
      .replace(/\\u0026/gi, "&")
      .replace(/\\\//g, "/")
      .replace(/&amp;/g, "&")
      .trim();
  }

  async function fetchWithTimeout(url, timeoutMs = 15000, options = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, { ...options, signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  }

  async function isReachable(url, timeoutMs = 8000) {
    try {
      const res = await fetchWithTimeout(url, timeoutMs, { method: "HEAD" });
      return res.ok;
    } catch (_) {
      return false;
    }
  }

  // Jina Reader devuelve una versión en Markdown de la página y permite CORS.
  // Es la vía más fiable para leer perfiles y publicaciones de Instagram/TikTok.
  async function fetchJinaText(url, timeoutMs = 25000) {
    const res = await fetchWithTimeout("https://r.jina.ai/" + url, timeoutMs);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const text = await res.text();
    if (!text || text.length < 20) throw new Error("Respuesta vacía");
    return text;
  }

  async function fetchTextWithProxies(url, timeoutMs = 12000) {
    const errors = [];
    for (const build of PROXIES) {
      try {
        const res = await fetchWithTimeout(build(url), timeoutMs);
        if (!res.ok) {
          errors.push("HTTP " + res.status);
          continue;
        }
        const text = await res.text();
        if (text && text.length > 100) return text;
        errors.push("respuesta vacía");
      } catch (err) {
        errors.push(err && err.name ? err.name : String(err));
      }
    }
    throw new Error("Los proxies no respondieron (" + errors.join(", ") + ")");
  }

  // Extrae la primera imagen de un Markdown. `matcher` recibe el texto alternativo.
  function firstImageFromMarkdown(markdown, matcher) {
    const re = /!\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)/g;
    let match;
    while ((match = re.exec(markdown))) {
      if (!matcher || matcher(match[1])) return decodeEscapes(match[2]);
    }
    return null;
  }

  function loadImage(url, timeoutMs = 15000) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const timer = setTimeout(() => {
        img.src = "";
        reject(new Error("Tiempo de espera al cargar la imagen"));
      }, timeoutMs);
      img.onload = () => {
        clearTimeout(timer);
        resolve(url);
      };
      img.onerror = () => {
        clearTimeout(timer);
        reject(new Error("No se pudo cargar la imagen"));
      };
      img.referrerPolicy = "no-referrer";
      img.src = url;
    });
  }

  async function firstWorkingImage(urls) {
    for (const url of urls) {
      if (!url) continue;
      try {
        return await loadImage(url);
      } catch (_) {
        // Probamos la siguiente opción.
      }
    }
    return null;
  }

  // Los CDN de TikTok e Instagram permiten CORS, así que normalmente se puede
  // descargar el archivo directamente. Si el navegador lo impide, quien llama
  // a esta función abre la imagen en una pestaña nueva como alternativa.
  async function downloadImage(url, filename, timeoutMs = 25000) {
    const res = await fetchWithTimeout(url, timeoutMs);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const blob = await res.blob();
    if (!blob.type.startsWith("image/")) throw new Error("El servidor no devolvió una imagen");
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 10000);
  }

  function openImage(url) {
    const win = window.open(url, "_blank", "noopener");
    if (win) win.opener = null;
  }

  window.MediaUtils = {
    decodeEscapes,
    fetchJinaText,
    fetchTextWithProxies,
    firstImageFromMarkdown,
    firstWorkingImage,
    isReachable,
    downloadImage,
    openImage
  };
})();
