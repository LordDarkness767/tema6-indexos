(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const input = $("#tt-profile-input");
  const form = $("#tt-profile-form");
  const btn = $("#tt-profile-btn");
  const clearBtn = $("#tt-profile-clear");
  const statusEl = $("#tt-profile-status");
  const resultEl = $("#tt-profile-result");
  const imgEl = $("#tt-profile-img");
  const titleEl = $("#tt-profile-title");
  const handleEl = $("#tt-profile-handle");
  const openEl = $("#tt-profile-open");
  const dlEl = $("#tt-profile-download");

  function setStatus(msg, type = "") {
    statusEl.textContent = msg || "";
    statusEl.className = "status" + (type ? " " + type : "");
  }

  function parseUsername(v) {
    v = (v || "").trim();
    if (!v) return null;
    const m = v.match(/tiktok\.com\/@?([A-Za-z0-9._]+)/i);
    if (m) return m[1];
    const cleaned = v.replace(/^@/, "").split(/[/?#\s]/)[0];
    return /^[A-Za-z0-9._]{1,40}$/.test(cleaned) ? cleaned : null;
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
    const username = parseUsername(input.value);
    if (!username) {
      setStatus("Escribe un usuario válido de TikTok (ej: @usuario).", "error");
      return;
    }
    const profileUrl = "https://www.tiktok.com/@" + username;
    const proxyUrl = "https://api.allorigins.win/raw?url=" + encodeURIComponent(profileUrl);

    setStatus("Buscando…", "loading");
    btn.disabled = true;
    resultEl.hidden = true;

    try {
      const res = await fetch(proxyUrl, { signal: AbortSignal.timeout(25000) });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const html = await res.text();
      let avatarUrl = null;
      const og = html.match(/<meta[^>]+property="og:image"[^>]+content="([^"]+)"/i);
      if (og) avatarUrl = og[1].replace(/&amp;/g, "&");
      if (!avatarUrl) {
        const tw = html.match(/<meta[^>]+name="twitter:image"[^>]+content="([^"]+)"/i);
        if (tw) avatarUrl = tw[1].replace(/&amp;/g, "&");
      }
      // Try alternate patterns
      if (!avatarUrl) {
        const m2 = html.match(/"avatarLarger":"([^"]+)"/i);
        if (m2) avatarUrl = m2[1].replace(/\\u002F/g, "/").replace(/\\\//g, "/");
      }
      if (!avatarUrl) {
        throw new Error("No se encontró la imagen de perfil. Puede ser privada o TikTok bloqueó la consulta.");
      }
      imgEl.src = avatarUrl;
      titleEl.textContent = "@" + username;
      handleEl.textContent = profileUrl;
      openEl.href = profileUrl;
      dlEl.href = avatarUrl;
      resultEl.hidden = false;
      setStatus("Foto de perfil encontrada.", "ok");
    } catch (err) {
      console.error(err);
      setStatus("No se pudo obtener la foto de perfil. Intenta desde 'Perfiles TikTok' o abre el perfil directamente.", "error");
    } finally {
      btn.disabled = false;
    }
  });
})();