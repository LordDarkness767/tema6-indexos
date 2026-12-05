(() => {
  "use strict";

  const READER_BASE = "https://r.jina.ai/";
  const EMBED_BASE = "https://www.tiktok.com/embed/@";
  const API_BASE = "https://www.tikwm.com/api/";
  const SEEN_KEY = "tiktok-profiles.seen.v1";
  const LAST_KEY = "tiktok-profiles.last.v1";
  const REQUEST_TIMEOUT = 45000;
  const MIN_INTERVAL = 1200;

  const $ = (selector, root = document) => root.querySelector(selector);

  const els = {
    form: $("#profile-form"),
    input: $("#profile-input"),
    submit: $("#profile-btn"),
    label: $("#profile-btn .btn-label"),
    spinner: $("#profile-btn .spinner"),
    paste: $("#profile-paste"),
    refresh: $("#refresh-profile"),
    status: $("#profile-status"),
    result: $("#profile-result"),
    avatar: $("#profile-avatar"),
    avatarFallback: $("#profile-avatar-fallback"),
    nickname: $("#profile-nickname"),
    verified: $("#profile-verified"),
    handle: $("#profile-handle"),
    bio: $("#profile-bio"),
    open: $("#profile-open"),
    stats: $("#profile-stats"),
    news: $("#profile-news"),
    grid: $("#video-grid"),
    videosCount: $("#videos-count"),
    noVideos: $("#no-videos"),
    playerModal: $("#player-modal"),
    playerBackdrop: $("#player-backdrop"),
    playerClose: $("#player-close"),
    playerTitle: $("#player-title"),
    playerSub: $("#player-sub"),
    playerStage: $("#player-stage"),
    playerVideo: $("#player-video"),
    playerLoading: $("#player-loading"),
    playerError: $("#player-error"),
    playerCapture: $("#player-capture"),
    playerNote: $("#player-note"),
    playerDownload: $("#player-download"),
    playerOpen: $("#player-open"),
    playerCapturesWrap: $("#player-captures-wrap"),
    playerCaptures: $("#player-captures"),
    playerClearCaptures: $("#player-clear-captures"),
  };

  const compactNumber = new Intl.NumberFormat("es-ES", {
    notation: "compact",
    maximumFractionDigits: 1,
  });

  const dateFormatter = new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  let current = null;
  let loading = false;
  let lastRequestAt = 0;
  let downloadController = null;
  let downloadToken = 0;
  let player = null;
  let playerSource = null;
  let playerController = null;
  let playerDownloadController = null;
  let lastFocused = null;
  const playerCapturesStore = new Map();

  function formatCount(value) {
    const number = Number(value);
    if (!Number.isFinite(number) || number < 0) return "—";
    return compactNumber.format(number);
  }

  function formatBytes(bytes) {
    const number = Number(bytes);
    if (!Number.isFinite(number) || number <= 0) return "";
    const units = ["B", "KB", "MB", "GB"];
    let index = 0;
    let amount = number;
    while (amount >= 1024 && index < units.length - 1) {
      amount /= 1024;
      index += 1;
    }
    return `${amount.toFixed(amount >= 10 || index === 0 ? 0 : 1)} ${units[index]}`;
  }

  function formatDate(ms) {
    const date = new Date(ms);
    return Number.isNaN(date.getTime()) ? "" : dateFormatter.format(date);
  }

  function relativeDate(ms) {
    const diff = Date.now() - ms;
    if (!Number.isFinite(diff)) return "";
    if (diff < 0) return formatDate(ms);
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "ahora mismo";
    if (minutes < 60) return `hace ${minutes} min`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `hace ${hours} h`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `hace ${days} d`;
    const months = Math.floor(days / 30);
    if (months < 12) return `hace ${months} ${months === 1 ? "mes" : "meses"}`;
    const years = Math.floor(days / 365);
    return `hace ${years} ${years === 1 ? "año" : "años"}`;
  }

  function safeHttpUrl(value) {
    try {
      const url = new URL(String(value), window.location.href);
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
    } catch {
      return "";
    }
  }

  function videoTimestamp(id) {
    try {
      const seconds = Number(BigInt(String(id)) >> 32n);
      return Number.isFinite(seconds) && seconds > 0 ? seconds * 1000 : 0;
    } catch {
      return 0;
    }
  }

  function parseHandle(raw) {
    if (!raw) return null;
    const text = String(raw).trim();
    if (!text) return null;

    const shared = text.match(/https?:\/\/(?:[\w-]+\.)*tiktok\.com\/@([A-Za-z0-9._]+)/i);
    if (shared) return shared[1];

    if (/^https?:\/\//i.test(text)) {
      try {
        const url = new URL(text);
        if (!/(^|\.)tiktok\.com$/i.test(url.hostname)) return null;
        const match = url.pathname.match(/^\/@([A-Za-z0-9._]+)/);
        return match ? match[1] : null;
      } catch {
        return null;
      }
    }

    const handle = text.replace(/^@+/, "").replace(/\/+$/, "").trim();
    return /^[A-Za-z0-9._]{2,24}$/.test(handle) ? handle : null;
  }

  function setStatus(message, tone = "info") {
    els.status.className = `status${tone ? ` ${tone}` : ""}`;
    els.status.textContent = message;
  }

  function setLoading(value) {
    loading = value;
    els.submit.disabled = value;
    els.input.disabled = value;
    els.spinner.hidden = !value;
    els.label.textContent = value ? "Consultando…" : "Consultar perfil";
    els.form.setAttribute("aria-busy", String(value));
  }

  function updateQuery(handle) {
    try {
      const url = new URL(window.location.href);
      if (handle) url.searchParams.set("user", handle);
      else url.searchParams.delete("user");
      window.history.replaceState(null, "", url);
    } catch {
      /* La URL compartible es una mejora opcional. */
    }
  }

  function mapError(error) {
    if (error && error.name === "AbortError") {
      return "La consulta tardó demasiado. Revisa tu conexión e inténtalo otra vez.";
    }
    if (error && error.code === "PROFILE_NOT_FOUND") {
      return "No encontramos ese perfil. Comprueba el usuario o que la cuenta exista y sea pública.";
    }

    const raw = String((error && error.message) || "").trim();
    const low = raw.toLowerCase();

    if (
      (error && error.status === 429) ||
      low.includes("rate limit") ||
      low.includes("too many") ||
      low.includes("frequent")
    ) {
      return "Demasiadas consultas seguidas. Espera un minuto y vuelve a intentarlo.";
    }
    if (low.includes("private")) {
      return "Esa cuenta es privada. Esta página solo puede mostrar perfiles públicos.";
    }
    if (low.includes("failed to fetch") || low.includes("network") || low.includes("load failed")) {
      return "No se pudo conectar con el lector de perfiles. Revisa tu conexión o inténtalo más tarde.";
    }
    if (low.includes("http 5")) {
      return "El lector de perfiles no está disponible ahora mismo. Inténtalo más tarde.";
    }
    return raw || "No se pudo consultar el perfil. Inténtalo de nuevo.";
  }

  async function fetchProfile(handle) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

    try {
      const target = `${READER_BASE}${EMBED_BASE}${encodeURIComponent(handle)}`;
      const response = await fetch(target, {
        headers: {
          Accept: "text/html",
          "X-Return-Format": "html",
          "X-Timeout": "40",
          "X-No-Cache": "true",
        },
        signal: controller.signal,
        cache: "no-store",
      });

      if (!response.ok) {
        const error = new Error(`El lector respondió con HTTP ${response.status}.`);
        error.status = response.status;
        throw error;
      }

      const html = await response.text();
      const doc = new DOMParser().parseFromString(html, "text/html");
      const script = doc.querySelector("#__FRONTITY_CONNECT_STATE__");
      if (!script) {
        throw new Error("No se pudo leer la respuesta del perfil.");
      }

      let state;
      try {
        state = JSON.parse(script.textContent);
      } catch {
        throw new Error("La respuesta del perfil no es válida.");
      }

      const dataMap = state && state.source && state.source.data;
      const entry = dataMap
        ? Object.values(dataMap).find((value) => value && (value.userInfo || value.videoList))
        : null;

      if (!entry) {
        throw new Error("No se pudo leer el perfil.");
      }

      const user = entry.userInfo || {};
      if (entry.isError || (user.code && user.code !== 200) || (!user.nickname && !user.uniqueId)) {
        const error = new Error("PROFILE_NOT_FOUND");
        error.code = "PROFILE_NOT_FOUND";
        throw error;
      }

      const videos = (Array.isArray(entry.videoList) ? entry.videoList : [])
        .map((video) => {
          const id = String(video.id || "").replace(/[^\d]/g, "");
          const cover = safeHttpUrl(video.coverUrl || video.originCoverUrl || video.dynamicCoverUrl);
          const isPhoto = /photomode/i.test(String(video.coverUrl || video.originCoverUrl || ""));
          return {
            id,
            desc: String(video.desc || "").trim(),
            cover,
            playCount: Number(video.playCount) || 0,
            isPhoto,
            timestamp: videoTimestamp(id),
            url: id
              ? `https://www.tiktok.com/@${encodeURIComponent(handle)}/${isPhoto ? "photo" : "video"}/${id}`
              : "",
          };
        })
        .filter((video) => video.id && video.url);

      return { handle: String(user.uniqueId || handle), user, videos };
    } finally {
      window.clearTimeout(timer);
    }
  }

  function createStat(label, value) {
    const stat = document.createElement("div");
    stat.className = "stat";
    const amount = document.createElement("span");
    amount.className = "stat-value";
    amount.textContent = formatCount(value);
    const caption = document.createElement("span");
    caption.className = "stat-label";
    caption.textContent = label;
    stat.append(amount, caption);
    return stat;
  }

  function loadSeen() {
    try {
      const raw = window.localStorage.getItem(SEEN_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveSeen(seen) {
    try {
      const kept = Object.entries(seen)
        .sort((a, b) => (b[1].checkedAt || 0) - (a[1].checkedAt || 0))
        .slice(0, 30);
      window.localStorage.setItem(SEEN_KEY, JSON.stringify(Object.fromEntries(kept)));
    } catch {
      /* La comparación es opcional. */
    }
  }

  function computeNews(handle, videos) {
    if (!videos.length) {
      return { text: "No hay publicaciones públicas recientes que comparar.", tone: "is-none" };
    }

    const latest = videos[0];
    const latestAt = latest.timestamp || 0;
    const seen = loadSeen();
    const previous = seen[handle];
    let result;

    if (!previous || !previous.latestId) {
      result = {
        text: "Primera consulta guardada en este navegador. La próxima vez te diremos si hay publicaciones nuevas.",
        tone: "is-info",
      };
    } else if (previous.latestId === latest.id) {
      result = {
        text: `Sin publicaciones nuevas desde tu última consulta.${
          latestAt ? ` La última es del ${formatDate(latestAt)}.` : ""
        }`,
        tone: "is-none",
      };
    } else {
      const index = videos.findIndex((video) => video.id === previous.latestId);
      const count = index > 0 ? index : 0;
      const when = latestAt ? ` La más reciente es del ${formatDate(latestAt)}.` : "";
      if (count === 1) {
        result = { text: `Hay 1 publicación nueva desde tu última consulta.${when}`, tone: "is-new" };
      } else if (count > 1) {
        result = { text: `Hay ${count} publicaciones nuevas desde tu última consulta.${when}`, tone: "is-new" };
      } else {
        result = { text: `Hay publicaciones nuevas desde tu última consulta.${when}`, tone: "is-new" };
      }
    }

    seen[handle] = {
      latestId: latest.id,
      latestAt,
      checkedAt: Date.now(),
    };
    saveSeen(seen);
    return result;
  }

  function createVideoCard(video, handle) {
    const card = document.createElement("article");
    card.className = "video-card";

    const thumb = document.createElement(video.isPhoto ? "a" : "button");
    thumb.className = "video-thumb";
    if (video.isPhoto) {
      thumb.href = video.url;
      thumb.target = "_blank";
      thumb.rel = "noopener noreferrer";
    } else {
      thumb.type = "button";
      thumb.title = "Reproducir dentro de la página";
      thumb.setAttribute(
        "aria-label",
        video.desc ? `Reproducir: ${video.desc}` : `Reproducir vídeo de @${handle}`
      );
      thumb.addEventListener("click", () => openPlayer(video, handle));
    }

    if (video.cover) {
      const image = document.createElement("img");
      image.src = video.cover;
      image.alt = video.desc ? `Miniatura: ${video.desc}` : `Miniatura de la publicación de @${handle}`;
      image.loading = "lazy";
      image.decoding = "async";
      image.referrerPolicy = "no-referrer";
      thumb.appendChild(image);
    } else {
      const fallback = document.createElement("span");
      fallback.className = "video-thumb-fallback";
      fallback.textContent = "▶";
      thumb.appendChild(fallback);
    }

    if (!video.isPhoto) {
      const play = document.createElement("span");
      play.className = "video-play";
      play.setAttribute("aria-hidden", "true");
      play.textContent = "▶";
      thumb.appendChild(play);
    }

    const views = document.createElement("span");
    views.className = "video-views";
    views.textContent = `▶ ${formatCount(video.playCount)}`;
    thumb.appendChild(views);

    if (video.isPhoto) {
      const type = document.createElement("span");
      type.className = "video-type";
      type.textContent = "Fotos";
      thumb.appendChild(type);
    }

    const body = document.createElement("div");
    body.className = "video-body";

    const desc = document.createElement("p");
    desc.className = "video-desc";
    desc.textContent = video.desc || "Sin descripción";
    if (video.desc) desc.title = video.desc;
    body.appendChild(desc);

    const meta = document.createElement("div");
    meta.className = "video-meta";

    const date = document.createElement("span");
    date.className = "video-date";
    if (video.timestamp) {
      date.textContent = formatDate(video.timestamp);
      date.title = `${formatDate(video.timestamp)} · ${relativeDate(video.timestamp)}`;
    }
    meta.appendChild(date);

    const actions = document.createElement("div");
    actions.className = "video-actions";

    if (!video.isPhoto) {
      const download = document.createElement("button");
      download.type = "button";
      download.className = "mini-btn";
      download.dataset.download = "1";
      download.textContent = "Descargar";
      download.addEventListener("click", () => handleVideoDownload(video, download, handle));
      actions.appendChild(download);
    }

    const open = document.createElement("a");
    open.className = "mini-btn";
    open.href = video.url;
    open.target = "_blank";
    open.rel = "noopener noreferrer";
    open.textContent = video.isPhoto ? "Ver fotos ↗" : "Ver ↗";
    actions.appendChild(open);

    meta.appendChild(actions);
    body.appendChild(meta);
    card.append(thumb, body);
    return card;
  }

  function renderProfile(profile) {
    closePlayer();
    resetPlayerCaptures();

    const { user, videos, handle } = profile;
    const nickname = String(user.nickname || handle);
    const avatar = safeHttpUrl(user.avatarMedium || user.avatarThumbUrl || user.avatarLarger);
    const bio = String(user.signature || "").trim();
    const profileUrl = `https://www.tiktok.com/@${handle}`;

    els.nickname.textContent = nickname;
    els.handle.textContent = `@${handle}`;
    els.handle.href = profileUrl;
    els.open.href = profileUrl;
    els.bio.textContent = bio || "Sin biografía pública.";
    els.verified.hidden = !user.verified;

    if (avatar) {
      els.avatar.src = avatar;
      els.avatar.alt = `Foto de perfil de ${nickname}`;
      els.avatar.hidden = false;
      els.avatarFallback.hidden = true;
      els.avatar.onerror = () => {
        els.avatar.hidden = true;
        els.avatarFallback.hidden = false;
      };
    } else {
      els.avatar.removeAttribute("src");
      els.avatar.hidden = true;
      els.avatarFallback.hidden = false;
    }
    els.avatarFallback.textContent = Array.from(nickname)[0] || "?";

    els.stats.replaceChildren(
      createStat("Seguidores", user.followerCount),
      createStat("Siguiendo", user.followingCount),
      createStat("Me gusta", user.heartCount),
      createStat("Recientes", videos.length)
    );

    const news = computeNews(handle, videos);
    els.news.textContent = news.text;
    els.news.className = `profile-news ${news.tone}`;
    els.news.hidden = false;

    els.videosCount.textContent = videos.length ? `Mostrando ${videos.length}` : "";
    els.grid.replaceChildren(...videos.map((video) => createVideoCard(video, handle)));

    if (videos.length) {
      els.noVideos.hidden = true;
    } else {
      els.noVideos.hidden = false;
      els.noVideos.textContent = user.privateAccount
        ? "Esta cuenta es privada. Solo se pueden ver sus publicaciones si el autor te da acceso desde TikTok."
        : "No hay publicaciones públicas recientes en este perfil.";
    }

    els.result.hidden = false;
    els.refresh.hidden = false;
    current = profile;

    try {
      window.localStorage.setItem(LAST_KEY, handle);
    } catch {
      /* Recordar el último perfil es opcional. */
    }
  }

  async function handleSearch(raw, options = {}) {
    if (loading) return;

    const handle = parseHandle(raw);
    if (!handle) {
      setStatus(
        "Escribe un usuario válido (por ejemplo @ivetparera) o pega el enlace de un perfil de TikTok.",
        "error"
      );
      els.input.focus();
      return;
    }

    const now = Date.now();
    if (now - lastRequestAt < MIN_INTERVAL) {
      setStatus("Espera un momento antes de consultar otro perfil.", "info");
      return;
    }
    lastRequestAt = now;

    setLoading(true);
    setStatus("Consultando el perfil público…", "info");
    els.result.hidden = true;
    els.refresh.hidden = true;
    current = null;

    try {
      const profile = await fetchProfile(handle);
      renderProfile(profile);
      setStatus("", "");
      updateQuery(profile.handle);

      if (options.scroll !== false) {
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        els.result.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      }
    } catch (error) {
      setStatus(mapError(error), "error");
    } finally {
      setLoading(false);
    }
  }

  function triggerDownload(blob, filename) {
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = filename;
    link.rel = "noopener";
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
  }

  async function fetchTikwm(videoUrl, signal) {
    const response = await fetch(`${API_BASE}?url=${encodeURIComponent(videoUrl)}&hd=1`, {
      headers: { Accept: "application/json" },
      signal,
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`El servicio de descarga respondió con HTTP ${response.status}.`);
    }

    let json;
    try {
      json = await response.json();
    } catch {
      throw new Error("El servicio de descarga devolvió una respuesta no válida.");
    }

    if (!json || json.code !== 0 || !json.data) {
      throw new Error(String((json && json.msg) || "No se pudo obtener ese vídeo."));
    }

    if (Array.isArray(json.data.images) && json.data.images.length && !json.data.play) {
      const error = new Error("PHOTO");
      error.code = "PHOTO";
      throw error;
    }

    if (!json.data.play && !json.data.hdplay) {
      const error = new Error("NO_URL");
      error.code = "NO_URL";
      throw error;
    }

    return json.data;
  }

  async function downloadBlob(url, filename, onProgress, signal) {
    const response = await fetch(url, {
      signal,
      mode: "cors",
      credentials: "omit",
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`El servidor del vídeo respondió con HTTP ${response.status}.`);
    }

    const total = Number(response.headers.get("content-length")) || 0;
    const contentType = response.headers.get("content-type") || "video/mp4";

    if (!response.body || typeof response.body.getReader !== "function") {
      const blob = await response.blob();
      if (!blob.size) throw new Error("El archivo descargado está vacío.");
      triggerDownload(blob, filename);
      onProgress(100, blob.size, blob.size);
      return;
    }

    const reader = response.body.getReader();
    const chunks = [];
    let received = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      chunks.push(value);
      received += value.byteLength;

      if (total > 0) {
        onProgress(Math.min(100, (received / total) * 100), received, total);
      } else {
        onProgress(null, received, 0);
      }
    }

    if (!received) throw new Error("El archivo descargado está vacío.");

    triggerDownload(new Blob(chunks, { type: contentType }), filename);
    onProgress(100, received, total || received);
  }

  function buildFilename(data, fallbackHandle, fallbackId) {
    const handle = String((data.author && data.author.unique_id) || fallbackHandle || "tiktok").replace(
      /[^\w.-]+/g,
      ""
    );
    const id = String(data.id || fallbackId || Date.now()).replace(/[^\w.-]+/g, "");
    return `tiktok-${handle}-${id}.mp4`;
  }

  function mapDownloadError(error) {
    const raw = String((error && error.message) || "");
    const low = raw.toLowerCase();
    if (low.includes("limit") || low.includes("too many") || low.includes("frequent")) {
      return "Demasiadas descargas seguidas. Espera unos segundos y vuelve a intentarlo.";
    }
    if (low.includes("private") || low.includes("removed") || low.includes("unavailable")) {
      return "Ese vídeo no está disponible: puede ser privado o haber sido eliminado.";
    }
    if (low.includes("failed to fetch") || low.includes("network") || low.includes("load failed")) {
      return "No se pudo conectar con el servicio de descarga. Revisa tu conexión o inténtalo más tarde.";
    }
    return "No se pudo descargar ese vídeo. Inténtalo de nuevo o ábrelo en TikTok.";
  }

  async function handleVideoDownload(video, button, handle) {
    if (downloadController) return;

    const controller = new AbortController();
    downloadController = controller;
    const token = String(++downloadToken);
    const buttons = Array.from(document.querySelectorAll(".video-card [data-download]"));
    const original = button.textContent;
    button.dataset.run = token;

    buttons.forEach((item) => {
      item.disabled = true;
    });
    button.textContent = "Preparando…";
    setStatus("Buscando el MP4 del vídeo…", "info");

    try {
      const data = await fetchTikwm(video.url, controller.signal);
      const url = safeHttpUrl(data.hdplay || data.play);
      if (!url) {
        const error = new Error("NO_URL");
        error.code = "NO_URL";
        throw error;
      }

      button.textContent = "Descargando…";
      await downloadBlob(
        url,
        buildFilename(data, handle, video.id),
        (percent, received) => {
          button.textContent = percent == null ? formatBytes(received) : `${Math.floor(percent)}%`;
        },
        controller.signal
      );

      button.textContent = "¡Listo!";
      setStatus("Descarga iniciada. Revisa la carpeta de descargas de tu navegador.", "success");
      window.setTimeout(() => {
        if (button.dataset.run === token) button.textContent = original;
      }, 2500);
    } catch (error) {
      button.textContent = original;
      if (error && error.name === "AbortError") {
        setStatus("Descarga cancelada.", "info");
      } else if (error && error.code === "PHOTO") {
        setStatus("Esa publicación es un carrusel de fotos, no un vídeo MP4. Ábrela en TikTok para verla.", "info");
      } else if (error && error.code === "NO_URL") {
        setStatus("TikTok no ofrece una descarga directa de ese vídeo. Puedes abrirlo en TikTok.", "info");
      } else {
        setStatus(mapDownloadError(error), "error");
      }
    } finally {
      if (downloadController === controller) downloadController = null;
      buttons.forEach((item) => {
        item.disabled = false;
      });
    }
  }

  function setPlayerNote(message, tone = "") {
    els.playerNote.hidden = !message;
    els.playerNote.className = `player-note${tone ? ` ${tone}` : ""}`;
    els.playerNote.textContent = message;
  }

  function formatCaptureTime(seconds) {
    const total = Math.max(0, Number(seconds) || 0);
    const minutes = Math.floor(total / 60);
    const secs = Math.floor(total % 60);
    const tenths = Math.floor((total % 1) * 10);
    return `${minutes}:${String(secs).padStart(2, "0")}.${tenths}`;
  }

  function buildCaptureFilename(video, handle, seconds) {
    const author = String(handle || "tiktok").replace(/[^\w.-]+/g, "");
    const id = String(video.id || Date.now()).replace(/[^\w.-]+/g, "");
    const stamp = String(Math.floor(Number(seconds) || 0)).padStart(3, "0");
    return `tiktok-${author}-${id}-captura-${stamp}s.png`;
  }

  function getPlayerCaptures(videoId) {
    if (!playerCapturesStore.has(videoId)) playerCapturesStore.set(videoId, []);
    return playerCapturesStore.get(videoId);
  }

  function renderPlayerCaptures() {
    if (!player) {
      els.playerCapturesWrap.hidden = true;
      els.playerCaptures.replaceChildren();
      return;
    }

    const captures = getPlayerCaptures(player.video.id);
    els.playerCapturesWrap.hidden = captures.length === 0;
    els.playerCaptures.replaceChildren(
      ...captures.map((item) => {
        const figure = document.createElement("figure");
        figure.className = "capture-card";

        const link = document.createElement("a");
        link.href = item.url;
        link.download = item.filename;
        link.title = `Descargar captura de ${formatCaptureTime(item.seconds)}`;

        const image = document.createElement("img");
        image.src = item.url;
        image.alt = `Captura del vídeo en el minuto ${formatCaptureTime(item.seconds)}`;
        image.loading = "lazy";
        link.appendChild(image);

        const caption = document.createElement("figcaption");
        const time = document.createElement("span");
        time.className = "capture-time";
        time.textContent = formatCaptureTime(item.seconds);

        const actions = document.createElement("div");
        actions.className = "capture-actions";

        const download = document.createElement("a");
        download.className = "mini-btn";
        download.href = item.url;
        download.download = item.filename;
        download.textContent = "PNG";

        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "mini-btn";
        remove.textContent = "Quitar";
        remove.addEventListener("click", () => {
          const currentCaptures = getPlayerCaptures(player.video.id);
          const index = currentCaptures.findIndex((capture) => capture.id === item.id);
          if (index >= 0) {
            URL.revokeObjectURL(currentCaptures[index].url);
            currentCaptures.splice(index, 1);
          }
          renderPlayerCaptures();
        });

        actions.append(download, remove);
        caption.append(time, actions);
        figure.append(link, caption);
        return figure;
      })
    );
  }

  function addPlayerCapture(blob, seconds, filename) {
    if (!player) return;
    const captures = getPlayerCaptures(player.video.id);
    captures.push({
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      url: URL.createObjectURL(blob),
      seconds,
      filename,
    });

    while (captures.length > 8) {
      const removed = captures.shift();
      URL.revokeObjectURL(removed.url);
    }
    renderPlayerCaptures();
  }

  function clearPlayerCaptures() {
    if (!player) return;
    getPlayerCaptures(player.video.id).forEach((item) => URL.revokeObjectURL(item.url));
    playerCapturesStore.set(player.video.id, []);
    renderPlayerCaptures();
  }

  function resetPlayerCaptures() {
    playerCapturesStore.forEach((captures) => {
      captures.forEach((item) => URL.revokeObjectURL(item.url));
    });
    playerCapturesStore.clear();
    if (player) renderPlayerCaptures();
  }

  async function capturePlayerFrame() {
    if (!player || !playerSource) {
      setPlayerNote("Espera a que termine de cargar el vídeo para capturar un fotograma.", "info");
      return;
    }

    const owner = player;
    const video = els.playerVideo;
    if (video.hidden || !video.videoWidth || !video.videoHeight) {
      setPlayerNote("Reproduce el vídeo y espera a que cargue para capturar un fotograma.", "info");
      return;
    }

    try {
      if (!video.paused) video.pause();

      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("No se pudo crear el lienzo de la captura.");

      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob(
          (value) => {
            if (value) resolve(value);
            else reject(new Error("No se pudo crear la imagen."));
          },
          "image/png"
        );
      });

      const seconds = video.currentTime || 0;
      const filename = buildCaptureFilename(owner.video, owner.handle, seconds);
      triggerDownload(blob, filename);
      if (player !== owner) return;
      addPlayerCapture(blob, seconds, filename);
      setPlayerNote(`Captura guardada como PNG (${formatCaptureTime(seconds)}).`, "success");
    } catch (error) {
      if (player !== owner) return;
      if (error && error.name === "SecurityError") {
        setPlayerNote(
          "El CDN del vídeo no permite capturar fotogramas. Puedes descargar el MP4 y capturar desde tu reproductor.",
          "error"
        );
      } else {
        setPlayerNote("No se pudo capturar el fotograma. Inténtalo de nuevo.", "error");
      }
    }
  }

  function closePlayer() {
    if (playerController) {
      playerController.abort();
      playerController = null;
    }
    if (playerDownloadController) {
      playerDownloadController.abort();
      playerDownloadController = null;
    }
    if (els.playerModal.hidden) return;

    els.playerModal.hidden = true;
    document.body.classList.remove("player-open");

    const video = els.playerVideo;
    try {
      video.pause();
    } catch {
      /* El vídeo puede no estar cargado. */
    }
    video.removeAttribute("src");
    video.load();
    video.hidden = true;
    els.playerCapture.hidden = true;
    els.playerCapture.disabled = true;
    els.playerLoading.hidden = true;
    player = null;
    playerSource = null;

    if (lastFocused && typeof lastFocused.focus === "function") {
      try {
        lastFocused.focus({ preventScroll: true });
      } catch {
        /* Si el elemento ya no existe, no pasa nada. */
      }
    }
    lastFocused = null;
  }

  function mapPlayerError(error) {
    if (error && error.code === "NO_URL") {
      return "TikTok no ofrece una reproducción directa de ese vídeo. Puedes abrirlo en TikTok.";
    }
    if (error && error.code === "PHOTO") {
      return "Esa publicación es un carrusel de fotos, no un vídeo.";
    }
    return mapDownloadError(error);
  }

  async function openPlayer(video, handle) {
    if (playerController) playerController.abort();
    if (playerDownloadController) {
      playerDownloadController.abort();
      playerDownloadController = null;
    }

    const controller = new AbortController();
    playerController = controller;
    lastFocused = document.activeElement;
    player = { video, handle, data: null };
    playerSource = null;

    els.playerTitle.textContent = video.desc || `Vídeo de @${handle}`;
    els.playerSub.textContent = [
      `@${handle}`,
      video.timestamp ? formatDate(video.timestamp) : "",
      video.playCount ? `${formatCount(video.playCount)} reproducciones` : "",
    ]
      .filter(Boolean)
      .join(" · ");
    els.playerOpen.href = video.url;
    els.playerDownload.disabled = true;
    els.playerDownload.textContent = "Descargar MP4";
    els.playerVideo.hidden = true;
    els.playerVideo.removeAttribute("src");
    els.playerVideo.load();
    els.playerCapture.hidden = true;
    els.playerCapture.disabled = true;
    els.playerError.hidden = true;
    els.playerError.textContent = "";
    els.playerLoading.hidden = false;
    setPlayerNote("");
    renderPlayerCaptures();

    els.playerModal.hidden = false;
    document.body.classList.add("player-open");
    els.playerClose.focus({ preventScroll: true });

    try {
      const data = await fetchTikwm(video.url, controller.signal);
      const url = safeHttpUrl(data.hdplay || data.play);
      if (!url) {
        const error = new Error("NO_URL");
        error.code = "NO_URL";
        throw error;
      }
      if (playerController !== controller) return;

      player.data = data;
      playerSource = url;
      els.playerVideo.src = url;
      els.playerVideo.hidden = false;
      els.playerDownload.disabled = false;

      const promise = els.playerVideo.play();
      if (promise && typeof promise.catch === "function") promise.catch(() => {});
    } catch (error) {
      if (error && error.name === "AbortError") return;
      if (playerController !== controller) return;

      els.playerLoading.hidden = true;
      els.playerError.hidden = false;
      els.playerError.textContent = mapPlayerError(error);
    } finally {
      if (playerController === controller) playerController = null;
    }
  }

  async function downloadPlayerVideo() {
    if (!player || !player.data || !playerSource) return;
    if (playerDownloadController) return;

    const owner = player;
    const controller = new AbortController();
    playerDownloadController = controller;
    const button = els.playerDownload;
    button.disabled = true;
    button.textContent = "Preparando…";
    setPlayerNote("Preparando la descarga del MP4…", "info");

    try {
      await downloadBlob(
        playerSource,
        buildFilename(owner.data, owner.handle, owner.video.id),
        (percent, received) => {
          if (player !== owner) return;
          button.textContent = percent == null ? formatBytes(received) : `${Math.floor(percent)}%`;
        },
        controller.signal
      );

      if (player !== owner) return;
      button.textContent = "¡Descargado!";
      setPlayerNote("Descarga iniciada. Revisa la carpeta de descargas de tu navegador.", "success");
      window.setTimeout(() => {
        if (playerDownloadController !== controller || player !== owner) return;
        button.textContent = "Descargar MP4";
      }, 2500);
    } catch (error) {
      if (player === owner) {
        button.textContent = "Descargar MP4";
        if (error && error.name === "AbortError") {
          setPlayerNote("Descarga cancelada.", "info");
        } else {
          setPlayerNote(mapDownloadError(error), "error");
        }
      }
    } finally {
      if (playerDownloadController === controller) playerDownloadController = null;
      if (player === owner) button.disabled = false;
    }
  }

  els.form.addEventListener("submit", (event) => {
    event.preventDefault();
    handleSearch(els.input.value);
  });

  els.input.addEventListener("input", () => {
    if (els.status.classList.contains("error")) setStatus("", "");
  });

  els.paste.addEventListener("click", async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        els.input.value = text.trim();
        els.input.focus();
        setStatus("Texto pegado. Pulsa «Consultar perfil».", "info");
      } else {
        els.input.focus();
      }
    } catch {
      els.input.focus();
      setStatus("Tu navegador no permite pegar automáticamente. Usa Ctrl+V o mantén pulsado para pegar.", "info");
    }
  });

  els.refresh.addEventListener("click", () => {
    if (current) handleSearch(current.handle);
  });

  els.playerClose.addEventListener("click", closePlayer);
  els.playerBackdrop.addEventListener("click", closePlayer);
  els.playerCapture.addEventListener("click", capturePlayerFrame);
  els.playerDownload.addEventListener("click", downloadPlayerVideo);

  els.playerClearCaptures.addEventListener("click", () => {
    clearPlayerCaptures();
    setPlayerNote("Capturas borradas.", "info");
  });

  els.playerVideo.addEventListener("loadeddata", () => {
    if (!player) return;
    els.playerLoading.hidden = true;
    els.playerError.hidden = true;
    if (!els.playerVideo.hidden) {
      els.playerCapture.hidden = false;
      els.playerCapture.disabled = false;
    }
  });

  els.playerVideo.addEventListener("error", () => {
    if (!player) return;
    els.playerLoading.hidden = true;
    els.playerCapture.hidden = true;
    els.playerCapture.disabled = true;
    els.playerError.hidden = false;
    els.playerError.textContent =
      "No se pudo cargar el vídeo en el reproductor. Descarga el MP4 o ábrelo en TikTok.";
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !els.playerModal.hidden) {
      event.preventDefault();
      closePlayer();
    }
  });

  document.querySelectorAll(".preset-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const handle = button.dataset.handle || "";
      els.input.value = `@${handle}`;
      handleSearch(handle);
    });
  });

  const params = new URLSearchParams(window.location.search);
  const initial = params.get("user");

  if (initial) {
    els.input.value = initial.startsWith("@") ? initial : `@${initial}`;
    handleSearch(initial, { scroll: false });
  } else {
    try {
      const last = window.localStorage.getItem(LAST_KEY);
      if (last) els.input.value = `@${last}`;
    } catch {
      /* El último perfil es opcional. */
    }
  }
})();
