(function () {
  "use strict";

  const FALLBACK_ICON_URI =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><rect width="192" height="192" rx="44" fill="#181922"/><path d="M96 42v74M66 88l30 30 30-30M58 142h76" fill="none" stroke="#c3c0ff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    );

  const ICONS = {
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v12M6.8 11L12 16.3 17.2 11M5.2 19.8h13.6"/></svg>',
    paste: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5.8" y="5.2" width="12.4" height="15" rx="2.4"/><rect x="8.8" y="3.2" width="6.4" height="3.4" rx="1.4" fill="currentColor" stroke="none"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><circle cx="10.8" cy="10.8" r="5.8"/><path d="M15.2 15.2L19.8 19.8"/></svg>',
    video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="3.8" y="5.2" width="16.4" height="13.6" rx="3.4"/><polygon points="10,8.6 15.5,12 10,15.4" fill="currentColor" stroke="none"/></svg>',
    audio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8.2" cy="16.8" r="2.8" fill="currentColor" stroke="none"/><circle cx="17" cy="15.2" r="2.8" fill="currentColor" stroke="none"/><path d="M10.8 16.8V6.2L19.5 4.5v10.6"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.8" y="4.2" width="16.4" height="15.6" rx="3.4"/><circle cx="8.8" cy="9.2" r="1.7" fill="currentColor" stroke="none"/><path d="M4.8 17.8l5.8-5.3 3.3 3.1 2.9-2.6 2.8 4.8"/></svg>',
    carousel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="5.8" y="4.2" width="12.4" height="15.6" rx="2.8"/><path d="M2.8 6.8v10.4M21.2 6.8v10.4"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5.2 12.5l4.8 4.8L18.8 7.2"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6.8 6.8l10.4 10.4M17.2 6.8L6.8 17.2"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="17.2" cy="5.8" r="2.4"/><circle cx="6.2" cy="12" r="2.4"/><circle cx="17.2" cy="18.2" r="2.4"/><path d="M8.4 10.8l6.6-3.8M8.4 13.2l6.6 3.8"/></svg>',
    open: '<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="7.2,5.2 18.4,12 7.2,18.8"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.2" y="5.2" width="4" height="13.6" rx="1.5"/><rect x="13.8" y="5.2" width="4" height="13.6" rx="1.5"/></svg>',
    theme: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="5.2"/><path d="M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M18.5 5.5l-1.4 1.4M6.9 17.1l-1.4 1.4"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.2 11.5L12 4.8l7.8 6.7M6.8 10.6v8.6h10.4v-8.6"/></svg>',
    library: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="4.2" y="4.2" width="6.5" height="6.5" rx="1.8"/><rect x="13.3" y="4.2" width="6.5" height="6.5" rx="1.8"/><rect x="4.2" y="13.3" width="6.5" height="6.5" rx="1.8"/><rect x="13.3" y="13.3" width="6.5" height="6.5" rx="1.8"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3.8" y="8.2" width="9.6" height="7.6" rx="3.8"/><rect x="10.6" y="8.2" width="9.6" height="7.6" rx="3.8"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="8.2" r="4.1"/><path d="M4.8 19.6c1.2-3.6 4.1-5.6 7.2-5.6s6 2 7.2 5.6"/></svg>',
    repost: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5.8 9.2V6.2h12M14.8 3.6l3.4 2.6-3.4 2.6M18.2 14.8v3H6.2M9.2 15.2L5.8 17.8l3.4 2.6"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M18.6 12H5.4M10.5 6.8L5.2 12l5.3 5.2"/></svg>',
    star_outline: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"><polygon points="12,3.6 14.6,8.9 20.4,9.7 16.2,13.8 17.2,19.6 12,16.8 6.8,19.6 7.8,13.8 3.6,9.7 9.4,8.9"/></svg>',
    star_filled: '<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="12,3.6 14.6,8.9 20.4,9.7 16.2,13.8 17.2,19.6 12,16.8 6.8,19.6 7.8,13.8 3.6,9.7 9.4,8.9"/></svg>',
    queue: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.2 6.2h15.6M4.2 12h10.2M4.2 17.8h8.2M17.8 11v8.2M15 16.4l2.8 3 2.8-3"/></svg>',
    history: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.8 8.2A8.2 8.2 0 1 1 4.2 14"/><path d="M12 7.6v4.8l3.6 2.4"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5.2 6.2h13.6M9.2 6.2V4.3h5.6v1.9"/><rect x="6.8" y="6.2" width="10.4" height="13.4" rx="2"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M3.8 7.2h16.4M3.8 12h16.4M3.8 16.8h16.4"/><circle cx="8.6" cy="7.2" r="2.2" fill="currentColor" stroke="none"/><circle cx="15.8" cy="12" r="2.2" fill="currentColor" stroke="none"/><circle cx="10.6" cy="16.8" r="2.2" fill="currentColor" stroke="none"/></svg>',
    scissors: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="6.8" cy="7.2" r="2.6"/><circle cx="6.8" cy="16.8" r="2.6"/><path d="M9.1 8.4l10.5 9.4M9.1 15.6l10.5-9.4"/></svg>',
    shuffle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.2 7.8h4.8l6.2 8.4h4.4M4.2 16.2h4.8l6.2-8.4h4.4M17.2 5.2l2.8 2.6-2.8 2.6M17.2 13.6l2.8 2.6-2.8 2.6"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><polygon points="5.4,5.8 15.4,12 5.4,18.2" fill="currentColor" stroke="none"/><path d="M18 5.8v12.4"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><polygon points="18.6,5.8 8.6,12 18.6,18.2" fill="currentColor" stroke="none"/><path d="M6 5.8v12.4"/></svg>',
    sort: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4.2 6.8h15.6M4.2 12h10.8M4.2 17.2h6"/></svg>',
    hash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9.2 4.2L7.2 19.8M16.4 4.2l-2 15.6M4.8 9.2h14.8M4.2 14.8h14.8"/></svg>'
  };

  const STORAGE_KEYS = {
    HISTORY: "savetikito_demo_history_v1",
    FAVORITES: "savetikito_demo_favs_v1",
    LAST_CLIP: "savetikito_demo_last_clip_v1",
    LOCAL_SETTINGS: "savetikito_demo_settings_v1"
  };

  const SIMULATED_TOTAL_MB = 300;
  const ISLAND_RING_CIRCUMFERENCE = 2 * Math.PI * 16.5;

  const $ = (id) => document.getElementById(id);

  let dynamicIslandTimer = null;
  let apkToastTimer = null;
  let lastClientTikWmTs = 0;
  let simQueueList = [];
  let simQueueRunning = false;
  let simStepInterval = null;

  const state = {
    currentTab: 0,
    isHomeScreenOpen: false,
    settings: {
      videoQuality: "hd",
      audioFormat: "mp3",
      subfolderMode: 0,
      autoDownloadPaste: false,
      browserTriggerDownload: true,
      themeMode: "dark"
    },
    currentItem: null,
    selectedSlides: new Set(),
    activeSlideIndex: 0,
    detectedClipboardUrl: "",

    exploreMode: 0,
    accountResults: [],
    selectedAccount: null,
    profileFeedMode: 0,
    accountItems: [],
    accountNextCursor: 0,
    accountHasMore: false,
    accountMultiSelect: false,
    accountSelectedIdx: new Set(),

    topicQuery: "",
    topicChallengeId: "",
    topicItems: [],
    topicNextCursor: 0,
    topicHasMore: false,
    topicMultiSelect: false,
    topicSelectedIdx: new Set(),

    swipeFeedItems: [],
    swipeFeedTopicMode: false,
    swipeActiveIndex: 0,

    libraryRecords: [],
    filteredLibrary: [],
    libraryFilter: 0,
    librarySort: 0,
    libraryQuery: "",
    libraryMultiSelect: false,
    librarySelectedPaths: new Set(),

    queueJobs: [],
    activeQueueJob: null,
    pendingQueueCount: 0,

    playerPlaylist: [],
    playerIndex: 0,
    playerShuffle: false,
    playerRecord: null,
    playerIsVideo: false,
    playerIsImage: false,
    playerIsPlaying: false,
    playerProgressPct: 0,
    zoomScale: 1,

    trimContext: null,
    trimDurationMs: 15000,
    trimStartMs: 0,
    trimEndMs: 15000
  };

  function hydrateAllGlyphs(root = document) {
    root.querySelectorAll(".glyph[data-icon]").forEach((el) => {
      const key = el.getAttribute("data-icon");
      if (ICONS[key]) {
        el.innerHTML = ICONS[key];
      }
    });
  }

  function setGlyph(el, iconName) {
    if (!el) return;
    el.setAttribute("data-icon", iconName);
    if (ICONS[iconName]) {
      el.innerHTML = ICONS[iconName];
    }
  }

  function exitToIosHomeScreen() {
    const appRoot = $("phoneAppRoot");
    const screen = $("iphoneScreen");
    const home = $("iosHomeScreen");
    if (!appRoot || !screen || !home) return;
    pauseAllSwipeMedia();
    stopInlinePreviewVideo();
    stopTrimmerPreview();
    state.isHomeScreenOpen = true;
    appRoot.classList.add("app-minimized");
    screen.classList.add("is-home-open");
    home.setAttribute("aria-hidden", "false");
  }

  function openSaveTikiToFromHome() {
    const appRoot = $("phoneAppRoot");
    const screen = $("iphoneScreen");
    const home = $("iosHomeScreen");
    if (!appRoot || !screen || !home) return;
    state.isHomeScreenOpen = false;
    if (hooks.opened) hooks.opened("savetikito");
    appRoot.classList.remove("app-minimized");
    screen.classList.remove("is-home-open");
    home.setAttribute("aria-hidden", "true");
  }

  const overlayCloseTimers = {};
  let expandedModule = null;
  let moduleBusy = false;

  function overlayOf(which) {
    return which === "nc" ? $("notifCenter") : $("controlCenter");
  }

  function getOverlayProgress(el) {
    return parseFloat(el.style.getPropertyValue("--p")) || 0;
  }

  function setOverlayProgress(el, p) {
    el.style.setProperty("--p", String(Math.round(p * 1000) / 1000));
  }

  function rubberBand(p) {
    if (p <= 0) return 0;
    if (p <= 1) return p;
    return 1 + (1 - 1 / ((p - 1) * 1.6 + 1)) * 0.22;
  }

  function syncScreenFlags() {
    const screen = $("iphoneScreen");
    const nc = $("notifCenter");
    const cc = $("controlCenter");
    if (!screen || !nc || !cc) return;
    screen.classList.toggle("cc-open", cc.classList.contains("open"));
    screen.classList.toggle("nc-open", nc.classList.contains("open"));
    screen.classList.toggle("cc-live", cc.classList.contains("live"));
  }

  function isSystemOverlayOpen() {
    return $("notifCenter").classList.contains("open") || $("controlCenter").classList.contains("open");
  }

  function animateOverlay(el, open) {
    if (!el) return;
    clearTimeout(overlayCloseTimers[el.id]);
    el.classList.remove("live");
    void el.offsetWidth;
    if (open) {
      el.classList.remove("closing");
      el.classList.add("open");
      el.setAttribute("aria-hidden", "false");
      setOverlayProgress(el, 1);
    } else {
      if (el.id === "controlCenter") collapseAllModules(true);
      const wasShown = el.classList.contains("open") || getOverlayProgress(el) > 0;
      el.classList.remove("open");
      el.setAttribute("aria-hidden", "true");
      if (wasShown) {
        el.classList.add("closing");
        overlayCloseTimers[el.id] = setTimeout(() => el.classList.remove("closing"), 720);
      }
      setOverlayProgress(el, 0);
    }
    syncScreenFlags();
  }

  function setSystemOverlay(which) {
    const nc = $("notifCenter");
    const cc = $("controlCenter");
    if (!nc || !cc) return;
    if (which !== "nc" && (nc.classList.contains("open") || nc.classList.contains("live"))) animateOverlay(nc, false);
    if (which !== "cc" && (cc.classList.contains("open") || cc.classList.contains("live"))) animateOverlay(cc, false);
    if (which) {
      hideBanner();
      if (which === "cc") renderNowPlaying();
      animateOverlay(overlayOf(which), true);
    }
  }

  function bindPullZone(zone, which) {
    if (!zone) return;
    let startY = null;
    let dragging = false;
    let suppressClick = false;
    const distance = which === "cc" ? 300 : 360;

    zone.addEventListener("pointerdown", (e) => {
      if (which === "cc" && !canOpenControlCenter()) return;
      startY = e.clientY;
      dragging = false;
      if (zone.setPointerCapture) zone.setPointerCapture(e.pointerId);
    });

    zone.addEventListener("pointermove", (e) => {
      if (startY === null) return;
      const dy = e.clientY - startY;
      const el = overlayOf(which);
      if (!dragging && dy > 6) {
        dragging = true;
        const other = overlayOf(which === "nc" ? "cc" : "nc");
        if (other.classList.contains("open")) animateOverlay(other, false);
        clearTimeout(overlayCloseTimers[el.id]);
        el.classList.remove("closing");
        el.classList.add("live");
        hideBanner();
        if (which === "cc") renderNowPlaying();
        syncScreenFlags();
      }
      if (dragging) setOverlayProgress(el, rubberBand(dy / distance));
    });

    const end = () => {
      if (startY === null) return;
      if (dragging) {
        const el = overlayOf(which);
        suppressClick = true;
        animateOverlay(el, getOverlayProgress(el) > 0.26);
      }
      startY = null;
      dragging = false;
    };

    zone.addEventListener("pointerup", end);
    zone.addEventListener("pointercancel", end);
    zone.addEventListener("click", () => {
      if (suppressClick) {
        suppressClick = false;
        return;
      }
      if (which === "cc" && !canOpenControlCenter()) return;
      setSystemOverlay(which);
    });
    zone.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setSystemOverlay(which);
      }
    });
  }

  function bindOverlaySwipeClose(el) {
    if (!el) return;
    let startY = null;
    let startX = 0;
    let dragging = false;
    let suppressClick = false;

    el.addEventListener("pointerdown", (e) => {
      if (!el.classList.contains("open")) return;
      if (e.target.closest(".cc-slider, .mb-progress, .mb-volume")) return;
      startY = e.clientY;
      startX = e.clientX;
      dragging = false;
    });

    el.addEventListener("pointermove", (e) => {
      if (startY === null) return;
      const dy = startY - e.clientY;
      if (!dragging && dy > 10 && dy > Math.abs(e.clientX - startX)) {
        if (expandedModule) {
          startY = null;
          return;
        }
        dragging = true;
        cancelNetLongPress();
        el.classList.add("live");
        syncScreenFlags();
        if (el.setPointerCapture) el.setPointerCapture(e.pointerId);
      }
      if (dragging) setOverlayProgress(el, Math.max(0, 1 - dy / 320));
    });

    const end = (e) => {
      if (startY === null) return;
      if (dragging) {
        suppressClick = true;
        animateOverlay(el, getOverlayProgress(el) > 0.72);
      } else if (e && e.target && !e.target.closest(".lg-glass, button, .cc-slider, .cc-page")) {
        if (expandedModule) collapseAllModules(false);
        else if (ccEditing && el.id === "controlCenter") setCcEditing(false);
        else animateOverlay(el, false);
      }
      startY = null;
      dragging = false;
    };

    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", () => {
      startY = null;
      if (dragging) animateOverlay(el, getOverlayProgress(el) > 0.72);
      dragging = false;
    });
    el.addEventListener(
      "click",
      (e) => {
        if (suppressClick) {
          suppressClick = false;
          e.stopPropagation();
          e.preventDefault();
        }
      },
      true
    );
  }

  function relRect(node, host) {
    const a = node.getBoundingClientRect();
    const b = host.getBoundingClientRect();
    return { left: a.left - b.left, top: a.top - b.top, width: a.width, height: a.height };
  }

  function placeBox(el, r) {
    el.style.left = r.left + "px";
    el.style.top = r.top + "px";
    el.style.width = r.width + "px";
    el.style.height = r.height + "px";
  }

  function dimGridFor(tile, on) {
    const cc = $("controlCenter");
    tile.classList.toggle("cc-src-hidden", on);
    $("ccGrid").classList.toggle("cc-dim", on);
    cc.classList.toggle("module-open", on);
  }

  function expandMediaModule() {
    if (expandedModule || moduleBusy) return;
    const cc = $("controlCenter");
    const tile = $("ccMediaTile");
    const big = $("ccMediaBig");
    const r = relRect(tile, cc);
    const W = cc.clientWidth;
    const H = cc.clientHeight;
    big.classList.add("no-anim");
    big.classList.remove("hidden-module", "show-content", "is-open");
    placeBox(big, r);
    void big.offsetWidth;
    big.classList.remove("no-anim");
    dimGridFor(tile, true);
    placeBox(big, {
      left: 16,
      top: Math.round(H * 0.25),
      width: W - 32,
      height: Math.round(H * 0.56)
    });
    big.classList.add("is-open");
    setTimeout(() => {
      if (expandedModule === "media") big.classList.add("show-content");
    }, 120);
    expandedModule = "media";
  }

  function collapseMediaModule(instant) {
    const cc = $("controlCenter");
    const tile = $("ccMediaTile");
    const big = $("ccMediaBig");
    expandedModule = null;
    big.classList.remove("show-content");
    if (instant) {
      big.classList.add("hidden-module");
      big.classList.remove("is-open");
      dimGridFor(tile, false);
      return;
    }
    moduleBusy = true;
    placeBox(big, relRect(tile, cc));
    big.classList.remove("is-open");
    $("ccGrid").classList.remove("cc-dim");
    cc.classList.remove("module-open");
    setTimeout(() => {
      tile.classList.remove("cc-src-hidden");
      big.classList.add("hidden-module");
      moduleBusy = false;
    }, 470);
  }

  function netItemOffsets(big, tile, cc) {
    const tr = relRect(tile, cc);
    const cx = tr.left + tr.width / 2;
    const cy = tr.top + tr.height / 2;
    return Array.from(big.querySelectorAll(".cc-net-item")).map((it) => {
      const r = relRect(it, cc);
      return { it, dx: cx - (r.left + r.width / 2), dy: cy - (r.top + r.height / 2) };
    });
  }

  function expandNetModule() {
    if (expandedModule || moduleBusy) return;
    const cc = $("controlCenter");
    const tile = $("ccNetTile");
    const big = $("ccNetBig");
    big.classList.add("is-open");
    big.querySelectorAll(".cc-net-item").forEach((it) => {
      it.style.transition = "none";
      it.style.transform = "";
      it.style.opacity = "";
    });
    const list = netItemOffsets(big, tile, cc);
    list.forEach(({ it, dx, dy }) => {
      it.style.transform = `translate(${dx}px, ${dy}px) scale(0.32)`;
      it.style.opacity = "0";
    });
    void big.offsetWidth;
    dimGridFor(tile, true);
    list.forEach(({ it }, i) => {
      it.style.transition = `transform 0.62s cubic-bezier(0.2, 1.22, 0.32, 1) ${i * 28}ms, opacity 0.28s ease ${i * 28}ms`;
      it.style.transform = "translate(0px, 0px) scale(1)";
      it.style.opacity = "1";
    });
    expandedModule = "net";
  }

  function collapseNetModule(instant) {
    const cc = $("controlCenter");
    const tile = $("ccNetTile");
    const big = $("ccNetBig");
    expandedModule = null;
    if (instant) {
      big.classList.remove("is-open");
      dimGridFor(tile, false);
      return;
    }
    moduleBusy = true;
    const items = Array.from(big.querySelectorAll(".cc-net-item"));
    items.forEach((it) => {
      it.style.transition = "none";
      it.style.transform = "";
    });
    const list = netItemOffsets(big, tile, cc);
    items.forEach((it) => {
      it.style.transform = "translate(0px, 0px) scale(1)";
    });
    void big.offsetWidth;
    list.forEach(({ it, dx, dy }, i) => {
      const d = (list.length - 1 - i) * 16;
      it.style.transition = `transform 0.4s cubic-bezier(0.4, 0, 0.2, 1) ${d}ms, opacity 0.3s ease ${d + 60}ms`;
      it.style.transform = `translate(${dx}px, ${dy}px) scale(0.32)`;
      it.style.opacity = "0";
    });
    $("ccGrid").classList.remove("cc-dim");
    cc.classList.remove("module-open");
    setTimeout(() => {
      tile.classList.remove("cc-src-hidden");
      big.classList.remove("is-open");
      moduleBusy = false;
    }, 480);
  }

  function collapseAllModules(instant) {
    if (expandedModule === "media") collapseMediaModule(instant);
    else if (expandedModule === "net") collapseNetModule(instant);
    else if (expandedModule === "focus") closeFocusMenu(instant);
    if (instant && ccEditing) setCcEditing(false);
  }

  let netLongPressTimer = null;
  let netLongPressFired = false;

  function cancelNetLongPress() {
    clearTimeout(netLongPressTimer);
    netLongPressTimer = null;
  }

  function bindControlCenterVisuals() {
    document.querySelectorAll("#controlCenter [data-on-color]").forEach((btn) => {
      btn.style.setProperty("--on-color", btn.getAttribute("data-on-color"));
    });

    document.querySelectorAll("#controlCenter [data-key], #controlCenter [data-action]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (netLongPressFired) {
          netLongPressFired = false;
          return;
        }
        handleCcControl(btn);
      });
    });

    const netTile = $("ccNetTile");
    netTile.addEventListener("pointerdown", () => {
      netLongPressFired = false;
      if (ccEditing) return;
      cancelNetLongPress();
      netLongPressTimer = setTimeout(() => {
        netLongPressFired = true;
        expandNetModule();
      }, 420);
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => netTile.addEventListener(ev, cancelNetLongPress));
    netTile.addEventListener("click", (e) => {
      if (ccEditing) return;
      if (e.target === netTile || e.target.classList.contains("cc-c-mini-grid")) expandNetModule();
    });

    $("ccMediaTile").addEventListener("click", (e) => {
      if (ccEditing) return;
      if (e.target.closest(".cc-media-ctrls button, .cc-airplay")) return;
      expandMediaModule();
    });

    $("ccMediaBig").addEventListener("click", (e) => {
      if (e.target.closest("button, .mb-progress, .mb-volume")) return;
      collapseMediaModule(false);
    });

    document.querySelectorAll("#controlCenter .cc-slider").forEach((slider) => {
      let active = false;
      const apply = (clientY) => {
        const r = slider.getBoundingClientRect();
        const pct = Math.max(0, Math.min(100, ((r.bottom - clientY) / r.height) * 100));
        slider.style.setProperty("--v", pct.toFixed(1) + "%");
        onSliderChange(slider.dataset.slider, pct / 100);
      };
      slider.addEventListener("pointerdown", (e) => {
        active = true;
        slider.classList.add("dragging");
        if (slider.setPointerCapture) slider.setPointerCapture(e.pointerId);
        apply(e.clientY);
      });
      slider.addEventListener("pointermove", (e) => {
        if (active) apply(e.clientY);
      });
      const end = () => {
        active = false;
        slider.classList.remove("dragging");
        renderSliders();
      };
      slider.addEventListener("pointerup", end);
      slider.addEventListener("pointercancel", end);
    });
  }

  function updateDynamicIslandUI(fileName, progressPercent, isCompleted) {
    const island = $("dynamicIsland");
    const titleEl = $("islandTitle");
    const subEl = $("islandSubtitle");
    const ringEl = $("islandRingFill");
    if (!island || !titleEl || !subEl || !ringEl) return;

    const clamped = Math.max(0, Math.min(100, Number(progressPercent || 0)));
    const downloadedMb = (SIMULATED_TOTAL_MB * clamped) / 100;
    const offset = ISLAND_RING_CIRCUMFERENCE * (1 - clamped / 100);

    ringEl.style.strokeDasharray = String(ISLAND_RING_CIRCUMFERENCE);
    ringEl.style.strokeDashoffset = String(offset);

    if (isCompleted) {
      island.classList.add("completed");
      titleEl.textContent = `Downloaded "${fileName}"`;
      subEl.textContent = `${SIMULATED_TOTAL_MB} MB of ${SIMULATED_TOTAL_MB} MB`;
    } else {
      island.classList.remove("completed");
      titleEl.textContent = `Downloading "${fileName}"...`;
      subEl.textContent = `${downloadedMb.toFixed(1)} MB of ${SIMULATED_TOTAL_MB} MB`;
    }
  }

  function setDynamicIslandExpanded(expanded, autoCollapseMs = 0) {
    const island = $("dynamicIsland");
    if (!island) return;
    clearTimeout(dynamicIslandTimer);
    island.classList.toggle("expanded", Boolean(expanded));
    island.setAttribute("aria-expanded", String(Boolean(expanded)));
    if (expanded && autoCollapseMs > 0) {
      dynamicIslandTimer = setTimeout(() => {
        if (state.pendingQueueCount === 0) {
          island.classList.remove("expanded");
          island.setAttribute("aria-expanded", "false");
        }
      }, autoCollapseMs);
    }
  }

  function toggleDynamicIsland() {
    const island = $("dynamicIsland");
    if (!island) return;
    const next = !island.classList.contains("expanded");
    if (next && !state.activeQueueJob && state.pendingQueueCount === 0) {
      updateDynamicIslandUI("SaveTikiTo_HD.mp4", 21.23, false);
    }
    setDynamicIslandExpanded(next, 0);
  }

  function cancelActiveSimulatedDownload(ev) {
    if (ev) ev.stopPropagation();
    if (simStepInterval) {
      clearInterval(simStepInterval);
      simStepInterval = null;
    }
    const active = simQueueList.find((j) => j.status === "RUNNING");
    if (active) {
      active.status = "CANCELLED";
      active.detailText = "Cancelado";
    }
    simQueueRunning = false;
    applyQueueSnapshot(buildSimQueueSnapshot());
    if (state.pendingQueueCount > 0) {
      pumpSimulatedQueue();
    } else {
      setDynamicIslandExpanded(false, 0);
    }
  }

  function showToast(message, iconName = "download") {
    const host = $("toastHost");
    if (!host) return;
    const toast = document.createElement("div");
    toast.className = "expressive-toast";
    toast.innerHTML = `<div class="toast-badge shape-cookie9"><span class="glyph">${ICONS[iconName] || ICONS.download}</span></div><span class="toast-msg-text"></span>`;
    toast.querySelector(".toast-msg-text").textContent = String(message || "");
    host.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px) scale(0.95)";
      toast.style.transition = "all 0.22s ease";
      setTimeout(() => toast.remove(), 240);
    }, 3000);
  }

  function applyThemeMode(mode) {
    state.settings.themeMode = mode;
    let effective = mode;
    if (mode === "auto") {
      effective = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    }
    const appRoot = $("phoneAppRoot");
    if (appRoot) {
      appRoot.setAttribute("data-theme", effective);
    }
    const screen = $("iphoneScreen");
    if (screen) {
      screen.classList.toggle("is-light-screen", effective === "light");
    }
  }

  function cycleThemeMode() {
    const cur = state.settings.themeMode || "dark";
    let next = "dark";
    let label = "Tema Expressive: Oscuro";
    if (cur === "dark") {
      next = "light";
      label = "Tema Expressive: Claro";
    } else if (cur === "light") {
      next = "auto";
      label = "Tema Expressive: Automático";
    }
    applyThemeMode(next);
    persistSettings({ themeMode: next });
    showToast(label, "theme");
  }

  function formatCount(n) {
    const num = Number(n || 0);
    if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
    if (num >= 1000) return (num / 1000).toFixed(1) + "K";
    return String(num);
  }

  function formatDurationSec(sec) {
    const s = Math.max(0, Math.floor(Number(sec || 0)));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${rem < 10 ? "0" : ""}${rem}`;
  }

  function formatMsTenths(ms) {
    const total = Math.max(0, Number(ms || 0)) / 1000;
    const m = Math.floor(total / 60);
    const s = (total % 60).toFixed(1);
    return `${m}:${Number(s) < 10 ? "0" : ""}${s}`;
  }

  function formatBytes(bytes) {
    const b = Number(bytes || 0);
    if (b >= 1024 * 1024) return (b / (1024 * 1024)).toFixed(1) + " MB";
    if (b >= 1024) return Math.round(b / 1024) + " KB";
    return b + " B";
  }

  function safeImg(url) {
    return url ? String(url) : FALLBACK_ICON_URI;
  }

  async function tikwmClientPost(endpoint, paramsObj) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const waitMs = 1120 - (Date.now() - lastClientTikWmTs);
      if (waitMs > 0) {
        await new Promise((r) => setTimeout(r, waitMs));
      }
      lastClientTikWmTs = Date.now();
      const resp = await fetch(endpoint, {
        method: "POST",
        body: new URLSearchParams(paramsObj)
      });
      const root = await resp.json();
      const msgLow = String(root.msg || "").toLowerCase();
      if (Number(root.code) === -1 && (msgLow.includes("limit") || msgLow.includes("1 second"))) {
        await new Promise((r) => setTimeout(r, 1180 + attempt * 400));
        continue;
      }
      return root;
    }
    throw new Error("Servidor ocupado, intenta de nuevo en un segundo.");
  }

  function parseTikWmClientMedia(d) {
    if (!d || typeof d !== "object") return null;
    const abs = (u) => {
      if (!u) return "";
      const s = String(u).trim();
      return s.startsWith("/") ? "https://www.tikwm.com" + s : s;
    };
    const rawImgs = Array.isArray(d.images) ? d.images : [];
    const imgs = rawImgs
      .map((e) => abs(typeof e === "string" ? e : e && (e.url || e.imageURL)))
      .filter(Boolean);
    let hdPlay = abs(d.hdplay);
    let sdPlay = abs(d.play);
    const musicUrl = abs(d.music || (d.music_info && d.music_info.play));
    const isVidUrl = (u) => Boolean(u && u !== musicUrl && !/(\.mp3|\.m4a|mime_type=audio|ies-music)/i.test(u));
    const hasNativeVideo = isVidUrl(hdPlay) || isVidUrl(sdPlay);
    if (imgs.length && !hasNativeVideo) {
      hdPlay = "";
      sdPlay = "";
    }
    const postType = imgs.length > 1 ? "SLIDESHOW" : imgs.length === 1 ? "SINGLE_IMAGE" : "VIDEO";
    const authorId = (d.author && d.author.unique_id) || "tiktok";
    const vid = String(d.id || d.video_id || Date.now());
    return {
      id: vid,
      postType,
      title: d.title || "",
      authorUniqueId: authorId,
      authorNickname: (d.author && d.author.nickname) || authorId,
      authorAvatarUrl: abs(d.author && d.author.avatar),
      coverUrl: imgs[0] || abs(d.origin_cover) || abs(d.cover),
      hdVideoUrl: hdPlay,
      sdVideoUrl: sdPlay,
      bestVideoUrl: hdPlay || sdPlay,
      audioUrl: musicUrl,
      musicTitle: (d.music_info && d.music_info.title) || "Sonido original",
      musicAuthor: (d.music_info && d.music_info.author) || "",
      hasSound: Boolean(musicUrl || (!imgs.length && (hdPlay || sdPlay))),
      hasNativeVideoStream: hasNativeVideo,
      imageUrls: imgs,
      durationSeconds: Number(d.duration || (d.music_info && d.music_info.duration) || 0),
      hdSizeBytes: Number(d.hd_size || 0),
      sdSizeBytes: Number(d.size || 0),
      diggCount: Number(d.digg_count || 0),
      safeBaseName: `SaveTikiTO_${authorId}_${vid}`
    };
  }

  function parseFrontityEmbedHtmlClient(html, fallbackAuthor) {
    if (!html) return [];
    const marker = 'id="__FRONTITY_CONNECT_STATE__"';
    const idx = html.indexOf(marker);
    if (idx < 0) return [];
    const sIdx = html.indexOf(">", idx);
    const eIdx = html.indexOf("</script>", sIdx);
    if (sIdx < 0 || eIdx < 0) return [];
    let st;
    try {
      st = JSON.parse(html.slice(sIdx + 1, eIdx));
    } catch (_) {
      return [];
    }
    const srcData = (st && st.source && st.source.data) || {};
    const items = [];
    Object.values(srcData).forEach((routeObj) => {
      if (!routeObj || typeof routeObj !== "object") return;
      const uInfo = routeObj.userInfo || {};
      const defUid = String(uInfo.uniqueId || fallbackAuthor || "tiktok");
      const defAvatar = String(uInfo.avatarThumbUrl || "");
      const vList = Array.isArray(routeObj.videoList) ? routeObj.videoList : [];
      vList.forEach((v) => {
        if (!v || typeof v !== "object") return;
        const vid = String(v.id || "");
        const playAddr = String(v.playAddr || "");
        const cover = String(v.originCoverUrl || v.coverUrl || v.dynamicCoverUrl || "");
        const uid = String(v.authorUniqueId || defUid || "tiktok");
        const playCnt = Number(v.playCount || 0);
        if (!vid && !playAddr) return;
        items.push({
          id: vid,
          postType: "VIDEO",
          title: String(v.desc || ""),
          authorUniqueId: uid,
          authorNickname: "@" + uid,
          authorAvatarUrl: defAvatar,
          coverUrl: cover,
          hdVideoUrl: "",
          sdVideoUrl: playAddr,
          bestVideoUrl: playAddr,
          audioUrl: "",
          musicTitle: "Sonido original",
          musicAuthor: uid,
          hasSound: true,
          hasNativeVideoStream: Boolean(playAddr),
          imageUrls: [],
          durationSeconds: 0,
          hdSizeBytes: 0,
          sdSizeBytes: 0,
          diggCount: playCnt,
          safeBaseName: `SaveTikiTO_${uid}_${vid}`
        });
      });
    });
    return items;
  }

  async function fetchTikTokEmbedHtmlClient(embedUrl) {
    try {
      const jinaResp = await fetch(`https://r.jina.ai/${embedUrl}`, {
        headers: { "X-Return-Format": "html" },
        referrerPolicy: "no-referrer"
      });
      if (jinaResp.ok) {
        const jinaHtml = await jinaResp.text();
        if (jinaHtml.includes("__FRONTITY_CONNECT_STATE__")) return jinaHtml;
      }
    } catch (_) {}
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(embedUrl)}`;
    const r = await fetch(proxyUrl, { referrerPolicy: "no-referrer" });
    if (!r.ok) throw new Error("No se pudo leer la vista pública.");
    return await r.text();
  }

  async function clientFetchPublished(uniqueId) {
    const embedUrl = `https://www.tiktok.com/embed/@${encodeURIComponent(uniqueId)}`;
    const html = await fetchTikTokEmbedHtmlClient(embedUrl);
    const items = parseFrontityEmbedHtmlClient(html, uniqueId);
    return { items, nextCursor: 0, hasMore: false };
  }

  async function clientResolveShortProfile(shortUrl) {
    try {
      const r = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(shortUrl)}`, {
        referrerPolicy: "no-referrer"
      });
      if (!r.ok) return null;
      const j = await r.json();
      const finalUrl = (j && j.status && j.status.url) || "";
      if (/\/(video|photo|v)\//i.test(finalUrl)) return null;
      const m = finalUrl.match(/tiktok\.com\/@([a-zA-Z0-9._-]+)/i);
      return m ? m[1] : null;
    } catch (_) {
      return null;
    }
  }

  async function clientFetchReposts(uniqueId, userId, cursor) {
    const params = { unique_id: uniqueId, count: "12", cursor: String(cursor || 0) };
    if (userId) params.user_id = userId;
    const root = await tikwmClientPost("https://www.tikwm.com/api/user/reposts", params);
    if (Number(root.code) !== 0) {
      throw new Error(root.msg || "No se pudieron obtener los compartidos.");
    }
    const data = root.data || {};
    const items = (data.videos || []).map(parseTikWmClientMedia).filter(Boolean);
    return {
      items,
      nextCursor: Number(data.cursor || 0),
      hasMore: Boolean(data.hasMore)
    };
  }

  async function clientSearchTopicVideos(rawQuery, knownChallengeId, cursor) {
    const clean = String(rawQuery || "").replace(/^#+/, "").trim();
    let cid = String(knownChallengeId || "").trim();
    let cname = clean;
    if (!cid) {
      try {
        const sRoot = await tikwmClientPost("https://www.tikwm.com/api/challenge/search", {
          keywords: clean,
          count: "5",
          cursor: "0"
        });
        if (
          Number(sRoot.code) === 0 &&
          sRoot.data &&
          Array.isArray(sRoot.data.challenge_list) &&
          sRoot.data.challenge_list.length
        ) {
          cid = String(sRoot.data.challenge_list[0].id || "");
          cname = String(sRoot.data.challenge_list[0].cha_name || clean);
        }
      } catch (_) {}
    }
    if (cid) {
      try {
        const pRoot = await tikwmClientPost("https://www.tikwm.com/api/challenge/posts", {
          challenge_id: cid,
          count: "12",
          cursor: String(cursor || 0)
        });
        if (Number(pRoot.code) === 0 && pRoot.data) {
          const pData = pRoot.data;
          const parsed = (pData.videos || []).map(parseTikWmClientMedia).filter(Boolean);
          if (parsed.length) {
            return {
              items: parsed,
              challengeId: cid,
              challengeName: cname,
              nextCursor: Number(pData.cursor || 0),
              hasMore: Boolean(pData.hasMore)
            };
          }
        }
      } catch (_) {}
    }
    try {
      const slug = clean.replace(/\s+/g, "");
      const html = await fetchTikTokEmbedHtmlClient(`https://www.tiktok.com/embed/tag/${encodeURIComponent(slug)}`);
      const embItems = parseFrontityEmbedHtmlClient(html, "tiktok");
      if (embItems.length) {
        return { items: embItems, challengeId: cid, challengeName: cname, nextCursor: 0, hasMore: false };
      }
    } catch (_) {}
    return { items: [], challengeId: cid, challengeName: cname, nextCursor: 0, hasMore: false };
  }

  function loadInitialSettings() {
    try {
      const localRaw = localStorage.getItem(STORAGE_KEYS.LOCAL_SETTINGS);
      if (localRaw) {
        Object.assign(state.settings, JSON.parse(localRaw));
      }
    } catch (_) {}
    applyThemeMode(state.settings.themeMode || "dark");
    refreshSubfolderSubtitle();
    refreshSettingsButtonsUI();
  }

  function persistSettings(patch) {
    Object.assign(state.settings, patch);
    try {
      localStorage.setItem(STORAGE_KEYS.LOCAL_SETTINGS, JSON.stringify(state.settings));
    } catch (_) {}
    refreshSubfolderSubtitle();
    refreshSettingsButtonsUI();
    if (state.currentItem) {
      bindMediaItem(state.currentItem, false);
    }
  }

  function refreshSubfolderSubtitle() {
    const el = $("savedFolderSubText");
    if (!el) return;
    const mode = Number(state.settings.subfolderMode || 0);
    if (mode === 1) {
      el.textContent = "Download/SaveTikiTO/{Videos, Audios, Imagenes}";
    } else if (mode === 2) {
      el.textContent = "Download/SaveTikiTO/@usuario/";
    } else {
      el.textContent = "Download/SaveTikiTO/";
    }
  }

  function refreshSettingsButtonsUI() {
    const hd = state.settings.videoQuality !== "sd";
    $("setQualHdBtn").classList.toggle("active-opt", hd);
    $("setQualSdBtn").classList.toggle("active-opt", !hd);

    const mp3 = state.settings.audioFormat !== "m4a";
    $("setAudMp3Btn").classList.toggle("active-opt", mp3);
    $("setAudM4aBtn").classList.toggle("active-opt", !mp3);

    const sub = Number(state.settings.subfolderMode || 0);
    $("setSubNoneBtn").classList.toggle("active-opt", sub === 0);
    $("setSubTypeBtn").classList.toggle("active-opt", sub === 1);
    $("setSubAuthorBtn").classList.toggle("active-opt", sub === 2);

    const ap = Boolean(state.settings.autoDownloadPaste);
    const apBtn = $("setAutoPasteBtn");
    apBtn.classList.toggle("active-opt", ap);
    apBtn.textContent = ap
      ? "Descarga directa al pegar: Activada ✓"
      : "Descarga directa al pegar: Desactivada";

    const bc = Boolean(state.settings.browserTriggerDownload);
    const bcBtn = $("setBrowserCopyBtn");
    bcBtn.classList.toggle("active-opt", bc);
    bcBtn.textContent = bc
      ? "Descargar copia en navegador: Activada ✓"
      : "Descargar copia en navegador: Desactivada";
  }

  function getAudioExtLabel() {
    return state.settings.audioFormat === "m4a" ? ".m4a" : ".mp3";
  }

  function getVideoQualityLabel() {
    return state.settings.videoQuality === "sd" ? "Estándar" : "HD";
  }

  function cssVar(name) {
    const target = $("phoneAppRoot") || document.documentElement;
    return getComputedStyle(target).getPropertyValue(name).trim();
  }

  function hexToRgb(hex) {
    const clean = hex.replace("#", "").trim();
    if (clean.length === 3) {
      return [
        parseInt(clean[0] + clean[0], 16),
        parseInt(clean[1] + clean[1], 16),
        parseInt(clean[2] + clean[2], 16)
      ];
    }
    const v = parseInt(clean, 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function lerpColor(hexA, hexB, t) {
    const a = hexToRgb(hexA || "#c3c0ff");
    const b = hexToRgb(hexB || "#e9b9d3");
    const r = Math.round(a[0] + (b[0] - a[0]) * t);
    const g = Math.round(a[1] + (b[1] - a[1]) * t);
    const bl = Math.round(a[2] + (b[2] - a[2]) * t);
    return `rgb(${r}, ${g}, ${bl})`;
  }

  const MORPH_SHAPES = [
    (theta) => 0.8 + 0.16 * Math.cos(9 * theta),
    (theta) => 0.76 + 0.21 * Math.cos(4 * theta),
    (theta) => 0.82 + 0.14 * Math.cos(12 * theta),
    (theta) => 0.78 + 0.18 * Math.cos(6 * theta),
    (theta) => 0.84 + 0.11 * Math.cos(5 * theta)
  ];

  function drawMorphFrame(canvas, timeMs, withContainer) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;

    if (withContainer) {
      const boxR = w * 0.44;
      ctx.save();
      ctx.fillStyle = cssVar("--primary-container") || "#3932b5";
      ctx.beginPath();
      const cr = w * 0.29;
      if (ctx.roundRect) {
        ctx.roundRect(cx - boxR, cy - boxR, boxR * 2, boxR * 2, cr);
      } else {
        ctx.rect(cx - boxR, cy - boxR, boxR * 2, boxR * 2);
      }
      ctx.fill();
      ctx.restore();
    }

    const cycle = (timeMs / 950) % MORPH_SHAPES.length;
    const i0 = Math.floor(cycle);
    const i1 = (i0 + 1) % MORPH_SHAPES.length;
    const frac = cycle - i0;
    const smooth = frac * frac * (3 - 2 * frac);

    const cPrimary = cssVar("--primary") || "#c3c0ff";
    const cTertiary = cssVar("--tertiary") || "#e9b9d3";
    const cSecondary = cssVar("--secondary") || "#c6c4dd";
    const palette = [cPrimary, cTertiary, cSecondary];
    const colCycle = (timeMs / 1400) % palette.length;
    const ci0 = Math.floor(colCycle);
    const ci1 = (ci0 + 1) % palette.length;
    const fillCol = withContainer
      ? lerpColor(palette[ci0], palette[ci1], colCycle - ci0)
      : cssVar("--on-primary-container") || "#e2dfff";

    const maxR = withContainer ? w * 0.27 : w * 0.42;
    const rot = (timeMs / 1600) * Math.PI;
    const steps = 96;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.beginPath();
    for (let s = 0; s <= steps; s++) {
      const th = (s / steps) * Math.PI * 2;
      const r0 = MORPH_SHAPES[i0](th);
      const r1 = MORPH_SHAPES[i1](th);
      const rad = (r0 + (r1 - r0) * smooth) * maxR;
      const px = Math.cos(th) * rad;
      const py = Math.sin(th) * rad;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = fillCol;
    ctx.fill();
    ctx.restore();
  }

  function drawWavyProgress(canvas, pct, activeWave, timeMs) {
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const cssW = canvas.clientWidth || 300;
    const cssH = canvas.clientHeight || 20;
    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, cssW, cssH);

    const midY = cssH / 2;
    const pad = 4;
    const usableW = Math.max(10, cssW - pad * 2);
    const clamped = Math.max(0, Math.min(100, Number(pct || 0)));
    const splitX = pad + (usableW * clamped) / 100;
    const gap = clamped > 1 && clamped < 99 ? 5 : 0;

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (splitX + gap < cssW - pad) {
      ctx.beginPath();
      ctx.strokeStyle = cssVar("--surface-highest") || "#33353e";
      ctx.lineWidth = 6;
      ctx.moveTo(splitX + gap, midY);
      ctx.lineTo(cssW - pad, midY);
      ctx.stroke();
    }

    if (clamped > 0.4) {
      ctx.beginPath();
      ctx.strokeStyle = cssVar("--primary") || "#c3c0ff";
      ctx.lineWidth = 6;
      const amp = activeWave ? 3.1 : 0;
      const wavelength = 26;
      const phase = timeMs / 180;
      const endX = Math.max(pad + 1, splitX - gap);
      for (let x = pad; x <= endX; x += 2) {
        const y = midY + Math.sin(((x - pad) / wavelength) * Math.PI * 2 - phase) * amp;
        if (x === pad) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    ctx.restore();
  }

  function startAnimationLoop() {
    function frame(now) {
      if (!$("searchLoadingOverlay").classList.contains("hidden")) {
        drawMorphFrame($("searchMorphCanvas"), now, true);
      }
      if (!$("queueSheetOverlay").classList.contains("hidden")) {
        if (state.activeQueueJob) {
          drawMorphFrame($("queueMorphCanvas"), now, true);
        }
        const qPct = state.activeQueueJob ? state.activeQueueJob.progressPercent : state.queueJobs.length ? 100 : 0;
        drawWavyProgress($("queueWavyCanvas"), qPct, Boolean(state.activeQueueJob), now);
      }
      if (!$("floatingQueuePill").classList.contains("hidden")) {
        drawMorphFrame($("miniQueueMorphCanvas"), now, false);
      }
      if (!$("internalPlayerOverlay").classList.contains("hidden") && !state.playerIsImage) {
        drawWavyProgress($("playerWavyCanvas"), state.playerProgressPct, state.playerIsPlaying, now);
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function selectNavigationTab(tabIdx) {
    state.currentTab = tabIdx;
    $("homeTab").classList.toggle("active-tab", tabIdx === 0);
    $("accountsTab").classList.toggle("active-tab", tabIdx === 1);
    $("libraryTab").classList.toggle("active-tab", tabIdx === 2);

    $("navHomePill").classList.toggle("active", tabIdx === 0);
    $("navAccountsPill").classList.toggle("active", tabIdx === 1);
    $("navLibraryPill").classList.toggle("active", tabIdx === 2);

    if (tabIdx === 0) {
      refreshHistoryStrip();
    } else if (tabIdx === 1) {
      refreshFavoriteAccountsStrip();
    } else if (tabIdx === 2) {
      refreshSubfolderSubtitle();
      applyLibraryFilterAndRender();
    }
  }

  function showSearchLoader(title, stepText) {
    $("searchOverlayTitleText").textContent = title;
    $("searchStepText").textContent = stepText;
    $("searchLoadingOverlay").classList.remove("hidden");
  }

  function hideSearchLoader() {
    $("searchLoadingOverlay").classList.add("hidden");
  }

  function getHistoryItems() {
    try {
      const arr = JSON.parse(localStorage.getItem(STORAGE_KEYS.HISTORY) || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function recordHistoryItem(item) {
    if (!item || !item.id) return;
    let list = getHistoryItems().filter((x) => x.id !== item.id);
    list.unshift(item);
    if (list.length > 18) list = list.slice(0, 18);
    try {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(list));
    } catch (_) {}
  }

  function refreshHistoryStrip() {
    const list = getHistoryItems();
    const sec = $("historySection");
    const row = $("historyItemsRow");
    row.innerHTML = "";
    if (!list.length) {
      sec.classList.add("hidden");
      return;
    }
    sec.classList.remove("hidden");
    list.forEach((item) => {
      const card = document.createElement("div");
      card.className = "history-mini-card spring-press";
      const img = document.createElement("img");
      img.className = "history-mini-thumb";
      img.src = safeImg(item.coverUrl || (item.imageUrls && item.imageUrls[0]) || "");
      img.alt = item.authorUniqueId || "TikTok";
      const h = document.createElement("div");
      h.className = "history-mini-handle";
      h.textContent = "@" + (item.authorUniqueId || "tiktok");
      card.appendChild(img);
      card.appendChild(h);
      card.addEventListener("click", () => bindMediaItem(item, true));
      row.appendChild(card);
    });
  }

  function extractTikTokUrlClient(raw) {
    if (!raw) return null;
    const m = String(raw).match(/https?:\/\/[^\s"'<>]+/i);
    if (m) return m[0].replace(/[.,;!?)']+$/, "");
    if (String(raw).toLowerCase().includes("tiktok.com")) {
      return "https://" + String(raw).trim();
    }
    return null;
  }

  async function inspectClipboardSmartly() {
    if (!navigator.clipboard || !navigator.clipboard.readText) return;
    try {
      const txt = await navigator.clipboard.readText();
      const url = extractTikTokUrlClient(txt);
      if (!url || !url.toLowerCase().includes("tiktok.com")) return;
      const lastHandled = localStorage.getItem(STORAGE_KEYS.LAST_CLIP) || "";
      const typed = ($("urlInput").value || "").trim();
      if (url === lastHandled || url === typed) return;
      state.detectedClipboardUrl = url;
      $("smartClipboardUrl").textContent = url;
      $("smartClipboardBanner").classList.remove("hidden");
    } catch (_) {}
  }

  async function pasteAndSearch() {
    if (!navigator.clipboard || !navigator.clipboard.readText) {
      $("urlInput").focus();
      showToast("Pega tu enlace en la barra superior", "paste");
      return;
    }
    try {
      const txt = (await navigator.clipboard.readText()) || "";
      if (!txt.trim()) {
        showToast("El portapapeles está vacío.", "paste");
        return;
      }
      const extracted = extractTikTokUrlClient(txt) || txt.trim();
      localStorage.setItem(STORAGE_KEYS.LAST_CLIP, extracted);
      $("smartClipboardBanner").classList.add("hidden");
      $("urlInput").value = extracted;
      await startResolveLink(Boolean(state.settings.autoDownloadPaste));
    } catch (_) {
      $("urlInput").focus();
      showToast("Pega tu enlace en la barra superior", "paste");
    }
  }

  async function resolveClientDirectTikWm(rawInput) {
    const clean = rawInput.trim();
    if (clean.startsWith("@") && !clean.includes("/")) {
      return { kind: "profile", handle: clean.slice(1) };
    }
    const profMatch = clean.match(/tiktok\.com\/@([a-zA-Z0-9._-]+)/i);
    if (profMatch && !/\/(video|photo|v)\//i.test(clean)) {
      return { kind: "profile", handle: profMatch[1] };
    }
    const url = extractTikTokUrlClient(clean);
    if (!url) throw new Error("Pega un enlace válido de TikTok.");
    try {
      const root = await tikwmClientPost("https://www.tikwm.com/api/", { url, hd: "1" });
      if (Number(root.code) === 0 && root.data) {
        const item = parseTikWmClientMedia(root.data);
        if (item) return { kind: "media", item };
      }
      const redirectedHandle = await clientResolveShortProfile(url);
      if (redirectedHandle) {
        return { kind: "profile", handle: redirectedHandle };
      }
      throw new Error(root.msg || "No se encontró la publicación.");
    } catch (err) {
      const redirectedHandle = await clientResolveShortProfile(url);
      if (redirectedHandle) {
        return { kind: "profile", handle: redirectedHandle };
      }
      throw err;
    }
  }

  async function startResolveLink(autoEnqueue) {
    const raw = ($("urlInput").value || "").trim();
    if (!raw) {
      showToast("Pega un enlace válido de TikTok.", "link");
      $("urlInput").focus();
      return;
    }
    localStorage.setItem(STORAGE_KEYS.LAST_CLIP, raw);
    $("smartClipboardBanner").classList.add("hidden");

    if (raw.startsWith("@") && !raw.includes("/")) {
      openAccountByHandleDirectly(raw.slice(1).trim());
      return;
    }
    const directProf = raw.match(/tiktok\.com\/@([a-zA-Z0-9._-]+)/i);
    if (directProf && !/\/(video|photo|v)\//i.test(raw)) {
      openAccountByHandleDirectly(directProf[1]);
      return;
    }

    showSearchLoader("Buscando publicación", "Obteniendo flujo original HD sin marca de agua...");
    try {
      const result = await resolveClientDirectTikWm(raw);
      hideSearchLoader();
      if (result.kind === "profile" && result.handle) {
        openAccountByHandleDirectly(result.handle);
        return;
      }
      if (result.item) {
        recordHistoryItem(result.item);
        refreshHistoryStrip();
        bindMediaItem(result.item, true);
        if (autoEnqueue) {
          if (result.item.postType === "VIDEO") {
            enqueueSimulatedDownload("VIDEO_MP4", result.item, []);
          } else {
            const allIdx = (result.item.imageUrls || [0]).map((_, idx) => idx);
            enqueueSimulatedDownload("IMAGES", result.item, allIdx);
          }
        }
      }
    } catch (err) {
      hideSearchLoader();
      showToast(err.message || "No se pudo obtener la publicación.", "close");
    }
  }

  function applyCoverDynamicPalette(imgEl) {
    const card = $("editorialOuterCard");
    if (!imgEl || !card) return;
    try {
      const c = document.createElement("canvas");
      c.width = 24;
      c.height = 24;
      const ctx = c.getContext("2d");
      ctx.drawImage(imgEl, 0, 0, 24, 24);
      const data = ctx.getImageData(0, 0, 24, 24).data;
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let weightSum = 0;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const sat = max === 0 ? 0 : (max - min) / max;
        const w = 0.25 + sat * 2.2;
        rSum += r * w;
        gSum += g * w;
        bSum += b * w;
        weightSum += w;
      }
      if (weightSum <= 0) return;
      const ar = Math.round(rSum / weightSum);
      const ag = Math.round(gSum / weightSum);
      const ab = Math.round(bSum / weightSum);
      const appRoot = $("phoneAppRoot");
      const isLight = appRoot && appRoot.getAttribute("data-theme") === "light";
      if (isLight) {
        card.style.backgroundColor = `rgba(${Math.min(250, Math.round(ar * 0.16 + 226))}, ${Math.min(250, Math.round(ag * 0.16 + 225))}, ${Math.min(252, Math.round(ab * 0.16 + 232))}, 1)`;
      } else {
        card.style.backgroundColor = `rgba(${Math.round(ar * 0.22 + 22)}, ${Math.round(ag * 0.22 + 23)}, ${Math.round(ab * 0.22 + 30)}, 1)`;
      }
    } catch (_) {
      card.style.backgroundColor = "";
    }
  }

  function probeCoverDynamicPaletteUrl(rawUrl) {
    if (!rawUrl) return;
    const probe = new Image();
    probe.crossOrigin = "anonymous";
    probe.referrerPolicy = "no-referrer";
    probe.onload = () => applyCoverDynamicPalette(probe);
    probe.src = rawUrl;
  }

  function stopInlinePreviewVideo() {
    const v = $("inlinePreviewVideo");
    if (!v) return;
    v.pause();
    v.removeAttribute("src");
    v.classList.add("hidden");
    setGlyph($("inlineVideoPlayGlyph"), "open");
  }

  function bindMediaItem(item, animatePop = true) {
    state.currentItem = item;
    stopInlinePreviewVideo();
    $("bentoEmptySection").classList.add("hidden");
    const sec = $("previewSection");
    sec.classList.remove("hidden");
    if (animatePop) {
      sec.classList.remove("pop-in");
      void sec.offsetWidth;
      sec.classList.add("pop-in");
    }

    const audExt = getAudioExtLabel();
    const vidQual = getVideoQualityLabel();

    $("authorNameText").textContent = item.authorNickname || item.authorUniqueId || "TikTok";
    $("authorHandleText").textContent = `@${item.authorUniqueId || "tiktok"} • Abrir perfil`;
    $("statsChipText").textContent = `${formatCount(item.diggCount)} me gusta`;
    $("captionText").textContent = item.title || "Contenido listo sin marca de agua.";
    $("authorAvatarImg").src = safeImg(item.authorAvatarUrl);

    const flower = $("musicFlowerBadge");
    if (item.hasSound) {
      $("musicMarqueeText").textContent = item.musicTitle + (item.musicAuthor ? ` • ${item.musicAuthor}` : "");
      flower.classList.add("spin-active");
      flower.style.opacity = "1";
    } else {
      $("musicMarqueeText").textContent = "Publicación sin pista de audio";
      flower.classList.remove("spin-active");
      flower.style.opacity = "0.45";
    }

    const canTrim = Boolean(item.hasSound || item.postType === "VIDEO");
    $("trimBeforeSaveBtn").classList.toggle("hidden", !canTrim);

    const singleImg = $("singlePreviewImage");
    const playInlineBtn = $("toggleInlineVideoBtn");
    const carouselVp = $("slideCarouselViewport");
    const slideCard = $("slideSelectorCard");
    const dotsRow = $("pagerDotsRow");
    const primaryBtn = $("primaryActionBtn");
    const secondaryBtn = $("secondaryActionBtn");
    const thirdBtn = $("thirdSlideshowMp4Btn");
    const counterChip = $("counterOrDurationChip");

    primaryBtn.classList.remove("single-pill");
    secondaryBtn.classList.remove("mid-seg");

    if (item.postType === "SLIDESHOW") {
      singleImg.classList.add("hidden");
      playInlineBtn.classList.add("hidden");
      carouselVp.classList.remove("hidden");
      slideCard.classList.remove("hidden");
      dotsRow.classList.remove("hidden");
      thirdBtn.classList.remove("hidden");

      $("mediaTypeChip").textContent = "Carrusel HD";
      state.selectedSlides = new Set((item.imageUrls || []).map((_, idx) => idx));
      state.activeSlideIndex = 0;
      buildSlideCarouselDOM(item.imageUrls || []);
      updateSlideshowSelectionUI();

      if (item.imageUrls && item.imageUrls[0]) {
        probeCoverDynamicPaletteUrl(item.imageUrls[0]);
      }
    } else if (item.postType === "SINGLE_IMAGE") {
      carouselVp.classList.add("hidden");
      slideCard.classList.add("hidden");
      dotsRow.classList.add("hidden");
      thirdBtn.classList.add("hidden");
      playInlineBtn.classList.add("hidden");

      singleImg.classList.remove("hidden");
      singleImg.classList.add("fit-contain");
      const imgUrl = (item.imageUrls && item.imageUrls[0]) || item.coverUrl;
      singleImg.src = safeImg(imgUrl);
      probeCoverDynamicPaletteUrl(imgUrl);

      $("mediaTypeChip").textContent = item.hasSound ? "Imagen con sonido" : "Imagen original";
      counterChip.classList.add("hidden");

      setGlyph($("primaryActionGlyph"), "image");
      $("primaryActionLabel").textContent = "Descargar Imagen";
      primaryBtn.onclick = () => enqueueSimulatedDownload("IMAGES", item, [0]);

      if (item.hasSound) {
        secondaryBtn.classList.remove("hidden");
        setGlyph($("secondaryActionGlyph"), "video");
        $("secondaryActionLabel").textContent = "Descargar Video (.mp4)";
        secondaryBtn.onclick = () => enqueueSimulatedDownload("VIDEO_MP4", item, []);
      } else {
        primaryBtn.classList.add("single-pill");
        secondaryBtn.classList.add("hidden");
      }
    } else {
      carouselVp.classList.add("hidden");
      slideCard.classList.add("hidden");
      dotsRow.classList.add("hidden");
      thirdBtn.classList.add("hidden");

      singleImg.classList.remove("hidden", "fit-contain");
      singleImg.src = safeImg(item.coverUrl);
      probeCoverDynamicPaletteUrl(item.coverUrl);

      const streamCandidate = item.hdVideoUrl || item.sdVideoUrl || item.bestVideoUrl || "";
      playInlineBtn.classList.toggle("hidden", !streamCandidate);

      $("mediaTypeChip").textContent = `Video ${vidQual} • Sin marca`;
      if (item.durationSeconds > 0) {
        counterChip.classList.remove("hidden");
        counterChip.textContent = formatDurationSec(item.durationSeconds);
      } else {
        counterChip.classList.add("hidden");
      }

      setGlyph($("primaryActionGlyph"), "video");
      $("primaryActionLabel").textContent = `Descargar Video ${vidQual} (.mp4)`;
      primaryBtn.onclick = () => enqueueSimulatedDownload("VIDEO_MP4", item, []);

      secondaryBtn.classList.remove("hidden");
      setGlyph($("secondaryActionGlyph"), "audio");
      $("secondaryActionLabel").textContent = `Descargar Audio (${audExt})`;
      secondaryBtn.onclick = () => enqueueSimulatedDownload("AUDIO", item, []);
    }
  }

  function buildSlideCarouselDOM(urls) {
    const track = $("slideCarouselTrack");
    track.innerHTML = "";
    urls.forEach((u, idx) => {
      const page = document.createElement("div");
      page.className = "carousel-slide-page";
      const img = document.createElement("img");
      img.src = safeImg(u);
      img.alt = `Foto ${idx + 1}`;
      const badge = document.createElement("button");
      badge.type = "button";
      badge.className = "slide-select-badge spring-press selected";
      badge.dataset.slideIdx = String(idx);
      badge.innerHTML = `<span class="glyph">${ICONS.check}</span><span>Foto ${idx + 1}</span>`;
      badge.addEventListener("click", (ev) => {
        ev.stopPropagation();
        toggleSlideIndex(idx);
      });
      page.appendChild(img);
      page.appendChild(badge);
      track.appendChild(page);
    });

    track.onscroll = () => {
      const w = track.clientWidth || 1;
      const pos = Math.round(track.scrollLeft / w);
      if (pos !== state.activeSlideIndex && pos >= 0 && pos < urls.length) {
        state.activeSlideIndex = pos;
        updateCarouselDotsAndCounter(urls.length);
      }
    };
    updateCarouselDotsAndCounter(urls.length);
  }

  function scrollToSlide(idx) {
    const track = $("slideCarouselTrack");
    const total = (state.currentItem && state.currentItem.imageUrls && state.currentItem.imageUrls.length) || 0;
    if (!track || total <= 0) return;
    const clamped = Math.max(0, Math.min(total - 1, idx));
    state.activeSlideIndex = clamped;
    track.scrollTo({ left: clamped * track.clientWidth, behavior: "smooth" });
    updateCarouselDotsAndCounter(total);
  }

  function updateCarouselDotsAndCounter(total) {
    const counter = $("counterOrDurationChip");
    counter.classList.remove("hidden");
    counter.textContent = `${state.activeSlideIndex + 1} / ${total}`;

    const dotsRow = $("pagerDotsRow");
    dotsRow.innerHTML = "";
    const maxDots = Math.min(total, 10);
    for (let i = 0; i < maxDots; i++) {
      const dot = document.createElement("span");
      const active = i === state.activeSlideIndex || (state.activeSlideIndex >= maxDots && i === maxDots - 1);
      dot.className = "pager-dot" + (active ? " active" : "");
      dotsRow.appendChild(dot);
    }
  }

  function toggleSlideIndex(idx) {
    if (state.selectedSlides.has(idx)) {
      state.selectedSlides.delete(idx);
    } else {
      state.selectedSlides.add(idx);
    }
    updateSlideshowSelectionUI();
  }

  function updateSlideshowSelectionUI() {
    const item = state.currentItem;
    if (!item || item.postType !== "SLIDESHOW") return;
    const total = (item.imageUrls || []).length;
    const count = state.selectedSlides.size;
    const audExt = getAudioExtLabel();

    $("toggleSelectAllSlidesChip").textContent = count === total ? "Limpiar" : "Todas";

    document.querySelectorAll("#slideCarouselTrack .slide-select-badge").forEach((b) => {
      const idx = Number(b.dataset.slideIdx);
      const sel = state.selectedSlides.has(idx);
      b.classList.toggle("selected", sel);
      b.innerHTML = sel
        ? `<span class="glyph">${ICONS.check}</span><span>Incluida #${idx + 1}</span>`
        : `<span>Elegir #${idx + 1}</span>`;
    });

    const chipsRow = $("slideNumberChipsRow");
    chipsRow.innerHTML = "";
    for (let i = 0; i < total; i++) {
      const ch = document.createElement("button");
      ch.type = "button";
      const sel = state.selectedSlides.has(i);
      ch.className = "slide-num-chip spring-press" + (sel ? " selected" : "");
      ch.textContent = `Foto ${i + 1}`;
      ch.addEventListener("click", () => {
        scrollToSlide(i);
        toggleSlideIndex(i);
      });
      chipsRow.appendChild(ch);
    }

    const primaryBtn = $("primaryActionBtn");
    const secondaryBtn = $("secondaryActionBtn");
    const thirdBtn = $("thirdSlideshowMp4Btn");

    setGlyph($("primaryActionGlyph"), "image");
    if (count === 0) {
      $("primaryActionLabel").textContent = "Selecciona imágenes";
    } else if (count === 1) {
      $("primaryActionLabel").textContent = "Descargar 1 Imagen";
    } else {
      $("primaryActionLabel").textContent = `Descargar Imágenes (${count})`;
    }
    primaryBtn.onclick = () => {
      if (!state.selectedSlides.size) {
        showToast("Selecciona al menos una imagen del carrusel.", "image");
        return;
      }
      const sorted = Array.from(state.selectedSlides).sort((a, b) => a - b);
      enqueueSimulatedDownload("IMAGES", item, sorted);
    };

    if (item.hasSound) {
      secondaryBtn.classList.remove("hidden");
      secondaryBtn.classList.add("mid-seg");
      setGlyph($("secondaryActionGlyph"), "audio");
      $("secondaryActionLabel").textContent = `Descargar Audio (${audExt})`;
      secondaryBtn.onclick = () => enqueueSimulatedDownload("AUDIO", item, []);
    } else {
      secondaryBtn.classList.add("hidden");
    }

    thirdBtn.onclick = () => {
      if (!state.selectedSlides.size) {
        showToast("Selecciona al menos una diapositiva para el video.", "video");
        return;
      }
      const sorted = Array.from(state.selectedSlides).sort((a, b) => a - b);
      enqueueSimulatedDownload("SLIDESHOW_MP4", item, sorted);
    };
  }

  function buildSimQueueSnapshot() {
    const pub = simQueueList.map((j) => ({
      id: j.id,
      kind: j.kind,
      fileName: j.fileName,
      displayTitle: j.displayTitle,
      status: j.status,
      progressPercent: j.progressPercent,
      detailText: j.detailText
    }));
    const active = pub.find((j) => j.status === "RUNNING") || pub.find((j) => j.status === "PENDING") || null;
    const pendingAndRunningCount = pub.filter((j) => j.status === "PENDING" || j.status === "RUNNING").length;
    return { jobs: pub, activeJob: active, pendingAndRunningCount };
  }

  function buildSimulatedFileName(kind, item, imageIndices, titleOverride) {
    const audExt = getAudioExtLabel();
    const handle = item && item.authorUniqueId ? item.authorUniqueId.replace(/[^a-zA-Z0-9._-]/g, "") : "SaveTikiTo";
    if (titleOverride) {
      const clean = titleOverride.replace(/[^a-zA-Z0-9._@-]/g, "_").replace(/_+/g, "_").slice(0, 22);
      if (kind === "AUDIO") return `${clean}${audExt}`;
      if (kind === "IMAGES") return `${clean}.jpg`;
      return `${clean}.mp4`;
    }
    if (kind === "AUDIO") return `${handle}${audExt}`;
    if (kind === "IMAGES") return imageIndices.length > 1 ? `${handle}_fotos.zip` : `${handle}.jpg`;
    if (kind === "SLIDESHOW_MP4") return `${handle}_carrusel.mp4`;
    if (kind === "TRIM") return `${handle}_recorte.mp4`;
    return `${handle}.mp4`;
  }

  function enqueueSimulatedDownload(kind, item, imageIndices = [], titleOverride = "") {
    const audExt = getAudioExtLabel();
    const vidQual = getVideoQualityLabel();
    let dispTitle = titleOverride || "Descarga SaveTikiTO";
    if (!titleOverride && item) {
      const h = "@" + (item.authorUniqueId || "tiktok");
      if (kind === "AUDIO") dispTitle = `Audio (${audExt}) ${h}`;
      else if (kind === "IMAGES") dispTitle = imageIndices.length <= 1 ? `Imagen HD ${h}` : `${imageIndices.length} Fotos HD ${h}`;
      else if (kind === "SLIDESHOW_MP4") dispTitle = `Carrusel Video ${h}`;
      else if (kind === "TRIM") dispTitle = `Recorte ${h}`;
      else dispTitle = `Video ${vidQual} ${h}`;
    }

    const fileName = buildSimulatedFileName(kind, item, imageIndices, titleOverride);

    const job = {
      id: "sim_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      kind,
      fileName,
      displayTitle: dispTitle,
      status: "PENDING",
      progressPercent: 0,
      detailText: `0.0 MB of ${SIMULATED_TOTAL_MB} MB`
    };

    simQueueList.push(job);
    updateDynamicIslandUI(job.fileName, 0, false);
    setDynamicIslandExpanded(true, 0);
    applyQueueSnapshot(buildSimQueueSnapshot());
    pumpSimulatedQueue();
  }

  function pumpSimulatedQueue() {
    if (simQueueRunning) return;
    const nextJob = simQueueList.find((j) => j.status === "PENDING");
    if (!nextJob) return;
    simQueueRunning = true;

    nextJob.status = "RUNNING";
    nextJob.progressPercent = 2;
    nextJob.detailText = `${((SIMULATED_TOTAL_MB * nextJob.progressPercent) / 100).toFixed(1)} MB of ${SIMULATED_TOTAL_MB} MB`;
    updateDynamicIslandUI(nextJob.fileName, nextJob.progressPercent, false);
    setDynamicIslandExpanded(true, 0);
    applyQueueSnapshot(buildSimQueueSnapshot());

    if (simStepInterval) clearInterval(simStepInterval);
    simStepInterval = setInterval(() => {
      const step = 2.6 + Math.random() * 2.8;
      nextJob.progressPercent = Math.min(100, Math.round((nextJob.progressPercent + step) * 10) / 10);
      const currentMb = (SIMULATED_TOTAL_MB * nextJob.progressPercent) / 100;

      if (nextJob.progressPercent >= 100) {
        clearInterval(simStepInterval);
        simStepInterval = null;
        nextJob.progressPercent = 100;
        nextJob.status = "COMPLETED";
        nextJob.detailText = `${SIMULATED_TOTAL_MB} MB of ${SIMULATED_TOTAL_MB} MB`;
        updateDynamicIslandUI(nextJob.fileName, 100, true);
        pushSystemNotification({
          app: "savetikito",
          appName: "SaveTikiTo",
          title: "Descarga completada",
          text: `${nextJob.fileName} se guardó en SaveTikiTo.`,
          tab: 2
        });
        simQueueRunning = false;
        applyQueueSnapshot(buildSimQueueSnapshot());
        if (state.pendingQueueCount === 0) {
          setDynamicIslandExpanded(true, 2000);
        } else {
          setTimeout(() => pumpSimulatedQueue(), 450);
        }
      } else {
        nextJob.detailText = `${currentMb.toFixed(1)} MB of ${SIMULATED_TOTAL_MB} MB`;
        updateDynamicIslandUI(nextJob.fileName, nextJob.progressPercent, false);
        applyQueueSnapshot(buildSimQueueSnapshot());
      }
    }, 140);
  }

  function applyQueueSnapshot(snap) {
    if (!snap) return;
    state.queueJobs = snap.jobs || [];
    state.activeQueueJob = snap.activeJob || null;
    state.pendingQueueCount = Number(snap.pendingAndRunningCount || 0);

    const dot = $("topQueueDot");
    if (state.pendingQueueCount > 0) {
      dot.classList.remove("hidden");
      dot.textContent = String(state.pendingQueueCount);
    } else {
      dot.classList.add("hidden");
    }

    const pill = $("floatingQueuePill");
    if (state.pendingQueueCount > 0 && state.activeQueueJob) {
      pill.classList.remove("hidden");
      const extra = state.pendingQueueCount > 1 ? ` (+${state.pendingQueueCount - 1})` : "";
      $("floatingQueueText").textContent = `${state.activeQueueJob.displayTitle} • ${Math.round(state.activeQueueJob.progressPercent)}%${extra}`;
    } else {
      pill.classList.add("hidden");
    }

    const morphCv = $("queueMorphCanvas");
    const doneBadge = $("queueDoneBadge");
    if (state.activeQueueJob) {
      morphCv.classList.remove("hidden");
      doneBadge.classList.add("hidden");
      $("queueHeaderTitle").textContent = `${state.activeQueueJob.displayTitle} (${Math.round(state.activeQueueJob.progressPercent)}%)`;
      $("queueActiveDetail").textContent = state.activeQueueJob.detailText || "Procesando...";
    } else {
      morphCv.classList.add("hidden");
      doneBadge.classList.remove("hidden");
      $("queueHeaderTitle").textContent = state.queueJobs.length ? "Demo completada" : "Cola vacía";
      $("queueActiveDetail").textContent = state.queueJobs.length
        ? "Las descargas en esta vista previa se animan en la Dynamic Island."
        : "Las descargas simuladas se muestran en la Dynamic Island.";
    }

    const listEl = $("queueTasksListContainer");
    listEl.innerHTML = "";
    state.queueJobs
      .slice()
      .reverse()
      .forEach((j) => {
        const row = document.createElement("div");
        row.className = "queue-task-row";
        let sub = "En espera";
        if (j.status === "RUNNING") sub = `${Math.round(j.progressPercent)}% • ${j.detailText}`;
        else if (j.status === "COMPLETED") sub = j.detailText;
        else if (j.status === "CANCELLED") sub = "Cancelado";

        row.innerHTML = `<div class="queue-task-texts"><div class="queue-task-title"></div><div class="queue-task-sub"></div></div>`;
        row.querySelector(".queue-task-title").textContent = j.displayTitle;
        row.querySelector(".queue-task-sub").textContent = sub;
        listEl.appendChild(row);
      });
  }

  function getFavoriteAccounts() {
    try {
      const arr = JSON.parse(localStorage.getItem(STORAGE_KEYS.FAVORITES) || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function isFavoriteAccount(uniqueId) {
    return getFavoriteAccounts().some((a) => a.uniqueId.toLowerCase() === String(uniqueId || "").toLowerCase());
  }

  function toggleFavoriteAccount(acc) {
    if (!acc || !acc.uniqueId) return false;
    let list = getFavoriteAccounts();
    const exists = list.some((a) => a.uniqueId.toLowerCase() === acc.uniqueId.toLowerCase());
    if (exists) {
      list = list.filter((a) => a.uniqueId.toLowerCase() !== acc.uniqueId.toLowerCase());
    } else {
      list.unshift(acc);
    }
    try {
      localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(list));
    } catch (_) {}
    return !exists;
  }

  function refreshFavoriteAccountsStrip() {
    const sec = $("favoriteAccountsSection");
    const row = $("favoriteAccountsRow");
    row.innerHTML = "";
    if (state.exploreMode !== 0) {
      sec.classList.add("hidden");
      return;
    }
    const favs = getFavoriteAccounts();
    if (!favs.length) {
      sec.classList.add("hidden");
      return;
    }
    sec.classList.remove("hidden");
    favs.forEach((acc) => {
      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = "fav-account-pill spring-press";
      const img = document.createElement("img");
      img.src = safeImg(acc.avatarUrl);
      img.alt = acc.uniqueId;
      const span = document.createElement("span");
      span.textContent = "@" + acc.uniqueId;
      pill.appendChild(img);
      pill.appendChild(span);
      pill.addEventListener("click", () => openAccountProfile(acc, 0));
      row.appendChild(pill);
    });
  }

  function switchExploreMode(mode) {
    state.exploreMode = mode;
    const acc = mode === 0;
    $("exploreModeAccountsBtn").classList.toggle("active-seg", acc);
    $("exploreModeTopicsBtn").classList.toggle("active-seg", !acc);
    setGlyph($("exploreLeadGlyph"), acc ? "user" : "hash");
    $("accountSearchInput").placeholder = acc ? "Buscar @cuenta o nombre..." : "Escribe un tema o #hashtag...";
    $("doExploreSearchLabel").textContent = acc ? "Buscar cuentas" : "Buscar videos por tema";

    if (acc) {
      $("topicResultsWrap").classList.add("hidden");
      refreshFavoriteAccountsStrip();
      const hasAcc = state.accountResults.length > 0;
      $("accountResultsList").classList.toggle("hidden", !hasAcc);
      $("accountSearchEmptyText").classList.toggle("hidden", hasAcc);
    } else {
      $("favoriteAccountsSection").classList.add("hidden");
      $("accountResultsList").classList.add("hidden");
      const hasTop = state.topicItems.length > 0;
      $("topicResultsWrap").classList.toggle("hidden", !hasTop);
      $("accountSearchEmptyText").classList.toggle("hidden", hasTop);
    }
  }

  async function executeExploreSearch() {
    const q = ($("accountSearchInput").value || "").trim();
    if (!q) {
      showToast("Escribe un término de búsqueda.", "search");
      $("accountSearchInput").focus();
      return;
    }
    if (q.startsWith("#") && state.exploreMode !== 1) {
      switchExploreMode(1);
    }
    if (state.exploreMode === 1) {
      await performTopicSearch(q);
    } else {
      await performAccountSearch(q);
    }
  }

  async function performAccountSearch(query) {
    showSearchLoader("Buscando cuenta", "Consultando perfiles de TikTok...");
    try {
      const clean = query.replace(/^@/, "").trim();
      const j = await tikwmClientPost("https://www.tikwm.com/api/user/search", {
        keywords: clean,
        count: "15",
        cursor: "0"
      });
      const accounts = ((j.data && j.data.user_list) || [])
        .map((e) => ({
          userId: (e.user && e.user.id) || "",
          uniqueId: (e.user && e.user.uniqueId) || "",
          nickname: (e.user && e.user.nickname) || "",
          avatarUrl: (e.user && e.user.avatarMedium) || "",
          verified: Boolean(e.user && e.user.verified),
          followerCount: Number((e.stats && e.stats.followerCount) || 0)
        }))
        .filter((a) => a.uniqueId);
      hideSearchLoader();
      state.accountResults = accounts;
      renderAccountResultsList();
    } catch (err) {
      hideSearchLoader();
      showToast(err.message || "Error al buscar cuentas.", "close");
    }
  }

  function renderAccountResultsList() {
    const listEl = $("accountResultsList");
    listEl.innerHTML = "";
    $("topicResultsWrap").classList.add("hidden");
    const empty = state.accountResults.length === 0;
    $("accountSearchEmptyText").classList.toggle("hidden", !empty);
    listEl.classList.toggle("hidden", empty);
    if (empty) {
      $("accountSearchEmptyText").textContent = "No se encontraron cuentas para esa búsqueda.";
      return;
    }
    state.accountResults.forEach((acc) => {
      const card = document.createElement("div");
      card.className = "account-row-card spring-press";
      card.innerHTML = `
        <div class="avatar-ring"><img class="avatar-circle-img" alt=""></div>
        <div class="account-row-info">
          <div class="account-row-nick"></div>
          <div class="account-row-handle"></div>
          <div class="account-row-stats"></div>
        </div>
      `;
      card.querySelector("img").src = safeImg(acc.avatarUrl);
      card.querySelector(".account-row-nick").textContent = acc.nickname + (acc.verified ? " ✓" : "");
      card.querySelector(".account-row-handle").textContent = "@" + acc.uniqueId;
      card.querySelector(".account-row-stats").textContent = `${formatCount(acc.followerCount)} seguidores`;
      card.addEventListener("click", () => openAccountProfile(acc, 0));
      listEl.appendChild(card);
    });
  }

  async function openAccountByHandleDirectly(handle) {
    selectNavigationTab(1);
    showSearchLoader("Abriendo perfil", `Consultando cuenta @${handle}...`);
    try {
      const j = await tikwmClientPost("https://www.tikwm.com/api/user/search", {
        keywords: handle,
        count: "10",
        cursor: "0"
      });
      const list = ((j.data && j.data.user_list) || [])
        .map((e) => ({
          userId: (e.user && e.user.id) || "",
          uniqueId: (e.user && e.user.uniqueId) || "",
          nickname: (e.user && e.user.nickname) || "",
          avatarUrl: (e.user && e.user.avatarMedium) || "",
          verified: Boolean(e.user && e.user.verified),
          followerCount: Number((e.stats && e.stats.followerCount) || 0)
        }))
        .filter((a) => a.uniqueId);
      let chosen = list.find((a) => a.uniqueId.toLowerCase() === handle.toLowerCase()) || list[0];
      if (!chosen) {
        chosen = { userId: "", uniqueId: handle, nickname: "@" + handle, avatarUrl: "", verified: false, followerCount: 0 };
      }
      await openAccountProfile(chosen, 0);
    } catch (_) {
      hideSearchLoader();
      await openAccountProfile(
        { userId: "", uniqueId: handle, nickname: "@" + handle, avatarUrl: "", verified: false, followerCount: 0 },
        0
      );
    }
  }

  function updateFavoriteButtonUI() {
    const fav = state.selectedAccount && isFavoriteAccount(state.selectedAccount.uniqueId);
    $("favoriteToggleBtn").classList.toggle("fav-active", Boolean(fav));
    setGlyph($("favoriteToggleGlyph"), fav ? "star_filled" : "star_outline");
  }

  async function fetchAccountFeedPage(account, modeNum, cursor) {
    if (modeNum === 0) {
      return await clientFetchReposts(account.uniqueId, account.userId || "", cursor || 0);
    }
    return await clientFetchPublished(account.uniqueId);
  }

  async function openAccountProfile(account, mode = 0, allowAutoFallback = true) {
    state.selectedAccount = account;
    state.profileFeedMode = mode;
    state.accountItems = [];
    state.accountNextCursor = 0;
    state.accountHasMore = false;
    state.accountMultiSelect = false;
    state.accountSelectedIdx.clear();

    $("accountSearchSubView").classList.add("hidden");
    $("accountProfileSubView").classList.remove("hidden");

    $("tabCompartidosBtn").classList.toggle("active-seg", mode === 0);
    $("tabPublicadosBtn").classList.toggle("active-seg", mode === 1);

    $("profileAvatarImg").src = safeImg(account.avatarUrl);
    $("profileNameText").textContent = (account.nickname || "@" + account.uniqueId) + (account.verified ? " ✓" : "");
    $("profileHandleText").textContent = "@" + account.uniqueId;
    $("profileStatsText").textContent = mode === 0 ? "Cargando compartidos..." : "Cargando publicados...";
    updateFavoriteButtonUI();
    updateAccountMultiSelectToolbar();

    $("repostsGrid").innerHTML = "";
    $("repostsEmptyText").classList.add("hidden");
    $("loadMoreRepostsBtn").classList.add("hidden");
    $("openSwipeRepostsBtn").classList.add("hidden");

    showSearchLoader(
      mode === 0 ? "Cargando compartidos" : "Cargando publicados",
      `Obteniendo contenido de @${account.uniqueId}...`
    );

    try {
      let page = await fetchAccountFeedPage(account, mode, 0);
      let finalMode = mode;

      if (mode === 0 && allowAutoFallback && (!page.items || page.items.length === 0)) {
        $("searchStepText").textContent = `Sin compartidos públicos • Cargando publicados de @${account.uniqueId}...`;
        try {
          const pubPage = await fetchAccountFeedPage(account, 1, 0);
          if (pubPage && pubPage.items && pubPage.items.length > 0) {
            page = pubPage;
            finalMode = 1;
            state.profileFeedMode = 1;
            $("tabCompartidosBtn").classList.remove("active-seg");
            $("tabPublicadosBtn").classList.add("active-seg");
            showToast("Sin compartidos públicos • Mostrando Publicados", "user");
          }
        } catch (_) {}
      }

      hideSearchLoader();
      state.accountItems = page.items || [];
      state.accountNextCursor = Number(page.nextCursor || 0);
      state.accountHasMore = finalMode === 0 && Boolean(page.hasMore);

      const suffix = finalMode === 0 ? " compartidos" : " publicados";
      $("profileStatsText").textContent = `${state.accountItems.length}${state.accountHasMore ? "+" : ""}${suffix}`;
      renderMediaPostGrid($("repostsGrid"), state.accountItems, false);

      const empty = state.accountItems.length === 0;
      $("repostsEmptyText").classList.toggle("hidden", !empty);
      $("openSwipeRepostsBtn").classList.toggle("hidden", empty);
      $("loadMoreRepostsBtn").classList.toggle("hidden", !(state.accountHasMore && !empty));
    } catch (err) {
      hideSearchLoader();
      $("profileStatsText").textContent = "0 publicaciones";
      $("repostsEmptyText").classList.remove("hidden");
      showToast(err.message || "No se pudo cargar el perfil.", "close");
    }
  }

  async function fetchMoreAccountReposts() {
    if (!state.selectedAccount || state.profileFeedMode !== 0 || !state.accountHasMore) return;
    $("loadMoreRepostsLabel").textContent = "Cargando más...";
    try {
      const page = await fetchAccountFeedPage(state.selectedAccount, 0, state.accountNextCursor);
      $("loadMoreRepostsLabel").textContent = "Cargar más compartidos";
      const more = page.items || [];
      state.accountNextCursor = Number(page.nextCursor || 0);
      state.accountHasMore = Boolean(page.hasMore);
      if (more.length) {
        state.accountItems.push(...more);
        renderMediaPostGrid($("repostsGrid"), state.accountItems, false);
        $("profileStatsText").textContent = `${state.accountItems.length}${state.accountHasMore ? "+" : ""} compartidos`;
        if (!state.swipeFeedTopicMode && !$("repostSwipeOverlay").classList.contains("hidden")) {
          appendPagesToSwipeFeed(more);
        }
      }
      $("loadMoreRepostsBtn").classList.toggle("hidden", !state.accountHasMore);
    } catch (_) {
      $("loadMoreRepostsLabel").textContent = "Cargar más compartidos";
    }
  }

  async function performTopicSearch(query) {
    state.topicQuery = query;
    state.topicChallengeId = "";
    state.topicNextCursor = 0;
    state.topicHasMore = false;
    state.topicMultiSelect = false;
    state.topicSelectedIdx.clear();
    updateTopicMultiSelectToolbar();

    showSearchLoader("Buscando videos", `Explorando publicaciones para "${query}"...`);
    try {
      const page = await clientSearchTopicVideos(query, "", 0);
      hideSearchLoader();
      state.topicItems = page.items || [];
      state.topicChallengeId = page.challengeId || "";
      state.topicNextCursor = Number(page.nextCursor || 0);
      state.topicHasMore = Boolean(page.hasMore);

      $("favoriteAccountsSection").classList.add("hidden");
      $("accountResultsList").classList.add("hidden");

      const empty = state.topicItems.length === 0;
      $("accountSearchEmptyText").classList.toggle("hidden", !empty);
      $("topicResultsWrap").classList.toggle("hidden", empty);
      if (empty) {
        $("accountSearchEmptyText").textContent = `No se encontraron videos para "${query}".`;
      } else {
        $("topicHeaderLabel").textContent = `#${page.challengeName || query.replace(/^#/, "")} (${state.topicItems.length}${state.topicHasMore ? "+" : ""})`;
        renderMediaPostGrid($("topicGrid"), state.topicItems, true);
        $("loadMoreTopicBtn").classList.toggle("hidden", !state.topicHasMore);
      }
    } catch (err) {
      hideSearchLoader();
      showToast(err.message || "Error al buscar por tema.", "close");
    }
  }

  async function fetchMoreTopicVideos() {
    if (!state.topicHasMore || !state.topicChallengeId) return;
    $("loadMoreTopicBtn").textContent = "Cargando...";
    try {
      const page = await clientSearchTopicVideos(state.topicQuery, state.topicChallengeId, state.topicNextCursor);
      $("loadMoreTopicBtn").textContent = "Cargar más resultados";
      const more = page.items || [];
      state.topicNextCursor = Number(page.nextCursor || 0);
      state.topicHasMore = Boolean(page.hasMore);
      if (more.length) {
        state.topicItems.push(...more);
        renderMediaPostGrid($("topicGrid"), state.topicItems, true);
        if (state.swipeFeedTopicMode && !$("repostSwipeOverlay").classList.contains("hidden")) {
          appendPagesToSwipeFeed(more);
        }
      }
      $("loadMoreTopicBtn").classList.toggle("hidden", !state.topicHasMore);
    } catch (_) {
      $("loadMoreTopicBtn").textContent = "Cargar más resultados";
    }
  }

  function renderMediaPostGrid(container, items, isTopic) {
    container.innerHTML = "";
    const multi = isTopic ? state.topicMultiSelect : state.accountMultiSelect;
    const selSet = isTopic ? state.topicSelectedIdx : state.accountSelectedIdx;

    items.forEach((it, idx) => {
      const card = document.createElement("div");
      const selected = selSet.has(idx);
      card.className = "grid-media-card spring-press" + (multi && selected ? " selected-card" : "");

      const badgeLabel =
        it.postType === "SLIDESHOW"
          ? `Fotos (${(it.imageUrls || []).length})`
          : it.postType === "SINGLE_IMAGE"
            ? "Imagen"
            : it.durationSeconds > 0
              ? formatDurationSec(it.durationSeconds)
              : "Video";

      card.innerHTML = `
        <img alt="" loading="lazy">
        <span class="grid-badge-top-left"></span>
        ${multi ? `<span class="grid-check-circle">${selected ? `<span class="glyph">${ICONS.check}</span>` : ""}</span>` : ""}
        <div class="grid-card-gradient">
          <div class="grid-card-title"></div>
          <div class="grid-card-sub"></div>
        </div>
      `;
      card.querySelector("img").src = safeImg(it.coverUrl || (it.imageUrls && it.imageUrls[0]) || "");
      card.querySelector(".grid-badge-top-left").textContent = badgeLabel;
      card.querySelector(".grid-card-title").textContent = "@" + (it.authorUniqueId || "tiktok");
      card.querySelector(".grid-card-sub").textContent = `${formatCount(it.diggCount)} ♥`;

      card.addEventListener("click", () => {
        const activeMulti = isTopic ? state.topicMultiSelect : state.accountMultiSelect;
        if (activeMulti) {
          if (selSet.has(idx)) selSet.delete(idx);
          else selSet.add(idx);
          if (isTopic) updateTopicMultiSelectToolbar();
          else updateAccountMultiSelectToolbar();
          renderMediaPostGrid(container, items, isTopic);
        } else {
          openVerticalSwipeFeed(items, idx, isTopic);
        }
      });
      container.appendChild(card);
    });
  }

  function updateAccountMultiSelectToolbar() {
    $("multiSelectToggleChip").textContent = state.accountMultiSelect ? "Cancelar" : "Elegir varios";
    $("selectAllGridChip").classList.toggle("hidden", !state.accountMultiSelect);
    const n = state.accountSelectedIdx.size;
    $("batchActionRow").classList.toggle("hidden", !(state.accountMultiSelect && n > 0));
    $("batchPrimaryLabel").textContent = `Bajar (${n})`;
  }

  function updateTopicMultiSelectToolbar() {
    $("topicMultiSelectChip").textContent = state.topicMultiSelect ? "Cancelar" : "Elegir varios";
    const n = state.topicSelectedIdx.size;
    $("topicBatchRow").classList.toggle("hidden", !(state.topicMultiSelect && n > 0));
    $("topicBatchMp4Label").textContent = `Bajar (${n})`;
  }

  function enqueueBatchItems(items, idxSet, audioOnly) {
    const chosen = Array.from(idxSet)
      .sort((a, b) => a - b)
      .map((i) => items[i])
      .filter(Boolean);
    if (!chosen.length) {
      showToast("Selecciona al menos una publicación.", "close");
      return;
    }
    chosen.forEach((it) => {
      if (audioOnly) {
        enqueueSimulatedDownload("AUDIO", it, []);
      } else if (it.postType === "VIDEO") {
        enqueueSimulatedDownload("VIDEO_MP4", it, []);
      } else {
        const allIdx = (it.imageUrls || [0]).map((_, k) => k);
        enqueueSimulatedDownload("IMAGES", it, allIdx);
      }
    });
  }

  function openVerticalSwipeFeed(items, startIndex, isTopicMode) {
    if (!items || !items.length) return;
    state.swipeFeedItems = items.slice();
    state.swipeFeedTopicMode = Boolean(isTopicMode);
    state.swipeActiveIndex = Math.max(0, Math.min(startIndex, items.length - 1));

    $("feedHeaderTitleText").textContent = isTopicMode
      ? `#${state.topicQuery.replace(/^#/, "")}`
      : state.selectedAccount
        ? `@${state.selectedAccount.uniqueId}`
        : "Visor";

    const pager = $("verticalSwipePager");
    pager.innerHTML = "";
    state.swipeFeedItems.forEach((it, idx) => {
      pager.appendChild(createSwipePageElement(it, idx));
    });

    $("repostSwipeOverlay").classList.remove("hidden");
    requestAnimationFrame(() => {
      const h = pager.clientHeight || 1;
      pager.scrollTo({ top: state.swipeActiveIndex * h, behavior: "instant" });
      activateSwipePage(state.swipeActiveIndex);
    });
  }

  function appendPagesToSwipeFeed(moreItems) {
    const pager = $("verticalSwipePager");
    const baseIdx = state.swipeFeedItems.length;
    moreItems.forEach((it, offset) => {
      state.swipeFeedItems.push(it);
      pager.appendChild(createSwipePageElement(it, baseIdx + offset));
    });
    updateSwipeFeedCounter();
  }

  function createSwipePageElement(item, index) {
    const page = document.createElement("div");
    page.className = "swipe-feed-page";
    page.dataset.pageIndex = String(index);

    const stage = document.createElement("div");
    stage.className = "swipe-stage-box";

    if (item.postType === "VIDEO") {
      const vid = document.createElement("video");
      vid.playsInline = true;
      vid.loop = true;
      vid.poster = safeImg(item.coverUrl);
      vid.dataset.streamSrc = item.hdVideoUrl || item.sdVideoUrl || item.bestVideoUrl || "";
      vid.addEventListener("click", () => {
        if (vid.paused) vid.play().catch(() => {});
        else vid.pause();
      });
      stage.appendChild(vid);
    } else {
      const imgs = item.imageUrls && item.imageUrls.length ? item.imageUrls : [item.coverUrl];
      const track = document.createElement("div");
      track.className = "slide-carousel-track";
      imgs.forEach((u) => {
        const sp = document.createElement("div");
        sp.className = "carousel-slide-page";
        const im = document.createElement("img");
        im.src = safeImg(u);
        sp.appendChild(im);
        track.appendChild(sp);
      });
      stage.appendChild(track);
      if (item.hasSound && item.audioUrl) {
        const aud = document.createElement("audio");
        aud.loop = true;
        aud.dataset.streamSrc = item.audioUrl;
        stage.appendChild(aud);
      }
    }

    const cap = document.createElement("div");
    cap.className = "swipe-overlay-caption";
    cap.innerHTML = `<div class="swipe-overlay-author"></div><div class="swipe-overlay-desc"></div>`;
    cap.querySelector(".swipe-overlay-author").textContent = `@${item.authorUniqueId} • ${formatCount(item.diggCount)} ♥`;
    cap.querySelector(".swipe-overlay-desc").textContent = item.title || item.musicTitle || "";
    stage.appendChild(cap);

    const actions = document.createElement("div");
    actions.className = "swipe-actions-bar";
    const audExt = getAudioExtLabel();

    if (item.postType === "SLIDESHOW") {
      const allIdx = (item.imageUrls || []).map((_, i) => i);
      actions.appendChild(
        makeSwipeBtn(`Fotos (${allIdx.length})`, "image", "primary-filled", () =>
          enqueueSimulatedDownload("IMAGES", item, allIdx)
        )
      );
      if (item.hasSound) {
        actions.appendChild(
          makeSwipeBtn(`Audio (${audExt})`, "audio", "secondary-tonal", () =>
            enqueueSimulatedDownload("AUDIO", item, [])
          )
        );
      }
      actions.appendChild(
        makeSwipeBtn("Crear Video (.mp4)", "video", "tertiary-tonal", () =>
          enqueueSimulatedDownload("SLIDESHOW_MP4", item, allIdx)
        )
      );
    } else if (item.postType === "SINGLE_IMAGE") {
      actions.appendChild(
        makeSwipeBtn("Descargar Imagen", "image", "primary-filled", () =>
          enqueueSimulatedDownload("IMAGES", item, [0])
        )
      );
      if (item.hasSound) {
        actions.appendChild(
          makeSwipeBtn("Video (.mp4)", "video", "secondary-tonal", () =>
            enqueueSimulatedDownload("VIDEO_MP4", item, [])
          )
        );
      }
    } else {
      actions.appendChild(
        makeSwipeBtn("Video (.mp4)", "video", "primary-filled", () =>
          enqueueSimulatedDownload("VIDEO_MP4", item, [])
        )
      );
      actions.appendChild(
        makeSwipeBtn(`Audio (${audExt})`, "audio", "secondary-tonal", () =>
          enqueueSimulatedDownload("AUDIO", item, [])
        )
      );
    }

    page.appendChild(stage);
    page.appendChild(actions);
    return page;
  }

  function makeSwipeBtn(label, iconKey, styleClass, onClick) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `m3-btn ${styleClass} spring-press`;
    b.innerHTML = `<span class="glyph">${ICONS[iconKey] || ""}</span><span></span>`;
    b.querySelector("span:last-child").textContent = label;
    b.addEventListener("click", onClick);
    return b;
  }

  function updateSwipeFeedCounter() {
    $("feedHeaderCounterText").textContent = `${state.swipeActiveIndex + 1} / ${Math.max(1, state.swipeFeedItems.length)}`;
  }

  function pauseAllSwipeMedia() {
    document.querySelectorAll("#verticalSwipePager video, #verticalSwipePager audio").forEach((m) => {
      m.pause();
    });
  }

  function activateSwipePage(index) {
    state.swipeActiveIndex = index;
    updateSwipeFeedCounter();
    const pages = document.querySelectorAll("#verticalSwipePager .swipe-feed-page");
    pages.forEach((p, idx) => {
      const media = p.querySelector("video, audio");
      if (!media) return;
      if (idx === index) {
        if (!media.src && media.dataset.streamSrc) {
          media.src = media.dataset.streamSrc;
        }
        media.currentTime = 0;
        media.play().catch(() => {});
      } else {
        media.pause();
      }
    });

    const total = state.swipeFeedItems.length;
    if (index >= total - 3) {
      if (state.swipeFeedTopicMode && state.topicHasMore) {
        fetchMoreTopicVideos();
      } else if (!state.swipeFeedTopicMode && state.accountHasMore) {
        fetchMoreAccountReposts();
      }
    }
  }

  function closeVerticalSwipeFeed() {
    pauseAllSwipeMedia();
    $("verticalSwipePager").innerHTML = "";
    $("repostSwipeOverlay").classList.add("hidden");
  }

  function applyLibraryFilterAndRender() {
    const q = state.libraryQuery.toLowerCase();
    let list = state.libraryRecords.filter((r) => {
      if (state.libraryFilter === 1 && !r.mimeType.startsWith("video/")) return false;
      if (state.libraryFilter === 2 && !r.mimeType.startsWith("audio/")) return false;
      if (state.libraryFilter === 3 && !r.mimeType.startsWith("image/")) return false;
      if (q && !r.displayName.toLowerCase().includes(q)) return false;
      return true;
    });

    if (state.librarySort === 0) {
      list.sort((a, b) => b.dateModifiedMs - a.dateModifiedMs);
    } else if (state.librarySort === 1) {
      list.sort((a, b) => a.dateModifiedMs - b.dateModifiedMs);
    } else if (state.librarySort === 2) {
      list.sort((a, b) => b.sizeBytes - a.sizeBytes);
    } else {
      list.sort((a, b) => a.displayName.localeCompare(b.displayName));
    }

    state.filteredLibrary = list;
    const grid = $("savedGrid");
    grid.innerHTML = "";
    const empty = list.length === 0;
    $("savedEmptyText").classList.toggle("hidden", !empty);
    grid.classList.toggle("hidden", empty);

    list.forEach((rec) => {
      const card = document.createElement("div");
      const sel = state.librarySelectedPaths.has(rec.relPath);
      card.className = "grid-media-card spring-press" + (state.libraryMultiSelect && sel ? " selected-card" : "");

      const isAud = rec.mimeType.startsWith("audio/");
      const typeLabel = rec.mimeType.startsWith("video/")
        ? "MP4"
        : isAud
          ? rec.displayName.toLowerCase().endsWith(".m4a")
            ? "M4A"
            : "MP3"
          : "HD";

      if (isAud) {
        card.innerHTML = `
          <div class="grid-audio-placeholder">
            <div class="grid-audio-disc shape-cookie9"><span class="glyph">${ICONS.audio}</span></div>
          </div>
          <span class="grid-badge-top-left">${typeLabel}</span>
          ${state.libraryMultiSelect ? `<span class="grid-check-circle">${sel ? `<span class="glyph">${ICONS.check}</span>` : ""}</span>` : ""}
          <div class="grid-card-gradient">
            <div class="grid-card-title"></div>
            <div class="grid-card-sub"></div>
          </div>
        `;
      } else {
        card.innerHTML = `
          <img alt="" loading="lazy">
          <span class="grid-badge-top-left">${typeLabel}</span>
          ${state.libraryMultiSelect ? `<span class="grid-check-circle">${sel ? `<span class="glyph">${ICONS.check}</span>` : ""}</span>` : ""}
          <div class="grid-card-gradient">
            <div class="grid-card-title"></div>
            <div class="grid-card-sub"></div>
          </div>
        `;
        card.querySelector("img").src = safeImg(rec.thumbUrl || rec.streamUrl);
      }

      card.querySelector(".grid-card-title").textContent = rec.displayName.replace(/^SaveTikiTO_/, "");
      card.querySelector(".grid-card-sub").textContent = formatBytes(rec.sizeBytes);

      card.addEventListener("click", () => {
        if (state.libraryMultiSelect) {
          if (state.librarySelectedPaths.has(rec.relPath)) state.librarySelectedPaths.delete(rec.relPath);
          else state.librarySelectedPaths.add(rec.relPath);
          updateLibraryMultiSelectUI();
          applyLibraryFilterAndRender();
          return;
        }
        if (isAud) {
          const audList = state.filteredLibrary.filter((x) => x.mimeType.startsWith("audio/"));
          const startIdx = Math.max(0, audList.findIndex((x) => x.relPath === rec.relPath));
          openAudioPlaylistInKoda(audList, startIdx, false);
        } else {
          openRecordInKodaPlayer(rec);
        }
      });
      grid.appendChild(card);
    });
  }

  function updateLibraryMultiSelectUI() {
    $("libraryMultiSelectChip").textContent = state.libraryMultiSelect ? "Cancelar" : "Elegir";
    $("librarySelectAllChip").classList.toggle("hidden", !state.libraryMultiSelect);
    const n = state.librarySelectedPaths.size;
    $("libraryBatchBar").classList.toggle("hidden", !(state.libraryMultiSelect && n > 0));
    $("libraryBatchShareLabel").textContent = `Descargar (${n})`;
    $("libraryBatchDeleteLabel").textContent = `Eliminar (${n})`;
  }

  function openAudioPlaylistInKoda(records, startIndex, shuffle) {
    if (!records || !records.length) {
      showToast("Modo vista previa: instala el APK para guardar audios.", "audio");
      return;
    }
    let list = records.slice();
    let idx = startIndex;
    if (shuffle) {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      idx = 0;
    }
    state.playerPlaylist = list;
    state.playerIndex = idx;
    state.playerShuffle = Boolean(shuffle);
    loadAndShowKodaRecord(list[idx], true);
  }

  function openRecordInKodaPlayer(record) {
    state.playerPlaylist = [record];
    state.playerIndex = 0;
    state.playerShuffle = false;
    loadAndShowKodaRecord(record, false);
  }

  function stopKodaMediaElements() {
    $("kodaVideoElement").pause();
    $("kodaAudioElement").pause();
    state.playerIsPlaying = false;
  }

  function getActiveKodaMediaElement() {
    if (state.playerIsImage) return null;
    return state.playerIsVideo ? $("kodaVideoElement") : $("kodaAudioElement");
  }

  function loadAndShowKodaRecord(rec, hasPlaylist) {
    if (!rec) return;
    pauseAllSwipeMedia();
    stopInlinePreviewVideo();
    stopKodaMediaElements();

    state.playerRecord = rec;
    state.playerIsVideo = rec.mimeType.startsWith("video/");
    state.playerIsImage = rec.mimeType.startsWith("image/");
    state.playerProgressPct = 0;
    state.zoomScale = 1;

    $("playerHeaderTitle").textContent = rec.displayName.replace(/^SaveTikiTO_/, "");
    const sub = $("playerPlaylistSubText");
    if (hasPlaylist && state.playerPlaylist.length > 1) {
      sub.classList.remove("hidden");
      sub.textContent = `Pista ${state.playerIndex + 1} de ${state.playerPlaylist.length}${state.playerShuffle ? " • Aleatorio" : ""}`;
    } else {
      sub.classList.add("hidden");
    }

    const vidEl = $("kodaVideoElement");
    const audEl = $("kodaAudioElement");
    const zoomBox = $("kodaZoomContainer");
    const zoomImg = $("kodaZoomImage");
    const disc = $("kodaAudioDisc");
    const transport = $("kodaTransportSection");

    vidEl.classList.toggle("hidden", !state.playerIsVideo);
    zoomBox.classList.toggle("hidden", !state.playerIsImage);
    disc.classList.toggle("hidden", !rec.mimeType.startsWith("audio/"));
    transport.classList.toggle("hidden", state.playerIsImage);

    const hasPrevNext = state.playerPlaylist.length > 1;
    $("playerPrevBtn").classList.toggle("hidden", !hasPrevNext);
    $("playerNextBtn").classList.toggle("hidden", !hasPrevNext);
    $("playerMinimizeBtn").classList.toggle("hidden", !rec.mimeType.startsWith("audio/"));

    if (state.playerIsImage) {
      zoomImg.style.transform = "scale(1)";
      zoomImg.src = safeImg(rec.streamUrl);
      $("miniPlayerCard").classList.add("hidden");
    } else if (state.playerIsVideo) {
      audEl.removeAttribute("src");
      vidEl.src = rec.streamUrl;
      vidEl.play().then(() => {
        state.playerIsPlaying = true;
        syncPlayerButtonsUI();
      }).catch(() => {});
      $("miniPlayerCard").classList.add("hidden");
    } else {
      vidEl.removeAttribute("src");
      audEl.src = rec.streamUrl;
      audEl.play().then(() => {
        state.playerIsPlaying = true;
        syncPlayerButtonsUI();
      }).catch(() => {});
    }

    syncPlayerButtonsUI();
    $("internalPlayerOverlay").classList.remove("hidden");
  }

  function syncPlayerButtonsUI() {
    setGlyph($("playerPlayPauseGlyph"), state.playerIsPlaying ? "pause" : "open");
    setGlyph($("miniPlayerPlayGlyph"), state.playerIsPlaying ? "pause" : "open");
    $("kodaAudioDisc").classList.toggle("spin-active", state.playerIsPlaying);
    $("miniPlayerOpenArea").classList.toggle("spin-active", state.playerIsPlaying);

    if (
      state.playerRecord &&
      state.playerRecord.mimeType.startsWith("audio/") &&
      $("internalPlayerOverlay").classList.contains("hidden")
    ) {
      $("miniPlayerCard").classList.remove("hidden");
      $("miniPlayerTitleText").textContent = state.playerRecord.displayName.replace(/^SaveTikiTO_/, "");
      const hasMulti = state.playerPlaylist.length > 1;
      $("miniPlayerPrevBtn").classList.toggle("hidden", !hasMulti);
      $("miniPlayerNextBtn").classList.toggle("hidden", !hasMulti);
    }
  }

  function toggleKodaPlayPause() {
    const m = getActiveKodaMediaElement();
    if (!m) return;
    if (m.paused) {
      m.play().then(() => {
        state.playerIsPlaying = true;
        syncPlayerButtonsUI();
      }).catch(() => {});
    } else {
      m.pause();
      state.playerIsPlaying = false;
      syncPlayerButtonsUI();
    }
  }

  function stepKodaPlaylist(delta) {
    if (state.playerPlaylist.length <= 1) return;
    state.playerIndex = (state.playerIndex + delta + state.playerPlaylist.length) % state.playerPlaylist.length;
    const nextRec = state.playerPlaylist[state.playerIndex];
    const wasMinimized = $("internalPlayerOverlay").classList.contains("hidden");
    loadAndShowKodaRecord(nextRec, true);
    if (wasMinimized) {
      $("internalPlayerOverlay").classList.add("hidden");
      syncPlayerButtonsUI();
    }
  }

  function closeKodaCompletely() {
    stopKodaMediaElements();
    $("kodaVideoElement").removeAttribute("src");
    $("kodaAudioElement").removeAttribute("src");
    state.playerRecord = null;
    $("internalPlayerOverlay").classList.add("hidden");
    $("miniPlayerCard").classList.add("hidden");
  }

  function minimizeKodaToMiniPlayer() {
    if (state.playerRecord && state.playerRecord.mimeType.startsWith("audio/")) {
      $("internalPlayerOverlay").classList.add("hidden");
      syncPlayerButtonsUI();
    } else {
      closeKodaCompletely();
    }
  }

  function openTrimmerForRemoteItem(item) {
    if (!item) return;
    const isVid = item.postType === "VIDEO" && Boolean(item.hdVideoUrl || item.sdVideoUrl || item.bestVideoUrl);
    const targetUrl = isVid ? item.hdVideoUrl || item.sdVideoUrl || item.bestVideoUrl : item.audioUrl;
    if (!targetUrl) {
      showToast("Esta publicación no tiene flujo recortable.", "close");
      return;
    }
    const ext = isVid ? ".mp4" : state.settings.audioFormat === "m4a" ? ".m4a" : ".mp3";
    const mime = isVid ? "video/mp4" : ext === ".m4a" ? "audio/mp4" : "audio/mpeg";
    openTrimmerModal({
      item,
      streamUrl: targetUrl,
      displayName: item.safeBaseName + ext,
      mimeType: mime,
      durationMs: (item.durationSeconds || 15) * 1000
    });
  }

  function stopTrimmerPreview() {
    $("trimmerPreviewVideo").pause();
    $("trimmerPreviewAudio").pause();
    $("trimPreviewBtnLabel").textContent = "Escuchar tramo";
  }

  function openTrimmerModal(ctx) {
    stopTrimmerPreview();
    state.trimContext = ctx;
    state.trimDurationMs = Math.max(1000, Number(ctx.durationMs || 15000));
    $("trimmerFileTitle").textContent = ctx.displayName.replace(/^SaveTikiTO_/, "");
    $("trimStartRange").value = "0";
    $("trimEndRange").value = "1000";

    const isVid = ctx.mimeType.startsWith("video/");
    const v = $("trimmerPreviewVideo");
    const a = $("trimmerPreviewAudio");
    v.classList.toggle("hidden", !isVid);

    const activeMedia = isVid ? v : a;
    activeMedia.src = ctx.streamUrl;
    activeMedia.onloadedmetadata = () => {
      if (activeMedia.duration && isFinite(activeMedia.duration)) {
        state.trimDurationMs = Math.max(1000, Math.round(activeMedia.duration * 1000));
        recomputeTrimTimes();
      }
    };

    recomputeTrimTimes();
    $("trimSaveBtn").disabled = false;
    $("trimSaveBtnLabel").textContent = "Guardar recorte";
    $("mediaTrimmerOverlay").classList.remove("hidden");
  }

  function recomputeTrimTimes() {
    const sVal = Number($("trimStartRange").value || 0);
    const eVal = Number($("trimEndRange").value || 1000);
    state.trimStartMs = Math.round((state.trimDurationMs * sVal) / 1000);
    state.trimEndMs = Math.round((state.trimDurationMs * eVal) / 1000);
    if (state.trimEndMs <= state.trimStartMs + 400) {
      state.trimEndMs = Math.min(state.trimDurationMs, state.trimStartMs + 500);
    }
    const spanSec = ((state.trimEndMs - state.trimStartMs) / 1000).toFixed(1);
    $("trimmerRangeSummary").textContent = `${formatMsTenths(state.trimStartMs)} — ${formatMsTenths(state.trimEndMs)} (${spanSec} s)`;
  }

  function toggleTrimmerPreview() {
    if (!state.trimContext) return;
    const isVid = state.trimContext.mimeType.startsWith("video/");
    const m = isVid ? $("trimmerPreviewVideo") : $("trimmerPreviewAudio");
    if (!m.paused) {
      stopTrimmerPreview();
      return;
    }
    m.currentTime = state.trimStartMs / 1000;
    m.play().then(() => {
      $("trimPreviewBtnLabel").textContent = "Detener";
    }).catch(() => {});
    m.ontimeupdate = () => {
      if (m.currentTime * 1000 >= state.trimEndMs) {
        stopTrimmerPreview();
      }
    };
  }

  function saveTrimmedSegment() {
    if (!state.trimContext) return;
    stopTrimmerPreview();
    $("mediaTrimmerOverlay").classList.add("hidden");
    enqueueSimulatedDownload("TRIM", state.trimContext.item || null, [], "Recorte SaveTikiTO");
  }

  function bindLandingEvents() {
    const apkLinks = document.querySelectorAll('a[href="SaveTikiTo.apk"]');
    const apkToast = $("downloadToast");
    const closeApkToastBtn = $("closeToastBtn");

    const showApkToast = () => {
      if (!apkToast) return;
      apkToast.classList.add("show");
      clearTimeout(apkToastTimer);
      apkToastTimer = setTimeout(() => {
        apkToast.classList.remove("show");
      }, 7500);
    };

    apkLinks.forEach((btn) => {
      btn.addEventListener("click", () => {
        const label = btn.querySelector("span");
        if (label) {
          const original = label.textContent;
          label.textContent = "Iniciando descarga...";
          setTimeout(() => {
            label.textContent = original;
          }, 2800);
        }
        showApkToast();
      });
    });

    if (closeApkToastBtn && apkToast) {
      closeApkToastBtn.addEventListener("click", () => {
        apkToast.classList.remove("show");
        clearTimeout(apkToastTimer);
      });
    }

    const dynamicIsland = $("dynamicIsland");
    if (dynamicIsland) {
      dynamicIsland.addEventListener("click", toggleDynamicIsland);
      dynamicIsland.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleDynamicIsland();
        }
      });
    }

    const islandCancelBtn = $("islandCancelBtn");
    if (islandCancelBtn) {
      islandCancelBtn.addEventListener("click", cancelActiveSimulatedDownload);
    }

    const homeIndicatorBtn = $("homeIndicatorBtn");
    if (homeIndicatorBtn) {
      let startY = null;
      let lastY = 0;
      let holdT = null;
      let armT = null;
      let opened = false;
      let swallow = false;
      const clearT = () => {
        clearTimeout(holdT);
        clearTimeout(armT);
      };
      const openSw = () => {
        if (opened || !hooks.switcher) return;
        opened = true;
        hooks.switcher();
      };
      homeIndicatorBtn.addEventListener("click", () => {
        if (swallow) {
          swallow = false;
          return;
        }
        if (handleSystemHomeGesture()) return;
        if (!state.isHomeScreenOpen) {
          exitToIosHomeScreen();
        }
      });
      homeIndicatorBtn.addEventListener("pointerdown", (e) => {
        startY = e.clientY;
        lastY = e.clientY;
        opened = false;
        swallow = false;
        clearT();
        holdT = setTimeout(openSw, 650);
        if (homeIndicatorBtn.setPointerCapture) {
          try {
            homeIndicatorBtn.setPointerCapture(e.pointerId);
          } catch (_) {}
        }
      });
      homeIndicatorBtn.addEventListener("pointermove", (e) => {
        if (startY === null) return;
        lastY = e.clientY;
        if (startY - lastY > 18) {
          clearTimeout(holdT);
          clearTimeout(armT);
          armT = setTimeout(() => {
            if (startY !== null && startY - lastY > 70) openSw();
          }, 320);
        }
      });
      const endDrag = () => {
        if (startY === null) return;
        const dy = startY - lastY;
        startY = null;
        clearT();
        if (opened) {
          swallow = true;
          return;
        }
        if (dy > 18) {
          swallow = true;
          if (handleSystemHomeGesture()) return;
          if (!state.isHomeScreenOpen) exitToIosHomeScreen();
        }
      };
      homeIndicatorBtn.addEventListener("pointerup", endDrag);
      homeIndicatorBtn.addEventListener("pointercancel", endDrag);
    }

    bindPullZone($("pullNotifZone"), "nc");
    bindPullZone($("pullControlZone"), "cc");
    bindOverlaySwipeClose($("notifCenter"));
    bindOverlaySwipeClose($("controlCenter"));
    bindControlCenterVisuals();
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (expandedModule) collapseAllModules(false);
      else handleSystemHomeGesture();
    });

    const openSaveTikiToBtn = $("openSaveTikiToAppBtn");
    if (openSaveTikiToBtn) {
      openSaveTikiToBtn.addEventListener("click", openSaveTikiToFromHome);
    }

    const revealElements = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14 }
      );
      revealElements.forEach((el) => observer.observe(el));
    } else {
      revealElements.forEach((el) => el.classList.add("visible"));
    }
  }

  function bindPhoneAppEvents() {
    $("navHomePill").addEventListener("click", () => selectNavigationTab(0));
    $("navAccountsPill").addEventListener("click", () => selectNavigationTab(1));
    $("navLibraryPill").addEventListener("click", () => selectNavigationTab(2));

    $("topThemeBtn").addEventListener("click", cycleThemeMode);
    $("topQueueBtn").addEventListener("click", () => $("queueSheetOverlay").classList.remove("hidden"));
    $("floatingQueuePill").addEventListener("click", () => $("queueSheetOverlay").classList.remove("hidden"));
    $("hideQueueSheetBtn").addEventListener("click", () => $("queueSheetOverlay").classList.add("hidden"));
    $("clearDoneQueueBtn").addEventListener("click", () => {
      simQueueList = simQueueList.filter((j) => j.status === "PENDING" || j.status === "RUNNING");
      applyQueueSnapshot(buildSimQueueSnapshot());
    });

    $("topSettingsBtn").addEventListener("click", () => {
      refreshSettingsButtonsUI();
      $("settingsSheetOverlay").classList.remove("hidden");
    });
    $("closeSettingsBtn").addEventListener("click", () => $("settingsSheetOverlay").classList.add("hidden"));
    $("setQualHdBtn").addEventListener("click", () => persistSettings({ videoQuality: "hd" }));
    $("setQualSdBtn").addEventListener("click", () => persistSettings({ videoQuality: "sd" }));
    $("setAudMp3Btn").addEventListener("click", () => persistSettings({ audioFormat: "mp3" }));
    $("setAudM4aBtn").addEventListener("click", () => persistSettings({ audioFormat: "m4a" }));
    $("setSubNoneBtn").addEventListener("click", () => persistSettings({ subfolderMode: 0 }));
    $("setSubTypeBtn").addEventListener("click", () => persistSettings({ subfolderMode: 1 }));
    $("setSubAuthorBtn").addEventListener("click", () => persistSettings({ subfolderMode: 2 }));
    $("setAutoPasteBtn").addEventListener("click", () =>
      persistSettings({ autoDownloadPaste: !state.settings.autoDownloadPaste })
    );
    $("setBrowserCopyBtn").addEventListener("click", () =>
      persistSettings({ browserTriggerDownload: !state.settings.browserTriggerDownload })
    );
    $("setCycleThemeBtn").addEventListener("click", cycleThemeMode);
    $("clearTempCacheBtn").addEventListener("click", () => {
      showToast("Caché temporal liberada.", "check");
    });

    $("clearUrlBtn").addEventListener("click", () => {
      $("urlInput").value = "";
      $("urlInput").focus();
    });
    $("pasteBtn").addEventListener("click", pasteAndSearch);
    $("searchBtn").addEventListener("click", () => startResolveLink(false));
    $("urlInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        startResolveLink(false);
      }
    });

    window.addEventListener("focus", inspectClipboardSmartly);
    $("openClipboardBtn").addEventListener("click", () => {
      if (state.detectedClipboardUrl) {
        localStorage.setItem(STORAGE_KEYS.LAST_CLIP, state.detectedClipboardUrl);
        $("urlInput").value = state.detectedClipboardUrl;
        $("smartClipboardBanner").classList.add("hidden");
        startResolveLink(Boolean(state.settings.autoDownloadPaste));
      }
    });
    $("dismissClipboardBtn").addEventListener("click", () => {
      localStorage.setItem(STORAGE_KEYS.LAST_CLIP, state.detectedClipboardUrl);
      $("smartClipboardBanner").classList.add("hidden");
    });

    $("clearHistoryBtn").addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEYS.HISTORY);
      refreshHistoryStrip();
    });
    $("bentoJumpAccountsTile").addEventListener("click", () => selectNavigationTab(1));

    $("toggleInlineVideoBtn").addEventListener("click", () => {
      if (!state.currentItem) return;
      const v = $("inlinePreviewVideo");
      const src = state.currentItem.hdVideoUrl || state.currentItem.sdVideoUrl || state.currentItem.bestVideoUrl;
      if (!src) return;
      if (v.classList.contains("hidden")) {
        v.src = src;
        v.classList.remove("hidden");
        v.play().catch(() => {});
        setGlyph($("inlineVideoPlayGlyph"), "pause");
      } else if (v.paused) {
        v.play().catch(() => {});
        setGlyph($("inlineVideoPlayGlyph"), "pause");
      } else {
        v.pause();
        setGlyph($("inlineVideoPlayGlyph"), "open");
      }
    });

    $("carouselPrevBtn").addEventListener("click", () => scrollToSlide(state.activeSlideIndex - 1));
    $("carouselNextBtn").addEventListener("click", () => scrollToSlide(state.activeSlideIndex + 1));
    $("toggleSelectAllSlidesChip").addEventListener("click", () => {
      if (!state.currentItem || !state.currentItem.imageUrls) return;
      const total = state.currentItem.imageUrls.length;
      if (state.selectedSlides.size === total) {
        state.selectedSlides.clear();
      } else {
        state.selectedSlides = new Set(state.currentItem.imageUrls.map((_, i) => i));
      }
      updateSlideshowSelectionUI();
    });

    $("authorProfileJump").addEventListener("click", () => {
      if (state.currentItem && state.currentItem.authorUniqueId) {
        openAccountByHandleDirectly(state.currentItem.authorUniqueId);
      }
    });
    $("saveCoverHdChip").addEventListener("click", () => {
      if (state.currentItem && state.currentItem.coverUrl) {
        enqueueSimulatedDownload("IMAGES", state.currentItem, [0], `Portada HD @${state.currentItem.authorUniqueId}`);
      }
    });
    $("saveAvatarHdChip").addEventListener("click", () => {
      if (state.currentItem && state.currentItem.authorAvatarUrl) {
        enqueueSimulatedDownload("IMAGES", state.currentItem, [0], `Avatar HD @${state.currentItem.authorUniqueId}`);
      }
    });
    $("trimBeforeSaveBtn").addEventListener("click", () => openTrimmerForRemoteItem(state.currentItem));

    $("clearAccSearchBtn").addEventListener("click", () => {
      $("accountSearchInput").value = "";
      $("accountSearchInput").focus();
    });
    $("exploreModeAccountsBtn").addEventListener("click", () => switchExploreMode(0));
    $("exploreModeTopicsBtn").addEventListener("click", () => switchExploreMode(1));
    $("doExploreSearchBtn").addEventListener("click", executeExploreSearch);
    $("accountSearchInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        executeExploreSearch();
      }
    });

    $("profileBackBtn").addEventListener("click", () => {
      $("accountProfileSubView").classList.add("hidden");
      $("accountSearchSubView").classList.remove("hidden");
      refreshFavoriteAccountsStrip();
    });
    $("saveProfileAvatarChip").addEventListener("click", () => {
      if (state.selectedAccount && state.selectedAccount.avatarUrl) {
        enqueueSimulatedDownload("IMAGES", null, [], `Avatar HD @${state.selectedAccount.uniqueId}`);
      } else {
        showToast("Esta cuenta no expone avatar HD.", "close");
      }
    });
    $("favoriteToggleBtn").addEventListener("click", () => {
      if (!state.selectedAccount) return;
      const nowFav = toggleFavoriteAccount(state.selectedAccount);
      updateFavoriteButtonUI();
      refreshFavoriteAccountsStrip();
      showToast(nowFav ? "Cuenta fijada en Favoritas" : "Eliminada de Favoritas", nowFav ? "star_filled" : "star_outline");
    });
    $("tabCompartidosBtn").addEventListener("click", () => {
      if (state.selectedAccount && state.profileFeedMode !== 0) openAccountProfile(state.selectedAccount, 0, false);
    });
    $("tabPublicadosBtn").addEventListener("click", () => {
      if (state.selectedAccount && state.profileFeedMode !== 1) openAccountProfile(state.selectedAccount, 1, false);
    });
    $("multiSelectToggleChip").addEventListener("click", () => {
      state.accountMultiSelect = !state.accountMultiSelect;
      state.accountSelectedIdx.clear();
      updateAccountMultiSelectToolbar();
      renderMediaPostGrid($("repostsGrid"), state.accountItems, false);
    });
    $("selectAllGridChip").addEventListener("click", () => {
      state.accountItems.forEach((_, idx) => state.accountSelectedIdx.add(idx));
      updateAccountMultiSelectToolbar();
      renderMediaPostGrid($("repostsGrid"), state.accountItems, false);
    });
    $("batchPrimaryBtn").addEventListener("click", () => {
      enqueueBatchItems(state.accountItems, state.accountSelectedIdx, false);
      state.accountMultiSelect = false;
      state.accountSelectedIdx.clear();
      updateAccountMultiSelectToolbar();
      renderMediaPostGrid($("repostsGrid"), state.accountItems, false);
    });
    $("batchAudioBtn").addEventListener("click", () => {
      enqueueBatchItems(state.accountItems, state.accountSelectedIdx, true);
      state.accountMultiSelect = false;
      state.accountSelectedIdx.clear();
      updateAccountMultiSelectToolbar();
      renderMediaPostGrid($("repostsGrid"), state.accountItems, false);
    });
    $("openSwipeRepostsBtn").addEventListener("click", () => openVerticalSwipeFeed(state.accountItems, 0, false));
    $("loadMoreRepostsBtn").addEventListener("click", fetchMoreAccountReposts);

    $("topicMultiSelectChip").addEventListener("click", () => {
      state.topicMultiSelect = !state.topicMultiSelect;
      state.topicSelectedIdx.clear();
      updateTopicMultiSelectToolbar();
      renderMediaPostGrid($("topicGrid"), state.topicItems, true);
    });
    $("openTopicSwipeBtn").addEventListener("click", () => openVerticalSwipeFeed(state.topicItems, 0, true));
    $("topicBatchMp4Btn").addEventListener("click", () => {
      enqueueBatchItems(state.topicItems, state.topicSelectedIdx, false);
      state.topicMultiSelect = false;
      state.topicSelectedIdx.clear();
      updateTopicMultiSelectToolbar();
      renderMediaPostGrid($("topicGrid"), state.topicItems, true);
    });
    $("topicBatchMp3Btn").addEventListener("click", () => {
      enqueueBatchItems(state.topicItems, state.topicSelectedIdx, true);
      state.topicMultiSelect = false;
      state.topicSelectedIdx.clear();
      updateTopicMultiSelectToolbar();
      renderMediaPostGrid($("topicGrid"), state.topicItems, true);
    });
    $("loadMoreTopicBtn").addEventListener("click", fetchMoreTopicVideos);

    $("closeSwipeFeedBtn").addEventListener("click", closeVerticalSwipeFeed);
    const pager = $("verticalSwipePager");
    let swipeScrollTimer = null;
    pager.addEventListener("scroll", () => {
      clearTimeout(swipeScrollTimer);
      swipeScrollTimer = setTimeout(() => {
        const h = pager.clientHeight || 1;
        const idx = Math.round(pager.scrollTop / h);
        if (idx !== state.swipeActiveIndex && idx >= 0 && idx < state.swipeFeedItems.length) {
          activateSwipePage(idx);
        }
      }, 90);
    });
    $("swipePrevItemBtn").addEventListener("click", () => {
      const next = Math.max(0, state.swipeActiveIndex - 1);
      pager.scrollTo({ top: next * pager.clientHeight, behavior: "smooth" });
    });
    $("swipeNextItemBtn").addEventListener("click", () => {
      const next = Math.min(state.swipeFeedItems.length - 1, state.swipeActiveIndex + 1);
      pager.scrollTo({ top: next * pager.clientHeight, behavior: "smooth" });
    });

    $("librarySearchInput").addEventListener("input", (e) => {
      state.libraryQuery = (e.target.value || "").trim();
      applyLibraryFilterAndRender();
    });
    $("librarySortChip").addEventListener("click", () => {
      state.librarySort = (state.librarySort + 1) % 4;
      const names = ["Recientes", "Antiguos", "Mayor peso", "A-Z"];
      $("librarySortChip").textContent = names[state.librarySort];
      applyLibraryFilterAndRender();
    });
    $("libraryMultiSelectChip").addEventListener("click", () => {
      state.libraryMultiSelect = !state.libraryMultiSelect;
      state.librarySelectedPaths.clear();
      updateLibraryMultiSelectUI();
      applyLibraryFilterAndRender();
    });
    $("librarySelectAllChip").addEventListener("click", () => {
      state.filteredLibrary.forEach((r) => state.librarySelectedPaths.add(r.relPath));
      updateLibraryMultiSelectUI();
      applyLibraryFilterAndRender();
    });
    document.querySelectorAll(".lib-filter-chip").forEach((ch) => {
      ch.addEventListener("click", () => {
        state.libraryFilter = Number(ch.dataset.filter || 0);
        document.querySelectorAll(".lib-filter-chip").forEach((c) => c.classList.remove("active"));
        ch.classList.add("active");
        applyLibraryFilterAndRender();
      });
    });
    $("playAllMusicBtn").addEventListener("click", () => {
      const audios = state.libraryRecords.filter((r) => r.mimeType.startsWith("audio/"));
      openAudioPlaylistInKoda(audios, 0, false);
    });
    $("shuffleMusicBtn").addEventListener("click", () => {
      const audios = state.libraryRecords.filter((r) => r.mimeType.startsWith("audio/"));
      openAudioPlaylistInKoda(audios, 0, true);
    });
    $("libraryBatchShareBtn").addEventListener("click", () => {
      enqueueSimulatedDownload("VIDEO_MP4", null, [], "Descarga desde Biblioteca");
      state.libraryMultiSelect = false;
      state.librarySelectedPaths.clear();
      updateLibraryMultiSelectUI();
      applyLibraryFilterAndRender();
    });
    $("libraryBatchDeleteBtn").addEventListener("click", () => {
      state.libraryRecords = state.libraryRecords.filter((r) => !state.librarySelectedPaths.has(r.relPath));
      state.libraryMultiSelect = false;
      state.librarySelectedPaths.clear();
      updateLibraryMultiSelectUI();
      applyLibraryFilterAndRender();
    });

    const syncProgressFromMedia = (m) => {
      if (!m.duration || !isFinite(m.duration)) return;
      const pct = Math.min(100, (m.currentTime / m.duration) * 100);
      state.playerProgressPct = pct;
      $("playerScrubInput").value = String(Math.round(pct * 10));
      $("playerElapsedText").textContent = formatDurationSec(m.currentTime);
      $("playerDurationText").textContent = formatDurationSec(m.duration);
    };

    [$("kodaVideoElement"), $("kodaAudioElement")].forEach((m) => {
      m.addEventListener("timeupdate", () => syncProgressFromMedia(m));
      m.addEventListener("loadedmetadata", () => syncProgressFromMedia(m));
      m.addEventListener("ended", () => {
        if (state.playerPlaylist.length > 1) {
          stepKodaPlaylist(1);
        } else {
          state.playerIsPlaying = false;
          syncPlayerButtonsUI();
        }
      });
    });

    $("playerScrubInput").addEventListener("input", (e) => {
      const m = getActiveKodaMediaElement();
      if (!m || !m.duration || !isFinite(m.duration)) return;
      const ratio = Number(e.target.value || 0) / 1000;
      m.currentTime = m.duration * ratio;
      state.playerProgressPct = ratio * 100;
    });

    $("playerPlayPauseBtn").addEventListener("click", toggleKodaPlayPause);
    $("playerPrevBtn").addEventListener("click", () => stepKodaPlaylist(-1));
    $("playerNextBtn").addEventListener("click", () => stepKodaPlaylist(1));
    $("closePlayerOverlayBtn").addEventListener("click", closeKodaCompletely);
    $("playerMinimizeBtn").addEventListener("click", minimizeKodaToMiniPlayer);
    $("playerTrimBtn").addEventListener("click", () => {
      if (state.playerRecord) {
        stopKodaMediaElements();
        openTrimmerModal({
          streamUrl: state.playerRecord.streamUrl,
          displayName: state.playerRecord.displayName,
          mimeType: state.playerRecord.mimeType,
          durationMs: 15000
        });
      }
    });
    $("playerDownloadFileBtn").addEventListener("click", () => {
      enqueueSimulatedDownload("VIDEO_MP4", null, [], "Descarga desde Reproductor");
    });
    $("playerShareBtn").addEventListener("click", () => {
      enqueueSimulatedDownload("VIDEO_MP4", null, [], "Compartir SaveTikiTO");
    });

    $("miniPlayerOpenArea").addEventListener("click", () => {
      if (state.playerRecord) {
        $("miniPlayerCard").classList.add("hidden");
        $("internalPlayerOverlay").classList.remove("hidden");
      }
    });
    $("miniPlayerTitleText").addEventListener("click", () => {
      if (state.playerRecord) {
        $("miniPlayerCard").classList.add("hidden");
        $("internalPlayerOverlay").classList.remove("hidden");
      }
    });
    $("miniPlayerPlayBtn").addEventListener("click", toggleKodaPlayPause);
    $("miniPlayerPrevBtn").addEventListener("click", () => stepKodaPlaylist(-1));
    $("miniPlayerNextBtn").addEventListener("click", () => stepKodaPlaylist(1));
    $("miniPlayerCloseBtn").addEventListener("click", closeKodaCompletely);

    $("kodaZoomContainer").addEventListener("dblclick", () => {
      state.zoomScale = state.zoomScale > 1.2 ? 1 : 2.4;
      $("kodaZoomImage").style.transform = `scale(${state.zoomScale})`;
    });
    $("kodaZoomContainer").addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.25 : -0.25;
        state.zoomScale = Math.max(1, Math.min(4, state.zoomScale + delta));
        $("kodaZoomImage").style.transform = `scale(${state.zoomScale})`;
      },
      { passive: false }
    );

    $("closeTrimmerBtn").addEventListener("click", () => {
      stopTrimmerPreview();
      $("mediaTrimmerOverlay").classList.add("hidden");
    });
    $("trimStartRange").addEventListener("input", () => {
      if (Number($("trimStartRange").value) > Number($("trimEndRange").value) - 35) {
        $("trimEndRange").value = String(Math.min(1000, Number($("trimStartRange").value) + 35));
      }
      recomputeTrimTimes();
    });
    $("trimEndRange").addEventListener("input", () => {
      if (Number($("trimEndRange").value) < Number($("trimStartRange").value) + 35) {
        $("trimStartRange").value = String(Math.max(0, Number($("trimEndRange").value) - 35));
      }
      recomputeTrimTimes();
    });
    $("trimPreviewBtn").addEventListener("click", toggleTrimmerPreview);
    $("trimSaveBtn").addEventListener("click", saveTrimmedSegment);
  }

  const SYS_ICONS = {
    bell: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.8a6.2 6.2 0 0 0-6.2 6.2v4.4L4 16.5c-.4.7.1 1.5.9 1.5h14.2c.8 0 1.3-.8.9-1.5l-1.8-3.1V9A6.2 6.2 0 0 0 12 2.8zM9.4 19.4a2.6 2.6 0 0 0 5.2 0z"/></svg>',
    bellSlash: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.8a6.2 6.2 0 0 0-6.2 6.2v4.4L4 16.5c-.4.7.1 1.5.9 1.5h14.2c.8 0 1.3-.8.9-1.5l-1.8-3.1V9A6.2 6.2 0 0 0 12 2.8zM9.4 19.4a2.6 2.6 0 0 0 5.2 0z"/><path d="M3 3l18 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    lock: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="8.6" y="10.8" width="6.8" height="5.6" rx="1.3" fill="currentColor"/><path d="M10.1 10.8V9.4a1.9 1.9 0 0 1 3.8 0v1.4"/><path d="M19.8 13a7.9 7.9 0 1 1-2.6-6.9"/></svg>',
    moon: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/></svg>',
    person: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8" r="4.5"/><path d="M3.5 21c1-4.5 4.4-7 8.5-7s7.5 2.5 8.5 7z"/></svg>',
    bed: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M2 19V6h2.2v8H11V9h7.5A3.5 3.5 0 0 1 22 12.5V19h-2.2v-2.5H4.2V19z"/><circle cx="7.5" cy="11" r="2.2"/></svg>',
    briefcase: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M9 3.5h6a1.5 1.5 0 0 1 1.5 1.5v1.5H20a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.5a2 2 0 0 1 2-2h3.5V5A1.5 1.5 0 0 1 9 3.5zm.3 3h5.4V5.4H9.3z"/></svg>',
    plane: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M21.5 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0v5l-8 5v2l8-2.5V18l-2 1.5V21l3.5-1 3.5 1v-1.5l-2-1.5v-5z"/></svg>',
    wifi: '<svg width="17" height="13" viewBox="0 0 24 18" fill="currentColor"><path d="M12 3.2c3.6 0 6.9 1.4 9.4 3.7l1.6-1.7C20 2.4 16.2.8 12 .8S4 2.4 1 5.2l1.6 1.7C5.1 4.6 8.4 3.2 12 3.2zm0 4.8c2.3 0 4.4.9 6 2.4l1.6-1.7C17.6 6.8 14.9 5.6 12 5.6S6.4 6.8 4.4 8.7L6 10.4C7.6 8.9 9.7 8 12 8zm0 4.8c1 0 2 .4 2.6 1.1L12 16.6l-2.6-2.7c.6-.7 1.6-1.1 2.6-1.1z"/></svg>',
    bt: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7l10 10-5 4V3l5 4L7 17"/></svg>',
    cell: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="15" width="4" height="7" rx="1"/><rect x="8" y="11" width="4" height="11" rx="1"/><rect x="14" y="7" width="4" height="15" rx="1"/><rect x="20" y="2" width="3" height="20" rx="1"/></svg>',
    link: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 15a4 4 0 0 1 0-6l1.5-1.5a4 4 0 0 1 5.6 5.6L15 14"/><path d="M15 9a4 4 0 0 1 0 6l-1.5 1.5a4 4 0 0 1-5.6-5.6L9 10"/></svg>',
    globe: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
    airdrop: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="1.7" fill="currentColor"/><path d="M8.5 15.5a5 5 0 1 1 7 0"/><path d="M5.6 18.4a9 9 0 1 1 12.8 0"/></svg>',
    torch: '<svg width="14" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M7.5 2.5h9v3.2l-2.2 3.4V21a1 1 0 0 1-1 1h-2.6a1 1 0 0 1-1-1V9.1L7.5 5.7z"/></svg>',
    mirror: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="2.5" y="4" width="13.5" height="10.5" rx="2.2"/><rect x="7.5" y="9" width="14" height="10.5" rx="2.2"/></svg>',
    timer: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 3.5a8.5 8.5 0 1 1-6 2.5"/><path d="M12 12L7.5 7.5"/></svg>',
    airplay: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6.5 17.5a8 8 0 1 1 11 0"/><polygon points="12,14.5 16.5,21 7.5,21" fill="currentColor" stroke="none"/></svg>',
    play: '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M6.5 4v16L20 12z"/></svg>',
    pause: '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><rect x="5.5" y="4" width="4.6" height="16" rx="1.4"/><rect x="13.9" y="4" width="4.6" height="16" rx="1.4"/></svg>',
    volMute: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#0a84ff" stroke-width="2.2" stroke-linecap="round"><path d="M3.5 9.3h3.6L11.8 5v14l-4.7-4.3H3.5z" fill="#0a84ff" stroke="none"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5"/></svg>',
    volLow: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#0a84ff" stroke-width="2.2" stroke-linecap="round"><path d="M3.5 9.3h3.6L11.8 5v14l-4.7-4.3H3.5z" fill="#0a84ff" stroke="none"/><path d="M15.2 8.8a4.5 4.5 0 0 1 0 6.4"/></svg>',
    volHigh: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#0a84ff" stroke-width="2.2" stroke-linecap="round"><path d="M3.5 9.3h3.6L11.8 5v14l-4.7-4.3H3.5z" fill="#0a84ff" stroke="none"/><path d="M15.2 8.8a4.5 4.5 0 0 1 0 6.4M18 6.2a8.2 8.2 0 0 1 0 11.6"/></svg>',
    qr: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 8V5.5A2.5 2.5 0 0 1 5.5 3H8M16 3h2.5A2.5 2.5 0 0 1 21 5.5V8M21 16v2.5a2.5 2.5 0 0 1-2.5 2.5H16M8 21H5.5A2.5 2.5 0 0 1 3 18.5V16"/></svg>'
  };

  const FOCUS_MODES = {
    dnd: { label: "No molestar", color: "#5e5ce6", icon: "moon" },
    personal: { label: "Personal", color: "#bf5af2", icon: "person" },
    sleep: { label: "Dormir", color: "#30d158", icon: "bed" },
    work: { label: "Trabajo", color: "#64d2ff", icon: "briefcase" }
  };

  const NC_APP_ICONS = {
    savetikito: '<span class="nc-app icon-savetikito"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><polyline points="7.5 11.5 12 16 16.5 11.5"/><line x1="6" y1="19.5" x2="18" y2="19.5"/></svg></span>',
    messages: '<span class="nc-app icon-messages"><svg width="20" height="20" viewBox="0 0 24 24" fill="#fff"><path d="M12 4C6.8 4 2.8 7.4 2.8 11.7c0 2.3 1.2 4.4 3.2 5.8-.2 1.1-.8 2.2-1.5 2.9 1.6-.1 3.3-.7 4.4-1.4 1 .3 2 .4 3.1.4 5.2 0 9.2-3.4 9.2-7.7S17.2 4 12 4z"/></svg></span>',
    weather: '<span class="nc-app nc-weather"><svg width="20" height="20" viewBox="0 0 24 24" fill="#ffd60a"><circle cx="12" cy="12" r="5.5"/></svg></span>',
    clock: '<span class="nc-app icon-clock"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ff9f0a" stroke-width="2.2" stroke-linecap="round"><path d="M12 3.5a8.5 8.5 0 1 1-6 2.5"/><path d="M12 12L7.5 7.5"/></svg></span>',
    camera: '<span class="nc-app icon-camera"><svg width="20" height="20" viewBox="0 0 24 24" fill="#2c2c2e"><path d="M9 5.5l1.3-1.8c.3-.4.8-.7 1.3-.7h.8c.5 0 1 .3 1.3.7L15 5.5h3.5c1.7 0 3 1.3 3 3v8.5c0 1.7-1.3 3-3 3h-13c-1.7 0-3-1.3-3-3V8.5c0-1.7 1.3-3 3-3H9z"/></svg></span>'
  };

  const sys = {
    airplane: false,
    wifi: true,
    cellular: true,
    bluetooth: true,
    vpn: false,
    hotspot: false,
    airdrop: "contacts",
    rotation: false,
    silent: false,
    flashlight: false,
    mirroring: false,
    focus: null,
    brightness: 0.85,
    volume: 0.5,
    battery: { level: 1, charging: false },
    screenOff: false
  };

  let hudTimer = null;
  let volumeHudTimer = null;
  let bannerTimer = null;
  let audioCtx = null;
  let torchStream = null;
  let ccEditing = false;
  let powerOffOpen = false;
  let utilOpenName = null;
  let ncItems = [];
  let ncSeq = 0;
  const ccAudio = new Audio();
  let ccAudioItemId = null;
  let camStream = null;
  let camFacing = "environment";
  let camMode = "photo";
  let qrTimer = null;
  let qrDetector = null;
  let lastCamUrl = "";
  const calc = { display: "0", acc: null, op: null, waiting: false };
  const timer = { totalMs: 300000, remainingMs: 300000, running: false, endAt: 0, tick: null };

  const nativeFetch = window.fetch.bind(window);
  window.fetch = function (...args) {
    if (!isNetworkAllowed()) {
      return Promise.reject(new Error(sys.airplane ? "Modo avión activado: sin conexión." : "Sin conexión: activa Wi‑Fi o datos celulares."));
    }
    return nativeFetch(...args);
  };

  function isNetworkAllowed() {
    if (sys.wifi && prefs.wifiNetwork) return true;
    return sys.cellular && !sys.airplane;
  }

  function haptic(ms) {
    if (!prefs.haptics) return;
    if (navigator.vibrate) {
      try {
        navigator.vibrate(ms || 8);
      } catch (_) {}
    }
  }

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
  }

  function playTones(freqs, step, gainMul) {
    if (sys.silent) return;
    ensureAudio();
    if (!audioCtx) return;
    const t0 = audioCtx.currentTime + 0.02;
    freqs.forEach((f, i) => {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = f;
      const st = t0 + i * step;
      const peak = Math.max(0.0001, sys.volume * (gainMul || 0.22));
      g.gain.setValueAtTime(0.0001, st);
      g.gain.exponentialRampToValueAtTime(peak, st + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, st + step * 1.6);
      osc.connect(g).connect(audioCtx.destination);
      osc.start(st);
      osc.stop(st + step * 1.7);
    });
  }

  function showHud(iconKey, text, color) {
    const hud = $("sysHud");
    $("hudIcon").innerHTML = String(iconKey || "").startsWith("<svg") ? iconKey : SYS_ICONS[iconKey] || (ST_IC[iconKey] || "").replace("<svg ", '<svg width="16" height="16" ');
    $("hudIcon").style.color = color || "#ffffff";
    $("hudText").textContent = text;
    hud.classList.remove("show");
    void hud.offsetWidth;
    hud.classList.add("show");
    clearTimeout(hudTimer);
    hudTimer = setTimeout(() => hud.classList.remove("show"), 1900);
  }

  function showVolumeHud() {
    const hud = $("volumeHud");
    hud.style.setProperty("--vv", Math.round(sys.volume * 100) + "%");
    hud.classList.add("show");
    clearTimeout(volumeHudTimer);
    volumeHudTimer = setTimeout(() => hud.classList.remove("show"), 1400);
  }

  function formatClock(d) {
    if (prefs.clock24) return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    const h = d.getHours() % 12 || 12;
    const m = String(d.getMinutes()).padStart(2, "0");
    return `${h}:${m}`;
  }

  function updateClock() {
    const now = new Date();
    const t = formatClock(now);
    $("sbTime").textContent = t;
    $("ncTime").textContent = t;
    let dateText = now.toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" });
    $("ncDate").textContent = dateText.replace(/,? /, ", ").replace(", , ", ", ");
    const dayLong = now.toLocaleDateString("es-MX", { weekday: "long" }).toUpperCase();
    const dayShort = dayLong.slice(0, 3);
    document.querySelectorAll(".ios-c-day").forEach((el) => (el.textContent = dayLong));
    document.querySelectorAll(".ios-c-num, .cal-num").forEach((el) => (el.textContent = String(now.getDate())));
    document.querySelectorAll(".cal-day").forEach((el) => (el.textContent = dayShort));
    document.querySelectorAll(".nc-row span[data-ts]").forEach((el) => {
      el.textContent = relativeTime(Number(el.dataset.ts));
    });
  }

  function relativeTime(ts) {
    const diff = Math.max(0, Date.now() - ts);
    const min = Math.floor(diff / 60000);
    if (min < 1) return "ahora";
    if (min < 60) return `hace ${min} min`;
    const h = Math.floor(min / 60);
    if (h < 24) return `hace ${h} h`;
    return `hace ${Math.floor(h / 24)} d`;
  }

  function renderBattery() {
    const lvl = Math.max(0, Math.min(1, sys.battery.level));
    const pct = Math.round(lvl * 100);
    const bar = $("sbBatteryLevel");
    bar.style.width = Math.max(8, pct) + "%";
    bar.classList.toggle("low", lvl <= 0.2 && !sys.battery.charging);
    bar.classList.toggle("charging", sys.battery.charging);
    $("ccBattText").textContent = pct + "%";
    $("ccBattIcon").style.setProperty("--lvl", pct + "%");
    bar.classList.toggle("lowpower", prefs.lowPower && !sys.battery.charging);
  }

  function initBattery() {
    renderBattery();
    if (!navigator.getBattery) return;
    navigator
      .getBattery()
      .then((b) => {
        const sync = () => {
          sys.battery.level = b.level;
          sys.battery.charging = b.charging;
          renderBattery();
        };
        sync();
        b.addEventListener("levelchange", sync);
        b.addEventListener("chargingchange", sync);
      })
      .catch(() => {});
  }

  function netSubtitle(key) {
    switch (key) {
      case "airplane":
        return sys.airplane ? "On" : "Off";
      case "wifi":
        if (!sys.wifi) return "Off";
        return navigator.onLine && prefs.wifiNetwork ? prefs.wifiNetwork + " ⌃⌄" : "Not Connected ⌃⌄";
      case "airdrop":
        return sys.airdrop === "off" ? "Receiving Off ⌃⌄" : sys.airdrop === "everyone" ? "Everyone for 10 Minutes ⌃⌄" : "Contacts Only ⌃⌄";
      case "cellular":
        return sys.cellular ? (sys.airplane ? "Airplane Mode" : "On") : "Off";
      case "bluetooth":
        return sys.bluetooth ? "On ⌃⌄" : "Off";
      case "hotspot":
        return sys.hotspot ? "Discoverable" : "Off";
      case "vpn":
        return sys.vpn ? "Connected" : "Off";
      default:
        return "";
    }
  }

  function isKeyOn(key) {
    if (key === "airdrop") return sys.airdrop !== "off";
    if (key === "cellular") return sys.cellular && !sys.airplane;
    return Boolean(sys[key]);
  }

  function renderSystemUI() {
    document.querySelectorAll("#controlCenter [data-key]").forEach((el) => {
      const key = el.getAttribute("data-key");
      const on = isKeyOn(key);
      el.classList.toggle("on", on);
      const icon = el.querySelector(".net-icon");
      if (icon) icon.classList.toggle("is-on", on);
      const sub = el.querySelector(".net-texts small");
      if (sub) sub.textContent = netSubtitle(key);
    });

    $("sbAirplane").classList.toggle("hidden", !sys.airplane);
    $("sbSignal").classList.toggle("hidden", sys.airplane);
    $("sbSignal").classList.toggle("dim", !sys.cellular);
    const wifiOn = sys.wifi && Boolean(prefs.wifiNetwork);
    $("sbWifi").classList.toggle("hidden", !wifiOn);
    $("sbCellLabel").classList.toggle("hidden", wifiOn || !sys.cellular || sys.airplane);
    $("ccStatusWifi").style.visibility = wifiOn ? "visible" : "hidden";
    $("sbTime").classList.toggle("hotspot", sys.hotspot && !sys.airplane);

    const extra = [];
    if (sys.focus) extra.push(`<span style="color:${FOCUS_MODES[sys.focus].color}">${SYS_ICONS[FOCUS_MODES[sys.focus].icon]}</span>`);
    if (sys.silent) extra.push(SYS_ICONS.bellSlash.replace('width="16" height="16"', 'width="12" height="12"'));
    if (sys.rotation) extra.push(SYS_ICONS.lock.replace('width="14" height="14"', 'width="12" height="12"'));
    if (sys.vpn && isNetworkAllowed()) extra.push('<span class="sb-vpn">VPN</span>');
    $("sbExtra").innerHTML = extra.join("");

    const fb = $("ccFocusBtn");
    if (sys.focus) {
      const m = FOCUS_MODES[sys.focus];
      fb.classList.add("on");
      fb.style.setProperty("--fc", m.color);
      $("ccFocusLabel").textContent = m.label;
      fb.querySelector(".cc-focus-active-icon").innerHTML = SYS_ICONS[m.icon].replace(/width="1\d" height="1\d"/, 'width="18" height="18"');
    } else {
      fb.classList.remove("on");
      $("ccFocusLabel").textContent = "Focus";
    }
    document.querySelectorAll("#ccFocusMenu .cc-focus-opt").forEach((o) => {
      o.classList.toggle("active", o.dataset.focus === sys.focus);
    });

    renderSliders();
    refreshSettingsUI();
  }

  function renderSliders() {
    document.querySelectorAll("#controlCenter .cc-slider").forEach((sl) => {
      if (sl.classList.contains("dragging")) return;
      const v = sl.dataset.slider === "brightness" ? sys.brightness : sys.volume;
      sl.style.setProperty("--v", (v * 100).toFixed(1) + "%");
    });
    const volIcon = sys.volume <= 0.001 ? "volMute" : sys.volume < 0.45 ? "volLow" : "volHigh";
    const vi = $("ccVolumeIcon");
    if (vi.dataset.icon !== volIcon) {
      vi.dataset.icon = volIcon;
      vi.innerHTML = SYS_ICONS[volIcon];
    }
    $("mbVolFill").style.width = Math.round(sys.volume * 100) + "%";
  }

  function setBrightness(v) {
    sys.brightness = Math.max(0.04, Math.min(1, v));
    $("brightnessLayer").style.setProperty("--dim", ((1 - sys.brightness) * 0.82).toFixed(3));
    try {
      localStorage.setItem("savetikito_demo_brightness", String(sys.brightness));
    } catch (_) {}
  }

  function setVolume(v, withHud) {
    sys.volume = Math.max(0, Math.min(1, v));
    applyVolumeToMedia();
    renderSliders();
    if (withHud) showVolumeHud();
  }

  function applyVolumeToMedia() {
    document.querySelectorAll("video, audio").forEach((m) => {
      if (m.id === "camVideo") return;
      m.volume = sys.volume;
    });
    ccAudio.volume = sys.volume;
    extMediaSources.forEach((m) => {
      if (m.setVolume) m.setVolume(sys.volume);
    });
  }

  function onSliderChange(kind, value) {
    if (kind === "brightness") setBrightness(value);
    else setVolume(value, false);
    renderSliders();
  }

  async function setTorchHardware(on) {
    if (!on) {
      if (torchStream) torchStream.getTracks().forEach((t) => t.stop());
      torchStream = null;
      return;
    }
    const coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    if (!coarse || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
    try {
      torchStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      const track = torchStream.getVideoTracks()[0];
      const caps = track.getCapabilities ? track.getCapabilities() : {};
      if (caps.torch) {
        await track.applyConstraints({ advanced: [{ torch: true }] });
      } else {
        setTorchHardware(false);
      }
    } catch (_) {
      setTorchHardware(false);
    }
  }

  function setSysKey(key, value) {
    if (key === "airdrop") {
      sys.airdrop = value;
    } else {
      sys[key] = value;
    }
    haptic(8);
    switch (key) {
      case "airplane":
        if (value) {
          sys.wifi = false;
          showHud("plane", "Modo avión activado", "#ff9f0a");
        } else {
          sys.wifi = true;
          showHud("plane", "Modo avión desactivado", "#ffffff");
        }
        break;
      case "wifi":
        showHud("wifi", value ? "Wi‑Fi activado" : "Wi‑Fi desactivado", value ? "#0a84ff" : "#8e8e93");
        break;
      case "cellular":
        showHud("cell", value ? "Datos celulares: Sí" : "Datos celulares: No", value ? "#30d158" : "#8e8e93");
        break;
      case "bluetooth":
        showHud("bt", value ? "Bluetooth activado" : "Bluetooth desactivado", value ? "#0a84ff" : "#8e8e93");
        break;
      case "vpn":
        showHud("globe", value ? "VPN conectada" : "VPN desconectada", value ? "#0a84ff" : "#8e8e93");
        break;
      case "hotspot":
        showHud("link", value ? "Compartir Internet: Sí" : "Compartir Internet: No", value ? "#30d158" : "#8e8e93");
        break;
      case "airdrop":
        showHud("airdrop", value === "off" ? "AirDrop: recepción desactivada" : value === "everyone" ? "AirDrop: todos (10 min)" : "AirDrop: solo contactos", "#0a84ff");
        break;
      case "rotation":
        if (value && screen.orientation && screen.orientation.lock) {
          screen.orientation.lock("portrait").catch(() => {});
        } else if (!value && screen.orientation && screen.orientation.unlock) {
          try {
            screen.orientation.unlock();
          } catch (_) {}
        }
        showHud("lock", value ? "Bloqueo de orientación: Sí" : "Bloqueo de orientación: No", value ? "#ff3b30" : "#ffffff");
        break;
      case "silent":
        showHud(value ? "bellSlash" : "bell", value ? "Modo silencio" : "Timbre", value ? "#ff3b30" : "#ffffff");
        if (!value) playTones([880], 0.12, 0.12);
        break;
      case "flashlight":
        document.querySelector(".iphone-14-pro-max").classList.toggle("torch-on", value);
        setTorchHardware(value);
        showHud("torch", value ? "Linterna encendida" : "Linterna apagada", value ? "#ffd60a" : "#ffffff");
        break;
      default:
        break;
    }
    renderSystemUI();
  }

  function toggleSysKey(key) {
    if (key === "airdrop") {
      const order = ["off", "contacts", "everyone"];
      const fromBig = expandedModule === "net";
      if (fromBig) {
        setSysKey("airdrop", order[(order.indexOf(sys.airdrop) + 1) % order.length]);
      } else {
        setSysKey("airdrop", sys.airdrop === "off" ? "contacts" : "off");
      }
      return;
    }
    if (key === "cellular" && sys.airplane) {
      showHud("plane", "Desactiva el Modo avión", "#ff9f0a");
      return;
    }
    if (key === "mirroring") {
      toggleMirroring();
      return;
    }
    setSysKey(key, !sys[key]);
  }

  function toggleMirroring() {
    const host = document.querySelector(".hero-visual");
    const phone = document.querySelector(".iphone-14-pro-max");
    if (!document.fullscreenElement) {
      if (!host.requestFullscreen) {
        showHud("mirror", "Duplicar pantalla no disponible", "#ff3b30");
        return;
      }
      const ph = phone.offsetHeight || 780;
      const scale = Math.min(window.screen.height / (ph + 40), window.screen.width / ((phone.offsetWidth || 396) + 40));
      host.style.setProperty("--fs-scale", Math.max(0.5, Math.min(2.4, scale)).toFixed(3));
      host
        .requestFullscreen()
        .then(() => showHud("mirror", "Duplicando pantalla", "#30d158"))
        .catch(() => showHud("mirror", "No se pudo duplicar", "#ff3b30"));
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }

  function setFocusMode(mode) {
    sys.focus = mode;
    haptic(10);
    if (mode) {
      const m = FOCUS_MODES[mode];
      showHud(m.icon, `${m.label}: activado`, m.color);
    } else {
      showHud("moon", "Concentración desactivada", "#ffffff");
    }
    renderSystemUI();
  }

  function openFocusMenu() {
    if (expandedModule || moduleBusy) return;
    const cc = $("controlCenter");
    const btn = $("ccFocusBtn");
    const menu = $("ccFocusMenu");
    menu.classList.add("is-open");
    menu.classList.remove("show");
    const br = relRect(btn, cc);
    const mh = menu.offsetHeight;
    menu.style.top = Math.max(60, br.top + br.height - mh) + "px";
    menu.querySelectorAll(".cc-focus-opt").forEach((o, i, arr) => o.style.setProperty("--d", String(arr.length - 1 - i)));
    void menu.offsetWidth;
    dimGridFor(btn, true);
    menu.classList.add("show");
    expandedModule = "focus";
  }

  function closeFocusMenu(instant) {
    const btn = $("ccFocusBtn");
    const menu = $("ccFocusMenu");
    expandedModule = null;
    menu.classList.remove("show");
    if (instant) {
      menu.classList.remove("is-open");
      dimGridFor(btn, false);
      return;
    }
    moduleBusy = true;
    $("ccGrid").classList.remove("cc-dim");
    $("controlCenter").classList.remove("module-open");
    setTimeout(() => {
      btn.classList.remove("cc-src-hidden");
      menu.classList.remove("is-open");
      moduleBusy = false;
    }, 320);
  }

  function setCcEditing(on) {
    ccEditing = on;
    $("ccGrid").classList.toggle("cc-editing", on);
    document.querySelector("#controlCenter .cc-plus").classList.toggle("on", on);
  }

  function handleCcControl(btn) {
    if (ccEditing && btn.dataset.action !== "edit") {
      haptic(6);
      return;
    }
    const action = btn.dataset.action;
    if (action) {
      switch (action) {
        case "edit":
          setCcEditing(!ccEditing);
          return;
        case "power":
          setSystemOverlay(null);
          openPowerOff();
          return;
        case "focus":
          openFocusMenu();
          return;
        case "timer":
        case "calculator":
        case "camera":
        case "qr":
          launchUtilFromControl(action, btn);
          return;
        case "mirror":
          toggleMirroring();
          return;
        default:
          return;
      }
    }
    const key = btn.dataset.key;
    if (key) toggleSysKey(key);
  }

  const extMediaSources = [];

  function registerMediaSource(src) {
    extMediaSources.push(src);
  }

  function pauseCoreMedia(except) {
    if (except !== ccAudio && !ccAudio.paused) ccAudio.pause();
  }

  function nowPlayingSource() {
    const ext = extMediaSources.map((m) => m.get()).filter(Boolean);
    const extPlaying = ext.find((m) => m.el && !m.el.paused);
    if (extPlaying) return Object.assign({ kind: "ext" }, extPlaying);
    if (state.playerRecord && !state.playerIsImage) {
      return {
        kind: "koda",
        el: state.playerIsVideo ? $("kodaVideoElement") : $("kodaAudioElement"),
        title: state.playerRecord.displayName.replace(/^SaveTikiTO_/, ""),
        artist: "SaveTikiTo",
        cover: state.playerRecord.thumbUrl || ""
      };
    }
    const iv = $("inlinePreviewVideo");
    if (iv && iv.getAttribute("src") && !iv.classList.contains("hidden") && state.currentItem) {
      return {
        kind: "inline",
        el: iv,
        title: state.currentItem.title || "Video de TikTok",
        artist: "@" + (state.currentItem.authorUniqueId || "tiktok"),
        cover: state.currentItem.coverUrl
      };
    }
    const swipe = Array.from(document.querySelectorAll("#verticalSwipePager video, #verticalSwipePager audio")).find((m) => !m.paused);
    if (swipe) {
      const it = state.swipeFeedItems[state.swipeActiveIndex];
      return {
        kind: "swipe",
        el: swipe,
        title: (it && (it.title || it.musicTitle)) || "TikTok",
        artist: it ? "@" + it.authorUniqueId : "",
        cover: it ? it.coverUrl : ""
      };
    }
    if (ext.length) return Object.assign({ kind: "ext" }, ext[0]);
    if (state.currentItem && state.currentItem.audioUrl) {
      return {
        kind: "cc",
        el: ccAudio,
        item: state.currentItem,
        title: state.currentItem.musicTitle || state.currentItem.title || "Sonido original",
        artist: state.currentItem.musicAuthor || "@" + (state.currentItem.authorUniqueId || "tiktok"),
        cover: state.currentItem.coverUrl
      };
    }
    return null;
  }

  function mediaTogglePlay() {
    const src = nowPlayingSource();
    if (!src) {
      showHud("play", "Busca un TikTok para reproducir", "#ffffff");
      return;
    }
    haptic(6);
    if (src.kind === "ext") {
      if (src.toggle) src.toggle();
      else if (src.el.paused) src.el.play();
      else src.el.pause();
      setTimeout(renderNowPlaying, 80);
      return;
    }
    if (src.kind === "koda") {
      toggleKodaPlayPause();
      return;
    }
    if (src.kind === "cc" && ccAudioItemId !== src.item.id) {
      ccAudio.src = src.item.audioUrl;
      ccAudioItemId = src.item.id;
    }
    const el = src.el;
    if (el.paused) {
      el.volume = sys.volume;
      el.play().catch(() => showHud("play", "No se pudo reproducir", "#ff3b30"));
      if (src.kind === "inline") setGlyph($("inlineVideoPlayGlyph"), "pause");
    } else {
      el.pause();
      if (src.kind === "inline") setGlyph($("inlineVideoPlayGlyph"), "open");
    }
    renderNowPlaying();
  }

  function mediaSkip(dir) {
    const src = nowPlayingSource();
    if (!src) return;
    haptic(6);
    if (src.kind === "ext" && (dir > 0 ? src.next : src.prev)) {
      (dir > 0 ? src.next : src.prev)();
      setTimeout(renderNowPlaying, 120);
      return;
    }
    if (src.kind === "koda" && state.playerPlaylist.length > 1) {
      stepKodaPlaylist(dir);
      return;
    }
    const el = src.el;
    if (!el.duration || !isFinite(el.duration)) return;
    if (dir < 0) el.currentTime = el.currentTime > 3 ? 0 : Math.max(0, el.currentTime - 10);
    else el.currentTime = Math.min(el.duration - 0.1, el.currentTime + 10);
    renderNowPlaying();
  }

  function mediaAirplay() {
    const src = nowPlayingSource();
    const el = src && src.el;
    if (el && el.remote && el.remote.prompt) {
      if (!el.getAttribute("src") && !el.src) {
        showHud("airplay", "Reproduce algo primero", "#ffffff");
        return;
      }
      el.remote.prompt().catch(() => showHud("airplay", "No hay dispositivos cerca", "#ffffff"));
    } else {
      showHud("airplay", "AirPlay: iPhone Speaker", "#0a84ff");
    }
  }

  function renderNowPlaying() {
    const src = nowPlayingSource();
    const hasMedia = Boolean(src && (src.kind !== "cc" || ccAudioItemId === (src.item && src.item.id) || src.item));
    const title = hasMedia ? src.title : "Not Playing";
    const artist = hasMedia ? src.artist : "";
    if ($("ccMediaTitle").textContent !== title) $("ccMediaTitle").textContent = title;
    if ($("mbTitle").textContent !== title) $("mbTitle").textContent = title;
    if ($("mbArtist").textContent !== artist) $("mbArtist").textContent = artist;
    [$("ccMediaArtImg"), $("mbArtImg")].forEach((img) => {
      const cover = hasMedia && src.cover ? src.cover : "";
      if (cover) {
        if (img.dataset.src !== cover) {
          img.dataset.src = cover;
          img.referrerPolicy = "no-referrer";
          img.src = cover;
        }
        img.classList.remove("hidden");
      } else {
        img.classList.add("hidden");
        img.dataset.src = "";
      }
    });
    const playing = Boolean(src && src.el && !src.el.paused);
    [$("ccMediaPlay"), $("mbPlay")].forEach((b, i) => {
      const want = playing ? "pause" : "play";
      if (b.dataset.icon !== want) {
        b.dataset.icon = want;
        b.innerHTML = SYS_ICONS[want].replace(/width="26" height="26"/, i ? 'width="36" height="36"' : 'width="26" height="26"');
      }
    });
    [$("ccMediaPrev"), $("ccMediaNext"), $("mbPrev"), $("mbNext")].forEach((b) => b.classList.toggle("is-active", hasMedia));
    const el = src && src.el;
    if (el && el.duration && isFinite(el.duration)) {
      $("mbProgressFill").style.width = ((el.currentTime / el.duration) * 100).toFixed(2) + "%";
      $("mbElapsed").textContent = formatDurationSec(el.currentTime);
      $("mbDuration").textContent = "-" + formatDurationSec(el.duration - el.currentTime);
    } else {
      $("mbProgressFill").style.width = "0%";
      $("mbElapsed").textContent = "--:--";
      $("mbDuration").textContent = "--:--";
    }
  }

  function bindBarDrag(bar, onValue) {
    let active = false;
    const apply = (x) => {
      const r = bar.getBoundingClientRect();
      onValue(Math.max(0, Math.min(1, (x - r.left) / r.width)));
    };
    bar.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      active = true;
      if (bar.setPointerCapture) bar.setPointerCapture(e.pointerId);
      apply(e.clientX);
    });
    bar.addEventListener("pointermove", (e) => {
      if (active) apply(e.clientX);
    });
    bar.addEventListener("pointerup", () => (active = false));
    bar.addEventListener("pointercancel", () => (active = false));
    bar.addEventListener("click", (e) => e.stopPropagation());
  }

  function buildNcCard(n) {
    const card = document.createElement("div");
    card.className = "nc-card lg-glass";
    if (NC_APP_ICONS[n.app]) {
      card.insertAdjacentHTML("afterbegin", NC_APP_ICONS[n.app]);
    } else {
      const host = document.querySelector(`.ios-home-screen [data-app="${n.app}"] .ios-icon`);
      const wrap = document.createElement("span");
      wrap.className = "nc-app nc-app-clone";
      if (host) wrap.appendChild(host.cloneNode(true));
      card.appendChild(wrap);
    }
    const body = document.createElement("div");
    body.className = "nc-body";
    const row = document.createElement("div");
    row.className = "nc-row";
    const strong = document.createElement("strong");
    strong.textContent = n.appName;
    const time = document.createElement("span");
    time.dataset.ts = String(n.ts);
    time.textContent = relativeTime(n.ts);
    row.appendChild(strong);
    row.appendChild(time);
    const title = document.createElement("div");
    title.className = "nc-title";
    title.textContent = n.title;
    const text = document.createElement("div");
    text.className = "nc-text";
    text.textContent = n.text;
    body.appendChild(row);
    body.appendChild(title);
    body.appendChild(text);
    card.appendChild(body);
    return card;
  }

  function renderNcList() {
    const list = $("ncList");
    list.innerHTML = "";
    ncItems.forEach((n, i) => {
      const wrap = document.createElement("div");
      wrap.className = "nc-card-wrap sys-el" + (n.count > 1 ? " stacked" : "");
      wrap.style.setProperty("--r", String(Math.min(2 + i, 5)));
      wrap.dataset.nid = String(n.id);
      const card = buildNcCard(n);
      wrap.appendChild(card);
      if (n.count > 1) {
        const l1 = document.createElement("span");
        l1.className = "nc-stack-layer l1";
        const l2 = document.createElement("span");
        l2.className = "nc-stack-layer l2";
        wrap.appendChild(l1);
        wrap.appendChild(l2);
      }
      bindNcCardSwipe(wrap, card, n);
      list.appendChild(wrap);
    });
    $("ncEmpty").classList.toggle("hidden", ncItems.length > 0);
    $("ncClearBtn").classList.toggle("hidden", ncItems.length === 0);
  }

  function bindNcCardSwipe(wrap, card, n) {
    let sx = null;
    let sy = 0;
    let dx = 0;
    let dragging = false;
    card.addEventListener("pointerdown", (e) => {
      sx = e.clientX;
      sy = e.clientY;
      dx = 0;
      dragging = false;
    });
    card.addEventListener("pointermove", (e) => {
      if (sx === null) return;
      dx = e.clientX - sx;
      if (!dragging && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(e.clientY - sy)) {
        dragging = true;
        if (card.setPointerCapture) card.setPointerCapture(e.pointerId);
        card.style.transition = "none";
      }
      if (dragging) {
        e.stopPropagation();
        card.style.transform = `translateX(${dx}px)`;
        card.style.opacity = String(Math.max(0.2, 1 - Math.abs(dx) / 320));
      }
    });
    const end = () => {
      if (sx === null) return;
      sx = null;
      if (!dragging) return;
      card.style.transition = "transform 0.4s cubic-bezier(0.2, 1.2, 0.32, 1), opacity 0.3s ease";
      if (Math.abs(dx) > 110) {
        card.style.transform = `translateX(${dx > 0 ? 420 : -420}px)`;
        card.style.opacity = "0";
        setTimeout(() => removeNotification(n.id, wrap), 220);
      } else {
        card.style.transform = "";
        card.style.opacity = "";
      }
      setTimeout(() => (dragging = false), 0);
    };
    card.addEventListener("pointerup", end);
    card.addEventListener("pointercancel", end);
    card.addEventListener("click", (e) => {
      if (dragging || Math.abs(dx) > 10) return;
      e.stopPropagation();
      handleNotificationTap(n);
    });
  }

  function removeNotification(id, wrap) {
    ncItems = ncItems.filter((x) => x.id !== id);
    if (wrap) {
      wrap.classList.add("removing");
      setTimeout(renderNcList, 330);
    } else {
      renderNcList();
    }
  }

  function clearAllNotifications() {
    const wraps = Array.from(document.querySelectorAll("#ncList .nc-card-wrap"));
    haptic(12);
    wraps.forEach((w, i) => {
      w.style.setProperty("--cd", i * 0.05 + "s");
      w.classList.add("clearing");
    });
    setTimeout(() => {
      ncItems = [];
      renderNcList();
    }, 380 + wraps.length * 50);
  }

  function handleNotificationTap(n) {
    hideBanner();
    if (n.app === "savetikito") {
      setSystemOverlay(null);
      if (utilOpenName) closeUtilApp();
      if (state.isHomeScreenOpen) openSaveTikiToFromHome();
      selectNavigationTab(n.tab != null ? n.tab : 0);
    } else if (utilRegistry[n.app]) {
      setSystemOverlay(null);
      openUtilApp(n.app, null, null, n.payload);
    }
  }

  function pushSystemNotification(n) {
    const item = {
      id: ++ncSeq,
      ts: Date.now(),
      count: 1,
      app: n.app || "savetikito",
      appName: n.appName || "SaveTikiTo",
      title: n.title || "",
      text: n.text || "",
      tab: n.tab,
      payload: n.payload
    };
    const prev = ncItems.find((x) => x.app === item.app && x.title === item.title);
    if (prev) {
      ncItems = ncItems.filter((x) => x !== prev);
      item.count = prev.count + 1;
    }
    ncItems.unshift(item);
    if (ncItems.length > 10) ncItems.length = 10;
    renderNcList();
    const ncOpen = $("notifCenter").classList.contains("open");
    if (sys.focus || sys.screenOff) return;
    if (!ncOpen && prefs.notifBanners) showBanner(item);
    if (prefs.notifSound) playNotifSound();
    haptic([12, 60, 12]);
  }

  function showBanner(n) {
    const banner = $("notifBanner");
    banner.innerHTML = "";
    const card = buildNcCard(n);
    banner.appendChild(card);
    banner.classList.remove("show");
    void banner.offsetWidth;
    banner.classList.add("show");
    banner.onclick = () => handleNotificationTap(n);
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(hideBanner, 4200);
  }

  function hideBanner() {
    clearTimeout(bannerTimer);
    $("notifBanner").classList.remove("show");
  }

  function bindBannerSwipe() {
    const banner = $("notifBanner");
    let sy = null;
    banner.addEventListener("pointerdown", (e) => (sy = e.clientY));
    banner.addEventListener("pointermove", (e) => {
      if (sy !== null && sy - e.clientY > 18) {
        sy = null;
        hideBanner();
      }
    });
    banner.addEventListener("pointerup", () => (sy = null));
  }

  function seedNotifications() {
    const now = Date.now();
    ncItems = [
      { id: ++ncSeq, ts: now - 60000, count: 1, app: "savetikito", appName: "SaveTikiTo", title: "Bienvenido 👋", text: "Pega un enlace de TikTok para descargar sin marca de agua.", tab: 0 },
      { id: ++ncSeq, ts: now - 5 * 60000, count: 2, app: "messages", appName: "Mensajes", title: "Ana", text: "¿Ya viste el video que te mandé? 😂" },
      { id: ++ncSeq, ts: now - 60 * 60000, count: 1, app: "weather", appName: "Tiempo", title: "Madrid • 19°", text: "Soleado todo el día. Máx. 24° Mín. 14°." }
    ];
    renderNcList();
  }

  const utilRegistry = {
    calculator: { screenId: "calcScreen", dark: true, onOpen: () => renderCalc() },
    timer: { screenId: "timerScreen", dark: true, onOpen: () => renderTimer() },
    camera: {
      screenId: "cameraScreen",
      dark: true,
      onOpen: () => {
        setCamMode("photo");
        startCamera();
      },
      onClose: () => stopCamera()
    },
    qr: {
      screenId: "cameraScreen",
      dark: true,
      onOpen: () => {
        setCamMode("qr");
        startCamera();
      },
      onClose: () => stopCamera()
    },
    settings: { screenId: "settingsScreen" }
  };

  function registerUtil(name, def) {
    utilRegistry[name] = Object.assign({}, utilRegistry[name] || {}, def);
  }

  function openUtilApp(name, originEl, originRect, arg) {
    const def = utilRegistry[name];
    if (!def) return;
    const app = $("utilApp");
    const screenEl = $("iphoneScreen");
    if (utilOpenName && utilOpenName !== name) stopUtilSide(utilOpenName);
    utilOpenName = name;
    if (hooks.opened) hooks.opened(name);
    document.querySelectorAll("#utilApp .util-screen").forEach((s) => s.classList.remove("active"));
    const target = $(def.screenId);
    if (target) target.classList.add("active");
    if (originEl || originRect) {
      const r = originRect || relRect(originEl, screenEl);
      app.style.setProperty("--ox", Math.round(r.left + r.width / 2) + "px");
      app.style.setProperty("--oy", Math.round(r.top + r.height / 2) + "px");
    } else {
      app.style.setProperty("--ox", "50%");
      app.style.setProperty("--oy", "60%");
    }
    const light = Boolean(def.forceLight || (prefs.settingsLight && !def.dark));
    app.classList.toggle("light", light);
    app.dataset.app = name;
    app.classList.add("open");
    app.setAttribute("aria-hidden", "false");
    screenEl.classList.add("util-open");
    screenEl.classList.toggle("util-light", light);
    if (def.onOpen) def.onOpen(arg);
  }

  function stopUtilSide(name) {
    const def = utilRegistry[name];
    if (def && def.onClose) def.onClose();
  }

  function closeUtilApp() {
    if (!utilOpenName) return;
    stopUtilSide(utilOpenName);
    utilOpenName = null;
    $("utilApp").classList.remove("open");
    $("utilApp").setAttribute("aria-hidden", "true");
    $("iphoneScreen").classList.remove("util-open", "util-light");
    stCloseAlert();
  }

  function launchUtilFromControl(name, btn) {
    const r = relRect(btn, $("iphoneScreen"));
    animateOverlay($("controlCenter"), false);
    setTimeout(() => openUtilApp(name, null, r), 120);
  }

  function formatCalcNumber(n) {
    if (!isFinite(n)) return "Error";
    let s = String(parseFloat(n.toPrecision(9)));
    if (s.replace("-", "").replace(".", "").length > 9) s = n.toExponential(3);
    return s;
  }

  function renderCalc() {
    const d = $("calcDisplay");
    d.textContent = calc.display;
    const len = calc.display.length;
    d.style.fontSize = len > 9 ? "40px" : len > 7 ? "54px" : "";
    $("calcAcBtn").textContent = calc.display !== "0" && !calc.waiting ? "C" : "AC";
    document.querySelectorAll("#calcKeys .ck.op").forEach((b) => {
      b.classList.toggle("selected", calc.waiting && calc.op === b.dataset.k && b.dataset.k !== "=");
    });
  }

  function calcCompute(a, b, op) {
    switch (op) {
      case "+":
        return a + b;
      case "-":
        return a - b;
      case "*":
        return a * b;
      case "/":
        return b === 0 ? Infinity : a / b;
      default:
        return b;
    }
  }

  function calcPress(k) {
    haptic(5);
    if (/^[0-9.]$/.test(k)) {
      if (calc.display === "Error") calc.display = "0";
      if (calc.waiting) {
        calc.display = k === "." ? "0." : k;
        calc.waiting = false;
      } else if (k === ".") {
        if (!calc.display.includes(".")) calc.display += ".";
      } else if (calc.display === "0") {
        calc.display = k;
      } else if (calc.display.replace(/[-.]/g, "").length < 9) {
        calc.display += k;
      }
    } else if (k === "ac") {
      if (calc.display !== "0" && !calc.waiting) {
        calc.display = "0";
      } else {
        calc.display = "0";
        calc.acc = null;
        calc.op = null;
        calc.waiting = false;
      }
    } else if (k === "sign") {
      if (calc.display !== "0" && calc.display !== "Error") {
        calc.display = calc.display.startsWith("-") ? calc.display.slice(1) : "-" + calc.display;
      }
    } else if (k === "pct") {
      calc.display = formatCalcNumber(parseFloat(calc.display) / 100);
    } else if (k === "=") {
      if (calc.op !== null && calc.acc !== null) {
        const res = calcCompute(calc.acc, parseFloat(calc.display), calc.op);
        calc.display = formatCalcNumber(res);
        calc.acc = null;
        calc.op = null;
        calc.waiting = true;
      }
    } else {
      const cur = parseFloat(calc.display);
      if (calc.op !== null && !calc.waiting && calc.acc !== null) {
        const res = calcCompute(calc.acc, cur, calc.op);
        calc.display = formatCalcNumber(res);
        calc.acc = res;
      } else {
        calc.acc = cur;
      }
      calc.op = k;
      calc.waiting = true;
    }
    renderCalc();
  }

  function formatTimer(ms) {
    const total = Math.ceil(Math.max(0, ms) / 1000);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    const mm = String(m).padStart(2, "0");
    const ss = String(s).padStart(2, "0");
    return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
  }

  function timerRemaining() {
    return timer.running ? Math.max(0, timer.endAt - Date.now()) : timer.remainingMs;
  }

  function renderTimer() {
    const rem = timerRemaining();
    $("timerReadout").textContent = formatTimer(rem);
    const C = 2 * Math.PI * 88;
    const frac = timer.totalMs > 0 ? rem / timer.totalMs : 0;
    $("timerRingFill").style.strokeDashoffset = String(C * (1 - frac));
    const startBtn = $("timerStart");
    const active = timer.running || timer.remainingMs !== timer.totalMs;
    startBtn.textContent = timer.running ? "Pausar" : active ? "Reanudar" : "Iniciar";
    startBtn.classList.toggle("pause", timer.running);
    $("timerCancel").disabled = !active;
    $("timerCancel").style.opacity = active ? "1" : "0.45";
    document.querySelectorAll("#timerPresets button, #timerMinus, #timerPlus").forEach((b) => (b.disabled = active));
    document.querySelectorAll("#timerPresets button").forEach((b) => {
      b.classList.toggle("active", Number(b.dataset.min) * 60000 === timer.totalMs);
    });
    if (timer.running) {
      const end = new Date(timer.endAt);
      $("timerEndTime").textContent = "🔔 " + formatClock(end);
    } else {
      $("timerEndTime").textContent = "";
    }
    const badge = $("ccTimerBadge");
    const btn = $("ccTimerBtn");
    btn.classList.toggle("timer-running", active);
    badge.textContent = active ? formatTimer(rem) : "";
  }

  function timerStartPause() {
    haptic(8);
    if (timer.running) {
      timer.remainingMs = Math.max(0, timer.endAt - Date.now());
      timer.running = false;
      clearInterval(timer.tick);
    } else {
      if (timer.remainingMs <= 0) timer.remainingMs = timer.totalMs;
      timer.endAt = Date.now() + timer.remainingMs;
      timer.running = true;
      clearInterval(timer.tick);
      timer.tick = setInterval(timerTick, 250);
    }
    renderTimer();
  }

  function timerTick() {
    if (!timer.running) return;
    if (Date.now() >= timer.endAt) {
      timer.running = false;
      clearInterval(timer.tick);
      timer.remainingMs = timer.totalMs;
      renderTimer();
      showHud("timer", "Temporizador terminado", "#ff9f0a");
      if (!sys.silent) {
        playTones([1046.5, 1318.5, 1568, 1046.5, 1318.5, 1568], 0.16, 0.3);
      }
      haptic([200, 100, 200]);
      pushSystemNotification({ app: "clock", appName: "Reloj", title: "Temporizador", text: "El temporizador terminó.", payload: { tab: "timer" } });
      return;
    }
    renderTimer();
  }

  function timerCancel() {
    haptic(8);
    timer.running = false;
    clearInterval(timer.tick);
    timer.remainingMs = timer.totalMs;
    renderTimer();
  }

  function timerSetTotal(ms) {
    if (timer.running || timer.remainingMs !== timer.totalMs) return;
    timer.totalMs = Math.max(60000, Math.min(23 * 3600000, ms));
    timer.remainingMs = timer.totalMs;
    renderTimer();
  }

  function setCamMode(mode) {
    camMode = mode;
    $("cameraScreen").classList.toggle("qr-mode", mode === "qr");
    $("camQrFrame").classList.toggle("hidden", mode !== "qr");
    $("camQrResult").classList.add("hidden");
    document.querySelectorAll("[data-cam-mode]").forEach((b) => b.classList.toggle("active", b.dataset.camMode === mode));
    clearInterval(qrTimer);
    qrTimer = null;
    if (mode === "qr" && camStream) startQrScan();
  }

  function showCamMsg(text) {
    const m = $("camMsg");
    m.textContent = text;
    m.classList.toggle("hidden", !text);
  }

  async function startCamera() {
    stopCamera();
    showCamMsg("");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showCamMsg("Tu navegador no permite usar la cámara aquí. Abre la página con https.");
      return;
    }
    try {
      camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: camFacing }, audio: false });
      if (!utilOpenName || (utilOpenName !== "camera" && utilOpenName !== "qr")) {
        stopCamera();
        return;
      }
      const v = $("camVideo");
      v.srcObject = camStream;
      v.classList.toggle("mirror", camFacing === "user");
      await v.play().catch(() => {});
      if (camMode === "qr") startQrScan();
    } catch (_) {
      showCamMsg("No se pudo abrir la cámara. Revisa los permisos del navegador.");
    }
  }

  function stopCamera() {
    clearInterval(qrTimer);
    qrTimer = null;
    if (camStream) camStream.getTracks().forEach((t) => t.stop());
    camStream = null;
    const v = $("camVideo");
    if (v) v.srcObject = null;
  }

  function startQrScan() {
    clearInterval(qrTimer);
    if (!("BarcodeDetector" in window)) {
      showCamMsg("Este navegador no puede leer códigos QR. Prueba con Chrome en Android.");
      return;
    }
    try {
      qrDetector = qrDetector || new window.BarcodeDetector({ formats: ["qr_code"] });
    } catch (_) {
      showCamMsg("Lector QR no disponible en este dispositivo.");
      return;
    }
    qrTimer = setInterval(async () => {
      const v = $("camVideo");
      if (!v.videoWidth) return;
      try {
        const codes = await qrDetector.detect(v);
        if (codes && codes.length) {
          const val = String(codes[0].rawValue || "");
          const btn = $("camQrResult");
          if (btn.dataset.value !== val) {
            btn.dataset.value = val;
            btn.textContent = /^https?:\/\//i.test(val) ? "Abrir " + val.replace(/^https?:\/\//i, "") : val;
            btn.classList.remove("hidden");
            haptic(15);
          }
        }
      } catch (_) {}
    }, 400);
  }

  function handleQrResult() {
    const val = $("camQrResult").dataset.value || "";
    if (!val) return;
    if (/tiktok\.com/i.test(val)) {
      closeUtilApp();
      if (state.isHomeScreenOpen) openSaveTikiToFromHome();
      selectNavigationTab(0);
      $("urlInput").value = val;
      startResolveLink(false);
      return;
    }
    if (/^https?:\/\//i.test(val)) {
      window.open(val, "_blank", "noopener,noreferrer");
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(val).then(() => showHud("qr", "Texto copiado", "#ffd60a")).catch(() => {});
    }
  }

  function takePhoto() {
    if (camMode !== "photo") return;
    const v = $("camVideo");
    if (!camStream || !v.videoWidth) {
      showHud("qr", "La cámara no está lista", "#ff3b30");
      return;
    }
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    const ctx = c.getContext("2d");
    if (camFacing === "user") {
      ctx.translate(c.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(v, 0, 0, c.width, c.height);
    const flash = $("camFlash");
    flash.classList.remove("fire");
    void flash.offsetWidth;
    flash.classList.add("fire");
    playTones([2200, 1600], 0.03, 0.12);
    haptic(10);
    c.toBlob((blob) => {
      if (!blob) return;
      if (lastCamUrl) {
        const stillUsed = state.libraryRecords.some((r) => r.streamUrl === lastCamUrl);
        if (!stillUsed) URL.revokeObjectURL(lastCamUrl);
      }
      const url = URL.createObjectURL(blob);
      lastCamUrl = url;
      const stamp = new Date();
      const name = `SaveTikiTO_foto_${stamp.getTime()}.png`;
      const thumb = $("camThumb");
      thumb.href = url;
      thumb.download = name;
      thumb.style.backgroundImage = `url("${url}")`;
      state.libraryRecords.unshift({
        relPath: "camera/" + name,
        displayName: name,
        mimeType: "image/png",
        streamUrl: url,
        thumbUrl: url,
        sizeBytes: blob.size,
        dateModifiedMs: stamp.getTime()
      });
      $("savedCountChip").textContent = state.libraryRecords.length + " ítems";
      applyLibraryFilterAndRender();
    }, "image/png");
  }

  function openPowerOff() {
    powerOffOpen = true;
    $("poKnob").style.transform = "";
    $("powerOff").classList.add("open");
    $("powerOff").setAttribute("aria-hidden", "false");
    haptic(20);
  }

  function closePowerOff() {
    powerOffOpen = false;
    $("powerOff").classList.remove("open");
    $("powerOff").setAttribute("aria-hidden", "true");
  }

  function setScreenOff(off) {
    sys.screenOff = off;
    $("screenOff").classList.toggle("on", off);
    $("iphoneScreen").classList.toggle("screen-asleep", off);
    if (off) {
      hideBanner();
      setSystemOverlay(null);
      closePowerOff();
      pauseAllSwipeMedia();
      stopInlinePreviewVideo();
      stopCamera();
      if (utilOpenName === "camera" || utilOpenName === "qr") closeUtilApp();
      ccAudio.pause();
    } else {
      setTimeout(() => setSystemOverlay("nc"), 60);
    }
  }

  function bindPowerSlider() {
    const slider = $("poSlider");
    const knob = $("poKnob");
    let sx = null;
    let maxX = 0;
    knob.addEventListener("pointerdown", (e) => {
      sx = e.clientX;
      maxX = slider.clientWidth - knob.offsetWidth - 10;
      knob.classList.add("dragging");
      if (knob.setPointerCapture) knob.setPointerCapture(e.pointerId);
    });
    knob.addEventListener("pointermove", (e) => {
      if (sx === null) return;
      const x = Math.max(0, Math.min(maxX, e.clientX - sx));
      knob.style.transform = `translateX(${x}px)`;
      slider.querySelector(".po-label").style.opacity = String(1 - x / maxX);
    });
    const end = (e) => {
      if (sx === null) return;
      const x = Math.max(0, Math.min(maxX, e.clientX - sx));
      sx = null;
      knob.classList.remove("dragging");
      slider.querySelector(".po-label").style.opacity = "";
      if (x >= maxX * 0.92) {
        knob.style.transform = `translateX(${maxX}px)`;
        setTimeout(() => setScreenOff(true), 180);
      } else {
        knob.style.transform = "";
      }
    };
    knob.addEventListener("pointerup", end);
    knob.addEventListener("pointercancel", end);
    $("poCancel").addEventListener("click", closePowerOff);
  }

  function bindHardwareButtons() {
    const power = document.querySelector(".hw-power");
    const up = document.querySelector(".hw-vol-up");
    const down = document.querySelector(".hw-vol-down");
    const mute = document.querySelector(".hw-mute");
    let pressTimer = null;
    let longFired = false;
    power.addEventListener("pointerdown", () => {
      longFired = false;
      clearTimeout(pressTimer);
      pressTimer = setTimeout(() => {
        longFired = true;
        if (!sys.screenOff) openPowerOff();
      }, 650);
    });
    ["pointerleave", "pointercancel"].forEach((ev) => power.addEventListener(ev, () => clearTimeout(pressTimer)));
    power.addEventListener("pointerup", () => {
      clearTimeout(pressTimer);
      if (longFired) return;
      if (powerOffOpen) {
        closePowerOff();
        return;
      }
      setScreenOff(!sys.screenOff);
    });
    const step = (d) => {
      if (sys.screenOff) return;
      setVolume(Math.round((sys.volume + d) * 16) / 16, true);
      haptic(5);
      playTones([660], 0.05, 0.1);
    };
    up.addEventListener("click", () => step(1 / 16));
    down.addEventListener("click", () => step(-1 / 16));
    mute.addEventListener("click", () => {
      if (sys.screenOff) return;
      setSysKey("silent", !sys.silent);
    });
    [power, up, down, mute].forEach((b) => (b.style.cursor = "pointer"));
  }

  function handleSystemHomeGesture() {
    if (hooks.home && hooks.home()) return true;
    if (powerOffOpen) {
      closePowerOff();
      return true;
    }
    if (isSystemOverlayOpen()) {
      setSystemOverlay(null);
      return true;
    }
    if (utilOpenName) {
      closeUtilApp();
      return true;
    }
    return false;
  }

  const PREFS_KEY = "savetikito_demo_prefs_v1";

  const prefs = {
    notifBanners: true,
    notifSound: true,
    notifPreviews: true,
    haptics: true,
    clock24: false,
    nightShift: false,
    lowPower: false,
    reduceMotion: false,
    reduceTransparency: false,
    ccInApps: true,
    autoLock: 0,
    wallpaper: "default",
    deviceName: "iPhone de SaveTikiTo",
    wifiNetwork: "Casa_5G",
    knownNetworks: ["Casa_5G", "Oficina"],
    wifiAuto: {},
    roaming: false,
    btDevices: { airpods: true, watch: false },
    settingsLight: false,
    iosVersion: "18.6",
    swNextAt: 0,
    setupDone: false,
    accountName: "",
    accountEmail: "",
    uiSize: "normal",
    lang: "en",
    region: "",
    gender: "",
    pinLen: 0,
    lgBlur: 5,
    lgAlpha: 0.07,
    lgSat: 185,
    lgEdge: 1,
    lgTheme: "glass",
    lgTint: "none",
    lgApplyCC: true,
    lgApplyNC: true,
    swState: "available",
    swBytes: 0,
    swPrepUntil: 0,
    swLast: 0,
    swAutoDownload: true,
    swAutoInstall: true,
    swAutoSec: true,
    notifSoundId: "default",
    customSounds: []
  };
  const hooks = { home: null, switcher: null, opened: null };

  const WALLPAPERS = {
    default: { name: "Original", css: "" },
    ios27: { name: "iOS 27", css: "url(https://i.ibb.co/CKGD0gDM/IMG-9710f371-98ea-4fbd-85d0-6b73525f98de.jpg) center / cover no-repeat, linear-gradient(180deg, #e4d8c6 0%, #c8b49a 38%, #8b7b78 66%, #3a3b52 100%)", min27: true },
    aurora: { name: "Aurora", css: "radial-gradient(ellipse 120% 50% at 20% 10%, #6e3cff 0%, transparent 60%), radial-gradient(ellipse 120% 60% at 90% 90%, #00d1b2 0%, transparent 60%), linear-gradient(180deg, #120b2e 0%, #061a24 100%)" },
    sunset: { name: "Atardecer", css: "radial-gradient(ellipse 120% 55% at 50% 0%, #ffb36b 0%, transparent 70%), linear-gradient(180deg, #ff6b6b 0%, #b23a8a 45%, #2a1250 100%)" },
    ocean: { name: "Océano", css: "radial-gradient(ellipse 110% 50% at 50% 100%, #67e8f9 0%, transparent 65%), linear-gradient(180deg, #0b1d4a 0%, #0f4c8a 55%, #0a7bb8 100%)" },
    forest: { name: "Bosque", css: "radial-gradient(ellipse 120% 55% at 30% 0%, #b9f6ca 0%, transparent 60%), linear-gradient(180deg, #1b4332 0%, #0b2618 60%, #04120b 100%)" },
    graphite: { name: "Grafito", css: "radial-gradient(ellipse 120% 50% at 50% 0%, #6b6b75 0%, transparent 65%), linear-gradient(180deg, #2a2a30 0%, #101014 100%)" }
  };

  const WIFI_NETWORKS = [
    { name: "Casa_5G", secure: true, bars: 3 },
    { name: "Oficina", secure: true, bars: 2 },
    { name: "Café Centro", secure: false, bars: 2 },
    { name: "iPhone de Ana", secure: true, bars: 3 },
    { name: "INFINITUM_4F2A", secure: true, bars: 1 },
    { name: "Totalplay-9C1B", secure: true, bars: 2 }
  ];
  const prefsListeners = [];
  let stNetworkInfo = "";

  const ST_IC = {
    plane: SYS_ICONS.plane,
    wifi: SYS_ICONS.wifi,
    bt: SYS_ICONS.bt,
    cell: SYS_ICONS.cell,
    link: SYS_ICONS.link,
    globe: SYS_ICONS.globe,
    bell: SYS_ICONS.bell,
    moon: SYS_ICONS.moon,
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8"/></svg>',
    speaker: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.5 9.3h3.6L11.8 5v14l-4.7-4.3H3.5z"/><path d="M15.2 8.8a4.5 4.5 0 0 1 0 6.4M18 6.2a8.2 8.2 0 0 1 0 11.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/></svg>',
    photo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3.5 17l5-5 3.5 3.5 3-3 5.5 5" /><circle cx="9" cy="9" r="1.6" fill="currentColor"/></svg>',
    battery: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="2.5" y="7" width="17" height="10" rx="2.6" fill="none" stroke="currentColor" stroke-width="2"/><rect x="5" y="9.5" width="10" height="5" rx="1"/><rect x="20.5" y="10" width="1.6" height="4" rx=".8"/></svg>',
    access: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="4.6" r="2.1"/><path d="M4.5 8.2c2.5.6 4.9.9 7.5.9s5-.3 7.5-.9l.5 1.9c-2 .6-4 .9-6 1.1v3.5l2.2 7-1.9.6-2.3-6.5-2.3 6.5-1.9-.6 2.2-7v-3.5c-2-.2-4-.5-6-1.1z"/></svg>',
    sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="8" cy="17" r="2" fill="currentColor"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.6" r="1.2" fill="currentColor"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    reset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><polyline points="4 3.5 4 8.5 9 8.5"/></svg>',
    lockScreen: SYS_ICONS.lock,
    glass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M12 3.2c3.6 4.3 6.4 7.2 6.4 10.6a6.4 6.4 0 0 1-12.8 0C5.6 10.4 8.4 7.5 12 3.2z"/><path d="M9.2 14.2a3 3 0 0 0 2.3 2.4" stroke-linecap="round"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><polyline points="7.5 11.5 12 16 16.5 11.5"/><line x1="6" y1="19.5" x2="18" y2="19.5"/></svg>',
    hand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 10.5V6a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7h-.5A6.5 6.5 0 0 1 4 15.5L3 12a1.5 1.5 0 0 1 2.6-1.4L8 13"/></svg>',
    storage: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="5" width="18" height="6" rx="2"/><rect x="3" y="13" width="18" height="6" rx="2"/><circle cx="7" cy="8" r="1" fill="currentColor"/><circle cx="7" cy="16" r="1" fill="currentColor"/></svg>'
  };

  const ST_CHECK = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4.6 12.6l4.9 4.9L19.4 7.1"/></svg>';
  const ST_LOCK = '<svg width="12" height="15" viewBox="0 0 16 20" fill="currentColor"><path d="M8 1.5a4.6 4.6 0 0 0-4.6 4.6v2.4H3a2 2 0 0 0-2 2v6.8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6.8a2 2 0 0 0-2-2h-.4V6.1A4.6 4.6 0 0 0 8 1.5zm-2.7 7V6.1a2.7 2.7 0 0 1 5.4 0v2.4z"/></svg>';
  const ST_INFO = '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="10"/><path d="M12 10.6v6.2" stroke-width="1.9" stroke-linecap="round"/><circle cx="12" cy="7.4" r="1.25" fill="currentColor" stroke="none"/></svg>';
  const CHEV = '<svg class="st-chev" width="8" height="14" viewBox="0 0 8 14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5L6.5 7l-5 5.5"/></svg>';
  const BACK_CHEV = '<svg width="11" height="18" viewBox="0 0 11 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 2L2 9l7 7"/></svg>';

  let stStack = [];
  let stSearch = "";
  let stAlertOk = null;
  let lastActivityAt = Date.now();
  let wifiConnecting = "";

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        Object.keys(prefs).forEach((k) => {
          if (k in p) prefs[k] = p[k];
        });
      }
    } catch (_) {}
  }

  function savePrefs() {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch (_) {}
  }

  function setPref(key, value) {
    prefs[key] = value;
    savePrefs();
    applyPrefs();
    renderSystemUI();
  }

  function applyPrefs() {
    const screenEl = $("iphoneScreen");
    screenEl.classList.toggle("reduce-motion", prefs.reduceMotion);
    screenEl.classList.toggle("reduce-transparency", prefs.reduceTransparency);
    $("nightShiftLayer").classList.toggle("on", prefs.nightShift);
    let wp = WALLPAPERS[prefs.wallpaper] || WALLPAPERS.default;
    if (wp.min27 && !iosAtLeast(27, 0)) wp = WALLPAPERS.default;
    $("iosHomeScreen").style.background = wp.css;
    $("sbBatteryLevel").classList.toggle("lowpower", prefs.lowPower && !sys.battery.charging);
    $("ccBattIcon").style.filter = prefs.lowPower ? "sepia(1) saturate(8) hue-rotate(5deg)" : "";
    $("settingsScreen").classList.toggle("light", prefs.settingsLight);
    $("settingsScreen").classList.toggle("ios27", iosAtLeast(27, 0));
    applyLg();
    const openDef = utilOpenName ? utilRegistry[utilOpenName] : null;
    const light = Boolean(openDef && (openDef.forceLight || (prefs.settingsLight && !openDef.dark)));
    screenEl.classList.toggle("util-light", light);
    $("utilApp").classList.toggle("light", light);
    updateClock();
    prefsListeners.forEach((fn) => {
      try {
        fn(prefs);
      } catch (_) {}
    });
  }

  function canOpenControlCenter() {
    return prefs.ccInApps || state.isHomeScreenOpen;
  }

  function markActivity() {
    lastActivityAt = Date.now();
  }

  function checkAutoLock() {
    if (!prefs.autoLock || sys.screenOff || powerOffOpen) return;
    const anyPlaying = Array.from(document.querySelectorAll("video, audio")).some((m) => !m.paused && m.id !== "camVideo");
    if (anyPlaying || !ccAudio.paused) {
      markActivity();
      return;
    }
    if (Date.now() - lastActivityAt > prefs.autoLock) {
      setScreenOff(true);
    }
  }

  function stConfirm(title, msg, okLabel, onOk, safe) {
    $("stAlertOk").className = safe ? "primary" : "destructive";
    $("stAlertTitle").textContent = title;
    $("stAlertMsg").textContent = msg;
    $("stAlertOk").textContent = okLabel || "Aceptar";
    stAlertOk = onOk;
    $("stAlert").classList.add("open");
  }

  function stCloseAlert() {
    $("stAlert").classList.remove("open");
    stAlertOk = null;
  }

  function sw(get, set) {
    return { type: "switch", get, set };
  }

  function storageInfo() {
    const bytes = state.libraryRecords.reduce((a, r) => a + (Number(r.sizeBytes) || 0), 0);
    return { count: state.libraryRecords.length, bytes };
  }

  function wifiValue() {
    if (!sys.wifi) return "No";
    if (wifiConnecting) return "Conectando…";
    if (!prefs.wifiNetwork) return "No conectado";
    return navigator.onLine ? prefs.wifiNetwork : "Sin conexión";
  }

  const idb = (() => {
    let dbp = null;
    function open() {
      if (!window.indexedDB) return Promise.reject(new Error("idb"));
      if (!dbp) {
        dbp = new Promise((res, rej) => {
          const rq = indexedDB.open("savetikito_ios", 1);
          rq.onupgradeneeded = () => {
            ["sounds", "songs"].forEach((n) => {
              if (!rq.result.objectStoreNames.contains(n)) rq.result.createObjectStore(n);
            });
          };
          rq.onsuccess = () => res(rq.result);
          rq.onerror = () => rej(rq.error);
        });
      }
      return dbp;
    }
    function tx(store, mode, fn) {
      return open().then(
        (db) =>
          new Promise((res, rej) => {
            const t = db.transaction(store, mode);
            const rq = fn(t.objectStore(store));
            t.oncomplete = () => res(rq ? rq.result : undefined);
            t.onerror = () => rej(t.error);
            t.onabort = () => rej(t.error);
          })
      );
    }
    return {
      put: (s, k, v) => tx(s, "readwrite", (o) => o.put(v, k)),
      get: (s, k) => tx(s, "readonly", (o) => o.get(k)),
      del: (s, k) => tx(s, "readwrite", (o) => o.delete(k))
    };
  })();

  const sndId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  const BUILTIN_SOUNDS = [
    { id: "default", name: "Cristal", tones: [1318.5, 1760], step: 0.09, gain: 0.18 },
    { id: "pulse", name: "Pulso", tones: [880, 880, 1174.7], step: 0.11, gain: 0.2 },
    { id: "drop", name: "Gota", tones: [1568, 1046.5], step: 0.12, gain: 0.2 },
    { id: "bell", name: "Campanilla", tones: [1046.5, 1318.5, 1568, 2093], step: 0.1, gain: 0.18 },
    { id: "alert", name: "Alerta", tones: [740, 988, 740, 988], step: 0.1, gain: 0.2 },
    { id: "chime", name: "Armonía", tones: [523.3, 659.3, 784, 1046.5], step: 0.14, gain: 0.2 }
  ];
  const soundUrls = {};
  let soundAudio = null;

  function soundName() {
    const id = prefs.notifSoundId || "default";
    const b = BUILTIN_SOUNDS.find((x) => x.id === id);
    if (b) return b.name;
    const c = prefs.customSounds.find((x) => "c:" + x.id === id);
    return c ? c.name : "Cristal";
  }

  async function soundUrl(id) {
    if (soundUrls[id]) return soundUrls[id];
    const blob = await idb.get("sounds", id);
    if (!blob) return "";
    soundUrls[id] = URL.createObjectURL(blob);
    return soundUrls[id];
  }

  function stopSoundAudio() {
    if (soundAudio) {
      soundAudio.pause();
      soundAudio = null;
    }
  }

  async function playSoundById(id) {
    if (sys.silent) return;
    const b = BUILTIN_SOUNDS.find((x) => x.id === id);
    if (b) {
      playTones(b.tones, b.step, b.gain);
      return;
    }
    let url = "";
    try {
      url = await soundUrl(String(id).replace(/^c:/, ""));
    } catch (_) {
      url = "";
    }
    if (!url) {
      playTones(BUILTIN_SOUNDS[0].tones, BUILTIN_SOUNDS[0].step, BUILTIN_SOUNDS[0].gain);
      return;
    }
    stopSoundAudio();
    const a = new Audio(url);
    a.setAttribute("data-no-claim", "");
    a.volume = Math.max(0.05, Math.min(1, sys.volume));
    a.addEventListener("timeupdate", () => {
      if (a.currentTime > 9) a.pause();
    });
    soundAudio = a;
    a.play().catch(() => {});
  }

  function playNotifSound() {
    playSoundById(prefs.notifSoundId || "default");
  }

  function audioDuration(blob) {
    return new Promise((res) => {
      const url = URL.createObjectURL(blob);
      const a = new Audio();
      const done = (d) => {
        URL.revokeObjectURL(url);
        res(Number.isFinite(d) ? d : 0);
      };
      a.preload = "metadata";
      a.addEventListener("loadedmetadata", () => done(a.duration));
      a.addEventListener("error", () => done(0));
      setTimeout(() => done(0), 4000);
      a.src = url;
    });
  }

  function pickSoundFiles() {
    const inp = document.createElement("input");
    inp.type = "file";
    inp.accept = "audio/*,.mp3,.m4a,.wav,.ogg,.aac,.flac,.opus";
    inp.multiple = true;
    inp.addEventListener("change", async () => {
      const files = Array.from(inp.files || []);
      const list = prefs.customSounds.slice();
      let lastId = "";
      for (const f of files) {
        if (f.size > 25 * 1024 * 1024) {
          showHud("info", "Archivo muy grande (máx. 25 MB)", "#ff453a");
          continue;
        }
        const id = sndId();
        try {
          await idb.put("sounds", id, f);
        } catch (_) {
          showHud("info", "No se pudo guardar el sonido", "#ff453a");
          continue;
        }
        const dur = await audioDuration(f);
        list.push({ id, name: f.name.replace(/\.[^.]+$/, "").slice(0, 40) || "Sonido", size: f.size, dur });
        lastId = id;
      }
      if (!lastId) return;
      prefs.customSounds = list;
      setPref("notifSoundId", "c:" + lastId);
      refreshSettingsUI();
      showHud("bell", "Sonido agregado", "#30d158");
      playSoundById("c:" + lastId);
    });
    inp.click();
  }

  function deleteCustomSound(id) {
    idb.del("sounds", id).catch(() => {});
    if (soundUrls[id]) {
      URL.revokeObjectURL(soundUrls[id]);
      delete soundUrls[id];
    }
    prefs.customSounds = prefs.customSounds.filter((x) => x.id !== id);
    if (prefs.notifSoundId === "c:" + id) prefs.notifSoundId = "default";
    savePrefs();
    refreshSettingsUI();
  }

  const LG_TINTS = { none: "", blue: "rgba(10,132,255,0.28)", pink: "rgba(255,55,95,0.26)", green: "rgba(48,209,88,0.24)", orange: "rgba(255,159,10,0.26)", violet: "rgba(191,90,242,0.28)" };

  function swVerNum() {
    const m = String(prefs.iosVersion).match(/^(\d+)(?:\.(\d+))?/);
    return m ? [Number(m[1]), Number(m[2] || 0)] : [18, 0];
  }

  function iosAtLeast(a, b) {
    const v = swVerNum();
    return v[0] > a || (v[0] === a && v[1] >= (b || 0));
  }

  function lgVarsFor(el, on) {
    if (!el) return;
    const th = on ? prefs.lgTheme : "glass";
    const alpha = on ? prefs.lgAlpha : 0.07;
    let bg = "rgba(255,255,255," + alpha + ")";
    let fg = "#ffffff";
    let edge = on ? prefs.lgEdge : 1;
    if (th === "light") {
      bg = "rgba(255,255,255," + Math.min(0.92, alpha + 0.45) + ")";
      fg = "#1c1c1e";
    } else if (th === "dark") {
      bg = "rgba(18,18,22," + Math.min(0.92, alpha + 0.4) + ")";
    } else if (th === "clear") {
      bg = "rgba(255,255,255," + alpha * 0.35 + ")";
      edge = edge * 0.55;
    }
    const tint = on ? LG_TINTS[prefs.lgTint] || "" : "";
    el.style.setProperty("--lg-blur", (on ? prefs.lgBlur : 5) + "px");
    el.style.setProperty("--lg-sat", (on ? prefs.lgSat : 185) + "%");
    el.style.setProperty("--lg-bg", bg);
    el.style.setProperty("--lg-fg", fg);
    el.style.setProperty("--lg-edge", String(edge));
    el.style.setProperty("--lg-tint", tint || "transparent");
  }

  function applyLg() {
    const act = iosAtLeast(27, 1);
    lgVarsFor($("controlCenter"), act && prefs.lgApplyCC);
    lgVarsFor($("notifCenter"), act && prefs.lgApplyNC);
    lgVarsFor($("notifBanner"), act && prefs.lgApplyNC);
    const pv = document.querySelector(".lg-prev");
    if (pv) lgVarsFor(pv, true);
  }

  function setLg(key, value) {
    prefs[key] = value;
    savePrefs();
    applyLg();
    if (key === "lgTheme" || key === "lgTint" || key === "lgApplyCC" || key === "lgApplyNC") refreshSettingsUI();
  }

  function resetLg() {
    Object.assign(prefs, { lgBlur: 5, lgAlpha: 0.07, lgSat: 185, lgEdge: 1, lgTheme: "glass", lgTint: "none", lgApplyCC: true, lgApplyNC: true });
    savePrefs();
    applyLg();
    refreshSettingsUI();
  }

  function buildLgPreview() {
    const d = document.createElement("div");
    d.className = "lg-prev";
    const wp = document.createElement("div");
    wp.className = "lg-prev-wp";
    const card = document.createElement("div");
    card.className = "lg-glass lg-prev-card";
    card.innerHTML = '<b>Mensajes</b><span>Así se verá el cristal en tus paneles</span>';
    const pills = document.createElement("div");
    pills.className = "lg-prev-pills";
    for (let i = 0; i < 3; i++) {
      const p = document.createElement("span");
      p.className = "lg-glass lg-prev-pill";
      pills.appendChild(p);
    }
    wp.appendChild(card);
    wp.appendChild(pills);
    d.appendChild(wp);
    lgVarsFor(d, true);
    return d;
  }

  const SW_T27 = {
    name: "iOS 27",
    ver: "27.0",
    size: 3.2 * 1024 * 1024 * 1024,
    sizeText: "3,2 GB",
    desc: "",
    notes: [
      ["Siri AI", "Una versión completamente nueva de Siri, más inteligente, con más conocimientos y más capaz."],
      ["Inteligencia en tus apps", "Nuevas funciones para editar fotos, resumir correos y organizar tareas."],
      ["Para familias", "Herramientas para que los padres creen experiencias digitales seguras para los niños."],
      ["Más ágil", "Mejoras de respuesta y animaciones más fluidas en todo el sistema."],
      ["Liquid Glass", "Centro de control y notificaciones con el nuevo diseño de cristal."],
      ["Ajustes renovados", "Íconos oscuros con símbolos de color y búsqueda flotante."]
    ]
  };
  const SW_T271 = {
    name: "iOS 27.1",
    ver: "27.1",
    size: 1.1 * 1024 * 1024 * 1024,
    sizeText: "1,1 GB",
    desc: "iOS 27.1 trae Liquid Glass personalizable: ahora puedes ajustar el desenfoque, la transparencia, la saturación, el tema y el color de acento del Centro de notificaciones y del Centro de control desde Ajustes. Además incluye mejoras de rendimiento, estabilidad y corrección de errores.",
    notes: [
      ["Liquid Glass personalizable", "Ajusta desenfoque, transparencia, tema y color de acento de tus paneles."],
      ["Selector de apps", "Mantén deslizado desde abajo para ver tus apps abiertas y cerrarlas."],
      ["Rendimiento", "Mejoras de estabilidad y de duración de la batería."]
    ]
  };

  function swTarget() {
    if (!iosAtLeast(27, 0)) return SW_T27;
    if (!iosAtLeast(27, 1)) return SW_T271;
    return null;
  }

  function swSize() {
    const t = swTarget();
    return t ? t.size : 1;
  }

  const SW_RATE = (150 * 1000 * 1000) / 8;
  const SW_LOGO = "https://i.ibb.co/9mstVY0r/IMG-1e6066b5-9935-464b-9fd6-c2e418cc13a8.png";
  const SW_DESC =
    "iOS 27 presenta la nueva generación de Apple Intelligence y Siri AI, además de nuevas funciones para que los padres creen experiencias digitales seguras para los niños y mejoras que hacen que iOS sea más ágil y agradable de usar. Siri AI es una versión completamente nueva de Siri, más inteligente, con más conocimientos y más capaz. La nueva generación de Apple Intelligence también impulsa nuevas funciones en todas las apps que simplifican lo que haces cada día, como editar fotos, resumir correos y organizar tus tareas.";
  SW_T27.desc = SW_DESC;
  let swRequesting = false;
  let swFactor = 1;
  let swLastTick = Date.now();
  let swSaveN = 0;
  let swInstalling = false;

  function swPendingCount() {
    return prefs.swState === "uptodate" || !swTarget() ? 0 : 1;
  }

  function swLogoEl(cls) {
    const w = document.createElement("span");
    w.className = cls;
    const img = document.createElement("img");
    img.alt = "iOS 27";
    img.decoding = "async";
    img.referrerPolicy = "no-referrer";
    img.addEventListener("error", () => {
      img.remove();
      w.classList.add("noimg");
      w.textContent = "27";
    });
    img.src = SW_LOGO;
    w.appendChild(img);
    return w;
  }

  function swRemainingSec() {
    return Math.max(0, (swSize() - prefs.swBytes) / (SW_RATE * 0.97));
  }

  function swPct() {
    if (prefs.swState === "downloading") return Math.min(100, (prefs.swBytes / swSize()) * 100);
    return prefs.swState === "preparing" || prefs.swState === "ready" ? 100 : 0;
  }

  function swSubText() {
    const s = prefs.swState;
    if (s === "available") return swTarget() ? swTarget().sizeText : "";
    if (s === "downloading") {
      if (swRequesting) return "Solicitando actualización…";
      if (!isNetworkAllowed()) return "Esperando conexión…";
      const rem = swRemainingSec();
      if (rem < 60) return "Menos de un minuto restante";
      const m = Math.round(rem / 60);
      return m === 1 ? "Alrededor de 1 minuto restante" : "Alrededor de " + m + " minutos restantes";
    }
    if (s === "preparing") return "Preparando actualización…";
    if (s === "ready") return "Lista para instalar";
    return "";
  }

  function swRefreshCard() {
    const sub = document.querySelector(".sw-sub");
    if (sub) sub.textContent = swSubText();
    const bar = document.querySelector(".sw-bar i");
    if (bar) bar.style.width = swPct() + "%";
  }

  function swChanged() {
    refreshSettingsUI();
  }

  function swTick() {
    const now = Date.now();
    const dt = Math.min(120, (now - swLastTick) / 1000);
    swLastTick = now;
    if (prefs.swState === "installing" && !swInstalling) prefs.swState = "ready";
    if (prefs.swState === "downloading" && !swRequesting && isNetworkAllowed()) {
      swFactor = Math.max(0.85, Math.min(1.08, swFactor + (Math.random() - 0.5) * 0.06));
      prefs.swBytes = Math.min(swSize(), prefs.swBytes + dt * SW_RATE * swFactor);
      if (prefs.swBytes >= swSize()) {
        prefs.swState = "preparing";
        prefs.swPrepUntil = now + 7000;
        savePrefs();
        swChanged();
        return;
      }
      swSaveN += 1;
      if (swSaveN % 3 === 0) savePrefs();
      swRefreshCard();
      return;
    }
    if (prefs.swState === "preparing" && now >= prefs.swPrepUntil) {
      prefs.swState = "ready";
      savePrefs();
      swChanged();
      pushSystemNotification({ app: "settings", appName: "Ajustes", title: (swTarget() ? swTarget().name : "La actualización") + " está listo", text: "La actualización se descargó. Toca para instalarla." });
      return;
    }
    if (prefs.swState === "uptodate" && prefs.swNextAt && now >= prefs.swNextAt && swTarget()) {
      prefs.swNextAt = 0;
      prefs.swState = "available";
      prefs.swBytes = 0;
      savePrefs();
      swChanged();
      pushSystemNotification({ app: "settings", appName: "Ajustes", title: "Actualización de software", text: swTarget().name + " ya está disponible. Ve a Ajustes > General." });
      return;
    }
    if (prefs.swState === "downloading") swRefreshCard();
  }

  function swStartDownload() {
    if (prefs.swState !== "available") return;
    if (!isNetworkAllowed()) {
      stConfirm("No se pudo descargar", "Conéctate a una red Wi‑Fi o celular para descargar la actualización.", "Aceptar", null, true);
      return;
    }
    prefs.swState = "downloading";
    prefs.swBytes = 0;
    swRequesting = true;
    swLastTick = Date.now();
    savePrefs();
    refreshSettingsUI();
    setTimeout(() => {
      swRequesting = false;
      swLastTick = Date.now();
      swRefreshCard();
    }, 2200);
  }

  function swInstallNow() {
    if (prefs.swState !== "ready") return;
    stConfirm("Instalar " + (swTarget() ? swTarget().name : "actualización"), "Tu iPhone se reiniciará para completar la actualización.", "Instalar", swRunInstall, true);
  }

  function swInstallTonight() {
    showHud("moon", "Se instalará esta noche", "#5e5ce6");
  }

  function swCheckNow() {
    showHud("clock", "Comprobando…", "#0a84ff");
    setTimeout(() => {
      prefs.swLast = Date.now();
      if (swTarget()) {
        prefs.swState = "available";
        prefs.swBytes = 0;
        prefs.swNextAt = 0;
        savePrefs();
        showHud(ST_CHECK, swTarget().name + " disponible", "#0a84ff");
      } else {
        savePrefs();
        showHud(ST_CHECK, "iOS está actualizado", "#30d158");
      }
      refreshSettingsUI();
    }, 1400);
  }

  function swRunInstall() {
    if (swInstalling) return;
    swInstalling = true;
    prefs.swState = "installing";
    savePrefs();
    if (utilOpenName) closeUtilApp();
    setSystemOverlay(null);
    const ov = document.createElement("div");
    ov.className = "sw-boot";
    const logo = swLogoEl("sw-boot-logo");
    const bar = document.createElement("div");
    bar.className = "sw-boot-bar";
    const fill = document.createElement("i");
    bar.appendChild(fill);
    const txt = document.createElement("div");
    txt.className = "sw-boot-txt";
    const tgt = swTarget() || SW_T27;
    txt.textContent = "Actualizando " + tgt.name;
    ov.appendChild(logo);
    ov.appendChild(bar);
    ov.appendChild(txt);
    $("iphoneScreen").appendChild(ov);
    requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add("on")));
    const total = 34000;
    const t0 = Date.now();
    const iv = setInterval(() => {
      const p = Math.min(1, (Date.now() - t0) / total);
      fill.style.width = (p * 100).toFixed(1) + "%";
      if (p < 1) return;
      clearInterval(iv);
      setTimeout(() => ov.classList.add("black"), 700);
      setTimeout(() => ov.classList.add("logo-only"), 2400);
      setTimeout(() => {
        prefs.iosVersion = tgt.ver;
        if (tgt.ver === "27.0") prefs.wallpaper = "ios27";
        prefs.swState = "uptodate";
        prefs.swBytes = 0;
        prefs.swNextAt = tgt.ver === "27.0" ? Date.now() + 25000 : 0;
        prefs.swLast = Date.now();
        applyPrefs();
        savePrefs();
        swInstalling = false;
        ov.classList.remove("on");
        setTimeout(() => ov.remove(), 900);
        setSystemOverlay("nc");
        refreshSettingsUI();
        setTimeout(() => {
          showHud(ST_CHECK, tgt.name + " instalado", "#30d158");
          pushSystemNotification({ app: "settings", appName: "Ajustes", title: "Bienvenido a " + tgt.name, text: "Tu iPhone se actualizó correctamente." });
        }, 700);
      }, 5200);
    }, 250);
  }

  function buildSwCard() {
    const d = document.createElement("div");
    d.className = "sw-card";
    const st = swTarget() ? prefs.swState : "uptodate";
    const tgt = swTarget() || SW_T27;
    if (st === "uptodate") {
      d.classList.add("ok");
      d.appendChild(swLogoEl("sw-logo"));
      const t = document.createElement("div");
      t.className = "sw-ok-title";
      t.textContent = "iOS " + prefs.iosVersion;
      const v = document.createElement("div");
      v.className = "sw-ok-ver";
      v.textContent = "Versión " + prefs.iosVersion;
      const m = document.createElement("div");
      m.className = "sw-ok-msg";
      m.textContent = "Tu iPhone está actualizado.";
      const l = document.createElement("div");
      l.className = "sw-ok-last";
      l.textContent = "Última comprobación: " + (prefs.swLast ? "hoy, " + formatClock(new Date(prefs.swLast)) : "ahora");
      d.appendChild(t);
      d.appendChild(v);
      d.appendChild(m);
      d.appendChild(l);
      return d;
    }
    const head = document.createElement("div");
    head.className = "sw-head";
    head.appendChild(swLogoEl("sw-logo"));
    const info = document.createElement("div");
    info.className = "sw-info";
    const nm = document.createElement("div");
    nm.className = "sw-name";
    nm.textContent = tgt.name;
    const sub = document.createElement("div");
    sub.className = "sw-sub";
    sub.textContent = swSubText();
    info.appendChild(nm);
    info.appendChild(sub);
    if (st === "downloading" || st === "preparing" || st === "ready") {
      const bar = document.createElement("div");
      bar.className = "sw-bar";
      const fill = document.createElement("i");
      fill.style.width = swPct() + "%";
      bar.appendChild(fill);
      if (st === "ready") bar.classList.add("hide");
      info.appendChild(bar);
    }
    head.appendChild(info);
    d.appendChild(head);
    const desc = document.createElement("p");
    desc.className = "sw-desc";
    desc.textContent = tgt.desc;
    d.appendChild(desc);
    const div = document.createElement("div");
    div.className = "sw-div";
    d.appendChild(div);
    const learn = document.createElement("button");
    learn.type = "button";
    learn.className = "sw-learn";
    learn.textContent = "Más información";
    learn.addEventListener("click", () => stPush("swnotes"));
    d.appendChild(learn);
    return d;
  }

  function getSettingsPages() {
    const focusLabel = sys.focus ? FOCUS_MODES[sys.focus].label : "No";
    const autoLockLabels = { 0: "Nunca", 30000: "30 segundos", 60000: "1 minuto", 300000: "5 minutos" };
    const st = storageInfo();
    const swRows = [{ type: "swcard" }];
    if (prefs.swState === "available") swRows.push({ type: "action", label: "Descargar e instalar", accent: true, bold: true, run: swStartDownload });
    if (prefs.swState === "ready") {
      swRows.push({ type: "action", label: "Instalar ahora", accent: true, bold: true, run: swInstallNow });
      swRows.push({ type: "action", label: "Instalar esta noche", accent: true, run: swInstallTonight });
    }
    if (prefs.swState === "uptodate") swRows.push({ type: "action", label: "Buscar actualizaciones", accent: true, run: swCheckNow });
    return {
      root: {
        title: "Ajustes",
        root: true,
        sections: [
          { rows: [{ type: "profile" }] },
          {
            rows: [
              { label: "Modo avión", icon: "plane", color: "#ff9f0a", ...sw(() => sys.airplane, (v) => setSysKey("airplane", v)) },
              { label: "Wi‑Fi", icon: "wifi", color: "#0a84ff", type: "link", page: "wifi", value: wifiValue },
              { label: "Bluetooth", icon: "bt", color: "#0a84ff", type: "link", page: "bluetooth", value: () => (sys.bluetooth ? "Sí" : "No") },
              { label: "Celular", icon: "cell", color: "#30d158", type: "link", page: "cellular", value: () => (sys.airplane ? "Modo avión" : sys.cellular ? "Sí" : "No") },
              { label: "Compartir Internet", icon: "link", color: "#30d158", ...sw(() => sys.hotspot, (v) => setSysKey("hotspot", v)) },
              { label: "VPN", icon: "globe", color: "#0a84ff", ...sw(() => sys.vpn, (v) => setSysKey("vpn", v)) },
              { label: "Batería", icon: "battery", color: "#30d158", type: "link", page: "battery", value: () => Math.round(sys.battery.level * 100) + "%" }
            ]
          },
          {
            rows: [
              { label: "General", icon: "gear", color: "#8e8e93", type: "link", page: "general", badge: swPendingCount },
              { label: "Accesibilidad", icon: "access", color: "#0a84ff", type: "link", page: "accessibility" },
              { label: "Centro de control", icon: "sliders", color: "#8e8e93", type: "link", page: "controlcenter" },
              { label: "Pantalla y brillo", icon: "sun", color: "#0a84ff", type: "link", page: "display" },
              { label: "Fondo de pantalla", icon: "photo", color: "#5ac8fa", type: "link", page: "wallpaper" },
              iosAtLeast(27, 1) ? { label: "Liquid Glass", icon: "glass", color: "#5ac8fa", type: "link", page: "lglass" } : null
            ].filter(Boolean)
          },
          {
            rows: [
              { label: "Notificaciones", icon: "bell", color: "#ff3b30", type: "link", page: "notifications" },
              { label: "Sonidos y vibración", icon: "speaker", color: "#ff2d55", type: "link", page: "sounds" },
              { label: "Concentración", icon: "moon", color: "#5e5ce6", type: "link", page: "focus", value: () => focusLabel }
            ]
          },
          {
            header: "Apps",
            rows: [{ label: "SaveTikiTo", icon: "download", color: "linear-gradient(145deg,#5d54e8,#1d1866)", type: "link", page: "savetikito" }]
          }
        ]
      },
      wifi: {
        title: "Wi‑Fi",
        sections: [
          {
            rows: [
              {
                type: "header",
                icon: "wifi",
                color: "#0a84ff",
                title: "Wi‑Fi",
                desc: "Conéctate a redes Wi‑Fi, consulta las redes disponibles y administra los ajustes para conectarte a redes y puntos de acceso cercanos.",
                more: "Más información…"
              },
              { label: "Wi‑Fi", ...sw(() => sys.wifi, (v) => setSysKey("wifi", v)) },
              sys.wifi && (prefs.wifiNetwork || wifiConnecting) ? networkRow(wifiConnecting || prefs.wifiNetwork) : null
            ].filter(Boolean),
            footer: sys.airplane && !sys.wifi ? "El Modo avión está activado." : ""
          },
          sys.wifi && knownOthers().length ? { header: "Mis redes", rows: knownOthers().map((n) => networkRow(n.name)) } : null,
          sys.wifi ? { header: "Otras redes", rows: WIFI_NETWORKS.filter((n) => !prefs.knownNetworks.includes(n.name) && n.name !== prefs.wifiNetwork && n.name !== wifiConnecting).map((n) => networkRow(n.name)) } : null
        ]
      },
      wifiinfo: {
        title: stNetworkInfo || "Red",
        sections: [
          {
            rows:
              stNetworkInfo === prefs.wifiNetwork
                ? [{ type: "action", label: "Olvidar esta red", accent: true, run: () => forgetNetwork(stNetworkInfo) }]
                : [{ type: "action", label: "Conectarse a esta red", accent: true, run: () => connectNetwork(stNetworkInfo, true) }]
          },
          {
            rows: [
              { label: "Conexión automática", ...sw(() => prefs.wifiAuto[stNetworkInfo] !== false, (v) => { prefs.wifiAuto[stNetworkInfo] = v; setPref("wifiAuto", prefs.wifiAuto); }) },
              { type: "info", label: "Seguridad", value: () => ((WIFI_NETWORKS.find((n) => n.name === stNetworkInfo) || {}).secure ? "WPA3 Personal" : "Ninguna") }
            ]
          },
          stNetworkInfo === prefs.wifiNetwork
            ? {
                header: "IPv4",
                rows: [
                  { type: "info", label: "Configurar IP", value: () => "Automático" },
                  { type: "info", label: "Dirección IP", value: () => "192.168.1." + (40 + (stNetworkInfo.length * 7) % 180) },
                  { type: "info", label: "Máscara de subred", value: () => "255.255.255.0" },
                  { type: "info", label: "Router", value: () => "192.168.1.1" }
                ]
              }
            : null
        ]
      },
      bluetooth: {
        title: "Bluetooth",
        sections: [
          {
            rows: [
              { type: "header", icon: "bt", color: "#0a84ff", title: "Bluetooth", desc: "Conecta accesorios como audífonos, relojes y bocinas, y comparte con dispositivos cercanos.", more: "Más información…" },
              { label: "Bluetooth", ...sw(() => sys.bluetooth, (v) => setSysKey("bluetooth", v)) }
            ],
            footer: "Este iPhone es visible como “" + prefs.deviceName + "” mientras Bluetooth esté activado."
          },
          sys.bluetooth
            ? {
                header: "Mis dispositivos",
                rows: [
                  ["airpods", "AirPods Pro"],
                  ["watch", "Apple Watch"]
                ].map(([k, n]) => ({
                  type: "action",
                  label: n,
                  value: () => (prefs.btDevices[k] ? "Conectado" : "No conectado"),
                  run: () => {
                    prefs.btDevices[k] = !prefs.btDevices[k];
                    savePrefs();
                    showHud("bt", `${n}: ${prefs.btDevices[k] ? "conectado" : "desconectado"}`, "#0a84ff");
                    refreshSettingsUI();
                  }
                }))
              }
            : null
        ]
      },
      cellular: {
        title: "Celular",
        sections: [
          {
            rows: [
              { label: "Datos celulares", ...sw(() => sys.cellular && !sys.airplane, (v) => (sys.airplane ? showHud("plane", "Desactiva el Modo avión", "#ff9f0a") : setSysKey("cellular", v))) },
              { label: "Roaming de datos", ...sw(() => prefs.roaming, (v) => setPref("roaming", v)) }
            ],
            footer: "Desactiva los datos celulares para que la app solo use Wi‑Fi."
          }
        ]
      },
      battery: {
        title: "Batería",
        sections: [
          { rows: [{ type: "battery" }] },
          {
            rows: [{ label: "Modo de bajo consumo", ...sw(() => prefs.lowPower, (v) => { setPref("lowPower", v); showHud("battery", v ? "Bajo consumo activado" : "Bajo consumo desactivado", v ? "#ffd60a" : "#ffffff"); }) }],
            footer: "El Modo de bajo consumo reduce las animaciones y pinta la batería de amarillo."
          }
        ]
      },
      lglass: {
        title: "Liquid Glass",
        sections: [
          { rows: [{ type: "lgpreview" }], footer: "Personaliza el cristal del Centro de notificaciones y del Centro de control. Disponible desde iOS 27.1." },
          {
            header: "Desenfoque",
            rows: [
              { type: "info", label: "Desenfoque", value: () => Math.round(prefs.lgBlur) + " px" },
              { type: "slider", get: () => prefs.lgBlur / 40, set: (v) => setLg("lgBlur", Math.round(v * 40)), left: "sun", right: "sun" }
            ]
          },
          {
            header: "Transparencia",
            rows: [
              { type: "info", label: "Transparencia", value: () => Math.round((1 - prefs.lgAlpha / 0.6) * 100) + "%" },
              { type: "slider", get: () => 1 - prefs.lgAlpha / 0.6, set: (v) => setLg("lgAlpha", Math.round((1 - v) * 60) / 100), left: "sun", right: "sun" }
            ]
          },
          {
            header: "Saturación y reflejos",
            rows: [
              { type: "info", label: "Saturación", value: () => Math.round(prefs.lgSat) + "%" },
              { type: "slider", get: () => (prefs.lgSat - 100) / 200, set: (v) => setLg("lgSat", Math.round(100 + v * 200)), left: "sun", right: "sun" },
              { type: "info", label: "Brillo del borde", value: () => Math.round(prefs.lgEdge * 100) + "%" },
              { type: "slider", get: () => prefs.lgEdge, set: (v) => setLg("lgEdge", Math.round(v * 100) / 100), left: "sun", right: "sun" }
            ]
          },
          {
            header: "Tema",
            rows: [
              { key: "glass", label: "Cristal" },
              { key: "light", label: "Claro" },
              { key: "dark", label: "Oscuro" },
              { key: "clear", label: "Transparente" }
            ].map((t) => ({ type: "choice", label: t.label, selected: () => prefs.lgTheme === t.key, pick: () => setLg("lgTheme", t.key) }))
          },
          {
            header: "Color de acento",
            rows: [
              { key: "none", label: "Ninguno", c: "#8e8e93" },
              { key: "blue", label: "Azul", c: "#0a84ff" },
              { key: "pink", label: "Rosa", c: "#ff375f" },
              { key: "green", label: "Verde", c: "#30d158" },
              { key: "orange", label: "Naranja", c: "#ff9f0a" },
              { key: "violet", label: "Violeta", c: "#bf5af2" }
            ].map((t) => ({ type: "choice", label: t.label, icon: "glass", color: t.c, selected: () => prefs.lgTint === t.key, pick: () => setLg("lgTint", t.key) }))
          },
          {
            header: "Aplicar a",
            rows: [
              { label: "Centro de control", ...sw(() => prefs.lgApplyCC, (v) => setLg("lgApplyCC", v)) },
              { label: "Centro de notificaciones", ...sw(() => prefs.lgApplyNC, (v) => setLg("lgApplyNC", v)) }
            ]
          },
          { rows: [{ type: "action", label: "Restablecer cristal", destructive: true, run: resetLg }] }
        ]
      },
      swupdate: {
        title: "Actualización de software",
        sections: [
          {
            rows: [
              { label: "Actualizaciones automáticas", type: "link", page: "swauto", value: () => (prefs.swAutoDownload || prefs.swAutoInstall ? "Sí" : "No") },
              { label: "Actualizaciones beta", type: "link", page: "swbeta", value: () => "No" }
            ]
          },
          { rows: swRows, footerHtml: 'Al actualizar, aceptas los <span class="st-link">Términos y condiciones de iOS</span>.' }
        ]
      },
      swauto: {
        title: "Actualizaciones automáticas",
        sections: [
          {
            rows: [
              { label: "Descargar actualizaciones de iOS", ...sw(() => prefs.swAutoDownload, (v) => setPref("swAutoDownload", v)) },
              { label: "Instalar actualizaciones de iOS", ...sw(() => prefs.swAutoInstall, (v) => setPref("swAutoInstall", v)) }
            ],
            footer: "El iPhone se actualizará automáticamente por la noche mientras se carga y está conectado a Wi‑Fi."
          },
          {
            rows: [{ label: "Respuestas de seguridad y archivos del sistema", ...sw(() => prefs.swAutoSec, (v) => setPref("swAutoSec", v)) }],
            footer: "Las mejoras de seguridad se instalan automáticamente sin esperar a una actualización completa."
          }
        ]
      },
      swbeta: {
        title: "Actualizaciones beta",
        sections: [
          {
            rows: [
              { type: "choice", label: "No", selected: () => true, pick: () => {} },
              { type: "choice", label: "Beta pública de iOS 27.1", selected: () => false, pick: () => showHud("info", "No disponible en la demo", "#8e8e93") }
            ],
            footer: "Los programas beta no están disponibles en esta demostración."
          }
        ]
      },
      swnotes: {
        title: "Novedades",
        sections: [
          { rows: [{ type: "header", icon: "info", color: "#0a84ff", title: (swTarget() || SW_T27).name, desc: "Estas son algunas de las novedades principales de esta versión.", more: "" }] },
          { rows: (swTarget() || SW_T27).notes.map((n) => ({ type: "info", label: n[0], sub: n[1], value: () => "" })) }
        ]
      },
      notifsounds: {
        title: "Sonido de notificación",
        sections: [
          {
            header: "Sonidos de la demo",
            rows: BUILTIN_SOUNDS.map((x) => ({
              type: "choice",
              label: x.name,
              selected: () => (prefs.notifSoundId || "default") === x.id,
              pick: () => {
                setPref("notifSoundId", x.id);
                playSoundById(x.id);
              }
            }))
          },
          {
            header: "Mis sonidos",
            rows: prefs.customSounds
              .map((c) => ({
                type: "choice",
                label: c.name,
                sub: formatBytes(c.size) + (c.dur ? " · " + formatDurationSec(c.dur) : ""),
                selected: () => prefs.notifSoundId === "c:" + c.id,
                pick: () => {
                  setPref("notifSoundId", "c:" + c.id);
                  playSoundById("c:" + c.id);
                },
                del: () => stConfirm("Eliminar sonido", "¿Quieres eliminar “" + c.name + "”?", "Eliminar", () => deleteCustomSound(c.id))
              }))
              .concat([{ type: "action", label: "Agregar sonido…", accent: true, run: pickSoundFiles }]),
            footer: "Elige archivos de audio de tu dispositivo (MP3, M4A, WAV, OGG). Se guardan solo en este navegador y suenan hasta 9 segundos."
          }
        ]
      },
      general: {
        title: "General",
        sections: [
          { rows: [{ type: "header", icon: "gear", color: "#8e8e93", title: "General", desc: "Administra la configuración general de tu iPhone, como la información del dispositivo, la fecha y hora y el restablecimiento.", more: "Más información…" }] },
          {
            rows: [
              { label: "Actualización de software", icon: "gear", color: "#8e8e93", type: "link", page: "swupdate", badge: swPendingCount },
              { label: "Información", icon: "info", color: "#8e8e93", type: "link", page: "about" },
              { label: "Fecha y hora", icon: "clock", color: "#0a84ff", type: "link", page: "datetime" }
            ]
          },
          { rows: [{ label: "Restablecer", icon: "reset", color: "#8e8e93", type: "link", page: "reset" }] }
        ]
      },
      about: {
        title: "Información",
        sections: [
          {
            rows: [
              { type: "input", label: "Nombre", get: () => prefs.deviceName, set: (v) => setPref("deviceName", v.trim() || "iPhone") },
              { type: "info", label: "Versión de iOS", value: () => prefs.iosVersion },
              { type: "info", label: "Modelo", value: () => "iPhone 14 Pro Max" },
              { type: "info", label: "Fotos y descargas", value: () => String(st.count) },
              { type: "info", label: "Espacio usado", value: () => formatBytes(st.bytes) },
              { type: "info", label: "Batería", value: () => Math.round(sys.battery.level * 100) + "%" },
              { type: "info", label: "Conexión", value: () => (isNetworkAllowed() && navigator.onLine ? (sys.wifi ? "Wi‑Fi" : "5G") : "Sin conexión") }
            ]
          }
        ]
      },
      datetime: {
        title: "Fecha y hora",
        sections: [
          {
            rows: [
              { label: "Formato de 24 horas", ...sw(() => prefs.clock24, (v) => setPref("clock24", v)) },
              { type: "info", label: "Ajustar automáticamente", value: () => "Sí" },
              { type: "info", label: "Zona horaria", value: () => (Intl.DateTimeFormat().resolvedOptions().timeZone || "").replace(/_/g, " ") }
            ]
          }
        ]
      },
      reset: {
        title: "Restablecer",
        sections: [
          {
            rows: [
              {
                type: "action",
                label: "Borrar historial de búsqueda",
                accent: true,
                run: () =>
                  stConfirm("¿Borrar historial?", "Se eliminarán los enlaces recientes de SaveTikiTo.", "Borrar", () => {
                    localStorage.removeItem(STORAGE_KEYS.HISTORY);
                    refreshHistoryStrip();
                    showHud("reset", "Historial borrado", "#ffffff");
                  })
              },
              {
                type: "action",
                label: "Borrar cuentas favoritas",
                accent: true,
                run: () =>
                  stConfirm("¿Borrar favoritas?", "Se quitarán todas las cuentas fijadas.", "Borrar", () => {
                    localStorage.removeItem(STORAGE_KEYS.FAVORITES);
                    refreshFavoriteAccountsStrip();
                    showHud("reset", "Favoritas borradas", "#ffffff");
                  })
              },
              {
                type: "action",
                label: "Borrar notificaciones",
                accent: true,
                run: () => {
                  ncItems = [];
                  renderNcList();
                  showHud("bell", "Notificaciones borradas", "#ffffff");
                }
              }
            ]
          },
          {
            rows: [
              {
                type: "action",
                label: "Restablecer todos los ajustes",
                destructive: true,
                run: () =>
                  stConfirm("¿Restablecer ajustes?", "Se restablecerán red, sonidos, pantalla y accesibilidad. No se borran tus descargas.", "Restablecer", resetAllSettings)
              },
              {
                type: "action",
                label: "Borrar contenido y ajustes",
                destructive: true,
                run: () =>
                  stConfirm("¿Borrar todo?", "El iPhone volverá a la configuración inicial con iOS 18.", "Borrar", () => {
                    try {
                      localStorage.clear();
                    } catch (_) {}
                    location.reload();
                  })
              }
            ]
          }
        ]
      },
      accessibility: {
        title: "Accesibilidad",
        sections: [
          { rows: [{ type: "header", icon: "access", color: "#0a84ff", title: "Accesibilidad", desc: "Personaliza el iPhone según tus necesidades de visión, movilidad, audición y aprendizaje.", more: "Más información…" }] },
          {
            header: "Visión",
            rows: [
              { label: "Reducir movimiento", ...sw(() => prefs.reduceMotion, (v) => setPref("reduceMotion", v)) },
              { label: "Reducir transparencia", ...sw(() => prefs.reduceTransparency, (v) => setPref("reduceTransparency", v)) }
            ],
            footer: "Reducir transparencia vuelve sólido el cristal líquido del Centro de control."
          },
          {
            header: "Tacto",
            rows: [{ label: "Vibración", ...sw(() => prefs.haptics, (v) => setPref("haptics", v)) }]
          }
        ]
      },
      controlcenter: {
        title: "Centro de control",
        sections: [
          {
            rows: [{ label: "Acceso desde apps", ...sw(() => prefs.ccInApps, (v) => setPref("ccInApps", v)) }],
            footer: "Si lo desactivas, el Centro de control solo se abre desde la pantalla de inicio."
          },
          {
            rows: [
              {
                type: "action",
                label: "Abrir Centro de control",
                accent: true,
                run: () => {
                  closeUtilApp();
                  setTimeout(() => setSystemOverlay("cc"), 200);
                }
              }
            ]
          }
        ]
      },
      display: {
        title: "Pantalla y brillo",
        sections: [
          { header: "Aspecto", rows: [{ type: "appearance" }] },
          {
            header: "Brillo",
            rows: [{ type: "slider", get: () => sys.brightness, set: (v) => { setBrightness(v); renderSliders(); }, left: "sun", right: "sun" }]
          },
          {
            rows: [
              { label: "Night Shift", ...sw(() => prefs.nightShift, (v) => setPref("nightShift", v)) },
              {
                type: "link",
                label: "Bloqueo automático",
                page: "autolock",
                value: () => autoLockLabels[prefs.autoLock] || "Nunca"
              }
            ],
            footer: "Night Shift pone la pantalla en tonos cálidos."
          }
        ]
      },
      autolock: {
        title: "Bloqueo automático",
        sections: [
          {
            rows: [0, 30000, 60000, 300000].map((ms) => ({
              type: "choice",
              label: autoLockLabels[ms],
              selected: () => prefs.autoLock === ms,
              pick: () => {
                markActivity();
                setPref("autoLock", ms);
              }
            })),
            footer: "La pantalla se apaga sola si no tocas el iPhone. Presiona el botón lateral para encenderla."
          }
        ]
      },
      wallpaper: {
        title: "Fondo de pantalla",
        sections: [{ rows: [{ type: "wallpapers" }], footer: "Se aplica a la pantalla de inicio." }]
      },
      notifications: {
        title: "Notificaciones",
        sections: [
          {
            rows: [
              { label: "Mostrar avisos", ...sw(() => prefs.notifBanners, (v) => setPref("notifBanners", v)) },
              { label: "Sonido", ...sw(() => prefs.notifSound, (v) => setPref("notifSound", v)) },
              { label: "Sonido de notificación", type: "link", page: "notifsounds", value: soundName }
            ],
            footer: "Los avisos aparecen arriba aunque estés en otra app. Con Concentración activa no aparecen."
          },
          {
            rows: [
              {
                type: "action",
                label: "Enviar notificación de prueba",
                accent: true,
                run: () =>
                  pushSystemNotification({ app: "savetikito", appName: "SaveTikiTo", title: "Notificación de prueba", text: "¡Las notificaciones funcionan! 🎉", tab: 0 })
              }
            ]
          }
        ]
      },
      sounds: {
        title: "Sonidos y vibración",
        sections: [
          {
            header: "Volumen",
            rows: [{ type: "slider", get: () => sys.volume, set: (v) => setVolume(v, false), left: "speaker", right: "speaker" }]
          },
          {
            rows: [
              { label: "Modo silencio", ...sw(() => sys.silent, (v) => setSysKey("silent", v)) },
              { label: "Vibración", ...sw(() => prefs.haptics, (v) => setPref("haptics", v)) },
              { label: "Sonido de notificación", type: "link", page: "notifsounds", value: soundName },
              {
                type: "action",
                label: "Probar tono",
                accent: true,
                run: () => {
                  if (sys.silent) showHud("bellSlash", "Modo silencio activado", "#ff3b30");
                  playNotifSound(true);
                }
              }
            ]
          }
        ]
      },
      focus: {
        title: "Concentración",
        sections: [
          { rows: [{ type: "header", icon: "moon", color: "#5e5ce6", title: "Concentración", desc: "Silencia las notificaciones y llamadas cuando necesites enfocarte o descansar.", more: "Más información…" }] },
          {
            rows: Object.keys(FOCUS_MODES).map((k) => ({
              type: "choice",
              label: FOCUS_MODES[k].label,
              icon: FOCUS_MODES[k].icon,
              color: FOCUS_MODES[k].color,
              selected: () => sys.focus === k,
              pick: () => setFocusMode(sys.focus === k ? null : k)
            })),
            footer: "Con un modo activo, las notificaciones llegan en silencio al Centro de notificaciones."
          }
        ]
      },
      savetikito: {
        title: "SaveTikiTo",
        sections: [
          {
            header: "Calidad de video",
            rows: [
              { type: "choice", label: "HD Original", selected: () => state.settings.videoQuality !== "sd", pick: () => { persistSettings({ videoQuality: "hd" }); refreshSettingsUI(); } },
              { type: "choice", label: "Estándar", selected: () => state.settings.videoQuality === "sd", pick: () => { persistSettings({ videoQuality: "sd" }); refreshSettingsUI(); } }
            ]
          },
          {
            header: "Formato de audio",
            rows: [
              { type: "choice", label: "MP3", selected: () => state.settings.audioFormat !== "m4a", pick: () => { persistSettings({ audioFormat: "mp3" }); refreshSettingsUI(); } },
              { type: "choice", label: "M4A", selected: () => state.settings.audioFormat === "m4a", pick: () => { persistSettings({ audioFormat: "m4a" }); refreshSettingsUI(); } }
            ]
          },
          {
            rows: [
              { label: "Descarga directa al pegar", ...sw(() => Boolean(state.settings.autoDownloadPaste), (v) => { persistSettings({ autoDownloadPaste: v }); refreshSettingsUI(); }) },
              {
                type: "action",
                label: "Abrir SaveTikiTo",
                accent: true,
                run: () => {
                  closeUtilApp();
                  if (state.isHomeScreenOpen) openSaveTikiToFromHome();
                }
              }
            ]
          }
        ]
      }
    };
  }

  function knownOthers() {
    return WIFI_NETWORKS.filter((n) => prefs.knownNetworks.includes(n.name) && n.name !== prefs.wifiNetwork && n.name !== wifiConnecting);
  }

  function networkRow(name) {
    const net = WIFI_NETWORKS.find((n) => n.name === name) || { name, secure: true, bars: 2 };
    return {
      type: "network",
      label: net.name,
      net,
      connected: name === prefs.wifiNetwork && !wifiConnecting,
      connecting: name === wifiConnecting,
      pick: () => connectNetwork(name, false),
      info: () => {
        stNetworkInfo = name;
        stPush("wifiinfo");
      }
    };
  }

  function connectNetwork(name, fromInfo) {
    if (!name || name === prefs.wifiNetwork || wifiConnecting) return;
    haptic(6);
    wifiConnecting = name;
    refreshSettingsUI();
    setTimeout(() => {
      wifiConnecting = "";
      prefs.wifiNetwork = name;
      if (!prefs.knownNetworks.includes(name)) prefs.knownNetworks.push(name);
      savePrefs();
      showHud("wifi", `Conectado a ${name}`, "#0a84ff");
      renderSystemUI();
      if (fromInfo) stPop();
    }, 1100);
  }

  function forgetNetwork(name) {
    stConfirm(`¿Olvidar la red “${name}”?`, "Tu iPhone ya no se conectará automáticamente a esta red Wi‑Fi.", "Olvidar", () => {
      prefs.knownNetworks = prefs.knownNetworks.filter((n) => n !== name);
      if (prefs.wifiNetwork === name) prefs.wifiNetwork = "";
      savePrefs();
      showHud("wifi", "Red olvidada", "#8e8e93");
      renderSystemUI();
      stPop();
    });
  }

  function resetAllSettings() {
    Object.assign(prefs, {
      notifBanners: true,
      notifSound: true,
      notifPreviews: true,
      haptics: true,
      clock24: false,
      nightShift: false,
      lowPower: false,
      reduceMotion: false,
      reduceTransparency: false,
      ccInApps: true,
      autoLock: 0,
      wallpaper: "default",
      deviceName: "iPhone de SaveTikiTo",
      wifiNetwork: "Casa_5G",
      knownNetworks: ["Casa_5G", "Oficina"],
      wifiAuto: {},
      roaming: false,
      btDevices: { airpods: true, watch: false },
      settingsLight: false,
      notifSoundId: "default"
    });
    Object.assign(sys, { airplane: false, wifi: true, cellular: true, bluetooth: true, vpn: false, hotspot: false, airdrop: "contacts", silent: false, focus: null });
    savePrefs();
    setBrightness(0.85);
    setVolume(0.5, false);
    applyPrefs();
    renderSystemUI();
    showHud("reset", "Ajustes restablecidos", "#ffffff");
  }

  function stIcon(icon, color, plain) {
    const span = document.createElement("span");
    span.className = "st-ic";
    if (plain) {
      span.style.background = "transparent";
      span.style.color = "#0a84ff";
    } else {
      span.style.setProperty("--ic", color || "#8e8e93");
    }
    span.innerHTML = (ST_IC[icon] || "").replace(/width="\d+" height="\d+"/, "");
    return span;
  }

  function stSwitch(on, onToggle) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "st-switch" + (on ? " on" : "");
    b.setAttribute("role", "switch");
    b.setAttribute("aria-checked", String(on));
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      const next = !b.classList.contains("on");
      b.classList.toggle("on", next);
      b.setAttribute("aria-checked", String(next));
      haptic(8);
      setTimeout(() => onToggle(next), 120);
    });
    return b;
  }

  function buildStRow(r) {
    const row = document.createElement(r.type === "link" || r.type === "action" || r.type === "choice" ? "button" : "div");
    if (row.tagName === "BUTTON") row.type = "button";
    row.className = "st-row" + (r.bold ? " bold" : "");
    if (r.icon) {
      row.classList.add("has-icon");
      row.appendChild(stIcon(r.icon, r.color, r.plainIcon));
    }
    const label = document.createElement("span");
    label.className = "st-label";
    label.textContent = r.label || "";
    if (r.sub) {
      const sm = document.createElement("small");
      sm.textContent = r.sub;
      label.appendChild(sm);
    }
    row.appendChild(label);

    if (r.type === "switch") {
      row.appendChild(stSwitch(Boolean(r.get()), r.set));
      row.addEventListener("click", () => row.querySelector(".st-switch").click());
      row.classList.add("tappable");
    } else if (r.type === "link") {
      row.classList.add("tappable");
      if (r.value) {
        const v = document.createElement("span");
        v.className = "st-value";
        v.textContent = r.value();
        row.appendChild(v);
      }
      if (r.badge && r.badge() > 0) {
        const bd = document.createElement("span");
        bd.className = "st-badge";
        bd.textContent = String(r.badge());
        row.appendChild(bd);
      }
      row.insertAdjacentHTML("beforeend", CHEV);
      row.addEventListener("click", () => stPush(r.page));
    } else if (r.type === "info") {
      const v = document.createElement("span");
      v.className = "st-value";
      v.textContent = r.value();
      row.appendChild(v);
    } else if (r.type === "action") {
      row.classList.add("tappable");
      if (r.destructive) row.classList.add("destructive");
      if (r.accent) row.classList.add("accent");
      if (r.value) {
        const v = document.createElement("span");
        v.className = "st-value";
        v.textContent = r.value();
        row.appendChild(v);
      }
      row.addEventListener("click", () => {
        haptic(6);
        r.run();
      });
    } else if (r.type === "choice") {
      row.classList.add("tappable");
      if (r.del) {
        const dl = document.createElement("span");
        dl.className = "st-del";
        dl.setAttribute("role", "button");
        dl.setAttribute("aria-label", "Eliminar");
        dl.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M5 12h14"/></svg>';
        dl.addEventListener("click", (e) => {
          e.stopPropagation();
          r.del();
        });
        row.insertBefore(dl, row.firstChild);
      }
      if (r.selected()) {
        const c = document.createElement("span");
        c.className = "st-check";
        c.innerHTML = ST_CHECK;
        row.appendChild(c);
      }
      row.addEventListener("click", () => {
        haptic(6);
        r.pick();
        refreshSettingsUI();
      });
    } else if (r.type === "input") {
      const inp = document.createElement("input");
      inp.className = "st-input";
      inp.value = r.get();
      inp.maxLength = 30;
      inp.addEventListener("change", () => r.set(inp.value));
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") inp.blur();
      });
      row.appendChild(inp);
    }
    return row;
  }

  function wifiBarsSvg(bars) {
    const op = (i) => (i <= bars ? "1" : "0.28");
    return `<svg width="17" height="13" viewBox="0 0 24 18" fill="currentColor"><path opacity="${op(3)}" d="M12 .8C7.8.8 4 2.4 1 5.2l1.6 1.7C5.1 4.6 8.4 3.2 12 3.2s6.9 1.4 9.4 3.7L23 5.2C20 2.4 16.2.8 12 .8z"/><path opacity="${op(2)}" d="M12 5.6c-2.9 0-5.6 1.2-7.6 3.1L6 10.4C7.6 8.9 9.7 8 12 8s4.4.9 6 2.4l1.6-1.7c-2-1.9-4.7-3.1-7.6-3.1z"/><path opacity="${op(1)}" d="M12 12.8c-1 0-2 .4-2.6 1.1L12 16.6l2.6-2.7c-.6-.7-1.6-1.1-2.6-1.1z"/></svg>`;
  }

  function buildSpecialRow(r) {
    if (r.type === "swcard") return buildSwCard();
    if (r.type === "lgpreview") return buildLgPreview();
    if (r.type === "header") {
      const d = document.createElement("div");
      d.className = "st-header-card";
      const ic = document.createElement("span");
      ic.className = "st-header-icon";
      ic.style.background = r.color || "#8e8e93";
      ic.innerHTML = (ST_IC[r.icon] || "").replace(/width="\d+" height="\d+"/, "");
      const t = document.createElement("div");
      t.className = "st-header-title";
      t.textContent = r.title;
      const p = document.createElement("p");
      p.className = "st-header-desc";
      p.textContent = r.desc + " ";
      if (r.more) {
        const a = document.createElement("span");
        a.className = "st-header-more";
        a.textContent = r.more;
        a.addEventListener("click", () => showHud("info", "Ayuda de la demo", "#0a84ff"));
        p.appendChild(a);
      }
      d.appendChild(ic);
      d.appendChild(t);
      d.appendChild(p);
      return d;
    }
    if (r.type === "network") {
      const row = document.createElement("div");
      row.className = "st-row st-net-row tappable";
      const chk = document.createElement("span");
      chk.className = "st-net-check";
      if (r.connecting) chk.innerHTML = '<span class="st-spinner"></span>';
      else if (r.connected) chk.innerHTML = ST_CHECK;
      const name = document.createElement("span");
      name.className = "st-label";
      name.textContent = r.label;
      if (r.connected && !navigator.onLine) {
        const sm = document.createElement("small");
        sm.textContent = "Sin conexión a Internet";
        name.appendChild(sm);
      }
      row.appendChild(chk);
      row.appendChild(name);
      if (r.net.secure) {
        const lock = document.createElement("span");
        lock.className = "st-net-ic";
        lock.innerHTML = ST_LOCK;
        row.appendChild(lock);
      }
      const bars = document.createElement("span");
      bars.className = "st-net-ic";
      bars.innerHTML = wifiBarsSvg(r.net.bars || 2);
      row.appendChild(bars);
      const info = document.createElement("button");
      info.type = "button";
      info.className = "st-net-info";
      info.setAttribute("aria-label", "Información de la red");
      info.innerHTML = ST_INFO;
      info.addEventListener("click", (e) => {
        e.stopPropagation();
        r.info();
      });
      row.appendChild(info);
      row.addEventListener("click", () => r.pick());
      return row;
    }
    if (r.type === "profile") {
      const d = document.createElement("div");
      d.className = "st-profile";
      const av = document.createElement("span");
      av.className = "st-avatar";
      av.textContent = ((prefs.accountName || prefs.deviceName).trim()[0] || "S").toUpperCase();
      const tx = document.createElement("div");
      const n = document.createElement("div");
      n.className = "st-profile-name";
      n.textContent = prefs.accountName || prefs.deviceName;
      const sub = document.createElement("div");
      sub.className = "st-profile-sub";
      sub.textContent = prefs.accountEmail || "Cuenta de la demo, iCloud y más";
      tx.appendChild(n);
      tx.appendChild(sub);
      d.appendChild(av);
      d.appendChild(tx);
      return d;
    }
    if (r.type === "slider") {
      const wrap = document.createElement("div");
      wrap.className = "st-slider-row";
      wrap.appendChild(stIcon(r.left, "transparent", true)).style.transform = "scale(0.75)";
      const range = document.createElement("div");
      range.className = "st-range";
      range.style.setProperty("--rv", (r.get() * 100).toFixed(1) + "%");
      range.innerHTML = "<i></i><b></b>";
      let active = false;
      const apply = (x) => {
        const rc = range.getBoundingClientRect();
        const v = Math.max(0, Math.min(1, (x - rc.left) / rc.width));
        range.style.setProperty("--rv", (v * 100).toFixed(1) + "%");
        r.set(v);
      };
      range.addEventListener("pointerdown", (e) => {
        active = true;
        range.classList.add("dragging");
        if (range.setPointerCapture) range.setPointerCapture(e.pointerId);
        apply(e.clientX);
      });
      range.addEventListener("pointermove", (e) => {
        if (active) apply(e.clientX);
      });
      const end = () => {
        active = false;
        range.classList.remove("dragging");
      };
      range.addEventListener("pointerup", end);
      range.addEventListener("pointercancel", end);
      wrap.appendChild(range);
      wrap.appendChild(stIcon(r.right, "transparent", true));
      return wrap;
    }
    if (r.type === "appearance") {
      const d = document.createElement("div");
      d.className = "st-appearance";
      [
        ["light", "Claro", true],
        ["dark", "Oscuro", false]
      ].forEach(([cls, name, isLight]) => {
        const o = document.createElement("button");
        o.type = "button";
        o.className = "st-appear-opt" + (prefs.settingsLight === isLight ? " active" : "");
        o.innerHTML = `<span class="st-appear-mock ${cls}"></span><span></span><span class="st-radio"></span>`;
        o.children[1].textContent = name;
        o.addEventListener("click", () => {
          haptic(8);
          setPref("settingsLight", isLight);
          applyThemeMode(isLight ? "light" : "dark");
          persistSettings({ themeMode: isLight ? "light" : "dark" });
          refreshSettingsUI();
        });
        d.appendChild(o);
      });
      return d;
    }
    if (r.type === "wallpapers") {
      const g = document.createElement("div");
      g.className = "st-wallpapers";
      Object.keys(WALLPAPERS).filter((k) => !WALLPAPERS[k].min27 || iosAtLeast(27, 0)).forEach((k) => {
        const w = document.createElement("button");
        w.type = "button";
        w.className = "st-wall" + (prefs.wallpaper === k ? " active" : "");
        w.style.background = WALLPAPERS[k].css || "radial-gradient(ellipse 110% 34% at 50% 0%, #ded0db 0%, #b7a4b9 38%, rgba(25, 22, 42, 0.1) 82%), radial-gradient(ellipse 115% 32% at 50% 100%, #e7f4fb 0%, #86bbd4 36%, #1f4f6d 68%, rgba(7, 9, 18, 0) 100%), linear-gradient(180deg, #2b2438 0%, #070812 36%, #050711 68%, #102a3c 100%)";
        const s = document.createElement("span");
        s.textContent = WALLPAPERS[k].name;
        w.appendChild(s);
        w.addEventListener("click", () => {
          haptic(8);
          setPref("wallpaper", k);
          showHud("photo", `Fondo: ${WALLPAPERS[k].name}`, "#5ac8fa");
          refreshSettingsUI();
        });
        g.appendChild(w);
      });
      return g;
    }
    if (r.type === "battery") {
      const d = document.createElement("div");
      d.className = "st-battery-hero";
      const pct = Math.round(sys.battery.level * 100);
      const big = document.createElement("div");
      big.className = "st-battery-big";
      big.textContent = pct + "%";
      const bar = document.createElement("div");
      bar.className = "st-battery-bar" + (prefs.lowPower ? " lowpower" : "") + (pct <= 20 ? " low" : "");
      bar.style.setProperty("--lvl", pct + "%");
      bar.innerHTML = "<i></i>";
      d.appendChild(big);
      d.appendChild(bar);
      const st2 = document.createElement("div");
      st2.className = "st-profile-sub";
      st2.style.whiteSpace = "nowrap";
      st2.textContent = sys.battery.charging ? "Cargando ⚡" : "";
      d.appendChild(st2);
      return d;
    }
    return null;
  }

  function buildSearchResults(pages) {
    const q = stSearch.toLowerCase();
    const frag = document.createElement("div");
    const found = [];
    Object.keys(pages).forEach((pid) => {
      if (pid === "root") return;
      const page = pages[pid];
      if (page.title.toLowerCase().includes(q)) found.push({ label: page.title, page: pid, sub: "" });
      page.sections.forEach((sec) => {
        if (!sec) return;
        sec.rows.forEach((r) => {
          if (r.label && r.label.toLowerCase().includes(q) && r.label !== page.title) {
            found.push({ label: r.label, page: pid, sub: page.title });
          }
        });
      });
    });
    if (!found.length) {
      const e = document.createElement("div");
      e.className = "st-empty-search";
      e.textContent = "Sin resultados";
      frag.appendChild(e);
      return frag;
    }
    const sec = document.createElement("div");
    sec.className = "st-section";
    const grp = document.createElement("div");
    grp.className = "st-group";
    found.slice(0, 12).forEach((f) => grp.appendChild(buildStRow({ type: "link", label: f.label, sub: f.sub, page: f.page })));
    sec.appendChild(grp);
    frag.appendChild(sec);
    return frag;
  }

  function renderStPage(pid, pageEl) {
    const pages = getSettingsPages();
    const page = pages[pid];
    if (!page) return;
    const prevScroll = pageEl.querySelector(".st-scroll") ? pageEl.querySelector(".st-scroll").scrollTop : 0;
    const focused = document.activeElement && pageEl.contains(document.activeElement) ? document.activeElement : null;
    if (focused && (focused.tagName === "INPUT")) return;
    pageEl.innerHTML = "";
    pageEl.classList.toggle("sub", !page.root);
    pageEl.classList.toggle("root27", Boolean(page.root) && iosAtLeast(27, 0));
    if (page.root && iosAtLeast(27, 0)) {
      const top27 = document.createElement("div");
      top27.className = "st-topbar root27";
      const t27 = document.createElement("span");
      t27.className = "st-small-title";
      t27.textContent = page.title;
      top27.appendChild(t27);
      pageEl.appendChild(top27);
    }
    if (!page.root) {
      const top = document.createElement("div");
      top.className = "st-topbar";
      const back = document.createElement("button");
      back.type = "button";
      back.className = "st-back lg-glass";
      back.setAttribute("aria-label", "Atrás");
      back.innerHTML = BACK_CHEV;
      back.addEventListener("click", stPop);
      const t = document.createElement("span");
      t.className = "st-small-title";
      t.textContent = page.title;
      top.appendChild(back);
      top.appendChild(t);
      pageEl.appendChild(top);
    }
    const scroll = document.createElement("div");
    scroll.className = "st-scroll";
    if (page.root) {
      const h = document.createElement("h1");
      h.className = "st-large-title";
      h.textContent = page.title;
      if (!iosAtLeast(27, 0)) scroll.appendChild(h);
      const sb = document.createElement("label");
      sb.className = "st-search";
      sb.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/></svg><input type="text" placeholder="Buscar" autocomplete="off">';
      const inp = sb.querySelector("input");
      inp.value = stSearch;
      inp.addEventListener("input", () => {
        stSearch = inp.value.trim();
        const old = scroll.querySelector(".st-body");
        const body = document.createElement("div");
        body.className = "st-body";
        if (stSearch) body.appendChild(buildSearchResults(getSettingsPages()));
        else buildStSections(page, body);
        old.replaceWith(body);
      });
      if (iosAtLeast(27, 0)) {
        sb.classList.add("bottom");
        sb.insertAdjacentHTML("beforeend", '<svg width="16" height="20" viewBox="0 0 16 22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="1" width="6" height="12" rx="3"/><path d="M2 10.5a6 6 0 0 0 12 0M8 16.5V20"/></svg>');
        pageEl.appendChild(sb);
      } else scroll.appendChild(sb);
    }
    const body = document.createElement("div");
    body.className = "st-body";
    if (page.root && stSearch) body.appendChild(buildSearchResults(pages));
    else buildStSections(page, body);
    scroll.appendChild(body);
    pageEl.appendChild(scroll);
    scroll.scrollTop = prevScroll;
  }

  function buildStSections(page, body) {
    page.sections.forEach((sec) => {
      if (!sec) return;
      const s = document.createElement("div");
      s.className = "st-section";
      if (sec.header) {
        const h = document.createElement("div");
        h.className = "st-section-header";
        h.textContent = sec.header;
        s.appendChild(h);
      }
      const g = document.createElement("div");
      g.className = "st-group";
      sec.rows.forEach((r) => {
        const special = buildSpecialRow(r);
        g.appendChild(special || buildStRow(r));
      });
      s.appendChild(g);
      if (sec.footer || sec.footerHtml) {
        const f = document.createElement("div");
        f.className = "st-section-footer";
        if (sec.footerHtml) f.innerHTML = sec.footerHtml;
        else f.textContent = sec.footer;
        s.appendChild(f);
      }
      body.appendChild(s);
    });
  }

  function stPush(pid) {
    const host = $("stStack");
    const cur = host.lastElementChild;
    const el = document.createElement("div");
    el.className = "st-page enter";
    el.dataset.pid = pid;
    renderStPage(pid, el);
    host.appendChild(el);
    stStack.push(pid);
    void el.offsetWidth;
    el.classList.remove("enter");
    if (cur) cur.classList.add("behind");
  }

  function stPop() {
    const host = $("stStack");
    if (stStack.length <= 1) return;
    const cur = host.lastElementChild;
    const prev = cur.previousElementSibling;
    stStack.pop();
    cur.classList.add("leave");
    if (prev) {
      renderStPage(prev.dataset.pid, prev);
      prev.classList.remove("behind");
    }
    setTimeout(() => cur.remove(), 430);
  }

  function resetSettingsStack() {
    const host = $("stStack");
    host.innerHTML = "";
    stStack = [];
    stSearch = "";
    const el = document.createElement("div");
    el.className = "st-page";
    el.dataset.pid = "root";
    renderStPage("root", el);
    host.appendChild(el);
    stStack.push("root");
  }

  function refreshSettingsUI() {
    if (utilOpenName !== "settings") return;
    const host = $("stStack");
    const cur = host.lastElementChild;
    if (!cur || cur.querySelector(".st-range.dragging")) return;
    renderStPage(cur.dataset.pid, cur);
  }

  function bindStEdgeSwipe() {
    const host = $("stStack");
    let sx = null;
    let cur = null;
    let prev = null;
    host.addEventListener("pointerdown", (e) => {
      if (stStack.length <= 1) return;
      const r = host.getBoundingClientRect();
      if (e.clientX - r.left > 24) return;
      sx = e.clientX;
      cur = host.lastElementChild;
      prev = cur.previousElementSibling;
      cur.style.transition = "none";
      if (prev) prev.style.transition = "none";
      if (host.setPointerCapture) host.setPointerCapture(e.pointerId);
    });
    host.addEventListener("pointermove", (e) => {
      if (sx === null) return;
      const dx = Math.max(0, e.clientX - sx);
      const w = host.clientWidth;
      cur.style.transform = `translateX(${dx}px)`;
      if (prev) prev.style.transform = `translateX(${-28 + (dx / w) * 28}%)`;
    });
    const end = (e) => {
      if (sx === null) return;
      const dx = Math.max(0, e.clientX - sx);
      sx = null;
      cur.style.transition = "";
      cur.style.transform = "";
      if (prev) {
        prev.style.transition = "";
        prev.style.transform = "";
      }
      if (dx > host.clientWidth * 0.33) stPop();
    };
    host.addEventListener("pointerup", end);
    host.addEventListener("pointercancel", end);
  }

  function initSettingsApp() {
    loadPrefs();
    applyPrefs();
    $("openSettingsAppBtn").addEventListener("click", () => {
      resetSettingsStack();
      openUtilApp("settings", $("openSettingsAppBtn").querySelector(".ios-icon"));
    });
    $("stAlertCancel").addEventListener("click", stCloseAlert);
    $("stAlertOk").addEventListener("click", () => {
      const fn = stAlertOk;
      stCloseAlert();
      if (fn) fn();
    });
    bindStEdgeSwipe();
    const phone = document.querySelector(".iphone-14-pro-max");
    ["pointerdown", "pointermove", "keydown", "wheel"].forEach((ev) => phone.addEventListener(ev, markActivity, { passive: true }));
    setInterval(checkAutoLock, 1000);
    setInterval(swTick, 1000);
  }

  function initSystemFeatures() {
    [$("kodaVideoElement"), $("kodaAudioElement")].forEach((m) => {
      m.addEventListener("pause", () => {
        if (!state.playerIsPlaying) return;
        state.playerIsPlaying = false;
        syncPlayerButtonsUI();
      });
      m.addEventListener("play", () => {
        if (state.playerIsPlaying) return;
        state.playerIsPlaying = true;
        syncPlayerButtonsUI();
      });
    });
    const fb = $("ccFocusBtn");
    const ai = document.createElement("span");
    ai.className = "cc-focus-active-icon";
    fb.insertBefore(ai, fb.firstChild);

    try {
      const b = parseFloat(localStorage.getItem("savetikito_demo_brightness"));
      if (b > 0) sys.brightness = b;
    } catch (_) {}
    setBrightness(sys.brightness);
    setVolume(sys.volume, false);

    document.addEventListener(
      "play",
      (e) => {
        const t = e.target;
        if (t && t.id !== "camVideo") t.volume = sys.volume;
        if (t !== ccAudio && !ccAudio.paused) ccAudio.pause();
      },
      true
    );
    document.addEventListener("pointerdown", ensureAudio, { once: true });
    window.addEventListener("online", renderSystemUI);
    window.addEventListener("offline", renderSystemUI);
    document.addEventListener("fullscreenchange", () => {
      sys.mirroring = Boolean(document.fullscreenElement);
      renderSystemUI();
    });

    $("ccMediaPlay").addEventListener("click", (e) => {
      e.stopPropagation();
      mediaTogglePlay();
    });
    $("ccMediaPrev").addEventListener("click", (e) => {
      e.stopPropagation();
      mediaSkip(-1);
    });
    $("ccMediaNext").addEventListener("click", (e) => {
      e.stopPropagation();
      mediaSkip(1);
    });
    $("mbPlay").addEventListener("click", (e) => {
      e.stopPropagation();
      mediaTogglePlay();
    });
    $("mbPrev").addEventListener("click", (e) => {
      e.stopPropagation();
      mediaSkip(-1);
    });
    $("mbNext").addEventListener("click", (e) => {
      e.stopPropagation();
      mediaSkip(1);
    });
    $("ccAirplayBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      mediaAirplay();
    });
    $("mbAirplayBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      mediaAirplay();
    });
    bindBarDrag($("mbProgress"), (v) => {
      const src = nowPlayingSource();
      if (src && src.el && src.el.duration && isFinite(src.el.duration)) {
        src.el.currentTime = src.el.duration * v;
        renderNowPlaying();
      }
    });
    bindBarDrag($("mbVolBar"), (v) => setVolume(v, false));

    document.querySelectorAll("#ccFocusMenu .cc-focus-opt").forEach((o) => {
      o.addEventListener("click", (e) => {
        e.stopPropagation();
        const mode = o.dataset.focus;
        setFocusMode(sys.focus === mode ? null : mode);
        setTimeout(() => closeFocusMenu(false), 160);
      });
    });

    document.querySelectorAll("#controlCenter .cc-page").forEach((p) => {
      p.style.cursor = "pointer";
      p.addEventListener("click", (e) => {
        e.stopPropagation();
        const page = p.dataset.page;
        if (expandedModule) collapseAllModules(true);
        if (page === "media") expandMediaModule();
        else if (page === "net") expandNetModule();
      });
    });

    $("ncClearBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      clearAllNotifications();
    });
    $("ncTorchBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      setSysKey("flashlight", !sys.flashlight);
      $("ncTorchBtn").classList.toggle("on", sys.flashlight);
    });
    $("ncCameraBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      animateOverlay($("notifCenter"), false);
      setTimeout(() => openUtilApp("camera", $("ncCameraBtn")), 120);
    });
    bindBannerSwipe();

    $("calcKeys").addEventListener("click", (e) => {
      const b = e.target.closest(".ck");
      if (b) calcPress(b.dataset.k);
    });
    document.addEventListener("keydown", (e) => {
      if (utilOpenName !== "calculator") return;
      const map = { Enter: "=", "=": "=", Escape: null, Backspace: "ac", "%": "pct" };
      let k = e.key;
      if (k in map) k = map[k];
      if (k && /^[0-9.+\-*/=]$|^ac$|^pct$/.test(k)) {
        e.preventDefault();
        calcPress(k);
      }
    });

    document.querySelectorAll("#timerPresets button").forEach((b) => {
      b.addEventListener("click", () => timerSetTotal(Number(b.dataset.min) * 60000));
    });
    $("timerMinus").addEventListener("click", () => timerSetTotal(timer.totalMs - 60000));
    $("timerPlus").addEventListener("click", () => timerSetTotal(timer.totalMs + 60000));
    $("timerStart").addEventListener("click", timerStartPause);
    $("timerCancel").addEventListener("click", timerCancel);

    $("camShutter").addEventListener("click", takePhoto);
    $("camFlip").addEventListener("click", () => {
      camFacing = camFacing === "environment" ? "user" : "environment";
      startCamera();
    });
    document.querySelectorAll("[data-cam-mode]").forEach((b) => {
      b.addEventListener("click", () => setCamMode(b.dataset.camMode));
    });
    $("camQrResult").addEventListener("click", handleQrResult);

    bindPowerSlider();
    bindHardwareButtons();
    initBattery();
    seedNotifications();
    updateClock();
    setInterval(updateClock, 15000);
    setInterval(() => {
      if ($("controlCenter").classList.contains("open")) renderNowPlaying();
      if (timer.running && utilOpenName !== "timer") renderTimer();
    }, 400);
    renderSystemUI();
    renderNowPlaying();
    renderTimer();
  }

  document.addEventListener("DOMContentLoaded", () => {
    hydrateAllGlyphs();
    bindLandingEvents();
    bindPhoneAppEvents();
    startAnimationLoop();
    loadInitialSettings();
    refreshHistoryStrip();
    refreshFavoriteAccountsStrip();
    applyLibraryFilterAndRender();
    updateDynamicIslandUI("SaveTikiTo_HD.mp4", 21.23, false);
    initSystemFeatures();
    initSettingsApp();
    renderSystemUI();
  });

  window.iOSBridge = {
    $,
    state,
    sys,
    prefs,
    openUtilApp,
    closeUtilApp,
    registerUtil,
    currentUtil: () => utilOpenName,
    showHud,
    haptic,
    playTones,
    audioCtx: () => {
      ensureAudio();
      return audioCtx;
    },
    pushSystemNotification,
    registerNcIcon: (key, html) => {
      NC_APP_ICONS[key] = html;
    },
    registerMediaSource,
    renderNowPlaying,
    pauseCoreMedia,
    setVolume,
    formatClock,
    formatDurationSec,
    formatBytes,
    relativeTime,
    setSysKey,
    isNetworkAllowed,
    setSystemOverlay,
    isSystemOverlayOpen,
    openSaveTikiToFromHome,
    exitToIosHomeScreen,
    selectNavigationTab,
    startResolveLink,
    applyLibraryFilterAndRender,
    relRect,
    onPrefs: (fn) => prefsListeners.push(fn),
    setPref,
    stopCamera,
    markActivity,
    setScreenOff,
    isScreenOff: () => sys.screenOff,
    renderTimer,
    iosAtLeast,
    setHooks: (o) => Object.assign(hooks, o),
    savePrefs,
    applyPrefs,
    idb,
    swPending: swPendingCount,
    playNotifSound
  };
})();
