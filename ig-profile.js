(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const input = $("#ig-profile-input");
  const form = $("#ig-profile-form");
  const btn = $("#ig-profile-btn");
  const clearBtn = $("#ig-profile-clear");
  const statusEl = $("#ig-profile-status");
  const resultEl = $("#ig-profile-result");
  const imgEl = $("#ig-profile-img");
  const titleEl = $("#ig-profile-title");
  const openEl = $("#ig-profile-open");
  const dlEl = $("#ig-profile-download");

  function setStatus(msg, type = "") {
    statusEl.textContent = msg || "";
    statusEl.className = "status" + (type ? " " + type : "");
  }

  function parseUsername(v) {
    v = (v || "").trim();
    if (!v) return null;
    const m = v.match(/instagram\.com\/(?:@)?([A-Za-z0-9._]+)/i);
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
      setStatus("Escribe un usuario válido de Instagram (ej: @usuario).", "error");
      return;
    }
    setStatus("Buscando…", "loading");
    btn.disabled = true;
    resultEl.hidden = true;

    // Try fetching public profile page via proxy
    const profileUrl = "https://www.instagram.com/" + username + "/";
    const proxyUrl = "https://api.allorigins.win/raw?url=" + encodeURIComponent(profileUrl);
    try {
      const res = await fetch(proxyUrl, { signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const html = await res.text();
      // Try to find profile pic URL in meta tags or JSON
      let avatarUrl = null;
      const og = html.match(/<meta[^>]+property="og:image"[^>]+content="([^"]+)"/i);
      if (og) avatarUrl = og[1].replace(/&amp;/g, "&");
      if (!avatarUrl) {
        const alt = html.match(/<meta[^>]+name="twitter:image"[^>]+content="([^"]+)"/i);
        if (alt) avatarUrl = alt[1].replace(/&amp;/g, "&");
      }
      if (!avatarUrl) {
        throw new Error("No se encontró la imagen de perfil. La cuenta puede ser privada o Instagram bloqueó la consulta.");
      }
      imgEl.src = avatarUrl;
      titleEl.textContent = "@" + username;
      openEl.href = profileUrl;
      dlEl.href = avatarUrl;
      resultEl.hidden = false;
      setStatus("Foto de perfil encontrada.", "ok");
    } catch (err) {
      console.error(err);
      setStatus("No se pudo obtener la foto (posible bloqueo CORS o cuenta privada). Abre el perfil en Instagram y guarda la imagen manualmente.", "error");
    } finally {
      btn.disabled = false;
    }
  });
})();