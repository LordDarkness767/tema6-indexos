(() => {
  "use strict";

  const {
    fetchJinaText,
    firstImageFromMarkdown,
    firstWorkingImage,
    downloadImage,
    openImage
  } = window.MediaUtils;

  const $ = (s, r = document) => r.querySelector(s);
  const input = $("#ig-post-input");
  const form = $("#ig-post-form");
  const btn = $("#ig-post-btn");
  const btnLabel = btn.querySelector(".btn-label");
  const spinner = btn.querySelector(".spinner");
  const clearBtn = $("#ig-post-clear");
  const statusEl = $("#ig-post-status");
  const resultEl = $("#ig-post-result");
  const imgEl = $("#ig-post-img");
  const titleEl = $("#ig-post-title");
  const authorEl = $("#ig-post-author");
  const openEl = $("#ig-post-open");
  const downloadEl = $("#ig-post-download");

  let currentImage = null;
  let currentCode = null;
  let metadataPromise = null;

  function setStatus(msg, type = "") {
    statusEl.textContent = msg || "";
    statusEl.className = "status" + (type ? " " + type : "");
  }

  function setBusy(busy) {
    btn.disabled = busy;
    btnLabel.textContent = busy ? "Buscando…" : "Buscar publicación";
    spinner.hidden = !busy;
  }

  function parseShortcode(value) {
    const raw = (value || "").trim();
    if (!raw) return null;
    const match = raw.match(/instagram\.com\/(?:p|reel|reels|tv)\/([A-Za-z0-9_-]+)/i);
    if (match) return match[1];
    if (/^[A-Za-z0-9_-]{5,}$/.test(raw)) return raw;
    return null;
  }

  async function resolveImage(code) {
    const candidates = [
      "https://www.instagram.com/p/" + code + "/media/?size=l",
      "https://www.instagram.com/reel/" + code + "/media/?size=l"
    ];
    const image = await firstWorkingImage(candidates);
    if (!image) {
      throw new Error(
        "No se pudo cargar la imagen. Comprueba que la publicación existe y es pública."
      );
    }
    return image;
  }

  async function loadMetadata(code) {
    try {
      const markdown = await fetchJinaText("https://www.instagram.com/p/" + code + "/");

      const titleLine = markdown.match(/^Title:\s*(.+)$/m);
      let caption = titleLine ? titleLine[1].trim() : "";
      let author = "";

      const parsed = caption.match(/^(.+?)\s+on Instagram:\s*"?([\s\S]*?)"?$/i);
      if (parsed) {
        author = parsed[1].trim();
        caption = parsed[2].trim();
      }

      const postImage =
        firstImageFromMarkdown(markdown, (alt) => /photo by|post shared by|publicaci[oó]n/i.test(alt)) ||
        firstImageFromMarkdown(markdown, (alt) => /^image 2\b/i.test(alt)) ||
        firstImageFromMarkdown(markdown, (alt) => !/profile picture|foto de perfil/i.test(alt));

      if (postImage) {
        const working = await firstWorkingImage([postImage]);
        if (working && currentCode === code) {
          currentImage = working;
          imgEl.src = working;
        }
      }

      if (currentCode !== code) return;
      titleEl.textContent = caption || "Publicación de Instagram";
      authorEl.textContent = author ? "Por @" + author : "";
      imgEl.alt = author
        ? "Publicación de Instagram de @" + author
        : "Publicación de Instagram";
    } catch (_) {
      // La imagen ya está visible; los metadatos son opcionales.
    }
  }

  input.addEventListener("input", () => {
    clearBtn.hidden = !input.value;
  });

  clearBtn.addEventListener("click", () => {
    input.value = "";
    input.focus();
    clearBtn.hidden = true;
    resultEl.hidden = true;
    currentImage = null;
    currentCode = null;
    metadataPromise = null;
    setStatus("");
  });

  downloadEl.addEventListener("click", async () => {
    if (!currentImage || !currentCode) return;
    const original = downloadEl.textContent;
    downloadEl.disabled = true;
    downloadEl.textContent = "Descargando…";
    try {
      // La URL de /media/ redirige al CDN y el navegador bloquea esa redirección
      // en un fetch. Si los metadatos ya están listos, usamos la URL del CDN.
      if (currentImage.startsWith("https://www.instagram.com/") && metadataPromise) {
        await metadataPromise;
      }
      await downloadImage(currentImage, "instagram-" + currentCode + ".jpg");
      setStatus("Imagen descargada.", "success");
    } catch (_) {
      setStatus("El navegador bloqueó la descarga. Abrimos la imagen en otra pestaña.", "info");
      openImage(currentImage);
    } finally {
      downloadEl.disabled = false;
      downloadEl.textContent = original;
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const code = parseShortcode(input.value);
    if (!code) {
      setStatus("Pega un enlace de publicación de Instagram (p, reel o tv).", "error");
      return;
    }

    setStatus("Buscando la publicación…", "info");
    setBusy(true);
    resultEl.hidden = true;
    currentCode = code;
    currentImage = null;
    metadataPromise = null;

    try {
      const image = await resolveImage(code);
      currentImage = image;

      const sourceUrl = "https://www.instagram.com/p/" + code + "/";
      titleEl.textContent = "Publicación de Instagram";
      authorEl.textContent = "";
      imgEl.src = image;
      imgEl.alt = "Imagen de la publicación de Instagram";
      openEl.href = sourceUrl;
      resultEl.hidden = false;
      setStatus("Imagen encontrada.", "success");
      resultEl.scrollIntoView({ behavior: "smooth", block: "start" });

      // Mejora progresiva: título, autor y una versión de mayor calidad.
      metadataPromise = loadMetadata(code).catch(() => {});
    } catch (err) {
      console.error(err);
      setStatus(err.message || "No se pudo obtener la publicación.", "error");
    } finally {
      setBusy(false);
    }
  });
})();
