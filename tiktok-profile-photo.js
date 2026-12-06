(() => {
  "use strict";

  const {
    fetchJinaText,
    fetchTextWithProxies,
    firstImageFromMarkdown,
    firstWorkingImage,
    isReachable,
    decodeEscapes,
    downloadImage,
    openImage
  } = window.MediaUtils;

  const $ = (s, r = document) => r.querySelector(s);
  const input = $("#tt-profile-input");
  const form = $("#tt-profile-form");
  const btn = $("#tt-profile-btn");
  const btnLabel = btn.querySelector(".btn-label");
  const spinner = btn.querySelector(".spinner");
  const clearBtn = $("#tt-profile-clear");
  const statusEl = $("#tt-profile-status");
  const resultEl = $("#tt-profile-result");
  const imgEl = $("#tt-profile-img");
  const titleEl = $("#tt-profile-title");
  const handleEl = $("#tt-profile-handle");
  const openEl = $("#tt-profile-open");
  const downloadEl = $("#tt-profile-download");

  let currentImage = null;
  let currentUsername = null;

  function setStatus(msg, type = "") {
    statusEl.textContent = msg || "";
    statusEl.className = "status" + (type ? " " + type : "");
  }

  function setBusy(busy, label = "Buscar foto") {
    btn.disabled = busy;
    btnLabel.textContent = busy ? "Buscando…" : label;
    spinner.hidden = !busy;
  }

  function parseUsername(value) {
    const raw = (value || "").trim();
    if (!raw) return null;
    const urlMatch = raw.match(/tiktok\.com\/@?([A-Za-z0-9._]+)/i);
    if (urlMatch) return urlMatch[1];
    const cleaned = raw.replace(/^@/, "").split(/[/?#\s]/)[0];
    return /^[A-Za-z0-9._]{1,40}$/.test(cleaned) ? cleaned : null;
  }

  function findAvatarInHtml(html) {
    const patterns = [
      /"avatarLarger"\s*:\s*"([^"]+)"/i,
      /"avatarMedium"\s*:\s*"([^"]+)"/i,
      /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i,
      /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i
    ];
    for (const pattern of patterns) {
      const match = html.match(pattern);
      if (match) return decodeEscapes(match[1]);
    }
    return null;
  }

  async function findAvatar(username) {
    const profileUrl = "https://www.tiktok.com/@" + username;

    // 1) Unavatar devuelve el avatar de TikTok con CORS y es muy rápido.
    const unavatarUrl = "https://unavatar.io/tiktok/" + encodeURIComponent(username);
    let image = null;
    if (await isReachable(unavatarUrl)) {
      image = await firstWorkingImage([unavatarUrl]);
      if (image) return image;
    }

    // 2) Lectura de la página del perfil a través de Jina Reader.
    let markdown = null;
    try {
      markdown = await fetchJinaText(profileUrl);
    } catch (_) {
      // Continuamos con los proxies.
    }

    if (markdown) {
      if (/couldn[’']?t find this account|no se pudo encontrar esta cuenta/i.test(markdown)) {
        throw new Error("Ese usuario de TikTok no existe. Revisa el nombre e inténtalo de nuevo.");
      }
      const fromMarkdown =
        firstImageFromMarkdown(markdown, (alt) => /avatar|perfil|profile/i.test(alt)) ||
        firstImageFromMarkdown(markdown);
      if (fromMarkdown) {
        image = await firstWorkingImage([fromMarkdown]);
        if (image) return image;
      }
    }

    // 3) HTML del perfil a través de proxies CORS (solo si Jina no respondió).
    if (!markdown) {
      try {
        const html = await fetchTextWithProxies(profileUrl);
        const fromHtml = findAvatarInHtml(html);
        if (fromHtml) {
          image = await firstWorkingImage([fromHtml]);
          if (image) return image;
        }
      } catch (_) {
        // Sin más opciones: se muestra el error de abajo.
      }
    }

    throw new Error(
      "No se encontró la foto. Comprueba que el usuario existe y que la cuenta es pública."
    );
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
    currentUsername = null;
    setStatus("");
  });

  downloadEl.addEventListener("click", async () => {
    if (!currentImage || !currentUsername) return;
    const original = downloadEl.textContent;
    downloadEl.disabled = true;
    downloadEl.textContent = "Descargando…";
    try {
      await downloadImage(currentImage, "tiktok-" + currentUsername + ".jpg");
      setStatus("Foto descargada.", "success");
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
    const username = parseUsername(input.value);
    if (!username) {
      setStatus("Escribe un usuario válido de TikTok (por ejemplo, @tiktok).", "error");
      return;
    }

    setStatus("Buscando la foto de perfil…", "info");
    setBusy(true);
    resultEl.hidden = true;

    try {
      const profileUrl = "https://www.tiktok.com/@" + username;
      const image = await findAvatar(username);
      currentImage = image;
      currentUsername = username;

      imgEl.src = image;
      titleEl.textContent = "@" + username;
      handleEl.textContent = profileUrl;
      openEl.href = profileUrl;
      resultEl.hidden = false;
      setStatus("Foto de perfil encontrada.", "success");
      resultEl.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      console.error(err);
      setStatus(err.message || "No se pudo obtener la foto de perfil.", "error");
    } finally {
      setBusy(false);
    }
  });
})();
