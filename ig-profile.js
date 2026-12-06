(() => {
  "use strict";

  const {
    fetchJinaText,
    fetchTextWithProxies,
    firstImageFromMarkdown,
    firstWorkingImage,
    decodeEscapes,
    downloadImage,
    openImage
  } = window.MediaUtils;

  const $ = (s, r = document) => r.querySelector(s);
  const input = $("#ig-profile-input");
  const form = $("#ig-profile-form");
  const btn = $("#ig-profile-btn");
  const btnLabel = btn.querySelector(".btn-label");
  const spinner = btn.querySelector(".spinner");
  const clearBtn = $("#ig-profile-clear");
  const statusEl = $("#ig-profile-status");
  const resultEl = $("#ig-profile-result");
  const imgEl = $("#ig-profile-img");
  const titleEl = $("#ig-profile-title");
  const openEl = $("#ig-profile-open");
  const downloadEl = $("#ig-profile-download");

  let currentImage = null;
  let currentUsername = null;

  function setStatus(msg, type = "") {
    statusEl.textContent = msg || "";
    statusEl.className = "status" + (type ? " " + type : "");
  }

  function setBusy(busy) {
    btn.disabled = busy;
    btnLabel.textContent = busy ? "Buscando…" : "Buscar foto";
    spinner.hidden = !busy;
  }

  function parseUsername(value) {
    const raw = (value || "").trim();
    if (!raw) return null;
    const urlMatch = raw.match(/instagram\.com\/(?:@)?([A-Za-z0-9._]+)/i);
    if (urlMatch) return urlMatch[1];
    const cleaned = raw.replace(/^@/, "").split(/[/?#\s]/)[0];
    return /^[A-Za-z0-9._]{1,40}$/.test(cleaned) ? cleaned : null;
  }

  function findAvatarInHtml(html) {
    const patterns = [
      /"profile_pic_url_hd"\s*:\s*"([^"]+)"/i,
      /"profile_pic_url"\s*:\s*"([^"]+)"/i,
      /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i
    ];
    for (const pattern of patterns) {
      const match = html.match(pattern);
      if (match) return decodeEscapes(match[1]);
    }
    return null;
  }

  async function findAvatar(username) {
    const profileUrl = "https://www.instagram.com/" + username + "/";
    const embedUrl = profileUrl + "embed/";

    // 1) Jina Reader devuelve el HTML del embed en Markdown y permite CORS.
    let markdown = null;
    try {
      markdown = await fetchJinaText(embedUrl);
    } catch (_) {
      // Continuamos con los proxies.
    }

    if (markdown) {
      if (/may be broken|profile may have been removed|link to this profile/i.test(markdown)) {
        throw new Error("Ese perfil de Instagram no existe o ha sido eliminado.");
      }
      const candidate =
        firstImageFromMarkdown(markdown, (alt) => /profile picture|profile pic|foto de perfil|avatar/i.test(alt)) ||
        firstImageFromMarkdown(markdown, (alt) => /^image 1$/i.test(alt)) ||
        firstImageFromMarkdown(markdown);
      if (candidate) {
        const working = await firstWorkingImage([candidate]);
        if (working) return working;
      }
    }

    // 2) HTML del embed a través de proxies CORS (solo si Jina no respondió).
    if (!markdown) {
      try {
        const html = await fetchTextWithProxies(embedUrl);
        const candidate = findAvatarInHtml(html);
        if (candidate) {
          const working = await firstWorkingImage([candidate]);
          if (working) return working;
        }
      } catch (_) {
        // Sin más opciones.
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
      await downloadImage(currentImage, "instagram-" + currentUsername + ".jpg");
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
      setStatus("Escribe un usuario válido de Instagram (por ejemplo, @instagram).", "error");
      return;
    }

    setStatus("Buscando la foto de perfil…", "info");
    setBusy(true);
    resultEl.hidden = true;

    try {
      const profileUrl = "https://www.instagram.com/" + username + "/";
      const image = await findAvatar(username);
      currentImage = image;
      currentUsername = username;

      imgEl.src = image;
      titleEl.textContent = "@" + username;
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
