(() => {
  "use strict";

  const API_BASE = "https://www.tikwm.com/api/";
  const HISTORY_KEY = "tiktok-dl.history.v1";
  const MAX_HISTORY = 8;
  const REQUEST_TIMEOUT = 25000;
  const SAMPLE_URL = "https://www.tiktok.com/@tiktok/video/7106594312292453675";

  const $ = (selector, root = document) => root.querySelector(selector);

  const els = {
    form: $("#search-form"),
    input: $("#url-input"),
    searchBtn: $("#search-btn"),
    searchLabel: $("#search-btn .btn-label"),
    spinner: $("#search-btn .spinner"),
    pasteBtn: $("#paste-btn"),
    clearBtn: $("#clear-btn"),
    sampleBtn: $("#sample-btn"),
    status: $("#status"),
    result: $("#result"),
    cover: $("#result-cover"),
    coverFallback: $("#cover-fallback"),
    video: $("#result-video"),
    playBtn: $("#play-btn"),
    captureBtn: $("#capture-btn"),
    duration: $("#result-duration"),
    avatar: $("#result-avatar"),
    avatarFallback: $("#avatar-fallback"),
    nickname: $("#result-nickname"),
    handle: $("#result-handle"),
    open: $("#result-open"),
    copyBtn: $("#copy-btn"),
    title: $("#result-title"),
    stats: $("#result-stats"),
    dlHd: $("#dl-hd"),
    dlNormal: $("#dl-normal"),
    dlWm: $("#dl-wm"),
    sizeHd: $("#size-hd"),
    sizeNormal: $("#size-normal"),
    sizeWm: $("#size-wm"),
    progress: $("#progress"),
    progressBar: $("#progress .progress-bar"),
    progressFill: $("#progress-fill"),
    progressText: $("#progress-text"),
    cancelDownload: $("#cancel-download"),
    historySection: $("#history-section"),
    historyList: $("#history-list"),
    clearHistory: $("#clear-history"),
    captureSection: $("#capture-section"),
    captureList: $("#capture-list"),
    clearCaptures: $("#clear-captures"),
  };

  const compactNumber = new Intl.NumberFormat("es-ES", {
    notation: "compact",
    maximumFractionDigits: 1,
  });

  let current = null;
  let loading = false;
  let downloadController = null;
  let downloadToken = 0;
  let lastSearchAt = 0;
  let suppressVideoError = false;
  let captures = [];

  function formatCount(value) {
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? compactNumber.format(number) : "—";
  }

  function formatDuration(value) {
    const total = Math.round(Number(value) || 0);
    if (!total) return "";
    const minutes = Math.floor(total / 60);
    const seconds = String(total % 60).padStart(2, "0");
    return `${minutes}:${seconds}`;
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

  function safeHttpUrl(value) {
    try {
      const url = new URL(String(value), window.location.href);
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
    } catch {
      return "";
    }
  }

  function extractTikTokUrl(raw) {
    if (!raw) return null;
    let text = String(raw).trim();
    if (!text) return null;

    const full = text.match(/https?:\/\/(?:[\w-]+\.)*tiktok\.com\/[^\s<>"'）】»]+/i);
    if (full) {
      text = full[0];
    } else {
      const bare = text.match(/(?:^|[\s(])((?:[\w-]+\.)*tiktok\.com\/[^\s<>"'）】»]+)/i);
      if (!bare) return null;
      text = `https://${bare[1]}`;
    }

    text = text.replace(/[)\].,;:!?]+$/g, "");

    try {
      const url = new URL(text);
      if (!/(^|\.)tiktok\.com$/i.test(url.hostname)) return null;
      if (!url.pathname || url.pathname === "/") return null;
      [
        "is_from_webapp",
        "sender_device",
        "web_id",
        "source",
        "share_app_id",
        "share_link_id",
        "tt_from",
        "utm_source",
        "utm_medium",
        "utm_campaign",
      ].forEach((param) => url.searchParams.delete(param));
      return url.toString();
    } catch {
      return null;
    }
  }

  function setStatus(message, tone = "info") {
    els.status.className = `status${tone ? ` ${tone}` : ""}`;
    els.status.textContent = message;
  }

  function clearStatus() {
    setStatus("", "");
  }

  function setStatusLink(message, href) {
    els.status.className = "status error";
    els.status.textContent = "";
    const text = document.createElement("span");
    text.textContent = message;
    const link = document.createElement("a");
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Abrir el vídeo en una pestaña nueva";
    els.status.append(text, link);
  }

  function setLoading(value) {
    loading = value;
    els.searchBtn.disabled = value;
    els.input.disabled = value;
    els.spinner.hidden = !value;
    els.searchLabel.textContent = value ? "Buscando…" : "Buscar vídeo";
    els.form.setAttribute("aria-busy", String(value));
  }

  function updateQuery(url) {
    try {
      const pageUrl = new URL(window.location.href);
      if (url) pageUrl.searchParams.set("url", url);
      else pageUrl.searchParams.delete("url");
      window.history.replaceState(null, "", pageUrl);
    } catch {
      /* La URL compartida es una mejora opcional. */
    }
  }

  function mapError(error) {
    if (error && error.name === "AbortError") {
      return "La búsqueda tardó demasiado. Revisa tu conexión e inténtalo otra vez.";
    }

    const raw = String((error && error.message) || "").trim();
    const low = raw.toLowerCase();

    if (low.includes("limit") || low.includes("too many") || low.includes("frequent") || low.includes("busy")) {
      return "Demasiadas búsquedas seguidas. Espera unos segundos y vuelve a intentarlo.";
    }
    if (
      low.includes("private") ||
      low.includes("not exist") ||
      low.includes("removed") ||
      low.includes("deleted") ||
      low.includes("unavailable")
    ) {
      return "El vídeo no está disponible: puede ser privado, haber sido eliminado o tener restricciones.";
    }
    if (low.includes("parse") || low.includes("url")) {
      return "No se pudo leer ese enlace. Comprueba que es un vídeo público de TikTok.";
    }
    if (low.includes("failed to fetch") || low.includes("network") || low.includes("load failed")) {
      return "No se pudo conectar con el servicio. Revisa tu conexión o inténtalo más tarde.";
    }
    if (low.includes("http")) {
      return "El servicio de descarga no está disponible ahora mismo. Inténtalo más tarde.";
    }
    return raw || "Ha ocurrido un error inesperado. Inténtalo de nuevo.";
  }

  async function fetchVideoInfo(url) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

    try {
      const endpoint = `${API_BASE}?url=${encodeURIComponent(url)}&hd=1`;
      const response = await fetch(endpoint, {
        headers: { Accept: "application/json" },
        signal: controller.signal,
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(`El servicio respondió con HTTP ${response.status}.`);
      }

      let json;
      try {
        json = await response.json();
      } catch {
        throw new Error("El servicio devolvió una respuesta no válida. Inténtalo de nuevo.");
      }

      if (!json || json.code !== 0 || !json.data) {
        throw new Error(String((json && json.msg) || "No se pudo obtener ese vídeo."));
      }

      const data = json.data;
      if (Array.isArray(data.images) && data.images.length && !data.play) {
        throw new Error("Ese enlace es un carrusel de fotos. Esta herramienta descarga vídeos MP4.");
      }
      if (!data.play && !data.hdplay) {
        throw new Error(
          "Este vídeo no tiene una descarga disponible. Puede ser privado, tener restricciones o haber sido eliminado."
        );
      }
      return data;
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

  function setupDownloadButton(button, sizeElement, url, sizeText) {
    button.hidden = !url;
    button.dataset.url = url || "";
    sizeElement.textContent = sizeText || "—";
  }

  function renderResult(data, sourceUrl) {
    const author = data.author || {};
    const nickname = String(author.nickname || author.unique_id || "Autor desconocido");
    const handle = author.unique_id ? `@${author.unique_id}` : "";
    const title = String(data.title || data.content_desc || "Vídeo de TikTok").trim();
    const cover = safeHttpUrl(data.origin_cover || data.cover || data.ai_dynamic_cover);
    const avatar = safeHttpUrl(author.avatar);
    const duration = formatDuration(data.duration);

    hideVideoPreview();
    els.progress.hidden = true;
    els.progressFill.style.width = "0%";
    els.progressBar.classList.remove("indeterminate");

    els.nickname.textContent = nickname;
    els.title.textContent = title;

    if (handle) {
      els.handle.textContent = handle;
      els.handle.href = `https://www.tiktok.com/${handle}`;
      els.handle.hidden = false;
    } else {
      els.handle.hidden = true;
    }

    els.open.href = sourceUrl;

    if (cover) {
      els.cover.src = cover;
      els.cover.alt = `Miniatura del vídeo de ${nickname}`;
      els.cover.hidden = false;
      els.coverFallback.hidden = true;
      els.cover.onerror = () => {
        els.cover.hidden = true;
        els.coverFallback.hidden = false;
      };
    } else {
      els.cover.removeAttribute("src");
      els.cover.hidden = true;
      els.coverFallback.hidden = false;
    }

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

    if (duration) {
      els.duration.textContent = duration;
      els.duration.hidden = false;
    } else {
      els.duration.hidden = true;
    }

    els.stats.replaceChildren(
      createStat("Reproducciones", data.play_count),
      createStat("Me gusta", data.digg_count),
      createStat("Comentarios", data.comment_count),
      createStat("Compartidos", data.share_count)
    );

    const hdUrl = safeHttpUrl(data.hdplay);
    const normalUrl = safeHttpUrl(data.play);
    const wmUrl = safeHttpUrl(data.wmplay);

    setupDownloadButton(els.dlHd, els.sizeHd, hdUrl, formatBytes(data.hd_size));
    setupDownloadButton(els.dlNormal, els.sizeNormal, normalUrl, formatBytes(data.size));
    setupDownloadButton(els.dlWm, els.sizeWm, wmUrl, formatBytes(data.wm_size));

    els.dlHd.classList.toggle("is-primary", Boolean(hdUrl));
    els.dlNormal.classList.toggle("is-primary", !hdUrl && Boolean(normalUrl));

    els.result.hidden = false;
    current = { data, sourceUrl };
  }

  async function handleSearch(raw, options = {}) {
    if (loading) return;

    const url = extractTikTokUrl(raw);
    if (!url) {
      setStatus(
        "Introduce un enlace válido de TikTok. Por ejemplo: https://www.tiktok.com/@usuario/video/1234567890",
        "error"
      );
      els.input.focus();
      return;
    }

    const now = Date.now();
    if (now - lastSearchAt < 800) {
      setStatus("Espera un momento antes de buscar otro vídeo.", "info");
      return;
    }
    lastSearchAt = now;

    setLoading(true);
    clearStatus();
    hideVideoPreview();
    clearCaptures();
    els.result.hidden = true;

    try {
      const data = await fetchVideoInfo(url);
      renderResult(data, url);
      rememberVideo(data, url);
      updateQuery(url);
      clearStatus();

      if (options.scroll !== false) {
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        els.result.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      }
    } catch (error) {
      current = null;
      els.result.hidden = true;
      setStatus(mapError(error), "error");
    } finally {
      setLoading(false);
    }
  }

  function buildFilename(data, kind) {
    const handle = String((data.author && data.author.unique_id) || "tiktok").replace(/[^\w.-]+/g, "");
    const id = String(data.id || Date.now()).replace(/[^\w.-]+/g, "");
    const suffix = kind === "hd" ? "-hd" : kind === "wm" ? "-wm" : "";
    return `tiktok-${handle}-${id}${suffix}.mp4`;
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

  function formatCaptureTime(seconds) {
    const total = Math.max(0, Number(seconds) || 0);
    const minutes = Math.floor(total / 60);
    const secs = Math.floor(total % 60);
    const tenths = Math.floor((total % 1) * 10);
    return `${minutes}:${String(secs).padStart(2, "0")}.${tenths}`;
  }

  function buildCaptureFilename(data, seconds) {
    const handle = String((data.author && data.author.unique_id) || "tiktok").replace(/[^\w.-]+/g, "");
    const id = String(data.id || Date.now()).replace(/[^\w.-]+/g, "");
    const stamp = String(Math.floor(Number(seconds) || 0)).padStart(3, "0");
    return `tiktok-${handle}-${id}-captura-${stamp}s.png`;
  }

  function renderCaptures() {
    els.captureSection.hidden = captures.length === 0;
    els.captureList.replaceChildren(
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
          captures = captures.filter((capture) => capture.id !== item.id);
          URL.revokeObjectURL(item.url);
          renderCaptures();
        });

        actions.append(download, remove);
        caption.append(time, actions);
        figure.append(link, caption);
        return figure;
      })
    );
  }

  function addCapture(blob, seconds, filename) {
    const url = URL.createObjectURL(blob);
    captures.push({
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      url,
      seconds,
      filename,
    });

    while (captures.length > 8) {
      const removed = captures.shift();
      URL.revokeObjectURL(removed.url);
    }
    renderCaptures();
  }

  function clearCaptures() {
    captures.forEach((item) => URL.revokeObjectURL(item.url));
    captures = [];
    renderCaptures();
  }

  async function captureFrame() {
    if (!current) return;

    const video = els.video;
    if (video.hidden || !video.videoWidth || !video.videoHeight) {
      setStatus("Reproduce el vídeo y espera a que cargue para capturar un fotograma.", "info");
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
      const filename = buildCaptureFilename(current.data, seconds);
      triggerDownload(blob, filename);
      addCapture(blob, seconds, filename);
      setStatus(`Captura guardada como PNG (${formatCaptureTime(seconds)}).`, "success");
    } catch (error) {
      if (error && error.name === "SecurityError") {
        setStatus(
          "El CDN del vídeo no permite capturar fotogramas. Descarga el MP4 y captura desde tu reproductor.",
          "error"
        );
      } else {
        setStatus("No se pudo capturar el fotograma. Inténtalo de nuevo.", "error");
      }
    }
  }

  async function downloadVideo(url, filename, button) {
    if (downloadController) return;

    const controller = new AbortController();
    downloadController = controller;
    const token = ++downloadToken;
    const buttons = [els.dlHd, els.dlNormal, els.dlWm];
    let success = false;

    buttons.forEach((item) => {
      item.disabled = true;
    });
    button.classList.add("is-busy");

    els.progress.hidden = false;
    els.progressBar.classList.remove("indeterminate");
    els.progressFill.style.width = "0%";
    els.progressText.textContent = "Conectando…";
    els.cancelDownload.hidden = false;

    try {
      const response = await fetch(url, {
        signal: controller.signal,
        mode: "cors",
        credentials: "omit",
        cache: "no-store",
      });

      if (!response.ok) throw new Error(`El servidor del vídeo respondió con HTTP ${response.status}.`);

      const total = Number(response.headers.get("content-length")) || 0;
      const contentType = response.headers.get("content-type") || "video/mp4";

      if (!response.body || typeof response.body.getReader !== "function") {
        const blob = await response.blob();
        if (!blob.size) throw new Error("El archivo descargado está vacío.");
        triggerDownload(blob, filename);
        success = true;
        els.progressFill.style.width = "100%";
        els.progressText.textContent = "¡Descarga iniciada!";
        setStatus("Descarga iniciada. Revisa la carpeta de descargas de tu navegador.", "success");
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
          const percent = Math.min(100, (received / total) * 100);
          els.progressFill.style.width = `${percent.toFixed(1)}%`;
          els.progressText.textContent = `${Math.floor(percent)}% · ${formatBytes(received)} de ${formatBytes(total)}`;
        } else {
          els.progressBar.classList.add("indeterminate");
          els.progressText.textContent = `Descargando… ${formatBytes(received)}`;
        }
      }

      if (!received) throw new Error("El archivo descargado está vacío.");

      const blob = new Blob(chunks, { type: contentType });
      triggerDownload(blob, filename);
      success = true;
      els.progressBar.classList.remove("indeterminate");
      els.progressFill.style.width = "100%";
      els.progressText.textContent = "¡Descarga iniciada!";
      setStatus("Descarga iniciada. Revisa la carpeta de descargas de tu navegador.", "success");
    } catch (error) {
      els.progress.hidden = true;
      if (error && error.name === "AbortError") {
        setStatus("Descarga cancelada.", "info");
      } else {
        const fallback = safeHttpUrl(url);
        if (fallback) {
          setStatusLink("No se pudo descargar directamente. ", fallback);
        } else {
          setStatus("No se pudo descargar el vídeo. Inténtalo de nuevo.", "error");
        }
      }
    } finally {
      if (downloadController === controller) downloadController = null;
      buttons.forEach((item) => {
        item.disabled = false;
      });
      button.classList.remove("is-busy");
      els.cancelDownload.hidden = true;
      els.progressBar.classList.remove("indeterminate");

      if (success) {
        window.setTimeout(() => {
          if (token === downloadToken) els.progress.hidden = true;
        }, 1800);
      }
    }
  }

  function handleDownload(quality) {
    if (!current) return;
    const data = current.data;
    const options = {
      hd: { url: safeHttpUrl(data.hdplay), kind: "hd" },
      normal: { url: safeHttpUrl(data.play), kind: "normal" },
      wm: { url: safeHttpUrl(data.wmplay), kind: "wm" },
    };
    const option = options[quality];

    if (!option || !option.url) {
      setStatus("Esa calidad no está disponible para este vídeo.", "error");
      return;
    }

    const button = {
      hd: els.dlHd,
      normal: els.dlNormal,
      wm: els.dlWm,
    }[quality];

    downloadVideo(option.url, buildFilename(data, option.kind), button);
  }

  function loadHistory() {
    try {
      const raw = window.localStorage.getItem(HISTORY_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((item) => item && item.id && item.url) : [];
    } catch {
      return [];
    }
  }

  function saveHistory(items) {
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
    } catch {
      /* El historial es opcional. */
    }
  }

  function rememberVideo(data, sourceUrl) {
    const entry = {
      id: String(data.id || sourceUrl),
      url: sourceUrl,
      handle: data.author && data.author.unique_id ? `@${data.author.unique_id}` : "TikTok",
      title: String(data.title || data.content_desc || "Vídeo de TikTok").slice(0, 100),
      cover: safeHttpUrl(data.origin_cover || data.cover || data.ai_dynamic_cover),
      at: Date.now(),
    };
    const items = loadHistory().filter((item) => item.id !== entry.id);
    items.unshift(entry);
    saveHistory(items.slice(0, MAX_HISTORY));
    renderHistory();
  }

  function renderHistory() {
    const items = loadHistory();
    els.historySection.hidden = items.length === 0;

    els.historyList.replaceChildren(
      ...items.map((item) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "history-item";
        button.title = item.title || item.url;
        button.setAttribute("aria-label", `Buscar de nuevo ${item.handle}: ${item.title || item.url}`);
        button.addEventListener("click", () => {
          els.input.value = item.url;
          els.input.dispatchEvent(new Event("input"));
          handleSearch(item.url);
        });

        if (item.cover) {
          const image = document.createElement("img");
          image.src = item.cover;
          image.alt = "";
          image.loading = "lazy";
          image.referrerPolicy = "no-referrer";
          button.appendChild(image);
        }

        const label = document.createElement("span");
        label.textContent = `${item.handle} · ${item.title}`;
        button.appendChild(label);
        return button;
      })
    );
  }

  function hideVideoPreview() {
    suppressVideoError = true;
    try {
      els.video.pause();
    } catch {
      /* El vídeo puede no estar cargado. */
    }
    els.video.removeAttribute("src");
    els.video.hidden = true;
    els.video.load();
    els.playBtn.hidden = false;
    els.captureBtn.hidden = true;
    els.captureBtn.disabled = true;
    window.setTimeout(() => {
      suppressVideoError = false;
    }, 500);
  }

  function playPreview() {
    if (!current) return;
    const url = safeHttpUrl(current.data.hdplay || current.data.play);
    if (!url) {
      setStatus("No se puede reproducir la vista previa de este vídeo.", "error");
      return;
    }
    suppressVideoError = false;
    els.video.crossOrigin = "anonymous";
    els.video.src = url;
    els.video.hidden = false;
    els.playBtn.hidden = true;
    els.captureBtn.hidden = false;
    els.captureBtn.disabled = true;
    const promise = els.video.play();
    if (promise && typeof promise.catch === "function") promise.catch(() => {});
  }

  els.form.addEventListener("submit", (event) => {
    event.preventDefault();
    handleSearch(els.input.value);
  });

  els.input.addEventListener("input", () => {
    els.clearBtn.hidden = !els.input.value;
    if (els.status.classList.contains("error")) clearStatus();
  });

  els.pasteBtn.addEventListener("click", async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        els.input.value = text.trim();
        els.input.dispatchEvent(new Event("input"));
        els.input.focus();
        setStatus("Enlace pegado. Pulsa «Buscar vídeo».", "info");
      } else {
        els.input.focus();
      }
    } catch {
      els.input.focus();
      setStatus("Tu navegador no permite pegar automáticamente. Usa Ctrl+V o mantén pulsado para pegar.", "info");
    }
  });

  els.clearBtn.addEventListener("click", () => {
    if (downloadController) downloadController.abort();
    els.input.value = "";
    els.clearBtn.hidden = true;
    els.input.focus();
    els.result.hidden = true;
    els.progress.hidden = true;
    current = null;
    hideVideoPreview();
    clearCaptures();
    clearStatus();
    updateQuery("");
  });

  els.sampleBtn.addEventListener("click", () => {
    els.input.value = SAMPLE_URL;
    els.input.dispatchEvent(new Event("input"));
    handleSearch(SAMPLE_URL);
  });

  els.playBtn.addEventListener("click", playPreview);
  els.captureBtn.addEventListener("click", captureFrame);
  els.clearCaptures.addEventListener("click", clearCaptures);

  els.video.addEventListener("loadeddata", () => {
    if (!els.video.hidden) els.captureBtn.disabled = false;
  });

  els.video.addEventListener("error", () => {
    if (suppressVideoError) return;
    els.video.hidden = true;
    els.playBtn.hidden = false;
    els.captureBtn.hidden = true;
    els.captureBtn.disabled = true;
    setStatus("No se pudo cargar la vista previa del vídeo. Puedes descargarlo con los botones de abajo.", "info");
  });

  els.copyBtn.addEventListener("click", async () => {
    if (!current) return;
    try {
      await navigator.clipboard.writeText(current.sourceUrl);
      setStatus("Enlace copiado al portapapeles.", "success");
    } catch {
      setStatus("No se pudo copiar automáticamente. Copia el enlace desde la barra de direcciones.", "error");
    }
  });

  els.cancelDownload.addEventListener("click", () => {
    if (downloadController) downloadController.abort();
  });

  [els.dlHd, els.dlNormal, els.dlWm].forEach((button) => {
    button.addEventListener("click", () => handleDownload(button.dataset.quality));
  });

  els.clearHistory.addEventListener("click", () => {
    if (!window.confirm("¿Borrar todas las búsquedas recientes?")) return;
    saveHistory([]);
    renderHistory();
  });

  renderHistory();

  const initialUrl = new URLSearchParams(window.location.search).get("url");
  if (initialUrl) {
    els.input.value = initialUrl;
    els.clearBtn.hidden = false;
    handleSearch(initialUrl, { scroll: false });
  }
})();
