(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const input = $("#ig-post-input");
  const form = $("#ig-post-form");
  const btn = $("#ig-post-btn");
  const clearBtn = $("#ig-post-clear");
  const statusEl = $("#ig-post-status");
  const resultEl = $("#ig-post-result");
  const imgEl = $("#ig-post-img");
  const titleEl = $("#ig-post-title");
  const authorEl = $("#ig-post-author");
  const openEl = $("#ig-post-open");
  const dlEl = $("#ig-post-download");

  function setStatus(msg, type = "") {
    statusEl.textContent = msg || "";
    statusEl.className = "status" + (type ? " " + type : "");
  }

  function parseShortcode(v) {
    v = (v || "").trim();
    if (!v) return null;
    const m = v.match(/instagram\.com\/(?:p|reel|reels|tv)\/([A-Za-z0-9_-]+)/i);
    if (m) return m[1];
    if (/^[A-Za-z0-9_-]{5,}$/.test(v)) return v;
    return null;
  }

  input.addEventListener("input", () => {
    clearBtn.hidden = !input.value;
  });
  clearBtn.addEventListener("click", () => {
    input.value = "";
    input.focus();
    clearBtn.hidden = true;
    resultEl.hidden = true;
    setStatus("");
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const code = parseShortcode(input.value);
    if (!code) {
      setStatus("Pega un enlace de publicación de Instagram (p/reel/tv).", "error");
      return;
    }
    const sourceUrl = "https://www.instagram.com/p/" + code + "/";
    const oembedUrl = "https://www.instagram.com/api/v1/oembed/?url=" + encodeURIComponent(sourceUrl);
    const proxyUrl = "https://api.allorigins.win/raw?url=" + encodeURIComponent(oembedUrl);

    setStatus("Buscando…", "loading");
    btn.disabled = true;
    resultEl.hidden = true;

    try {
      const res = await fetch(proxyUrl, { signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      if (!data.thumbnail_url) {
        throw new Error("Instagram no devolvió una imagen (puede ser privado o requerir login).");
      }
      imgEl.src = data.thumbnail_url;
      titleEl.textContent = data.title || "Publicación de Instagram";
      authorEl.textContent = data.author_name ? "Por @" + data.author_name : "";
      openEl.href = sourceUrl;
      dlEl.href = data.thumbnail_url;
      resultEl.hidden = false;
      setStatus("Imagen encontrada.", "ok");
    } catch (err) {
      console.error(err);
      setStatus("No se pudo obtener la publicación. Puede estar bloqueado por CORS o ser privada. Intenta abrir el enlace directamente.", "error");
    } finally {
      btn.disabled = false;
    }
  });
})();