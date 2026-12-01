(function () {
  "use strict";

  const B = window.iOSBridge;
  if (!B) return;

  const $ = (id) => document.getElementById(id);
  const S = B.sys;
  const P = B.prefs;
  const ST = B.state;
  const API = {};
  const ticks = [];

  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach((k) => {
        const v = props[k];
        if (v === null || v === undefined || v === false) return;
        if (k === "class") el.className = v;
        else if (k === "text") el.textContent = v;
        else if (k === "html") el.innerHTML = v;
        else if (k === "style") el.style.cssText = v;
        else if (k === "value") el.value = v;
        else if (k === "dataset") Object.assign(el.dataset, v);
        else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2).toLowerCase(), v);
        else el.setAttribute(k, v === true ? "" : String(v));
      });
    }
    kids.flat(4).forEach((c) => {
      if (c === null || c === undefined || c === false) return;
      el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
    });
    return el;
  }

  const store = {
    get(key, def) {
      try {
        const raw = localStorage.getItem("ios_" + key);
        return raw ? JSON.parse(raw) : def;
      } catch (_) {
        return def;
      }
    },
    set(key, val) {
      try {
        localStorage.setItem("ios_" + key, JSON.stringify(val));
      } catch (_) {}
    }
  };

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const digits = (s) => String(s || "").replace(/\D/g, "");
  const dayKey = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (k) => {
    const [y, m, d] = String(k).split("-").map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
  };
  const hhmm = (d) => `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  const timeText = (d) => B.formatClock(d);
  const isSameDay = (a, b) => dayKey(a) === dayKey(b);
  const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

  function fmtShortDate(ts) {
    const d = new Date(ts);
    const now = new Date();
    if (isSameDay(d, now)) return timeText(d);
    const y = new Date(now);
    y.setDate(now.getDate() - 1);
    if (isSameDay(d, y)) return "Ayer";
    if (now - d < 6 * 86400000) return cap(d.toLocaleDateString("es-MX", { weekday: "long" }));
    return d.toLocaleDateString("es-MX", { day: "numeric", month: "numeric", year: "2-digit" });
  }

  function fmtDuration(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    const hh = Math.floor(sec / 3600);
    const mm = Math.floor((sec % 3600) / 60);
    const ss = sec % 60;
    return hh ? `${hh}:${pad2(mm)}:${pad2(ss)}` : `${mm}:${pad2(ss)}`;
  }

  function fetchTimeout(url, ms, opts) {
    if (!B.isNetworkAllowed()) return Promise.reject(new Error("offline"));
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), ms || 10000);
    return fetch(url, Object.assign({ signal: ctrl.signal, referrerPolicy: "no-referrer" }, opts || {})).finally(() => clearTimeout(t));
  }

  function jsonp(url, timeout) {
    return new Promise((resolve, reject) => {
      if (!B.isNetworkAllowed()) {
        reject(new Error("offline"));
        return;
      }
      const cb = "__iosjp_" + uid().replace(/\W/g, "");
      const s = document.createElement("script");
      const timer = setTimeout(() => {
        cleanup();
        reject(new Error("timeout"));
      }, timeout || 10000);
      function cleanup() {
        clearTimeout(timer);
        try {
          delete window[cb];
        } catch (_) {
          window[cb] = undefined;
        }
        s.remove();
      }
      window[cb] = (data) => {
        cleanup();
        resolve(data);
      };
      s.src = url + (url.includes("?") ? "&" : "?") + "callback=" + cb;
      s.onerror = () => {
        cleanup();
        reject(new Error("network"));
      };
      document.head.appendChild(s);
    });
  }

  function netErrorText(err) {
    if (!B.isNetworkAllowed() || (err && err.message === "offline")) return S.airplane ? "El Modo avión está activado." : "No estás conectado a Internet.";
    return "No se pudo conectar. Inténtalo de nuevo.";
  }

  const IC = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4.5L7.5 12l7.5 7.5"/></svg>',
    fwd: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4.5l7.5 7.5L9 19.5"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 5.5l6.5 6.5-6.5 6.5"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9l7 7 7-7"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M5 12h14"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="10.8" cy="10.8" r="6.6"/><path d="M15.8 15.8L20.5 20.5"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.6 12.6l4.9 4.9L19.4 7.1"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 6.5h15M9.5 6.5V4.6h5v1.9M6.5 6.5l.9 13a1.6 1.6 0 0 0 1.6 1.5h6a1.6 1.6 0 0 0 1.6-1.5l.9-13M10 10.5v6.5M14 10.5v6.5"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5v11M8 7.2l4-3.8 4 3.8"/><path d="M8.5 10.5H6.8A1.8 1.8 0 0 0 5 12.3v6.9A1.8 1.8 0 0 0 6.8 21h10.4a1.8 1.8 0 0 0 1.8-1.8v-6.9a1.8 1.8 0 0 0-1.8-1.8h-1.7"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5.5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="18.5" cy="12" r="1.9"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20.2l-1.2-1.1C6.2 15 3.4 12.4 3.4 9.2A4.6 4.6 0 0 1 8 4.6c1.6 0 3.1.8 4 2 .9-1.2 2.4-2 4-2a4.6 4.6 0 0 1 4.6 4.6c0 3.2-2.8 5.8-7.4 9.9z"/></svg>',
    heartFill: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 20.2l-1.2-1.1C6.2 15 3.4 12.4 3.4 9.2A4.6 4.6 0 0 1 8 4.6c1.6 0 3.1.8 4 2 .9-1.2 2.4-2 4-2a4.6 4.6 0 0 1 4.6 4.6c0 3.2-2.8 5.8-7.4 9.9z"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.2-4.1 5.8-.8z"/></svg>',
    starFill: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.2-4.1 5.8-.8z"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.7v14.6c0 .8.9 1.3 1.6.9l11.8-7.3a1 1 0 0 0 0-1.8L8.6 3.8C7.9 3.4 7 3.9 7 4.7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="5.5" y="4" width="4.6" height="16" rx="1.4"/><rect x="13.9" y="4" width="4.6" height="16" rx="1.4"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11.5 6v12L3 12zM21 6v12l-8.5-6z"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.5 6v12L21 12zM3 6v12l8.5-6z"/></svg>',
    back15: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><polyline points="4.2 3.6 4.4 7.2 8 7"/><text x="12" y="15.5" font-size="7.5" font-weight="700" text-anchor="middle" fill="currentColor" stroke="none" font-family="-apple-system,sans-serif">15</text></svg>',
    fwd30: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><polyline points="19.8 3.6 19.6 7.2 16 7"/><text x="12" y="15.5" font-size="7.5" font-weight="700" text-anchor="middle" fill="currentColor" stroke="none" font-family="-apple-system,sans-serif">30</text></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 10.8a15.3 15.3 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1.1-.2 1.2.4 2.5.6 3.8.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.7 21 3 13.3 3 3.7c0-.6.4-1 1-1h3.4c.6 0 1 .4 1 1 0 1.3.2 2.6.6 3.8.1.4 0 .8-.2 1.1l-2.2 2.2z"/></svg>',
    phoneDown: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 9c-2.4 0-4.6.5-6.7 1.4-.6.3-1 .9-1 1.6v2.4c0 .7.6 1.2 1.3 1.1l2.9-.5c.6-.1 1-.6 1-1.2v-1.7c1.6-.4 3.4-.4 5 0v1.7c0 .6.4 1.1 1 1.2l2.9.5c.7.1 1.3-.4 1.3-1.1V12c0-.7-.4-1.3-1-1.6C16.6 9.5 14.4 9 12 9z"/></svg>',
    video: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="2.5" y="6.5" width="13.5" height="11" rx="2.8"/><path d="M16.8 10.2l4.2-2.7c.6-.4 1.5.1 1.5.8v7.4c0 .7-.9 1.2-1.5.8l-4.2-2.7z"/></svg>',
    videoOff: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="2.5" y="6.5" width="13.5" height="11" rx="2.8" opacity=".55"/><path d="M16.8 10.2l4.2-2.7c.6-.4 1.5.1 1.5.8v7.4c0 .7-.9 1.2-1.5.8l-4.2-2.7z" opacity=".55"/><path d="M3 3.5l18 17" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    message: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 4C6.8 4 2.8 7.4 2.8 11.7c0 2.3 1.2 4.4 3.2 5.8-.2 1.1-.8 2.2-1.5 2.9 1.6-.1 3.3-.7 4.4-1.4 1 .3 2 .4 3.1.4 5.2 0 9.2-3.4 9.2-7.7S17.2 4 12 4z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="5.5" width="18" height="13" rx="2.4"/><path d="M3.6 7l8.4 6.2L20.4 7"/></svg>',
    compose: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11.5 4.5H6.3A2.3 2.3 0 0 0 4 6.8v10.9A2.3 2.3 0 0 0 6.3 20h10.9a2.3 2.3 0 0 0 2.3-2.3v-5.2"/><path d="M17.8 3.6a2 2 0 0 1 2.8 2.8L12 15l-3.6.9.9-3.6z"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9.5"/><path d="M12 10.8v6" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="7.6" r="1.3" fill="currentColor" stroke="none"/></svg>',
    person: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8" r="4.4"/><path d="M3.8 20.6c.9-4.3 4.3-6.6 8.2-6.6s7.3 2.3 8.2 6.6z"/></svg>',
    people: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="8.5" r="3.6"/><path d="M2.5 19.5c.7-3.6 3.3-5.5 6.5-5.5s5.8 1.9 6.5 5.5z"/><circle cx="17" cy="9.5" r="2.8"/><path d="M15.6 13.7c3 .1 5.1 1.8 5.9 4.8h-4.7c-.2-1.9-.6-3.4-1.2-4.8z"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="12" cy="12" r="8.8"/><path d="M12 7v5.2l3.2 2"/></svg>',
    keypad: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="6" cy="5" r="1.9"/><circle cx="12" cy="5" r="1.9"/><circle cx="18" cy="5" r="1.9"/><circle cx="6" cy="11" r="1.9"/><circle cx="12" cy="11" r="1.9"/><circle cx="18" cy="11" r="1.9"/><circle cx="6" cy="17" r="1.9"/><circle cx="12" cy="17" r="1.9"/><circle cx="18" cy="17" r="1.9"/><circle cx="12" cy="22" r="1.6"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5v3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    micOff: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="9" y="2.5" width="6" height="12" rx="3" opacity=".55"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5v3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".55"/><path d="M4 3.5l16 17" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    speaker: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.5 9.3h3.6L11.8 5v14l-4.7-4.3H3.5z"/><path d="M15.2 8.8a4.5 4.5 0 0 1 0 6.4M18 6.2a8.2 8.2 0 0 1 0 11.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    speakerLow: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.5 9.3h3.6L11.8 5v14l-4.7-4.3H3.5z"/></svg>',
    flip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10a8 8 0 0 0-14.3-4.3L4 8"/><polyline points="4 3 4 8 9 8"/><path d="M4 14a8 8 0 0 0 14.3 4.3L20 16"/><polyline points="20 21 20 16 15 16"/></svg>',
    location: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.6 3.4L3.9 10.3c-.8.3-.7 1.5.1 1.7l7 1.8 1.8 7c.2.8 1.4.9 1.7.1L21.4 4.2c.3-.6-.3-1.1-.8-.8z"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3.5l8.5 4.5L12 12.5 3.5 8z"/><path d="M3.5 12L12 16.5 20.5 12M3.5 16L12 20.5 20.5 16"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5a7 7 0 0 0-7 7c0 5.2 7 12 7 12s7-6.8 7-12a7 7 0 0 0-7-7zm0 9.6a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2z"/></svg>',
    flag: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 21V4.2c2.6-1.6 5.3-1.6 7.5 0 2.2 1.6 4.6 1.6 6.5.4v9.2c-1.9 1.2-4.3 1.2-6.5-.4-2.2-1.6-4.9-1.6-7.5 0" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    reply: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 6.5L4 12l5.5 5.5"/><path d="M4.5 12h9a6.5 6.5 0 0 1 6.5 6.5V19"/></svg>',
    tray: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 13.5l2.4-7.3A1.8 1.8 0 0 1 8.1 5h7.8a1.8 1.8 0 0 1 1.7 1.2l2.4 7.3V18a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18z"/><path d="M4 13.5h4.5l1.2 2h4.6l1.2-2H20"/></svg>',
    paperplane: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M21 3L10 14M21 3l-6.5 18-4.5-7-7-4.5z"/></svg>',
    arrowUp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5.5M6 11l6-6 6 6"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><polyline points="19.8 3.6 19.6 7.4 15.8 7.2"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9.5 14.5l5-5"/><path d="M11 6.6l1.6-1.6a4.2 4.2 0 0 1 6 6l-1.6 1.6M13 17.4L11.4 19a4.2 4.2 0 0 1-6-6L7 11.4"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 6.5c-2-1.6-4.7-2-8-1.5v13c3.3-.5 6 0 8 1.5 2-1.5 4.7-2 8-1.5V5c-3.3-.5-6-.1-8 1.5zM12 6.5V19.5"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6.5 3.5h11V21L12 16.8 6.5 21z"/></svg>',
    tabs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="7.5" y="7.5" width="12" height="12" rx="2.4"/><path d="M4.5 15V6.9A2.4 2.4 0 0 1 6.9 4.5H15"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11.5L12 4.5l8 7M6.5 10v9.5h11V10"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3.5" y="3.5" width="7.5" height="7.5" rx="2"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="2"/><rect x="3.5" y="13" width="7.5" height="7.5" rx="2"/><rect x="13" y="13" width="7.5" height="7.5" rx="2"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.6" cy="6.5" r="1.2" fill="currentColor"/><circle cx="4.6" cy="12" r="1.2" fill="currentColor"/><circle cx="4.6" cy="17.5" r="1.2" fill="currentColor"/></svg>',
    photo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3.5 17l5-5 3.5 3.5 3-3 5.5 5"/><circle cx="9" cy="9" r="1.6" fill="currentColor"/></svg>',
    album: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3.5" y="6.5" width="14" height="14" rx="2.6"/><path d="M7 3.5h10.9a2.6 2.6 0 0 1 2.6 2.6V17"/></svg>',
    music: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.5 4.2l-9.5 1.8v10.2a3.1 3.1 0 1 0 1.8 2.8V9.4l6.2-1.2v6.6a3.1 3.1 0 1 0 1.8 2.8V4.2z"/></svg>',
    shuffle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7.5h3.4c2 0 3.2 1 4.2 2.6l1.6 2.8c1 1.6 2.2 2.6 4.2 2.6H20M4 16.5h3.4c1.3 0 2.2-.4 3-1.2M13.6 8.7c.8-.8 1.7-1.2 3-1.2H20M17.5 5l2.5 2.5-2.5 2.5M17.5 14l2.5 2.5-2.5 2.5"/></svg>',
    repeat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11.5V10a3 3 0 0 1 3-3h12M16 4l3 3-3 3M20 12.5V14a3 3 0 0 1-3 3H5M8 20l-3-3 3-3"/></svg>',
    radio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="2.2" fill="currentColor"/><path d="M8.2 15.8a5.4 5.4 0 0 1 0-7.6M15.8 8.2a5.4 5.4 0 0 1 0 7.6M5.4 18.6a9.3 9.3 0 0 1 0-13.2M18.6 5.4a9.3 9.3 0 0 1 0 13.2"/></svg>',
    tv: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2.5" y="4.5" width="19" height="13" rx="2.4"/><path d="M8 21h8M12 17.5V21"/></svg>',
    film: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="2.6"/><path d="M7.5 3.5v17M16.5 3.5v17M3.5 8h4M3.5 12h4M3.5 16h4M16.5 8h4M16.5 12h4M16.5 16h4"/></svg>',
    thumbUp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M7 10.5v10H4.5a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1zM7 10.5l4-7.5a2.2 2.2 0 0 1 2.6 2.6L12.8 9.5h5.6a2 2 0 0 1 2 2.4l-1.4 7a2 2 0 0 1-2 1.6H7"/></svg>',
    thumbUpFill: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 10.5v10H4.5a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1zM8.5 20.5V10.4l3.6-6.8a2.2 2.2 0 0 1 4 1.5l-.7 4.4h3a2 2 0 0 1 2 2.4l-1.4 7a2 2 0 0 1-2 1.6z"/></svg>',
    later: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="12" cy="12" r="8.8"/><path d="M12 7v5.2l3.2 2"/></svg>',
    history: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9"/><polyline points="4.3 4.5 4.5 9 9 8.8"/><path d="M12 8v4.3l3 1.8"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7.5 11L12 15.5 16.5 11M5 20h14"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 8h14l-1 12.5H6z"/><path d="M9 10V7a3 3 0 0 1 6 0v3" stroke-linecap="round"/></svg>',
    rocket: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2.8c3.4 2.4 5 6 4.6 10.6L14.8 16H9.2l-1.8-2.6C7 8.8 8.6 5.2 12 2.8z"/><circle cx="12" cy="9.4" r="1.7"/><path d="M9.2 16l-2.2 3.6 3-1M14.8 16l2.2 3.6-3-1" stroke-linecap="round"/></svg>',
    layersApps: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3.5" y="3.5" width="7.5" height="7.5" rx="2"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="2" opacity=".7"/><rect x="3.5" y="13" width="7.5" height="7.5" rx="2" opacity=".7"/><rect x="13" y="13" width="7.5" height="7.5" rx="2" opacity=".45"/></svg>',
    sparkles: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 2.5l1.6 4.6 4.6 1.6-4.6 1.6L10 15l-1.6-4.7L3.8 8.7l4.6-1.6zM18 13l.9 2.4 2.4.9-2.4.9L18 19.6l-.9-2.4-2.4-.9 2.4-.9z"/></svg>',
    walk: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="13.5" cy="4.2" r="2"/><path d="M10.2 8.2l3-1.2c.8-.3 1.6.1 2 .8l1.4 2.9 2.6 1-.6 1.5-3.2-1.1-.8-1.4-1 3.8 2.6 2.6.3 5.1h-1.8l-.4-4.3-2.7-2.4-1.1 3.2-3.2 3.7-1.3-1.1 2.8-3.4 1.6-5.8-1.3.6-.8 2.7-1.6-.5 1-3.4z"/></svg>',
    drop: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.8s-6.5 7.3-6.5 11.6a6.5 6.5 0 0 0 13 0C18.5 10.1 12 2.8 12 2.8z"/></svg>',
    bed: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M2 19V6h2.2v8H11V9h7.5A3.5 3.5 0 0 1 22 12.5V19h-2.2v-2.5H4.2V19z"/><circle cx="7.5" cy="11" r="2.2"/></svg>',
    scale: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M8.5 9.5a5 5 0 0 1 7 0L12 12.5z"/></svg>',
    pulse: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2-5 4 10 2-5h6"/></svg>',
    card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2.5" y="5.5" width="19" height="13" rx="2.6"/><path d="M2.5 10h19M6 15h4"/></svg>',
    qr: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 3h7v7H3zm2 2v3h3V5zM14 3h7v7h-7zm2 2v3h3V5zM3 14h7v7H3zm2 2v3h3v-3zM14 14h3v3h-3zM18 14h3v3h-3zM14 18h3v3h-3zM18 18h3v3h-3z"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.6"/><path d="M3.5 10h17M8 3v4M16 3v4" stroke-linecap="round"/></svg>',
    tray2: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3.5" y="4" width="17" height="16" rx="2.6"/><path d="M3.5 13.5h5l1.5 2h4l1.5-2h5"/></svg>',
    sent: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M21 3L10 14M21 3l-6.5 18-4.5-7-7-4.5z"/></svg>',
    stopwatch: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M10 2.5h4M18.5 6l1.5-1.5"/></svg>',
    timer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M12 3.5a8.5 8.5 0 1 1-6 2.5"/><path d="M12 12L7.5 7.5"/></svg>',
    alarm: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.4 1.6M4 5.5l3-2.5M20 5.5l-3-2.5"/></svg>',
    world: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3.5 9h17M3.5 15h17M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
    note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4.5" y="3.5" width="15" height="17" rx="2.6"/><path d="M8 8.5h8M8 12h8M8 15.5h5" stroke-linecap="round"/></svg>',
    pinFill: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M15 3.5l5.5 5.5-2.2.8-3.3 3.3.4 4.2-1.6 1.6-3.3-3.3L5.5 20.5l-1-1 4.9-5L6.1 11.2l1.6-1.6 4.2.4 3.3-3.3z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5a4.8 4.8 0 0 0-4.8 4.8v2.4h-.7A2 2 0 0 0 4.5 11.7v7.8a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-7.8a2 2 0 0 0-2-2h-.7V7.3A4.8 4.8 0 0 0 12 2.5zm-2.8 7.2V7.3a2.8 2.8 0 0 1 5.6 0v2.4z"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8" stroke-linecap="round"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 4.2a2.1 2.1 0 0 1 3 3L8.4 18.3l-4 1 1-4z"/></svg>'
  };

  function svg(name, size) {
    const s = IC[name] || "";
    return s.replace("<svg ", `<svg width="${size || 22}" height="${size || 22}" `);
  }

  const rawHud = B.showHud;
  B.showHud = (k, t, c) => rawHud(typeof k === "string" && !k.startsWith("<svg") && IC[k] ? svg(k, 16) : k, t, c);

  function gbtn(iconName, onClick, opts) {
    const o = opts || {};
    const b = h("button", {
      type: "button",
      class: "ap-gbtn" + (o.text ? " pill" : "") + (o.cls ? " " + o.cls : ""),
      "aria-label": o.label || o.text || iconName,
      html: iconName ? svg(iconName, o.size || 20) : null,
      onclick: (e) => {
        e.stopPropagation();
        B.haptic(6);
        onClick(e);
      }
    });
    if (o.text) b.appendChild(h("span", { text: o.text }));
    return b;
  }

  function topbar(left, title, right, cls) {
    return h(
      "div",
      { class: "ap-top" + (cls ? " " + cls : "") },
      h("div", { class: "ap-top-side" }, left),
      h("div", { class: "ap-top-title", text: title || "" }),
      h("div", { class: "ap-top-side right" }, right)
    );
  }

  function tabbar(tabs, onSelect) {
    const el = h("nav", { class: "ap-tabbar" });
    const btns = {};
    let current = null;
    function select(id, user) {
      current = id;
      Object.keys(btns).forEach((k) => btns[k].classList.toggle("on", k === id));
      if (user) B.haptic(5);
      onSelect(id, user);
    }
    tabs.forEach((t) => {
      const b = h(
        "button",
        { type: "button", class: "ap-tab", onclick: () => select(t.id, true) },
        h("span", { class: "ap-tab-ic", html: svg(t.icon, 22) }),
        h("span", { class: "ap-tab-label", text: t.label })
      );
      btns[t.id] = b;
      el.appendChild(b);
    });
    return { el, select, get current() { return current; }, badge(id, n) {
      const b = btns[id];
      if (!b) return;
      let bd = b.querySelector(".ap-tab-badge");
      if (!n) {
        if (bd) bd.remove();
        return;
      }
      if (!bd) {
        bd = h("span", { class: "ap-tab-badge" });
        b.appendChild(bd);
      }
      bd.textContent = n > 99 ? "99+" : String(n);
    } };
  }

  function openSheet(host, o) {
    const scrim = h("div", { class: "ap-sheet-scrim" });
    let closed = false;
    const close = () => {
      if (closed) return;
      closed = true;
      scrim.classList.remove("open");
      if (o.onClose) o.onClose();
      setTimeout(() => scrim.remove(), 400);
    };
    const doneBtn = o.onDone
      ? gbtn(o.doneIcon || "check", () => {
          if (o.onDone() !== false) close();
        }, { cls: "tint", label: o.doneLabel || "Listo" })
      : h("span", { class: "ap-gbtn-spacer" });
    const sheet = h(
      "div",
      { class: "ap-sheet" + (o.tall ? " tall" : "") },
      h("div", { class: "ap-sheet-grab" }),
      h("div", { class: "ap-sheet-head" }, gbtn("close", close, { label: "Cancelar" }), h("div", { class: "ap-sheet-title", text: o.title || "" }), doneBtn),
      h("div", { class: "ap-sheet-body" }, o.body)
    );
    scrim.appendChild(sheet);
    scrim.addEventListener("click", (e) => {
      if (e.target === scrim) close();
    });
    host.appendChild(scrim);
    requestAnimationFrame(() => requestAnimationFrame(() => scrim.classList.add("open")));
    return { close, sheet, doneBtn };
  }

  function appAlert(host, title, msg, okLabel, onOk, opts) {
    const o = opts || {};
    const scrim = h("div", { class: "ap-alert-scrim" });
    const close = () => {
      scrim.classList.remove("open");
      setTimeout(() => scrim.remove(), 260);
    };
    const btns = h("div", { class: "ap-alert-btns" });
    if (!o.noCancel) btns.appendChild(h("button", { type: "button", text: o.cancel || "Cancelar", onclick: close }));
    btns.appendChild(
      h("button", {
        type: "button",
        class: o.destructive === false ? "primary" : "destructive",
        text: okLabel,
        onclick: () => {
          close();
          if (onOk) onOk();
        }
      })
    );
    scrim.appendChild(h("div", { class: "ap-alert" }, h("div", { class: "ap-alert-title", text: title }), msg ? h("div", { class: "ap-alert-msg", text: msg }) : null, btns));
    host.appendChild(scrim);
    requestAnimationFrame(() => scrim.classList.add("open"));
    return close;
  }

  function field(label, input) {
    return h("label", { class: "ap-field" }, h("span", { class: "ap-field-label", text: label }), input);
  }

  function inp(props) {
    return h("input", Object.assign({ class: "ap-input", autocomplete: "off", spellcheck: "false" }, props || {}));
  }

  function toggle(on, onChange) {
    const b = h("button", { type: "button", class: "ap-switch" + (on ? " on" : ""), role: "switch", "aria-checked": String(Boolean(on)) });
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      const v = !b.classList.contains("on");
      b.classList.toggle("on", v);
      b.setAttribute("aria-checked", String(v));
      B.haptic(6);
      onChange(v);
    });
    return b;
  }

  function searchField(placeholder, onInput, onSubmit) {
    const input = h("input", { type: "search", placeholder: placeholder || "Buscar", autocomplete: "off", spellcheck: "false" });
    input.addEventListener("input", () => onInput && onInput(input.value.trim()));
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        if (onSubmit) onSubmit(input.value.trim());
        input.blur();
      }
    });
    const wrap = h("label", { class: "ap-search", html: svg("search", 16) }, input);
    wrap.input = input;
    return wrap;
  }

  function emptyState(iconName, title, text) {
    return h("div", { class: "ap-empty" }, h("span", { class: "ap-empty-ic", html: svg(iconName, 44) }), h("div", { class: "ap-empty-title", text: title }), text ? h("div", { class: "ap-empty-text", text }) : null);
  }

  function segmented(options, value, onChange) {
    const el = h("div", { class: "ap-seg" });
    const btns = options.map((o) =>
      h("button", {
        type: "button",
        class: o.id === value ? "on" : "",
        text: o.label,
        onclick: () => {
          btns.forEach((b) => b.classList.remove("on"));
          btns[options.indexOf(o)].classList.add("on");
          B.haptic(5);
          onChange(o.id);
        }
      })
    );
    btns.forEach((b) => el.appendChild(b));
    return el;
  }

  function navStack(host) {
    const stack = [];
    const api = {
      reset(view) {
        host.innerHTML = "";
        stack.length = 0;
        view.classList.add("ap-view");
        host.appendChild(view);
        stack.push(view);
      },
      push(view) {
        const cur = stack[stack.length - 1];
        view.classList.add("ap-view", "enter");
        host.appendChild(view);
        void view.offsetWidth;
        view.classList.remove("enter");
        if (cur) cur.classList.add("behind");
        stack.push(view);
      },
      pop() {
        if (stack.length <= 1) return;
        const cur = stack.pop();
        const prev = stack[stack.length - 1];
        cur.classList.add("leave");
        prev.classList.remove("behind");
        if (cur._onLeave) cur._onLeave();
        if (prev._refresh) prev._refresh();
        setTimeout(() => cur.remove(), 430);
      },
      popAll() {
        while (stack.length > 1) {
          const cur = stack.pop();
          if (cur._onLeave) cur._onLeave();
          cur.remove();
        }
        if (stack[0]) {
          stack[0].classList.remove("behind");
          if (stack[0]._refresh) stack[0]._refresh();
        }
      },
      top: () => stack[stack.length - 1],
      depth: () => stack.length
    };
    let sx = null;
    let cur = null;
    let prev = null;
    host.addEventListener("pointerdown", (e) => {
      if (stack.length <= 1) return;
      const r = host.getBoundingClientRect();
      if (e.clientX - r.left > 22) return;
      sx = e.clientX;
      cur = stack[stack.length - 1];
      prev = stack[stack.length - 2];
      cur.style.transition = "none";
      prev.style.transition = "none";
      if (host.setPointerCapture) host.setPointerCapture(e.pointerId);
    });
    host.addEventListener("pointermove", (e) => {
      if (sx === null) return;
      const dx = Math.max(0, e.clientX - sx);
      cur.style.transform = `translateX(${dx}px)`;
      prev.style.transform = `translateX(${-28 + (dx / host.clientWidth) * 28}%)`;
    });
    const end = (e) => {
      if (sx === null) return;
      const dx = Math.max(0, e.clientX - sx);
      sx = null;
      cur.style.transition = "";
      cur.style.transform = "";
      prev.style.transition = "";
      prev.style.transform = "";
      if (dx > host.clientWidth * 0.33) api.pop();
    };
    host.addEventListener("pointerup", end);
    host.addEventListener("pointercancel", end);
    return api;
  }

  function view(cls) {
    return h("div", { class: "ap-page" + (cls ? " " + cls : "") });
  }

  function scrollArea(cls) {
    return h("div", { class: "ap-scroll" + (cls ? " " + cls : "") });
  }

  function largeTitle(text, sub) {
    return h("div", { class: "ap-ltitle-wrap" }, sub ? h("div", { class: "ap-ltitle-sub", text: sub }) : null, h("h1", { class: "ap-ltitle", text }));
  }

  function group(rows, header, footer) {
    return h(
      "div",
      { class: "ap-section" },
      header ? h("div", { class: "ap-section-header", text: header }) : null,
      h("div", { class: "ap-group" }, rows),
      footer ? h("div", { class: "ap-section-footer", text: footer }) : null
    );
  }

  function row(o) {
    const r = h(
      o.onClick ? "button" : "div",
      {
        type: o.onClick ? "button" : null,
        class: "ap-row" + (o.onClick ? " tap" : "") + (o.cls ? " " + o.cls : ""),
        onclick: o.onClick
          ? (e) => {
              B.haptic(5);
              o.onClick(e);
            }
          : null
      },
      o.lead || null,
      h("span", { class: "ap-row-main" }, h("span", { class: "ap-row-title", text: o.title || "" }), o.sub ? h("span", { class: "ap-row-sub", text: o.sub }) : null),
      o.value !== undefined && o.value !== null ? h("span", { class: "ap-row-value", text: String(o.value) }) : null,
      o.trail || null,
      o.chev ? h("span", { class: "ap-row-chev", html: svg("chev", 16) }) : null
    );
    return r;
  }

  function sqIcon(iconName, color, size) {
    return h("span", { class: "ap-sqic", style: `background:${color};width:${size || 30}px;height:${size || 30}px`, html: svg(iconName, Math.round((size || 30) * 0.62)) });
  }

  const AV_COLORS = ["#ff9f0a", "#30d158", "#0a84ff", "#bf5af2", "#ff375f", "#64d2ff", "#ff6b35", "#5e5ce6"];

  function colorFor(str) {
    let x = 7;
    for (const ch of String(str || "")) x = (x * 31 + ch.charCodeAt(0)) >>> 0;
    return AV_COLORS[x % AV_COLORS.length];
  }

  function initials(name) {
    const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    const t = parts.slice(0, 2).map((w) => w[0].toUpperCase()).join("");
    return t || "#";
  }

  function avatar(name, size, color) {
    return h("span", {
      class: "ap-avatar",
      style: `width:${size}px;height:${size}px;font-size:${Math.round(size * 0.4)}px;background:linear-gradient(160deg, ${color || colorFor(name)}, rgba(0,0,0,0.25)), ${color || colorFor(name)}`,
      text: initials(name)
    });
  }

  function cloneIcon(app, size) {
    const host = document.querySelector(`.ios-home-screen [data-app="${app}"] .ios-icon`);
    const wrap = h("span", { class: "ap-appicon", style: `width:${size}px;height:${size}px` });
    if (host) {
      const c = host.cloneNode(true);
      c.style.transform = `scale(${size / 54})`;
      wrap.appendChild(c);
    }
    return wrap;
  }

  function setBadge(app, n) {
    const host = document.querySelector(`.ios-home-screen [data-app="${app}"]:not(.ios-widget-launch)`);
    if (!host) return;
    let b = host.querySelector(":scope > .ios-badge");
    if (!n) {
      if (b) b.remove();
      return;
    }
    if (!b) {
      b = h("span", { class: "ios-badge" });
      host.appendChild(b);
    }
    b.textContent = n > 99 ? "99+" : String(n);
  }

  function copyText(text, okMsg) {
    const done = () => B.showHud("link", okMsg || "Copiado", "#0a84ff");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => B.showHud("link", "No se pudo copiar", "#ff3b30"));
    } else {
      done();
    }
  }

  function shareData(data, fallbackText) {
    if (navigator.share) {
      navigator.share(data).catch(() => {});
      return;
    }
    copyText(fallbackText || data.url || data.text || "", "Enlace copiado");
  }

  function openExternal(url) {
    if (!/^https?:\/\//i.test(url)) return;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  const apps = {};

  function createApp(name, o) {
    const sec = h("section", { class: "util-screen ap-screen ap-" + name + (o.dark ? " ap-force-dark" : "") + (o.forceLight ? " ap-force-light" : ""), id: "app-" + name });
    $("utilApp").appendChild(sec);
    const entry = { sec, o, built: false };
    apps[name] = entry;
    B.registerUtil(name, {
      screenId: sec.id,
      dark: Boolean(o.dark),
      forceLight: Boolean(o.forceLight),
      onOpen: (arg) => {
        if (!entry.built) {
          entry.built = true;
          o.build(sec);
        }
        if (o.open) o.open(arg || null);
      },
      onClose: () => {
        if (o.close) o.close();
      }
    });
    return entry;
  }

  function ensureBuilt(name) {
    const e = apps[name];
    if (e && !e.built) {
      e.built = true;
      e.o.build(e.sec);
    }
  }

  function launch(name, originEl, arg) {
    const e = apps[name];
    if (e) {
      const recent = store.get("recentLaunch", []).filter((x) => x !== name);
      recent.unshift(name);
      store.set("recentLaunch", recent.slice(0, 8));
    }
    B.openUtilApp(name, originEl || null, null, arg);
  }

  function claimMedia(owner) {
    document.querySelectorAll("video, audio").forEach((m) => {
      if (m === owner || m.muted || m.hasAttribute("data-no-claim")) return;
      if (!m.paused) m.pause();
    });
    B.pauseCoreMedia(owner);
    if (API.videos && API.videos.pauseIfNot) API.videos.pauseIfNot(owner);
  }

  document.addEventListener(
    "play",
    (e) => {
      const t = e.target;
      if (!(t instanceof HTMLMediaElement) || t.muted || t.hasAttribute("data-no-claim")) return;
      claimMedia(t);
    },
    true
  );

  const CATALOG = [
    { id: "savetikito", name: "SaveTikiTo", cat: "Utilidades", core: true, size: "18,6 MB", desc: "Descarga videos, fotos y audio de TikTok sin marca de agua, con biblioteca, recortador y reproductor integrados." },
    { id: "videos", name: "Videos", cat: "Entretenimiento", size: "9,8 MB", desc: "Mira videos de YouTube con historial, “Me gusta” y lista para ver más tarde. Pega cualquier enlace para reproducirlo." },
    { id: "ondas", name: "Ondas", cat: "Música", size: "7,4 MB", desc: "Tu propio reproductor: agrega tus archivos de audio, crea playlists, marca favoritas y escucha con cola y modo aleatorio." },
    { id: "phone", name: "Teléfono", cat: "Utilidades", core: true, size: "3,2 MB", desc: "Teclado con tonos reales, contactos, favoritos y llamadas recientes." },
    { id: "messages", name: "Mensajes", cat: "Redes sociales", core: true, size: "5,1 MB", desc: "Chatea con tus contactos y con el asistente de SaveTikiTo." },
    { id: "safari", name: "Safari", cat: "Utilidades", core: true, size: "12,4 MB", desc: "Navega por la web en modo lector, busca en Wikipedia y guarda favoritos." },
    { id: "music", name: "Música", cat: "Música", size: "6,2 MB", desc: "Canciones creadas en tiempo real con un sintetizador, con reproductor completo." },
    { id: "facetime", name: "FaceTime", cat: "Redes sociales", size: "4,1 MB", desc: "Videollamadas con tu cámara frontal y vista previa en miniatura." },
    { id: "calendar", name: "Calendario", cat: "Productividad", size: "5,3 MB", desc: "Vista mensual, eventos con avisos y widget en la pantalla de inicio." },
    { id: "photos", name: "Fotos", cat: "Foto y video", core: true, size: "7,7 MB", desc: "Tus fotos de la cámara y paisajes generados, con favoritos y visor." },
    { id: "camera", name: "Cámara", cat: "Foto y video", core: true, size: "4,8 MB", desc: "Toma fotos con la cámara real de tu dispositivo y escanea códigos QR." },
    { id: "mail", name: "Mail", cat: "Productividad", size: "7,9 MB", desc: "Buzones, lectura, respuestas y redacción de correos." },
    { id: "notes", name: "Notas", cat: "Productividad", size: "3,4 MB", desc: "Escribe, fija, busca y comparte notas." },
    { id: "reminders", name: "Recordatorios", cat: "Productividad", size: "3,9 MB", desc: "Listas de pendientes con fecha, hora y avisos." },
    { id: "clock", name: "Reloj", cat: "Utilidades", size: "2,8 MB", desc: "Reloj mundial, alarmas, cronómetro con vueltas y temporizador." },
    { id: "tv", name: "TV", cat: "Entretenimiento", size: "11,2 MB", desc: "Películas abiertas de Blender y cortos, con “Seguir viendo”." },
    { id: "podcasts", name: "Podcasts", cat: "Podcasts", size: "8,4 MB", desc: "Busca, sigue y escucha podcasts reales con velocidad ajustable." },
    { id: "appstore", name: "App Store", cat: "Utilidades", core: true, size: "6,0 MB", desc: "Descubre, instala y elimina apps de este iPhone." },
    { id: "maps", name: "Mapas", cat: "Navegación", size: "10,7 MB", desc: "Mapas de OpenStreetMap con búsqueda de lugares y tu ubicación." },
    { id: "health", name: "Salud", cat: "Salud y forma física", size: "5,6 MB", desc: "Pasos con el sensor de movimiento, agua, sueño y peso con gráficas." },
    { id: "wallet", name: "Cartera", cat: "Finanzas", size: "4,7 MB", desc: "Pases y tarjetas con código QR para mostrar o escanear." },
    { id: "settings", name: "Ajustes", cat: "Utilidades", core: true, size: "2,1 MB", desc: "Personaliza tu iPhone de demostración." },
    { id: "calculator", name: "Calculadora", cat: "Utilidades", size: "1,9 MB", desc: "Calculadora con teclado y operaciones encadenadas." },
    { id: "weather", name: "Tiempo", cat: "Clima", size: "6,9 MB", desc: "Pronóstico real por hora y a 10 días para cualquier ciudad." }
  ];

  const catalogById = (id) => CATALOG.find((a) => a.id === id);
  let hiddenApps = store.get("hiddenApps", []);
  let homeSuppress = false;

  function applyHiddenApps() {
    document.querySelectorAll(".ios-home-screen .ios-app-launchable[data-app]").forEach((el) => {
      el.classList.toggle("app-hidden", hiddenApps.includes(el.dataset.app));
    });
  }

  function hideApp(id) {
    const a = catalogById(id);
    if (!a || a.core) return;
    if (!hiddenApps.includes(id)) hiddenApps.push(id);
    store.set("hiddenApps", hiddenApps);
    applyHiddenApps();
    if (B.currentUtil() === id) B.closeUtilApp();
  }

  function showApp(id) {
    hiddenApps = hiddenApps.filter((x) => x !== id);
    store.set("hiddenApps", hiddenApps);
    applyHiddenApps();
  }

  function setJiggle(on) {
    const home = $("iosHomeScreen");
    home.classList.toggle("jiggle", on);
    if (!on) return;
    home.querySelectorAll(".ios-app-launchable[data-app]").forEach((el) => {
      const a = catalogById(el.dataset.app);
      if (!a || a.core || el.querySelector(":scope > .ios-remove-badge")) return;
      const badge = h("span", {
        class: "ios-remove-badge",
        role: "button",
        "aria-label": "Eliminar " + a.name,
        text: "−",
        onclick: (e) => {
          e.stopPropagation();
          appAlert(home, `¿Eliminar “${a.name}”?`, "La app se quitará de la pantalla de inicio. Puedes volver a instalarla desde el App Store.", "Eliminar app", () => {
            hideApp(a.id);
            B.showHud("trash", `${a.name} eliminada`, "#ff453a");
          });
        }
      });
      el.appendChild(badge);
    });
    if (!home.querySelector(".ios-jiggle-done")) {
      home.appendChild(
        h("button", {
          type: "button",
          class: "ios-jiggle-done",
          text: "Listo",
          onclick: (e) => {
            e.stopPropagation();
            setJiggle(false);
          }
        })
      );
    }
  }

  function initHome() {
    const home = $("iosHomeScreen");
    const pages = $("iosPages");
    const pill = $("iosSearchPill");
    let lpTimer = null;
    let lpStart = null;

    home.addEventListener(
      "click",
      (e) => {
        if (e.target.closest(".ios-remove-badge, .ios-jiggle-done, .ap-alert-scrim")) return;
        if (home.classList.contains("jiggle")) {
          e.stopPropagation();
          e.preventDefault();
          if (!e.target.closest("[data-app]")) setJiggle(false);
          return;
        }
        if (homeSuppress) {
          e.stopPropagation();
          e.preventDefault();
        }
      },
      true
    );

    home.querySelectorAll("[data-app]").forEach((el) => {
      const name = el.dataset.app;
      if (name === "settings" || name === "savetikito") return;
      const origin = () => el.querySelector(".ios-icon, .ios-widget") || el;
      el.addEventListener("click", () => launch(name, origin()));
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          launch(name, origin());
        }
      });
    });

    home.addEventListener("pointerdown", (e) => {
      const item = e.target.closest(".ios-app-launchable, .ios-widget-launch");
      if (!item || home.classList.contains("jiggle")) return;
      lpStart = { x: e.clientX, y: e.clientY };
      clearTimeout(lpTimer);
      lpTimer = setTimeout(() => {
        homeSuppress = true;
        setTimeout(() => (homeSuppress = false), 700);
        setJiggle(true);
        B.haptic(18);
      }, 620);
    });
    home.addEventListener("pointermove", (e) => {
      if (lpStart && Math.hypot(e.clientX - lpStart.x, e.clientY - lpStart.y) > 8) {
        clearTimeout(lpTimer);
        lpStart = null;
      }
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach((ev) =>
      home.addEventListener(ev, () => {
        clearTimeout(lpTimer);
        lpStart = null;
      })
    );

    let dotTimer = null;
    pages.addEventListener(
      "scroll",
      () => {
        const idx = Math.round(pages.scrollLeft / Math.max(1, pages.clientWidth));
        $("iosPageDots").querySelectorAll("i").forEach((d, i) => d.classList.toggle("on", i === idx));
        pill.classList.add("show-dots");
        clearTimeout(dotTimer);
        dotTimer = setTimeout(() => pill.classList.remove("show-dots"), 1100);
      },
      { passive: true }
    );

    let md = null;
    pages.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      md = { x: e.clientX, left: pages.scrollLeft, moved: false, t: performance.now() };
    });
    window.addEventListener("pointermove", (e) => {
      if (!md) return;
      const dx = e.clientX - md.x;
      if (!md.moved && Math.abs(dx) > 6) {
        md.moved = true;
        pages.classList.add("dragging");
        clearTimeout(lpTimer);
        lpStart = null;
      }
      if (md.moved) pages.scrollLeft = md.left - dx;
    });
    window.addEventListener("pointerup", (e) => {
      if (!md) return;
      if (md.moved) {
        homeSuppress = true;
        setTimeout(() => (homeSuppress = false), 60);
        const w = pages.clientWidth;
        const dx = e.clientX - md.x;
        let target = Math.round(pages.scrollLeft / w);
        if (Math.abs(dx) > 40 && performance.now() - md.t < 350) target = Math.round(md.left / w) + (dx < 0 ? 1 : -1);
        const maxPage = pages.children.length - 1;
        pages.classList.remove("dragging");
        pages.scrollTo({ left: clamp(target, 0, maxPage) * w, behavior: "smooth" });
      }
      md = null;
    });

    pill.addEventListener("click", () => openSpotlight());
    pill.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openSpotlight();
      }
    });
    applyHiddenApps();
  }

  function evalMath(src) {
    const s = String(src).replace(/×/g, "*").replace(/÷/g, "/").replace(/,/g, ".").replace(/\s+/g, "");
    if (!/^[0-9+\-*/().%^]+$/.test(s) || !/[0-9]/.test(s) || !/[+\-*/%^]/.test(s.replace(/^-/, ""))) return null;
    let i = 0;
    const post = (v) => {
      if (s[i] === "%") {
        i++;
        return v / 100;
      }
      return v;
    };
    function factor() {
      if (s[i] === "(") {
        i++;
        const v = expr();
        if (s[i] !== ")") throw new Error("p");
        i++;
        return post(v);
      }
      if (s[i] === "-") {
        i++;
        return -factor();
      }
      if (s[i] === "+") {
        i++;
        return factor();
      }
      const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
      if (!m) throw new Error("n");
      i += m[0].length;
      return post(parseFloat(m[0]));
    }
    function power() {
      const b = factor();
      if (s[i] === "^") {
        i++;
        return Math.pow(b, power());
      }
      return b;
    }
    function term() {
      let v = power();
      while (s[i] === "*" || s[i] === "/") {
        const op = s[i++];
        const r = power();
        v = op === "*" ? v * r : v / r;
      }
      return v;
    }
    function expr() {
      let v = term();
      while (s[i] === "+" || s[i] === "-") {
        const op = s[i++];
        const r = term();
        v = op === "+" ? v + r : v - r;
      }
      return v;
    }
    try {
      const v = expr();
      if (i !== s.length || !isFinite(v)) return null;
      return parseFloat(v.toPrecision(12));
    } catch (_) {
      return null;
    }
  }

  let spot = null;

  function buildSpotlight() {
    const el = h("div", { class: "spotlight", id: "spotlight", "aria-hidden": "true" });
    const results = h("div", { class: "spot-results" });
    const close = () => {
      el.classList.remove("open");
      el.setAttribute("aria-hidden", "true");
      input.blur();
    };
    const input = h("input", { type: "search", placeholder: "Buscar", autocomplete: "off", spellcheck: "false" });
    input.addEventListener("input", () => render(input.value.trim()));
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const first = results.querySelector(".spot-default");
        if (first) first.click();
      } else if (e.key === "Escape") close();
    });
    el.appendChild(h("div", { class: "spot-top" }, h("label", { class: "spot-field", html: svg("search", 17) }, input), h("button", { type: "button", class: "spot-cancel", text: "Cancelar", onclick: close })));
    el.appendChild(results);
    el.addEventListener("click", (e) => {
      if (e.target === el || e.target === results) close();
    });
    $("iphoneScreen").appendChild(el);

    const go = (fn) => {
      close();
      setTimeout(fn, 60);
    };

    function appTile(a) {
      return h(
        "button",
        { type: "button", class: "spot-app", onclick: () => go(() => launch(a.id)) },
        cloneIcon(a.id, 54),
        h("span", { text: a.name })
      );
    }

    function sect(title, kids, cls) {
      return h("div", { class: "spot-section" }, h("div", { class: "spot-section-title", text: title }), h("div", { class: "spot-group " + (cls || "") }, kids));
    }

    function render(q) {
      results.innerHTML = "";
      const ql = q.toLowerCase();
      if (!q) {
        const recent = store.get("recentLaunch", []).filter((id) => catalogById(id) && !hiddenApps.includes(id));
        const ids = (recent.length ? recent : ["safari", "messages", "photos", "music"]).slice(0, 4);
        results.appendChild(sect("Sugerencias de Siri", ids.map((id) => appTile(catalogById(id))), "apps"));
        return;
      }
      let first = true;
      const mark = (node) => {
        if (first) node.classList.add("spot-default");
        first = false;
        return node;
      };
      const calc = evalMath(q);
      if (calc !== null) {
        results.appendChild(sect("Calculadora", [mark(row({ lead: sqIcon("grid", "#ff9f0a"), title: `= ${calc.toLocaleString("es-MX", { maximumFractionDigits: 10 })}`, sub: q, onClick: () => copyText(String(calc), "Resultado copiado") }))]));
      }
      const found = CATALOG.filter((a) => !hiddenApps.includes(a.id) && a.name.toLowerCase().includes(ql)).slice(0, 8);
      if (found.length) {
        const tiles = found.map(appTile);
        if (first) {
          tiles[0].classList.add("spot-default");
          first = false;
        }
        results.appendChild(sect("Apps", tiles, "apps"));
      }
      const cs = API.phone ? API.phone.searchContacts(ql).slice(0, 4) : [];
      if (cs.length) {
        results.appendChild(sect("Contactos", cs.map((c) => mark(row({ lead: avatar(c.name, 30), title: c.name, sub: c.phone, onClick: () => go(() => launch("phone", null, { contact: c.id })) })))));
      }
      const ns = API.notes ? API.notes.search(ql).slice(0, 4) : [];
      if (ns.length) {
        results.appendChild(sect("Notas", ns.map((n) => mark(row({ lead: sqIcon("note", "#ffcc00"), title: n.title, sub: n.preview, onClick: () => go(() => launch("notes", null, { note: n.id })) })))));
      }
      results.appendChild(
        sect("Web", [
          mark(
            row({
              lead: sqIcon("globe", "#0a84ff"),
              title: `Buscar “${q}”`,
              sub: "Safari",
              onClick: () => go(() => launch("safari", null, { query: q }))
            })
          )
        ])
      );
    }

    spot = {
      open() {
        el.classList.add("open");
        el.setAttribute("aria-hidden", "false");
        input.value = "";
        render("");
        setTimeout(() => input.focus(), 120);
      },
      close
    };
  }

  function openSpotlight() {
    if (!spot) buildSpotlight();
    spot.open();
    B.haptic(6);
  }

  const DEFAULT_CONTACTS = [
    { id: "c1", name: "Ana López", phone: "+52 55 5555 0101", email: "ana.lopez@example.com", fav: true },
    { id: "c2", name: "Mamá", phone: "+52 55 5555 0102", email: "mama@example.com", fav: true },
    { id: "c3", name: "Carlos Ruiz", phone: "+52 33 5555 0103", email: "carlos.ruiz@example.com" },
    { id: "c4", name: "Diego Hernández", phone: "+52 81 5555 0104", email: "diego@example.com" },
    { id: "c5", name: "Lucía Martínez", phone: "+34 600 555 105", email: "lucia@example.com" },
    { id: "c6", name: "Soporte SaveTikiTo", phone: "+52 800 555 0106", email: "soporte@example.com", bot: true }
  ];
  let contacts = store.get("contacts", DEFAULT_CONTACTS);
  const saveContacts = () => store.set("contacts", contacts);
  const contactById = (id) => contacts.find((c) => c.id === id);
  const sortedContacts = () => contacts.slice().sort((a, b) => a.name.localeCompare(b.name, "es"));

  function contactByNumber(num) {
    const d = digits(num);
    if (d.length < 7) return null;
    return contacts.find((c) => {
      const cd = digits(c.phone);
      return cd === d || cd.endsWith(d) || d.endsWith(cd);
    });
  }

  function contactSheet(host, existing, onSaved) {
    const name = inp({ placeholder: "Nombre", value: existing ? existing.name : "" });
    const phone = inp({ placeholder: "Teléfono", type: "tel", value: existing ? existing.phone : "" });
    const email = inp({ placeholder: "Correo", type: "email", value: existing ? existing.email : "" });
    openSheet(host, {
      title: existing ? "Editar contacto" : "Nuevo contacto",
      body: h("div", { class: "ap-form" }, h("div", { class: "ap-form-avatar" }, avatar(name.value || "?", 86)), h("div", { class: "ap-group" }, field("Nombre", name), field("Teléfono", phone), field("Correo", email))),
      onDone: () => {
        const n = name.value.trim();
        if (!n) {
          B.showHud("person", "Escribe un nombre", "#ff9f0a");
          return false;
        }
        if (existing) {
          existing.name = n;
          existing.phone = phone.value.trim();
          existing.email = email.value.trim();
        } else {
          contacts.push({ id: "c" + uid(), name: n, phone: phone.value.trim(), email: email.value.trim() });
        }
        saveContacts();
        B.showHud("person", existing ? "Contacto actualizado" : "Contacto guardado", "#30d158");
        if (onSaved) onSaved();
        return true;
      }
    });
    setTimeout(() => name.focus(), 350);
  }

  let recents = store.get("recents", null);
  if (!recents) {
    const now = Date.now();
    recents = [
      { id: uid(), contactId: "c2", number: "+52 55 5555 0102", type: "missed", ts: now - 52 * 60000, dur: 0, seen: false },
      { id: uid(), contactId: "c1", number: "+52 55 5555 0101", type: "in", ts: now - 26 * 3600000, dur: 312, seen: true },
      { id: uid(), contactId: "c3", number: "+52 33 5555 0103", type: "out", ts: now - 3 * 86400000, dur: 95, seen: true }
    ];
    store.set("recents", recents);
  }
  const saveRecents = () => store.set("recents", recents.slice(0, 60));
  const missedCount = () => recents.filter((r) => r.type === "missed" && !r.seen).length;

  const DTMF = { 1: [697, 1209], 2: [697, 1336], 3: [697, 1477], 4: [770, 1209], 5: [770, 1336], 6: [770, 1477], 7: [852, 1209], 8: [852, 1336], 9: [852, 1477], "*": [941, 1209], 0: [941, 1336], "#": [941, 1477], "+": [941, 1336] };

  function dtmf(key) {
    if (S.silent) return;
    const ctx = B.audioCtx();
    const f = DTMF[key];
    if (!ctx || !f) return;
    const t = ctx.currentTime + 0.01;
    const g = ctx.createGain();
    const vol = 0.09 * Math.max(0.15, S.volume);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.setValueAtTime(vol, t + 0.14);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    g.connect(ctx.destination);
    f.forEach((fr) => {
      const o = ctx.createOscillator();
      o.frequency.value = fr;
      o.connect(g);
      o.start(t);
      o.stop(t + 0.22);
    });
  }

  const call = { on: false, name: "", number: "", contactId: null, answered: false, start: 0, muted: false, speaker: false, ringInt: null, tick: null, timers: [] };

  function ringback(on) {
    clearInterval(call.ringInt);
    call.ringInt = null;
    if (!on) return;
    const burst = () => {
      const ctx = B.audioCtx();
      if (!ctx) return;
      const t = ctx.currentTime + 0.02;
      const vol = 0.06 * Math.max(0.2, S.volume);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.04);
      g.gain.setValueAtTime(vol, t + 0.95);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.05);
      const o = ctx.createOscillator();
      o.frequency.value = 425;
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + 1.1);
    };
    burst();
    call.ringInt = setInterval(burst, 4000);
  }

  API.phone = {
    contacts: () => contacts,
    contactById,
    contactByNumber,
    searchContacts: (q) => (q ? sortedContacts().filter((c) => c.name.toLowerCase().includes(q) || digits(c.phone).includes(digits(q) || "@@")) : []),
    callUI: null
  };

  createApp("phone", {
    build(sec) {
      const host = h("div", { class: "ap-navhost" });
      sec.appendChild(host);
      const nav = navStack(host);
      const root = view("ph-root");
      nav.reset(root);
      const panes = {};
      let pane = "keypad";
      let recentFilter = "all";

      function contactView(c) {
        const v = view("ph-contact");
        const sc = scrollArea();
        const refresh = () => {
          sc.innerHTML = "";
          const act = (icon, label, fn, disabled) =>
            h("button", { type: "button", class: "ph-act" + (disabled ? " off" : ""), onclick: disabled ? null : fn }, h("span", { class: "ph-act-ic", html: svg(icon, 20) }), h("span", { text: label }));
          sc.append(
            ...[
            h("div", { class: "ph-contact-head" }, avatar(c.name, 96), h("div", { class: "ph-contact-name", text: c.name })),
            h(
              "div",
              { class: "ph-acts" },
              act("message", "mensaje", () => launch("messages", null, { contact: c.id }), !c.phone),
              act("phone", "llamar", () => startCall({ contactId: c.id }), !c.phone),
              act("video", "video", () => launch("facetime", null, { call: { contactId: c.id } }), !c.phone),
              act("mail", "correo", () => launch("mail", null, { compose: { to: c.email || "" } }), !c.email)
            ),
            group([
              c.phone ? row({ title: c.phone, sub: "móvil", cls: "ph-info", onClick: () => startCall({ contactId: c.id }) }) : null,
              c.email ? row({ title: c.email, sub: "correo", cls: "ph-info", onClick: () => launch("mail", null, { compose: { to: c.email } }) }) : null
            ]),
            group([
              row({
                title: c.fav ? "Quitar de favoritos" : "Agregar a favoritos",
                cls: "accent",
                onClick: () => {
                  c.fav = !c.fav;
                  saveContacts();
                  refresh();
                  renderPane("favorites");
                  B.showHud("star", c.fav ? "Agregado a favoritos" : "Quitado de favoritos", "#ffcc00");
                }
              })
            ]),
            c.bot
              ? null
              : group([
                  row({
                    title: "Eliminar contacto",
                    cls: "destructive",
                    onClick: () =>
                      appAlert(sec, "¿Eliminar contacto?", c.name + " se eliminará de tus contactos.", "Eliminar", () => {
                        contacts = contacts.filter((x) => x.id !== c.id);
                        saveContacts();
                        nav.pop();
                        renderPane("contacts");
                        renderPane("favorites");
                      })
                  })
                ])
            ].filter(Boolean)
          );
        };
        refresh();
        v.append(sc, topbar(gbtn("back", () => nav.pop(), { label: "Atrás" }), "", c.bot ? null : gbtn(null, () => contactSheet(sec, c, () => {
          refresh();
          renderPane("contacts");
        }), { text: "Editar" })));
        v._refresh = refresh;
        return v;
      }

      function openContact(id) {
        const c = contactById(id);
        if (!c) return;
        nav.push(contactView(c));
      }
      API.phone.openContact = openContact;

      function recentRow(r) {
        const c = r.contactId ? contactById(r.contactId) : contactByNumber(r.number);
        const name = c ? c.name : r.number;
        const sub = r.type === "missed" ? "Llamada perdida" : r.type === "in" ? "Entrante" + (r.dur ? " · " + fmtDuration(r.dur) : "") : "Saliente" + (r.dur ? " · " + fmtDuration(r.dur) : " · sin respuesta");
        return row({
          lead: h("span", { class: "ph-dir", html: r.type === "out" ? svg("phone", 13) : "" }),
          title: name,
          sub,
          cls: r.type === "missed" ? "ph-missed" : "",
          value: fmtShortDate(r.ts),
          trail: h("button", {
            type: "button",
            class: "ph-info-btn",
            html: svg("info", 22),
            "aria-label": "Información",
            onclick: (e) => {
              e.stopPropagation();
              if (c) openContact(c.id);
              else contactSheet(sec, null, () => renderPane("contacts"));
            }
          }),
          onClick: () => startCall(c ? { contactId: c.id } : { number: r.number })
        });
      }

      function renderPane(id) {
        const p = panes[id];
        if (!p) return;
        const sc = p.querySelector(".ap-scroll");
        const keep = sc.scrollTop;
        sc.innerHTML = "";
        if (id === "favorites") {
          const favs = sortedContacts().filter((c) => c.fav);
          sc.append(largeTitle("Favoritos"));
          sc.append(
            favs.length
              ? group(favs.map((c) => row({ lead: avatar(c.name, 40), title: c.name, sub: "móvil", trail: h("span", { class: "ap-row-ic tint", html: svg("phone", 18) }), onClick: () => startCall({ contactId: c.id }) })))
              : emptyState("starFill", "Sin favoritos", "Abre un contacto y toca “Agregar a favoritos”.")
          );
        } else if (id === "recents") {
          sc.append(largeTitle("Recientes"));
          sc.append(
            h(
              "div",
              { class: "ph-recent-tools" },
              segmented([{ id: "all", label: "Todas" }, { id: "missed", label: "Perdidas" }], recentFilter, (v) => {
                recentFilter = v;
                renderPane("recents");
              }),
              recents.length
                ? gbtn(null, () => appAlert(sec, "¿Borrar todas las recientes?", null, "Borrar todo", () => {
                    recents = [];
                    saveRecents();
                    renderPane("recents");
                    updatePhoneBadge();
                  }), { text: "Borrar" })
                : null
            )
          );
          const list = recents.filter((r) => recentFilter === "all" || r.type === "missed");
          sc.append(list.length ? group(list.map(recentRow)) : emptyState("clock", "Sin llamadas", "Las llamadas que hagas aparecerán aquí."));
        } else if (id === "contacts") {
          const q = (p._q || "").toLowerCase();
          sc.append(largeTitle("Contactos"));
          const sf = searchField("Buscar", (v) => {
            p._q = v;
            renderList();
          });
          sf.input.value = p._q || "";
          const listHost = h("div");
          sc.append(sf, h("div", { class: "ph-mycard" }, avatar(P.deviceName || "Yo", 56), h("div", {}, h("div", { class: "ph-mycard-name", text: P.deviceName || "Mi iPhone" }), h("div", { class: "ap-row-sub", text: "Mi tarjeta" }))), listHost);
          function renderList() {
            const qq = (p._q || "").toLowerCase();
            listHost.innerHTML = "";
            const list = qq ? API.phone.searchContacts(qq) : sortedContacts();
            if (!list.length) {
              listHost.append(emptyState("search", "Sin resultados"));
              return;
            }
            const groups = {};
            list.forEach((c) => {
              const L = (c.name[0] || "#").toUpperCase();
              (groups[L] = groups[L] || []).push(c);
            });
            Object.keys(groups)
              .sort((a, b) => a.localeCompare(b, "es"))
              .forEach((L) => listHost.append(group(groups[L].map((c) => row({ lead: avatar(c.name, 32), title: c.name, onClick: () => openContact(c.id) })), L)));
          }
          renderList();
          if (q) setTimeout(() => sf.input.focus(), 0);
        }
        sc.scrollTop = keep;
      }

      ["favorites", "recents", "contacts"].forEach((id) => {
        const p = h("div", { class: "ap-pane" }, scrollArea());
        if (id === "contacts") p.appendChild(topbar(null, "", gbtn("plus", () => contactSheet(sec, null, () => renderPane("contacts")), { label: "Nuevo contacto" }), "float"));
        panes[id] = p;
        root.appendChild(p);
      });

      const kp = h("div", { class: "ap-pane ph-keypad" });
      panes.keypad = kp;
      root.appendChild(kp);
      const numEl = h("div", { class: "ph-number" });
      const nameEl = h("div", { class: "ph-number-name" });
      let number = "";
      const setNumber = (n) => {
        number = n.slice(0, 20);
        numEl.textContent = number;
        numEl.classList.toggle("long", number.length > 11);
        const c = contactByNumber(number);
        nameEl.textContent = c ? c.name : number.length >= 7 ? "Agregar número" : "";
        nameEl.classList.toggle("add", !c && number.length >= 7);
        delBtn.classList.toggle("show", number.length > 0);
      };
      nameEl.addEventListener("click", () => {
        if (nameEl.classList.contains("add")) contactSheet(sec, null, () => setNumber(number));
      });
      const LETTERS = { 2: "ABC", 3: "DEF", 4: "GHI", 5: "JKL", 6: "MNO", 7: "PQRS", 8: "TUV", 9: "WXYZ", 0: "+" };
      const grid = h("div", { class: "ph-grid" });
      ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"].forEach((k) => {
        let lp = null;
        let longFired = false;
        const b = h("button", { type: "button", class: "ph-key" }, h("span", { class: "ph-key-num", text: k }), h("span", { class: "ph-key-letters", text: LETTERS[k] || (k === "1" ? " " : "") }));
        b.addEventListener("pointerdown", () => {
          longFired = false;
          if (k === "0") {
            lp = setTimeout(() => {
              longFired = true;
              setNumber(number + "+");
              dtmf("+");
            }, 550);
          }
        });
        b.addEventListener("pointerup", () => clearTimeout(lp));
        b.addEventListener("pointerleave", () => clearTimeout(lp));
        b.addEventListener("click", () => {
          if (longFired) return;
          dtmf(k);
          B.haptic(5);
          setNumber(number + k);
        });
        grid.appendChild(b);
      });
      const delBtn = h("button", {
        type: "button",
        class: "ph-del",
        "aria-label": "Borrar",
        html: '<svg width="30" height="24" viewBox="0 0 30 24" fill="currentColor"><path d="M10 2h16a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H10L1.5 12z" opacity=".85"/><path d="M14 8l8 8M22 8l-8 8" stroke="#000" stroke-width="2.2" stroke-linecap="round"/></svg>',
        onclick: () => setNumber(number.slice(0, -1))
      });
      const callBtn = h("button", {
        type: "button",
        class: "ph-call-btn",
        "aria-label": "Llamar",
        html: svg("phone", 32),
        onclick: () => {
          if (!number) {
            const last = recents.find((r) => r.type === "out");
            if (last) setNumber(last.number);
            return;
          }
          const c = contactByNumber(number);
          startCall(c ? { contactId: c.id } : { number });
        }
      });
      kp.append(h("div", { class: "ph-display" }, numEl, nameEl), grid, h("div", { class: "ph-actions" }, h("span"), callBtn, delBtn));
      document.addEventListener("keydown", (e) => {
        if (B.currentUtil() !== "phone" || pane !== "keypad" || call.on || nav.depth() > 1) return;
        if (e.target && /input|textarea/i.test(e.target.tagName)) return;
        if (/^[0-9*#+]$/.test(e.key)) {
          dtmf(e.key);
          setNumber(number + e.key);
        } else if (e.key === "Backspace") setNumber(number.slice(0, -1));
        else if (e.key === "Enter") callBtn.click();
      });

      const tb = tabbar(
        [
          { id: "favorites", icon: "starFill", label: "Favoritos" },
          { id: "recents", icon: "clock", label: "Recientes" },
          { id: "contacts", icon: "person", label: "Contactos" },
          { id: "keypad", icon: "keypad", label: "Teclado" }
        ],
        (id) => {
          nav.popAll();
          pane = id;
          Object.keys(panes).forEach((k) => panes[k].classList.toggle("active", k === id));
          if (id !== "keypad") renderPane(id);
          if (id === "recents") {
            recents.forEach((r) => (r.seen = true));
            saveRecents();
            updatePhoneBadge();
          }
        }
      );
      sec.appendChild(tb.el);
      API.phone.tabs = tb;
      API.phone.renderPane = renderPane;
      API.phone.setNumber = setNumber;
      tb.select(missedCount() ? "recents" : "keypad");
      buildCallUI(sec);
    },
    open(arg) {
      if (!arg) return;
      if (arg.call) startCall(arg.call);
      else if (arg.contact) {
        API.phone.tabs.select("contacts");
        API.phone.openContact(arg.contact);
      } else if (arg.number) {
        API.phone.tabs.select("keypad");
        API.phone.setNumber(arg.number);
      } else if (arg.tab) API.phone.tabs.select(arg.tab);
    }
  });

  function updatePhoneBadge() {
    const n = missedCount();
    setBadge("phone", n);
    if (API.phone.tabs) API.phone.tabs.badge("recents", n);
  }

  function buildCallUI(sec) {
    const nameEl = h("div", { class: "ph-call-name" });
    const statusEl = h("div", { class: "ph-call-status" });
    const avatarHost = h("div", { class: "ph-call-avatar" });
    const btn = (icon, label, fn) => {
      const b = h("button", { type: "button", class: "ph-cbtn" }, h("span", { class: "ph-cbtn-ic", html: svg(icon, 26) }), h("span", { class: "ph-cbtn-label", text: label }));
      b.addEventListener("click", () => {
        B.haptic(6);
        fn(b);
      });
      return b;
    };
    const kpad = h("div", { class: "ph-call-pad" });
    const padDisplay = h("div", { class: "ph-call-pad-display" });
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"].forEach((k) =>
      kpad.appendChild(
        h("button", {
          type: "button",
          class: "ph-key small",
          text: k,
          onclick: () => {
            dtmf(k);
            padDisplay.textContent = (padDisplay.textContent + k).slice(-14);
          }
        })
      )
    );
    const grid = h(
      "div",
      { class: "ph-call-grid" },
      btn("mic", "silencio", (b) => {
        call.muted = !call.muted;
        b.classList.toggle("on", call.muted);
        b.querySelector(".ph-cbtn-ic").innerHTML = svg(call.muted ? "micOff" : "mic", 26);
      }),
      btn("keypad", "teclado", () => ui.classList.toggle("pad-open")),
      btn("speaker", "altavoz", (b) => {
        call.speaker = !call.speaker;
        b.classList.toggle("on", call.speaker);
      }),
      btn("plus", "agregar", () => B.showHud("phone", "Solo una llamada a la vez", "#30d158")),
      btn("video", "FaceTime", () => {
        const target = call.contactId ? { contactId: call.contactId } : { number: call.number };
        endCall();
        setTimeout(() => launch("facetime", null, { call: target }), 300);
      }),
      btn("people", "contactos", () => {
        if (call.contactId) {
          ui.classList.add("minimized");
          API.phone.tabs.select("contacts");
          API.phone.openContact(call.contactId);
        }
      })
    );
    const endBtn = h("button", { type: "button", class: "ph-end", "aria-label": "Colgar", html: svg("phoneDown", 34), onclick: () => endCall() });
    const backPill = h("button", { type: "button", class: "ph-call-return", onclick: () => ui.classList.remove("minimized") }, h("span", { html: svg("phone", 14) }), h("span", { class: "ph-call-return-t" }));
    const ui = h(
      "div",
      { class: "ph-call" },
      h("div", { class: "ph-call-bg" }),
      h("div", { class: "ph-call-head" }, avatarHost, nameEl, statusEl),
      h("div", { class: "ph-call-center" }, grid, h("div", { class: "ph-call-pad-wrap" }, padDisplay, kpad, h("button", { type: "button", class: "ph-pad-hide", text: "Ocultar", onclick: () => ui.classList.remove("pad-open") }))),
      endBtn
    );
    sec.append(ui, backPill);
    API.phone.callUI = { ui, nameEl, statusEl, avatarHost, grid, padDisplay, backPill };
  }

  function startCall(target) {
    if (call.on) return;
    if (B.currentUtil() !== "phone") {
      launch("phone", null, { call: target });
      return;
    }
    ensureBuilt("phone");
    const c = target.contactId ? contactById(target.contactId) : contactByNumber(target.number);
    call.on = true;
    call.contactId = c ? c.id : null;
    call.name = c ? c.name : target.number;
    call.number = c ? c.phone : target.number;
    call.answered = false;
    call.muted = false;
    call.speaker = false;
    const u = API.phone.callUI;
    u.nameEl.textContent = call.name;
    u.statusEl.textContent = "llamando…";
    u.avatarHost.innerHTML = "";
    u.avatarHost.appendChild(avatar(call.name, 96));
    u.padDisplay.textContent = "";
    u.grid.querySelectorAll(".ph-cbtn").forEach((b) => b.classList.remove("on"));
    u.grid.querySelector(".ph-cbtn .ph-cbtn-ic").innerHTML = svg("mic", 26);
    u.ui.classList.remove("pad-open", "minimized", "ended");
    u.ui.classList.add("open");
    ringback(true);
    const answers = Boolean(c) && Math.random() > 0.12;
    call.timers.push(
      setTimeout(() => {
        if (!call.on) return;
        if (!answers) {
          u.statusEl.textContent = "No contesta";
          ringback(false);
          call.timers.push(setTimeout(() => endCall(), 1500));
          return;
        }
        ringback(false);
        call.answered = true;
        call.start = Date.now();
        B.playTones([660, 880], 0.06, 0.08);
        const upd = () => {
          const t = fmtDuration((Date.now() - call.start) / 1000);
          u.statusEl.textContent = t;
          u.backPill.querySelector(".ph-call-return-t").textContent = t;
        };
        upd();
        call.tick = setInterval(upd, 1000);
      }, c ? 2600 + Math.random() * 2200 : 9000)
    );
  }

  function endCall() {
    if (!call.on) return;
    const u = API.phone.callUI;
    call.on = false;
    ringback(false);
    clearInterval(call.tick);
    call.timers.forEach(clearTimeout);
    call.timers = [];
    const dur = call.answered ? Math.round((Date.now() - call.start) / 1000) : 0;
    recents.unshift({ id: uid(), contactId: call.contactId, number: call.number, type: "out", ts: Date.now(), dur, seen: true });
    saveRecents();
    B.playTones([480, 380], 0.12, 0.08);
    u.statusEl.textContent = "Llamada finalizada";
    u.ui.classList.add("ended");
    $("sbTime").classList.remove("in-call");
    setTimeout(() => {
      u.ui.classList.remove("open", "minimized", "pad-open", "ended");
      if (API.phone.renderPane) API.phone.renderPane("recents");
    }, 900);
  }

  ticks.push(() => {
    const show = call.on && call.answered && (B.currentUtil() !== "phone" || (API.phone.callUI && API.phone.callUI.ui.classList.contains("minimized")));
    $("sbTime").classList.toggle("in-call", Boolean(show));
  });

  let convos = store.get("convos", null);
  if (!convos) {
    const now = Date.now();
    convos = [
      {
        id: "v1",
        contactId: "c1",
        unread: 1,
        msgs: [
          { from: "them", text: "¿Viste el TikTok que te pasé? 😂", ts: now - 3 * 3600000 },
          { from: "me", text: "Jajaja sí, ya lo bajé sin marca de agua", ts: now - 3 * 3600000 + 120000 },
          { from: "them", text: "¡Pásame la app! 🙌", ts: now - 20 * 60000 }
        ]
      },
      { id: "v2", contactId: "c6", unread: 0, msgs: [{ from: "them", text: "¡Hola! Soy el asistente de SaveTikiTo 🤖 Escríbeme «descargar», «audio» o «marca de agua» y te explico.", ts: now - 26 * 3600000 }] },
      {
        id: "v3",
        contactId: "c2",
        unread: 0,
        msgs: [
          { from: "them", text: "¿Ya comiste? 🍲", ts: now - 2 * 86400000 },
          { from: "me", text: "Sí ma 😊", ts: now - 2 * 86400000 + 300000 }
        ]
      }
    ];
    store.set("convos", convos);
  }
  const saveConvos = () => store.set("convos", convos);
  const convoTimers = new Map();
  const typing = new Set();
  let activeChat = null;

  function unreadTotal() {
    return convos.reduce((a, c) => a + (c.unread || 0), 0);
  }

  function updateMessagesBadge() {
    setBadge("messages", unreadTotal());
  }

  function convoName(cv) {
    const c = contactById(cv.contactId);
    return c ? c.name : cv.number || "Desconocido";
  }

  function replyFor(text, c) {
    const t = text.toLowerCase();
    if (c.bot) {
      if (/tiktok|descarg|video|link|enlace/.test(t)) return "Para descargar: copia el enlace en TikTok, ábrelo en SaveTikiTo con «Pegar» y toca «Descargar Video HD». ✅";
      if (/marca|agua/.test(t)) return "Todas las descargas salen sin marca de agua 💧🚫";
      if (/mp3|audio|m[uú]sica|m4a/.test(t)) return "Puedes guardar solo el audio en MP3 o M4A. Cámbialo en Ajustes ▸ SaveTikiTo 🎵";
      if (/hola|buen|hey/.test(t)) return "¡Hola! 👋 ¿En qué te ayudo hoy?";
      if (/gracias/.test(t)) return "¡Con gusto! 💜";
      return "Escríbeme «descargar», «audio» o «marca de agua» y te explico 😉";
    }
    if (c.id === "c2" && Math.random() < 0.4) return pick(["¿Ya comiste, mijo? 🍲", "Cuídate mucho ❤️", "Háblame más seguido 😌", "Ok hijo 👍"]);
    if (/^(hola|holi|hey|buenas|qu[eé] onda)/.test(t)) return pick(["¡Hola! 👋", "Holaaa 😄", "¿Qué onda? 😎"]);
    if (/jaja|jeje|xd|lol/.test(t)) return pick(["😂😂😂", "JAJAJA", "Me muero 🤣"]);
    if (/gracias/.test(t)) return pick(["¡De nada! 💜", "Cuando quieras 😉"]);
    if (/video|tiktok/.test(t)) return pick(["Pásamelo, lo bajo con SaveTikiTo 🔥", "¿Sin marca de agua? 👀"]);
    if (/adi[oó]s|bye|nos vemos|cu[ií]date/.test(t)) return pick(["¡Bye! 👋", "Nos vemos 😊"]);
    if (/\?\s*$/.test(t)) return pick(["Mmm, déjame pensarlo 🤔", "¡Sí! 😁", "Creo que no 😅", "Buena pregunta jaja"]);
    return pick(["Va 👍", "Ok ok", "Jajaja sí", "¡Qué bien!", "Te marco al rato 📞", "😮", "Ándale 🙌", "Me late 😄"]);
  }

  function scheduleReply(cv) {
    const c = contactById(cv.contactId);
    if (!c) return;
    const prev = convoTimers.get(cv.id) || [];
    prev.forEach(clearTimeout);
    const last = cv.msgs[cv.msgs.length - 1].text;
    const t1 = setTimeout(() => {
      typing.add(cv.id);
      if (API.messages && API.messages.refreshChat) API.messages.refreshChat(cv.id);
    }, 700 + Math.random() * 700);
    const t2 = setTimeout(() => {
      typing.delete(cv.id);
      const text = replyFor(last, c);
      cv.msgs.push({ from: "them", text, ts: Date.now() });
      const visible = activeChat === cv.id && B.currentUtil() === "messages";
      if (!visible) {
        cv.unread = (cv.unread || 0) + 1;
        B.pushSystemNotification({ app: "messages", appName: "Mensajes", title: c.name, text, payload: { convo: cv.id } });
      } else {
        B.playTones([1046.5, 1318.5], 0.07, 0.12);
      }
      saveConvos();
      updateMessagesBadge();
      if (API.messages && API.messages.refreshChat) API.messages.refreshChat(cv.id);
      if (API.messages && API.messages.refreshList) API.messages.refreshList();
    }, 2200 + Math.random() * 2000);
    convoTimers.set(cv.id, [t1, t2]);
  }

  function convoFor(contactId) {
    let cv = convos.find((x) => x.contactId === contactId);
    if (!cv) {
      cv = { id: "v" + uid(), contactId, unread: 0, msgs: [] };
      convos.unshift(cv);
      saveConvos();
    }
    return cv;
  }

  API.messages = {};

  createApp("messages", {
    build(sec) {
      const host = h("div", { class: "ap-navhost" });
      sec.appendChild(host);
      const nav = navStack(host);
      const root = view();
      const sc = scrollArea();
      let editing = false;
      let q = "";
      const listHost = h("div");
      const editBtn = gbtn(null, () => {
        editing = !editing;
        editBtn.querySelector("span").textContent = editing ? "OK" : "Editar";
        renderList();
      }, { text: "Editar" });
      const sf = searchField("Buscar", (v) => {
        q = v.toLowerCase();
        renderList();
      });
      sc.append(largeTitle("Mensajes"), sf, listHost);
      root.append(sc, topbar(editBtn, "", gbtn("compose", () => newMessage(), { label: "Nuevo mensaje" }), "float"));
      nav.reset(root);
      root._refresh = renderList;

      function renderList() {
        listHost.innerHTML = "";
        const list = convos
          .filter((cv) => cv.msgs.length || cv.id === activeChat)
          .filter((cv) => !q || convoName(cv).toLowerCase().includes(q) || cv.msgs.some((m) => m.text.toLowerCase().includes(q)))
          .sort((a, b) => (b.msgs.length ? b.msgs[b.msgs.length - 1].ts : 0) - (a.msgs.length ? a.msgs[a.msgs.length - 1].ts : 0));
        if (!list.length) {
          listHost.append(emptyState("message", q ? "Sin resultados" : "Sin mensajes"));
          return;
        }
        const g = h("div", { class: "ms-convos" });
        list.forEach((cv) => {
          const last = cv.msgs[cv.msgs.length - 1];
          const name = convoName(cv);
          g.appendChild(
            h(
              "div",
              { class: "ms-convo" + (cv.unread ? " unread" : "") },
              editing
                ? h("button", {
                    type: "button",
                    class: "ms-del",
                    html: svg("minus", 14),
                    "aria-label": "Eliminar",
                    onclick: () =>
                      appAlert(sec, "¿Eliminar conversación?", "Se borrará la conversación con " + name + ".", "Eliminar", () => {
                        convos = convos.filter((x) => x !== cv);
                        saveConvos();
                        updateMessagesBadge();
                        renderList();
                      })
                  })
                : h("span", { class: "ms-dot" }),
              h(
                "button",
                { type: "button", class: "ms-convo-main", onclick: () => !editing && openChat(cv.id) },
                avatar(name, 46),
                h("span", { class: "ms-convo-text" }, h("span", { class: "ms-convo-top" }, h("span", { class: "ms-convo-name", text: name }), h("span", { class: "ms-convo-time", text: last ? fmtShortDate(last.ts) : "" })), h("span", { class: "ms-convo-prev", text: typing.has(cv.id) ? "Escribiendo…" : last ? (last.from === "me" ? "Tú: " : "") + last.text : "" }))
              )
            )
          );
        });
        listHost.append(g);
      }
      API.messages.refreshList = renderList;

      function chatView(cv) {
        const v = view("ms-chat");
        const name = convoName(cv);
        const list = h("div", { class: "ms-thread" });
        const input = h("textarea", { class: "ms-input", rows: "1", placeholder: "Mensaje", "aria-label": "Mensaje" });
        const send = h("button", { type: "button", class: "ms-send", "aria-label": "Enviar", html: svg("arrowUp", 18) });
        const doSend = () => {
          const text = input.value.trim();
          if (!text) return;
          cv.msgs.push({ from: "me", text, ts: Date.now() });
          input.value = "";
          input.style.height = "";
          send.classList.remove("show");
          saveConvos();
          B.playTones([880, 1318.5], 0.05, 0.1);
          B.haptic(8);
          render(true);
          scheduleReply(cv);
        };
        send.addEventListener("click", doSend);
        input.addEventListener("input", () => {
          send.classList.toggle("show", input.value.trim().length > 0);
          input.style.height = "";
          input.style.height = Math.min(110, input.scrollHeight) + "px";
        });
        input.addEventListener("keydown", (e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            doSend();
          }
        });
        function render(animateLast) {
          list.innerHTML = "";
          let lastTs = 0;
          cv.msgs.forEach((m, i) => {
            if (m.ts - lastTs > 30 * 60000) {
              const d = new Date(m.ts);
              list.appendChild(h("div", { class: "ms-stamp", text: (isSameDay(d, new Date()) ? "Hoy " : cap(d.toLocaleDateString("es-MX", { weekday: "short", day: "numeric", month: "short" })) + " ") + timeText(d) }));
            }
            lastTs = m.ts;
            const next = cv.msgs[i + 1];
            const tail = !next || next.from !== m.from || next.ts - m.ts > 60000;
            const b = h("div", { class: "ms-bubble " + (m.from === "me" ? "me" : "them") + (tail ? " tail" : "") + (animateLast && i === cv.msgs.length - 1 ? " pop" : ""), text: m.text });
            list.appendChild(b);
          });
          const lastMine = [...cv.msgs].reverse().find((m) => m.from === "me");
          if (lastMine && cv.msgs[cv.msgs.length - 1] === lastMine) list.appendChild(h("div", { class: "ms-receipt", text: "Entregado" }));
          if (typing.has(cv.id)) list.appendChild(h("div", { class: "ms-bubble them typing" }, h("i"), h("i"), h("i")));
          requestAnimationFrame(() => (list.scrollTop = list.scrollHeight));
        }
        v._render = render;
        render(false);
        const head = h(
          "button",
          {
            type: "button",
            class: "ms-head",
            onclick: () => {
              if (cv.contactId) launch("phone", null, { contact: cv.contactId });
            }
          },
          avatar(name, 40),
          h("span", { class: "ms-head-name", text: name })
        );
        v.append(
          list,
          h("div", { class: "ms-top" }, gbtn("back", () => nav.pop(), { label: "Atrás" }), head, gbtn("video", () => cv.contactId && launch("facetime", null, { call: { contactId: cv.contactId } }), { label: "FaceTime" })),
          h("div", { class: "ms-compose" }, h("button", { type: "button", class: "ms-plus", html: svg("plus", 18), "aria-label": "Más", onclick: () => B.showHud("sparkles", "Pronto: fotos y stickers", "#0a84ff") }), h("div", { class: "ms-field" }, input, send))
        );
        v._onLeave = () => {
          activeChat = null;
          renderList();
        };
        return v;
      }

      function openChat(id) {
        const cv = convos.find((x) => x.id === id);
        if (!cv) return;
        if (nav.depth() > 1) nav.popAll();
        activeChat = cv.id;
        cv.unread = 0;
        saveConvos();
        updateMessagesBadge();
        const v = chatView(cv);
        nav.push(v);
        API.messages.refreshChat = (cid) => {
          if (cid === cv.id && v.isConnected) v._render(true);
          renderList();
        };
      }
      API.messages.openChat = openChat;

      function newMessage() {
        const to = inp({ placeholder: "Nombre o número" });
        const results = h("div", { class: "ap-group ms-pick" });
        const draw = () => {
          results.innerHTML = "";
          const qq = to.value.trim().toLowerCase();
          const list = qq ? API.phone.searchContacts(qq) : sortedContacts();
          list.forEach((c) =>
            results.appendChild(
              row({
                lead: avatar(c.name, 32),
                title: c.name,
                sub: c.phone,
                onClick: () => {
                  sheet.close();
                  setTimeout(() => openChat(convoFor(c.id).id), 300);
                }
              })
            )
          );
          if (!list.length) results.appendChild(h("div", { class: "ap-empty-text pad", text: "Sin coincidencias" }));
        };
        to.addEventListener("input", draw);
        draw();
        const sheet = openSheet(sec, { title: "Nuevo mensaje", body: h("div", { class: "ap-form" }, h("div", { class: "ap-group" }, field("Para:", to)), results), tall: true });
        setTimeout(() => to.focus(), 350);
      }

      renderList();
    },
    open(arg) {
      if (arg && arg.contact) API.messages.openChat(convoFor(arg.contact).id);
      else if (arg && arg.convo) API.messages.openChat(arg.convo);
      else if (activeChat && API.messages.refreshChat) API.messages.refreshChat(activeChat);
    },
    close() {}
  });

  let ftRecents = store.get("ftRecents", []);
  const ft = { on: false, stream: null, facing: "user", mic: true, cam: true, start: 0, tick: null, timers: [], contactId: null, name: "" };

  createApp("facetime", {
    dark: true,
    build(sec) {
      const sc = scrollArea();
      const listHost = h("div");
      sc.append(
        largeTitle("FaceTime"),
        h(
          "div",
          { class: "ft-actions" },
          h("button", { type: "button", class: "ft-pill", onclick: () => copyText(location.href.split("#")[0] + "#facetime", "Enlace de FaceTime copiado") }, h("span", { html: svg("link", 18) }), h("span", { text: "Crear enlace" })),
          h("button", { type: "button", class: "ft-pill green", onclick: () => pickContact() }, h("span", { html: svg("video", 18) }), h("span", { text: "Nuevo FaceTime" }))
        ),
        listHost
      );
      sec.appendChild(sc);
      function render() {
        listHost.innerHTML = "";
        if (ftRecents.length) {
          listHost.append(
            group(
              ftRecents.slice(0, 12).map((r) => {
                const c = contactById(r.contactId);
                const name = c ? c.name : r.name;
                return row({ lead: avatar(name, 40), title: name, sub: "Video · " + (r.dur ? fmtDuration(r.dur) : "Sin respuesta"), value: fmtShortDate(r.ts), onClick: () => startFT(c ? c.id : null, name) });
              }),
              "Recientes"
            )
          );
        }
        listHost.append(
          h("div", { class: "ap-section" }, h("div", { class: "ap-section-header", text: "Sugerencias" }), h("div", { class: "ft-suggest" }, sortedContacts().filter((c) => !c.bot).slice(0, 6).map((c) => h("button", { type: "button", class: "ft-sugg", onclick: () => startFT(c.id, c.name) }, avatar(c.name, 58), h("span", { text: c.name.split(" ")[0] })))))
        );
      }
      render();
      API.facetime = { render };

      function pickContact() {
        const list = h("div", { class: "ap-group" }, sortedContacts().filter((c) => !c.bot).map((c) => row({ lead: avatar(c.name, 32), title: c.name, trail: h("span", { class: "ap-row-ic green", html: svg("video", 18) }), onClick: () => {
          s.close();
          setTimeout(() => startFT(c.id, c.name), 300);
        } })));
        const s = openSheet(sec, { title: "Nuevo FaceTime", body: h("div", { class: "ap-form" }, list), tall: true });
      }

      const remote = h("div", { class: "ft-remote" });
      const nameEl = h("div", { class: "ft-name" });
      const statusEl = h("div", { class: "ft-status" });
      const selfVideo = h("video", { class: "ft-self-video", playsinline: true, muted: true, autoplay: true, "data-no-claim": true });
      selfVideo.muted = true;
      const selfMsg = h("div", { class: "ft-self-msg", text: "Cámara no disponible" });
      const self = h("div", { class: "ft-self" }, selfVideo, selfMsg);
      const ctl = (icon, label, fn, cls) => h("button", { type: "button", class: "ft-ctl " + (cls || ""), "aria-label": label, html: svg(icon, 24), onclick: (e) => {
        B.haptic(6);
        fn(e.currentTarget);
      } });
      const micBtn = ctl("mic", "Micrófono", (b) => {
        ft.mic = !ft.mic;
        b.innerHTML = svg(ft.mic ? "mic" : "micOff", 24);
        b.classList.toggle("off", !ft.mic);
      });
      const camBtn = ctl("video", "Cámara", (b) => {
        ft.cam = !ft.cam;
        if (ft.stream) ft.stream.getVideoTracks().forEach((t) => (t.enabled = ft.cam));
        b.innerHTML = svg(ft.cam ? "video" : "videoOff", 24);
        b.classList.toggle("off", !ft.cam);
        self.classList.toggle("cam-off", !ft.cam);
      });
      const ui = h(
        "div",
        { class: "ft-call" },
        remote,
        h("div", { class: "ft-head" }, nameEl, statusEl),
        self,
        h("div", { class: "ft-controls" }, micBtn, camBtn, ctl("flip", "Cambiar cámara", () => {
          ft.facing = ft.facing === "user" ? "environment" : "user";
          startStream();
        }), ctl("close", "Colgar", () => endFT(), "end"))
      );
      sec.appendChild(ui);

      let drag = null;
      self.addEventListener("pointerdown", (e) => {
        drag = { x: e.clientX, y: e.clientY, r: self.getBoundingClientRect(), host: ui.getBoundingClientRect() };
        self.setPointerCapture(e.pointerId);
        self.classList.add("dragging");
      });
      self.addEventListener("pointermove", (e) => {
        if (!drag) return;
        self.style.transform = `translate(${e.clientX - drag.x}px, ${e.clientY - drag.y}px)`;
      });
      self.addEventListener("pointerup", (e) => {
        if (!drag) return;
        const cx = drag.r.left + drag.r.width / 2 + (e.clientX - drag.x) - drag.host.left;
        const cy = drag.r.top + drag.r.height / 2 + (e.clientY - drag.y) - drag.host.top;
        self.classList.remove("dragging");
        self.style.transform = "";
        self.dataset.corner = (cy < drag.host.height / 2 ? "t" : "b") + (cx < drag.host.width / 2 ? "l" : "r");
        drag = null;
      });

      async function startStream() {
        if (ft.stream) ft.stream.getTracks().forEach((t) => t.stop());
        ft.stream = null;
        self.classList.remove("no-cam");
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          self.classList.add("no-cam");
          return;
        }
        try {
          const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: ft.facing }, audio: false });
          if (!ft.on) {
            st.getTracks().forEach((t) => t.stop());
            return;
          }
          ft.stream = st;
          st.getVideoTracks().forEach((t) => (t.enabled = ft.cam));
          selfVideo.srcObject = st;
          selfVideo.classList.toggle("mirror", ft.facing === "user");
          selfVideo.play().catch(() => {});
        } catch (_) {
          self.classList.add("no-cam");
        }
      }

      function startFT(contactId, name) {
        if (ft.on) return;
        ft.on = true;
        ft.contactId = contactId;
        ft.name = name || "FaceTime";
        ft.mic = true;
        ft.cam = true;
        micBtn.innerHTML = svg("mic", 24);
        camBtn.innerHTML = svg("video", 24);
        micBtn.classList.remove("off");
        camBtn.classList.remove("off");
        self.classList.remove("cam-off");
        nameEl.textContent = ft.name;
        statusEl.textContent = "FaceTime…";
        remote.innerHTML = "";
        remote.appendChild(h("div", { class: "ft-remote-bg", style: `background:radial-gradient(circle at 50% 35%, ${colorFor(ft.name)}, #0b0b10 75%)` }));
        remote.appendChild(h("div", { class: "ft-remote-av" }, avatar(ft.name, 120)));
        ui.classList.add("open");
        ui.classList.remove("live");
        startStream();
        ringback(true);
        ft.timers.push(
          setTimeout(() => {
            if (!ft.on) return;
            ringback(false);
            ui.classList.add("live");
            ft.start = Date.now();
            const upd = () => (statusEl.textContent = fmtDuration((Date.now() - ft.start) / 1000));
            upd();
            ft.tick = setInterval(upd, 1000);
          }, 3200)
        );
      }

      function endFT() {
        if (!ft.on) return;
        ft.on = false;
        ringback(false);
        ft.timers.forEach(clearTimeout);
        ft.timers = [];
        clearInterval(ft.tick);
        if (ft.stream) ft.stream.getTracks().forEach((t) => t.stop());
        ft.stream = null;
        selfVideo.srcObject = null;
        const dur = ft.start && ui.classList.contains("live") ? Math.round((Date.now() - ft.start) / 1000) : 0;
        ft.start = 0;
        ftRecents.unshift({ contactId: ft.contactId, name: ft.name, ts: Date.now(), dur });
        ftRecents = ftRecents.slice(0, 30);
        store.set("ftRecents", ftRecents);
        ui.classList.remove("open", "live");
        render();
      }
      API.facetime.start = startFT;
      API.facetime.end = endFT;
    },
    open(arg) {
      if (arg && arg.call) {
        const c = arg.call.contactId ? contactById(arg.call.contactId) : contactByNumber(arg.call.number);
        API.facetime.start(c ? c.id : null, c ? c.name : arg.call.number);
      }
    },
    close() {
      if (API.facetime && API.facetime.end) API.facetime.end();
    }
  });

  function mulberry(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hashStr(s) {
    let x = 2166136261;
    for (const ch of String(s)) x = Math.imul(x ^ ch.charCodeAt(0), 16777619) >>> 0;
    return x;
  }

  function dragBar(bar, onValue, onEnd) {
    let active = false;
    const apply = (x) => {
      const r = bar.getBoundingClientRect();
      onValue(clamp((x - r.left) / Math.max(1, r.width), 0, 1));
    };
    bar.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      active = true;
      bar.classList.add("dragging");
      if (bar.setPointerCapture) bar.setPointerCapture(e.pointerId);
      apply(e.clientX);
    });
    bar.addEventListener("pointermove", (e) => {
      if (active) apply(e.clientX);
    });
    const end = () => {
      if (!active) return;
      active = false;
      bar.classList.remove("dragging");
      if (onEnd) onEnd();
    };
    bar.addEventListener("pointerup", end);
    bar.addEventListener("pointercancel", end);
    bar.addEventListener("click", (e) => e.stopPropagation());
  }

  function progressBar(cls) {
    const fill = h("i");
    const knob = h("b");
    const bar = h("div", { class: "ap-bar " + (cls || "") }, h("span", { class: "ap-bar-track" }, fill), knob);
    bar.set = (v) => {
      const p = clamp(v || 0, 0, 1) * 100;
      fill.style.width = p + "%";
      knob.style.left = p + "%";
    };
    return bar;
  }

  const TRACKS = [
    { id: "t1", title: "Neón Nocturno", artist: "SaveTikiTo Sounds", bpm: 104, root: 57, minor: true, prog: [0, 8, 3, 10], pad: "sawtooth", lead: "triangle", colors: ["#ff2d95", "#5b2bff"], dur: 44 },
    { id: "t2", title: "Brisa de Verano", artist: "Lumen", bpm: 116, root: 60, minor: false, prog: [0, 7, 9, 5], pad: "triangle", lead: "square", colors: ["#ffb347", "#ff5f6d"], dur: 42 },
    { id: "t3", title: "Lluvia Lo‑Fi", artist: "Café Beats", bpm: 80, root: 62, minor: false, prog: [0, 9, 5, 7], pad: "sine", lead: "triangle", colors: ["#4facfe", "#1c2a5a"], dur: 46 },
    { id: "t4", title: "Pixel Dreams", artist: "8‑Bit Club", bpm: 132, root: 64, minor: true, prog: [0, 5, 8, 7], pad: "square", lead: "square", colors: ["#00f5a0", "#00a2f5"], dur: 40 },
    { id: "t5", title: "Cristal Líquido", artist: "Material Waves", bpm: 96, root: 55, minor: false, prog: [0, 4, 9, 5], pad: "triangle", lead: "sine", colors: ["#c3c0ff", "#3932b5"], dur: 44 },
    { id: "t6", title: "Atardecer en CDMX", artist: "Los Sintetizadores", bpm: 90, root: 58, minor: true, prog: [0, 3, 8, 7], pad: "sawtooth", lead: "triangle", colors: ["#f7971e", "#7b2ff7"], dur: 44 }
  ];
  const trackUrls = new Map();
  const artCache = new Map();

  function trackArt(t) {
    if (artCache.has(t.id)) return artCache.get(t.id);
    const c = document.createElement("canvas");
    c.width = c.height = 360;
    const x = c.getContext("2d");
    const r = mulberry(hashStr(t.id + t.title));
    const g = x.createLinearGradient(0, 0, 360, 360);
    g.addColorStop(0, t.colors[0]);
    g.addColorStop(1, t.colors[1]);
    x.fillStyle = g;
    x.fillRect(0, 0, 360, 360);
    x.globalCompositeOperation = "screen";
    for (let i = 0; i < 6; i++) {
      const cx = r() * 360;
      const cy = r() * 360;
      const rad = 60 + r() * 140;
      const rg = x.createRadialGradient(cx, cy, 0, cx, cy, rad);
      rg.addColorStop(0, `rgba(255,255,255,${0.18 + r() * 0.25})`);
      rg.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = rg;
      x.beginPath();
      x.arc(cx, cy, rad, 0, Math.PI * 2);
      x.fill();
    }
    x.globalCompositeOperation = "source-over";
    x.strokeStyle = "rgba(255,255,255,0.35)";
    x.lineWidth = 2;
    for (let k = 0; k < 5; k++) {
      x.beginPath();
      const base = 120 + k * 32;
      const ph = r() * 6;
      for (let px = 0; px <= 360; px += 6) {
        const py = base + Math.sin(px / 38 + ph) * (14 + k * 4);
        if (px === 0) x.moveTo(px, py);
        else x.lineTo(px, py);
      }
      x.stroke();
    }
    const url = c.toDataURL("image/jpeg", 0.88);
    artCache.set(t.id, url);
    return url;
  }

  function wavBlob(buf) {
    const ch = buf.getChannelData(0);
    const n = ch.length;
    const ab = new ArrayBuffer(44 + n * 2);
    const dv = new DataView(ab);
    const w = (o, s) => {
      for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i));
    };
    w(0, "RIFF");
    dv.setUint32(4, 36 + n * 2, true);
    w(8, "WAVE");
    w(12, "fmt ");
    dv.setUint32(16, 16, true);
    dv.setUint16(20, 1, true);
    dv.setUint16(22, 1, true);
    dv.setUint32(24, buf.sampleRate, true);
    dv.setUint32(28, buf.sampleRate * 2, true);
    dv.setUint16(32, 2, true);
    dv.setUint16(34, 16, true);
    w(36, "data");
    dv.setUint32(40, n * 2, true);
    let o = 44;
    for (let i = 0; i < n; i++, o += 2) {
      const v = clamp(ch[i], -1, 1);
      dv.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true);
    }
    return new Blob([ab], { type: "audio/wav" });
  }

  async function renderTrack(t) {
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OAC) throw new Error("no-audio");
    const sr = 22050;
    const ctx = new OAC(1, Math.floor(sr * t.dur), sr);
    const r = mulberry(hashStr(t.id));
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.75, 0);
    master.gain.setValueAtTime(0.75, Math.max(0, t.dur - 3));
    master.gain.linearRampToValueAtTime(0.0001, t.dur - 0.05);
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp);
    comp.connect(ctx.destination);
    const noise = ctx.createBuffer(1, sr, sr);
    const nd = noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const beat = 60 / t.bpm;
    const bar = beat * 4;
    const bars = Math.floor((t.dur - 0.5) / bar);
    const third = (off) => (t.minor ? ([0, 5, 7].includes(off % 12) ? 3 : 4) : [2, 4, 9].includes(off % 12) ? 3 : 4);

    function note(freq, start, dur, type, vol, cutoff) {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(freq, start);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(vol, start + Math.min(0.04, dur * 0.2));
      g.gain.setTargetAtTime(0.0001, start + dur * 0.6, dur * 0.25);
      let node = o;
      if (cutoff) {
        const f = ctx.createBiquadFilter();
        f.type = "lowpass";
        f.frequency.setValueAtTime(cutoff, start);
        o.connect(f);
        node = f;
      }
      node.connect(g);
      g.connect(master);
      o.start(start);
      o.stop(start + dur + 0.4);
    }
    function kick(at) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.setValueAtTime(140, at);
      o.frequency.exponentialRampToValueAtTime(42, at + 0.14);
      g.gain.setValueAtTime(0.85, at);
      g.gain.exponentialRampToValueAtTime(0.001, at + 0.32);
      o.connect(g);
      g.connect(master);
      o.start(at);
      o.stop(at + 0.34);
    }
    function hit(at, dur, vol, type, freq) {
      const s = ctx.createBufferSource();
      s.buffer = noise;
      const f = ctx.createBiquadFilter();
      f.type = type;
      f.frequency.setValueAtTime(freq, at);
      const g = ctx.createGain();
      g.gain.setValueAtTime(vol, at);
      g.gain.exponentialRampToValueAtTime(0.001, at + dur);
      s.connect(f);
      f.connect(g);
      g.connect(master);
      s.start(at, r() * 0.5);
      s.stop(at + dur + 0.02);
    }
    const melody = [];
    for (let i = 0; i < 16; i++) melody.push(r() < 0.62 ? [0, 2, 4, 7, 9, 12][Math.floor(r() * 6)] : null);
    for (let b = 0; b < bars; b++) {
      const t0 = b * bar;
      const off = t.prog[b % t.prog.length];
      const root = t.root + off;
      const tri = [0, third(off), 7];
      tri.forEach((iv) => note(mtof(root + iv), t0, bar * 0.97, t.pad, 0.045, t.pad === "sine" ? 0 : 1500));
      if (b >= 1) {
        [0, 1.5, 2, 3.5].forEach((k, i) => note(mtof(root - 12), t0 + k * beat, beat * (i % 2 ? 0.45 : 0.9), "triangle", 0.2, 900));
      }
      if (b >= 2 && b < bars - 1) {
        kick(t0);
        kick(t0 + 2 * beat);
        if (t.bpm > 100) kick(t0 + 3.5 * beat);
        hit(t0 + beat, 0.2, 0.32, "bandpass", 1800);
        hit(t0 + 3 * beat, 0.2, 0.32, "bandpass", 1800);
        for (let i = 0; i < 8; i++) hit(t0 + (i * beat) / 2, 0.05, i % 2 ? 0.08 : 0.13, "highpass", 7000);
      }
      if (b >= 4) {
        for (let i = 0; i < 8; i++) {
          const iv = [0, tri[1], 7, 12, 7, tri[1], 0, 12][(i + b) % 8];
          note(mtof(root + 12 + iv), t0 + (i * beat) / 2, beat * 0.42, t.lead, 0.035, 3400);
        }
      }
      if (b >= 8 && b < bars - 2) {
        for (let i = 0; i < 4; i++) {
          const m = melody[(b * 4 + i) % 16];
          if (m !== null) note(mtof(root + 24 + m - (m > 7 ? 12 : 0)), t0 + i * beat, beat * 0.85, "sine", 0.06);
        }
      }
    }
    const buf = await ctx.startRendering();
    return URL.createObjectURL(wavBlob(buf));
  }

  function getTrackUrl(t) {
    if (!trackUrls.has(t.id)) {
      const p = renderTrack(t).catch((e) => {
        trackUrls.delete(t.id);
        throw e;
      });
      trackUrls.set(t.id, p);
    }
    return trackUrls.get(t.id);
  }

  const mu = { idx: -1, shuffle: false, repeat: false, loading: false, audio: null };

  createApp("music", {
    build(sec) {
      const audio = h("audio", { preload: "auto", class: "hidden" });
      mu.audio = audio;
      sec.appendChild(audio);
      const sc = scrollArea("mu-scroll");
      const forYou = h("div", { class: "mu-cards" });
      const songs = h("div");
      const dl = h("div");
      sc.append(largeTitle("Música"), h("div", { class: "ap-section-header big", text: "Para ti" }), forYou, h("div", { class: "ap-section-header big", text: "Canciones" }), songs, dl);
      sec.appendChild(sc);

      TRACKS.forEach((t, i) => {
        forYou.appendChild(
          h(
            "button",
            { type: "button", class: "mu-card", onclick: () => playIndex(i) },
            h("img", { src: trackArt(t), alt: "" }),
            h("span", { class: "mu-card-title", text: t.title }),
            h("span", { class: "mu-card-sub", text: t.artist })
          )
        );
      });

      function renderSongs() {
        songs.innerHTML = "";
        songs.appendChild(
          group(
            TRACKS.map((t, i) =>
              row({
                lead: h("span", { class: "mu-thumb" }, h("img", { src: trackArt(t), alt: "" }), mu.idx === i ? h("span", { class: "mu-eq" + (audio.paused ? " paused" : "") }, h("i"), h("i"), h("i")) : null),
                title: t.title,
                sub: t.artist,
                value: fmtDuration(t.dur),
                cls: mu.idx === i ? "mu-current" : "",
                onClick: () => (mu.idx === i ? toggle() : playIndex(i))
              })
            )
          )
        );
        dl.innerHTML = "";
        const audios = ST.libraryRecords.filter((r) => String(r.mimeType).startsWith("audio/"));
        if (audios.length) {
          dl.appendChild(h("div", { class: "ap-section-header big", text: "Descargas de SaveTikiTo" }));
          dl.appendChild(group(audios.map((r) => row({ lead: sqIcon("music", "#5b2bff", 44), title: r.displayName.replace(/^SaveTikiTO_/, ""), sub: B.formatBytes(r.sizeBytes) }))));
        }
      }

      const miniArt = h("img", { alt: "" });
      const miniTitle = h("span", { class: "mu-mini-title", text: "No se reproduce" });
      const miniPlay = h("button", { type: "button", class: "mu-mini-btn", html: svg("play", 22), "aria-label": "Reproducir", onclick: (e) => {
        e.stopPropagation();
        toggle();
      } });
      const miniNext = h("button", { type: "button", class: "mu-mini-btn", html: svg("next", 22), "aria-label": "Siguiente", onclick: (e) => {
        e.stopPropagation();
        step(1);
      } });
      const mini = h("div", { class: "mu-mini", onclick: () => mu.idx >= 0 && full.classList.add("open") }, h("span", { class: "mu-mini-art" }, miniArt), miniTitle, miniPlay, miniNext);
      sec.appendChild(mini);

      const fArt = h("img", { alt: "" });
      const fBg = h("div", { class: "mu-full-bg" });
      const fTitle = h("div", { class: "mu-full-title" });
      const fArtist = h("div", { class: "mu-full-artist" });
      const fBar = progressBar("mu-full-bar");
      const fCur = h("span", { text: "0:00" });
      const fLeft = h("span", { text: "-0:00" });
      const fPlay = h("button", { type: "button", class: "mu-ctl big", html: svg("play", 44), "aria-label": "Reproducir", onclick: () => toggle() });
      const vol = progressBar("mu-vol");
      const shuffleBtn = h("button", { type: "button", class: "mu-mode", html: svg("shuffle", 20), "aria-label": "Aleatorio", onclick: () => {
        mu.shuffle = !mu.shuffle;
        shuffleBtn.classList.toggle("on", mu.shuffle);
      } });
      const repeatBtn = h("button", { type: "button", class: "mu-mode", html: svg("repeat", 20), "aria-label": "Repetir", onclick: () => {
        mu.repeat = !mu.repeat;
        repeatBtn.classList.toggle("on", mu.repeat);
      } });
      const full = h(
        "div",
        { class: "mu-full" },
        fBg,
        h("button", { type: "button", class: "mu-full-close", html: svg("down", 26), "aria-label": "Cerrar", onclick: () => full.classList.remove("open") }),
        h("div", { class: "mu-full-art" }, fArt),
        h("div", { class: "mu-full-meta" }, fTitle, fArtist),
        fBar,
        h("div", { class: "mu-full-times" }, fCur, fLeft),
        h("div", { class: "mu-full-ctls" }, h("button", { type: "button", class: "mu-ctl", html: svg("prev", 34), "aria-label": "Anterior", onclick: () => step(-1) }), fPlay, h("button", { type: "button", class: "mu-ctl", html: svg("next", 34), "aria-label": "Siguiente", onclick: () => step(1) })),
        h("div", { class: "mu-full-vol" }, h("span", { html: svg("speakerLow", 16) }), vol, h("span", { html: svg("speaker", 18) })),
        h("div", { class: "mu-full-modes" }, shuffleBtn, repeatBtn)
      );
      sec.appendChild(full);
      dragBar(fBar, (v) => {
        if (audio.duration) audio.currentTime = v * audio.duration;
        fBar.set(v);
      });
      dragBar(vol, (v) => {
        B.setVolume(v, false);
        vol.set(v);
      });

      function updateUI() {
        const t = TRACKS[mu.idx];
        const playing = !audio.paused;
        miniPlay.innerHTML = svg(mu.loading ? "more" : playing ? "pause" : "play", 22);
        fPlay.innerHTML = svg(playing ? "pause" : "play", 44);
        mini.classList.toggle("active", mu.idx >= 0);
        full.classList.toggle("paused", !playing);
        if (t) {
          miniArt.src = trackArt(t);
          miniTitle.textContent = mu.loading ? "Preparando “" + t.title + "”…" : t.title;
          fArt.src = trackArt(t);
          fBg.style.backgroundImage = `url("${trackArt(t)}")`;
          fTitle.textContent = t.title;
          fArtist.textContent = t.artist;
        }
        vol.set(S.volume);
        renderSongs();
      }

      function timeUI() {
        const d = audio.duration || 0;
        const c = audio.currentTime || 0;
        if (!fBar.classList.contains("dragging")) fBar.set(d ? c / d : 0);
        fCur.textContent = fmtDuration(c);
        fLeft.textContent = "-" + fmtDuration(Math.max(0, d - c));
      }

      async function playIndex(i) {
        const t = TRACKS[(i + TRACKS.length) % TRACKS.length];
        mu.idx = TRACKS.indexOf(t);
        mu.loading = true;
        audio.pause();
        updateUI();
        try {
          const url = await getTrackUrl(t);
          if (TRACKS[mu.idx] !== t) return;
          mu.loading = false;
          audio.src = url;
          audio.volume = S.volume;
          await audio.play().catch(() => {});
        } catch (_) {
          mu.loading = false;
          B.showHud("music", "Tu navegador no puede generar audio", "#ff3b30");
        }
        updateUI();
        B.renderNowPlaying();
      }

      function toggle() {
        if (mu.idx < 0) {
          playIndex(0);
          return;
        }
        if (mu.loading) return;
        if (audio.paused) audio.play().catch(() => {});
        else audio.pause();
      }

      function step(d) {
        if (mu.idx < 0) return playIndex(0);
        if (d < 0 && audio.currentTime > 3) {
          audio.currentTime = 0;
          return;
        }
        let n = mu.idx + d;
        if (mu.shuffle && TRACKS.length > 1) {
          do n = Math.floor(Math.random() * TRACKS.length);
          while (n === mu.idx);
        }
        playIndex(n);
      }

      audio.addEventListener("play", updateUI);
      audio.addEventListener("pause", updateUI);
      audio.addEventListener("timeupdate", timeUI);
      audio.addEventListener("loadedmetadata", timeUI);
      audio.addEventListener("ended", () => {
        if (mu.repeat) {
          audio.currentTime = 0;
          audio.play().catch(() => {});
        } else step(1);
      });

      B.registerMediaSource({
        get: () => (mu.idx >= 0 && audio.getAttribute("src") ? { el: audio, title: TRACKS[mu.idx].title, artist: TRACKS[mu.idx].artist, cover: trackArt(TRACKS[mu.idx]), next: () => step(1), prev: () => step(-1) } : null),
        setVolume: (v) => {
          audio.volume = v;
          vol.set(v);
        }
      });
      API.music = { playIndex, toggle };
      updateUI();
    },
    open(arg) {
      if (arg && typeof arg.play === "number") API.music.playIndex(arg.play);
    }
  });

  const PHOTO_SCENES = [
    { id: "g01", type: "sunset", seed: 11, place: "Playa del Carmen", days: 2 },
    { id: "g02", type: "mountains", seed: 23, place: "Nevado de Toluca", days: 5 },
    { id: "g03", type: "aurora", seed: 37, place: "Tromsø", days: 9 },
    { id: "g04", type: "ocean", seed: 41, place: "Tulum", days: 12 },
    { id: "g05", type: "city", seed: 53, place: "Ciudad de México", days: 16 },
    { id: "g06", type: "desert", seed: 67, place: "Desierto de Sonora", days: 21 },
    { id: "g07", type: "forest", seed: 71, place: "Valle de Bravo", days: 27 },
    { id: "g08", type: "night", seed: 83, place: "San Pedro de Atacama", days: 33 },
    { id: "g09", type: "abstract", seed: 97, place: "Estudio", days: 40 },
    { id: "g10", type: "mountains", seed: 101, place: "Patagonia", days: 48 },
    { id: "g11", type: "sunset", seed: 113, place: "Madrid", days: 56 },
    { id: "g12", type: "ocean", seed: 127, place: "Cancún", days: 65 },
    { id: "g13", type: "abstract", seed: 131, place: "Estudio", days: 72 },
    { id: "g14", type: "city", seed: 139, place: "Nueva York", days: 80 },
    { id: "g15", type: "forest", seed: 149, place: "Chiapas", days: 90 }
  ];

  const SCENE_PAL = {
    sunset: { sky: ["#2b1055", "#d6457f", "#ffb36b"], sun: "#ffe29a", land: ["#3a1846", "#24102e", "#140818"] },
    mountains: { sky: ["#3a7bd5", "#8ec5fc", "#e0f0ff"], sun: "#fff7d6", land: ["#5b7a99", "#3d5670", "#22344a"] },
    aurora: { sky: ["#020818", "#06203a", "#0b3a4a"], sun: null, land: ["#06121f", "#040b14", "#02060b"] },
    ocean: { sky: ["#ff9a8b", "#ffc3a0", "#ffe5c4"], sun: "#fff1c1", land: ["#1f6f8b", "#145a74", "#0b3d52"] },
    city: { sky: ["#0f0c29", "#302b63", "#d1608a"], sun: "#ffd1dc", land: ["#141026", "#0d0a1a", "#07050e"] },
    desert: { sky: ["#f8b500", "#fceabb", "#fff6e0"], sun: "#fffbe8", land: ["#e0a15a", "#c97f3a", "#a65d22"] },
    forest: { sky: ["#c9d6ff", "#e2e2e2", "#f4f8ff"], sun: "#ffffff", land: ["#4e7d5b", "#2f5a3d", "#173524"] },
    night: { sky: ["#000000", "#0b1026", "#1b2753"], sun: "#f5f3e6", land: ["#0b0e1a", "#070912", "#03040a"] },
    abstract: { sky: ["#0b0b12", "#141428", "#1d1d3a"], sun: null, land: [] }
  };

  function drawScene(s) {
    const W = 450;
    const H = 600;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const x = c.getContext("2d");
    const r = mulberry(s.seed * 9973);
    const pal = SCENE_PAL[s.type];
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, pal.sky[0]);
    g.addColorStop(0.55, pal.sky[1]);
    g.addColorStop(1, pal.sky[2]);
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    if (s.type === "abstract") {
      x.globalCompositeOperation = "lighter";
      for (let i = 0; i < 7; i++) {
        const cx = r() * W;
        const cy = r() * H;
        const rad = 120 + r() * 220;
        const hue = Math.floor(r() * 360);
        const rg = x.createRadialGradient(cx, cy, 0, cx, cy, rad);
        rg.addColorStop(0, `hsla(${hue},85%,60%,0.75)`);
        rg.addColorStop(1, `hsla(${hue},85%,50%,0)`);
        x.fillStyle = rg;
        x.fillRect(0, 0, W, H);
      }
      x.globalCompositeOperation = "source-over";
      return c.toDataURL("image/jpeg", 0.86);
    }
    if (["aurora", "night", "city"].includes(s.type)) {
      for (let i = 0; i < 160; i++) {
        x.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.8})`;
        const sz = r() < 0.92 ? 1 : 2;
        x.fillRect(r() * W, r() * H * 0.6, sz, sz);
      }
    }
    if (s.type === "aurora") {
      x.globalCompositeOperation = "lighter";
      for (let b = 0; b < 3; b++) {
        const base = 120 + b * 70 + r() * 40;
        const ph = r() * 6;
        const hue = b === 1 ? 285 : 150;
        x.beginPath();
        for (let px = 0; px <= W; px += 5) {
          const py = base + Math.sin(px / 70 + ph) * 40 + Math.sin(px / 23 + ph * 2) * 10;
          if (px === 0) x.moveTo(px, py);
          else x.lineTo(px, py);
        }
        x.lineTo(W, base + 220);
        x.lineTo(0, base + 220);
        x.closePath();
        const ag = x.createLinearGradient(0, base - 60, 0, base + 220);
        ag.addColorStop(0, `hsla(${hue},90%,60%,0)`);
        ag.addColorStop(0.3, `hsla(${hue},90%,60%,0.45)`);
        ag.addColorStop(1, `hsla(${hue},90%,50%,0)`);
        x.fillStyle = ag;
        x.fill();
      }
      x.globalCompositeOperation = "source-over";
    }
    if (pal.sun) {
      const sx = W * (0.25 + r() * 0.5);
      const sy = H * (s.type === "ocean" || s.type === "sunset" ? 0.48 : 0.25 + r() * 0.15);
      const sr = s.type === "night" ? 26 : 34 + r() * 20;
      const glow = x.createRadialGradient(sx, sy, 0, sx, sy, sr * 5);
      glow.addColorStop(0, "rgba(255,255,230,0.55)");
      glow.addColorStop(1, "rgba(255,255,230,0)");
      x.fillStyle = glow;
      x.fillRect(0, 0, W, H);
      x.fillStyle = pal.sun;
      x.beginPath();
      x.arc(sx, sy, sr, 0, Math.PI * 2);
      x.fill();
      if (s.type === "ocean") {
        const hz = H * 0.56;
        const wg = x.createLinearGradient(0, hz, 0, H);
        wg.addColorStop(0, pal.land[0]);
        wg.addColorStop(1, pal.land[2]);
        x.fillStyle = wg;
        x.fillRect(0, hz, W, H - hz);
        for (let i = 0; i < 40; i++) {
          const y = hz + 4 + i * ((H - hz) / 40);
          const wdt = (60 - i) * 1.6 + r() * 30;
          x.fillStyle = `rgba(255,240,200,${0.5 - i * 0.011})`;
          x.fillRect(sx - wdt / 2 + (r() - 0.5) * 12, y, wdt, 2);
        }
        return c.toDataURL("image/jpeg", 0.86);
      }
    }
    if (s.type === "city") {
      let px = -10;
      while (px < W) {
        const bw = 30 + r() * 50;
        const bh = 120 + r() * 260;
        x.fillStyle = pal.land[Math.floor(r() * 2)];
        x.fillRect(px, H - bh, bw, bh);
        for (let wy = H - bh + 10; wy < H - 10; wy += 14) {
          for (let wx = px + 6; wx < px + bw - 8; wx += 10) {
            if (r() < 0.38) {
              x.fillStyle = `rgba(255,${200 + Math.floor(r() * 40)},120,${0.5 + r() * 0.5})`;
              x.fillRect(wx, wy, 5, 7);
            }
          }
        }
        px += bw + 4;
      }
      return c.toDataURL("image/jpeg", 0.86);
    }
    const layers = s.type === "desert" ? 3 : 3;
    for (let k = 0; k < layers; k++) {
      const baseY = H * (0.55 + k * 0.12);
      const amp = s.type === "desert" ? 30 : 90 - k * 22;
      const ph = r() * 10;
      x.beginPath();
      x.moveTo(0, H);
      for (let px = 0; px <= W; px += 6) {
        let py;
        if (s.type === "desert") py = baseY + Math.sin(px / 90 + ph) * amp;
        else py = baseY - Math.abs(Math.sin(px / (120 - k * 20) + ph)) * amp - Math.sin(px / 31 + ph * 3) * (12 - k * 3) - r() * 4;
        x.lineTo(px, py);
      }
      x.lineTo(W, H);
      x.closePath();
      x.fillStyle = pal.land[k];
      x.fill();
      if (s.type === "forest" && k > 0) {
        for (let tx = r() * 20; tx < W; tx += 14 + r() * 16) {
          const ty = baseY - Math.abs(Math.sin(tx / (120 - k * 20) + ph)) * amp + 10;
          const th = 30 + r() * 40 + k * 10;
          x.fillStyle = pal.land[Math.min(2, k + (r() < 0.5 ? 0 : 1))];
          x.beginPath();
          x.moveTo(tx, ty - th);
          x.lineTo(tx - th * 0.28, ty + 6);
          x.lineTo(tx + th * 0.28, ty + 6);
          x.closePath();
          x.fill();
        }
      }
    }
    if (s.type === "mountains") {
      x.fillStyle = "rgba(255,255,255,0.12)";
      x.fillRect(0, H * 0.45, W, 40);
    }
    return c.toDataURL("image/jpeg", 0.86);
  }

  let photoMeta = store.get("photoMeta", null);
  if (!photoMeta) {
    photoMeta = { epoch: Date.now(), fav: ["g03", "g05"], deleted: [] };
    store.set("photoMeta", photoMeta);
  }
  const savePhotoMeta = () => store.set("photoMeta", photoMeta);
  const genCache = new Map();

  function allPhotos() {
    const cam = ST.libraryRecords
      .filter((r) => String(r.mimeType).startsWith("image/") && String(r.relPath).startsWith("camera/"))
      .map((r) => ({ id: "cam:" + r.relPath, src: r.streamUrl, ts: r.dateModifiedMs, place: "Cámara", camera: true, rec: r }));
    const gen = PHOTO_SCENES.filter((s) => !photoMeta.deleted.includes(s.id)).map((s) => ({ id: s.id, scene: s, ts: photoMeta.epoch - s.days * 86400000 - s.seed * 60000, place: s.place }));
    return gen.concat(cam).sort((a, b) => a.ts - b.ts);
  }

  function photoSrc(p) {
    if (p.src) return p.src;
    if (!genCache.has(p.id)) genCache.set(p.id, drawScene(p.scene));
    return genCache.get(p.id);
  }

  createApp("photos", {
    build(sec) {
      let filter = "all";
      const sc = scrollArea("pt-scroll");
      const grid = h("div", { class: "pt-grid" });
      const titleEl = h("h1", { class: "ap-ltitle", text: "Biblioteca" });
      const countEl = h("div", { class: "pt-count" });
      const albumsHost = h("div", { class: "pt-albums hidden" });
      sc.append(h("div", { class: "ap-ltitle-wrap" }, titleEl, countEl), grid, albumsHost);
      sec.appendChild(sc);
      let shown = [];

      function list() {
        const all = allPhotos();
        if (filter === "fav") return all.filter((p) => photoMeta.fav.includes(p.id));
        if (filter === "camera") return all.filter((p) => p.camera);
        if (filter === "scenes") return all.filter((p) => !p.camera);
        return all;
      }

      function renderGrid(scrollEnd) {
        shown = list();
        grid.innerHTML = "";
        countEl.textContent = shown.length + (shown.length === 1 ? " foto" : " fotos");
        if (!shown.length) {
          grid.appendChild(emptyState("photo", filter === "fav" ? "Sin favoritos" : "Sin fotos", filter === "fav" ? "Toca ♡ en una foto para agregarla." : "Toma fotos con la Cámara."));
          return;
        }
        const queue = [];
        shown.forEach((p, i) => {
          const img = h("img", { alt: p.place, loading: "lazy" });
          const cell = h("button", { type: "button", class: "pt-cell", onclick: () => openViewer(i) }, img, photoMeta.fav.includes(p.id) ? h("span", { class: "pt-fav", html: svg("heartFill", 13) }) : null);
          grid.appendChild(cell);
          if (p.src || genCache.has(p.id)) img.src = photoSrc(p);
          else queue.push([img, p]);
        });
        const work = () => {
          const item = queue.shift();
          if (!item) return;
          item[0].src = photoSrc(item[1]);
          setTimeout(work, 0);
        };
        work();
        if (scrollEnd) requestAnimationFrame(() => (sc.scrollTop = sc.scrollHeight));
      }

      function renderAlbums() {
        albumsHost.innerHTML = "";
        const all = allPhotos();
        const albums = [
          { id: "all", name: "Recientes", items: all },
          { id: "fav", name: "Favoritos", items: all.filter((p) => photoMeta.fav.includes(p.id)) },
          { id: "camera", name: "Cámara", items: all.filter((p) => p.camera) },
          { id: "scenes", name: "Paisajes", items: all.filter((p) => !p.camera) }
        ];
        const g = h("div", { class: "pt-album-grid" });
        albums.forEach((a) => {
          const cover = a.items[a.items.length - 1];
          g.appendChild(
            h(
              "button",
              { type: "button", class: "pt-album", onclick: () => {
                filter = a.id;
                titleEl.textContent = a.name;
                tb.select("library");
              } },
              h("span", { class: "pt-album-cover" }, cover ? h("img", { src: photoSrc(cover), alt: "" }) : h("span", { class: "pt-album-empty", html: svg("photo", 34) })),
              h("span", { class: "pt-album-name", text: a.name }),
              h("span", { class: "pt-album-count", text: String(a.items.length) })
            )
          );
        });
        albumsHost.appendChild(g);
      }

      const vImg = h("img", { class: "pt-v-img", alt: "" });
      const vTitle = h("div", { class: "pt-v-title" });
      const vSub = h("div", { class: "pt-v-sub" });
      const favBtn = gbtn("heart", () => toggleFav(), { label: "Favorito" });
      let vi = 0;
      let zoom = false;
      const viewer = h(
        "div",
        { class: "pt-viewer" },
        h("div", { class: "pt-v-stage" }, vImg),
        h("div", { class: "pt-v-top" }, gbtn("back", () => closeViewer(), { label: "Atrás" }), h("div", { class: "pt-v-titles" }, vTitle, vSub), gbtn("info", () => {
          const p = shown[vi];
          B.showHud("<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M12 2.5a7 7 0 0 0-7 7c0 5.2 7 12 7 12s7-6.8 7-12a7 7 0 0 0-7-7zm0 9.6a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2z\"/></svg>", p.place, "#0a84ff");
        }, { label: "Información" })),
        h("div", { class: "pt-v-bar" }, gbtn("share", () => sharePhoto(), { label: "Compartir" }), favBtn, gbtn("trash", () => deletePhoto(), { label: "Eliminar" }))
      );
      sec.appendChild(viewer);

      function showPhoto(dir) {
        const p = shown[vi];
        if (!p) return;
        zoom = false;
        vImg.style.transform = "";
        vImg.classList.remove("in-l", "in-r");
        vImg.src = photoSrc(p);
        if (dir) {
          void vImg.offsetWidth;
          vImg.classList.add(dir > 0 ? "in-r" : "in-l");
        }
        const d = new Date(p.ts);
        vTitle.textContent = p.place;
        vSub.textContent = cap(d.toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" })) + " · " + timeText(d);
        favBtn.innerHTML = svg(photoMeta.fav.includes(p.id) ? "heartFill" : "heart", 20);
        favBtn.classList.toggle("fav", photoMeta.fav.includes(p.id));
      }

      function openViewer(i) {
        vi = i;
        showPhoto(0);
        viewer.classList.add("open");
      }
      function closeViewer() {
        viewer.classList.remove("open");
        renderGrid(false);
      }

      function toggleFav() {
        const p = shown[vi];
        if (!p) return;
        const on = photoMeta.fav.includes(p.id);
        photoMeta.fav = on ? photoMeta.fav.filter((x) => x !== p.id) : photoMeta.fav.concat(p.id);
        savePhotoMeta();
        showPhoto(0);
        favBtn.classList.add("bump");
        setTimeout(() => favBtn.classList.remove("bump"), 300);
      }

      async function sharePhoto() {
        const p = shown[vi];
        if (!p) return;
        const src = photoSrc(p);
        try {
          const blob = await (await fetch(src)).blob();
          const ext = blob.type.includes("png") ? "png" : "jpg";
          const file = new File([blob], `Foto_${p.id.replace(/\W/g, "")}.${ext}`, { type: blob.type });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: p.place });
            return;
          }
          const a = h("a", { href: URL.createObjectURL(blob), download: file.name });
          document.body.appendChild(a);
          a.click();
          a.remove();
          B.showHud("download", "Foto descargada", "#30d158");
        } catch (_) {}
      }

      function deletePhoto() {
        const p = shown[vi];
        if (!p) return;
        appAlert(sec, "¿Eliminar esta foto?", "Se eliminará de tu biblioteca.", "Eliminar foto", () => {
          if (p.camera) {
            const idx = ST.libraryRecords.indexOf(p.rec);
            if (idx >= 0) ST.libraryRecords.splice(idx, 1);
            B.applyLibraryFilterAndRender();
          } else {
            photoMeta.deleted.push(p.id);
            photoMeta.fav = photoMeta.fav.filter((x) => x !== p.id);
            savePhotoMeta();
          }
          shown = list();
          if (!shown.length) {
            closeViewer();
            return;
          }
          vi = Math.min(vi, shown.length - 1);
          showPhoto(0);
        });
      }

      let sx = null;
      vImg.addEventListener("pointerdown", (e) => {
        sx = e.clientX;
      });
      vImg.addEventListener("pointerup", (e) => {
        if (sx === null || zoom) return;
        const dx = e.clientX - sx;
        sx = null;
        if (Math.abs(dx) < 50) return;
        if (dx < 0 && vi < shown.length - 1) {
          vi++;
          showPhoto(1);
        } else if (dx > 0 && vi > 0) {
          vi--;
          showPhoto(-1);
        }
      });
      vImg.addEventListener("dblclick", (e) => {
        zoom = !zoom;
        const r = vImg.getBoundingClientRect();
        vImg.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
        vImg.style.transform = zoom ? "scale(2.3)" : "";
      });
      window.addEventListener("keydown", (e) => {
        if (B.currentUtil() !== "photos" || !viewer.classList.contains("open")) return;
        if (e.key === "ArrowRight" && vi < shown.length - 1) {
          vi++;
          showPhoto(1);
        } else if (e.key === "ArrowLeft" && vi > 0) {
          vi--;
          showPhoto(-1);
        } else if (e.key === "Escape") {
          e.stopImmediatePropagation();
          closeViewer();
        }
      }, true);

      const tb = tabbar(
        [
          { id: "library", icon: "photo", label: "Biblioteca" },
          { id: "albums", icon: "album", label: "Álbumes" }
        ],
        (id, user) => {
          const lib = id === "library";
          grid.classList.toggle("hidden", !lib);
          albumsHost.classList.toggle("hidden", lib);
          if (lib) {
            if (user) {
              filter = "all";
              titleEl.textContent = "Biblioteca";
            }
            renderGrid(true);
          } else {
            titleEl.textContent = "Álbumes";
            countEl.textContent = "";
            renderAlbums();
          }
        }
      );
      sec.appendChild(tb.el);
      API.photos = { refresh: () => tb.select(tb.current || "library") };
      tb.select("library");
    },
    open() {
      if (API.photos) API.photos.refresh();
    }
  });

  const GTV = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/";
  const TV_ITEMS = [
    { id: "bbb", title: "Big Buck Bunny", year: 2008, dur: "10 min", genre: "Animación · Comedia", desc: "Un conejo gigante y bonachón decide darles una lección a tres roedores abusivos del bosque.", file: "BigBuckBunny", film: true },
    { id: "sintel", title: "Sintel", year: 2010, dur: "15 min", genre: "Animación · Fantasía", desc: "Una joven guerrera emprende un viaje peligroso para encontrar a su pequeño dragón.", file: "Sintel", film: true },
    { id: "tos", title: "Tears of Steel", year: 2012, dur: "12 min", genre: "Ciencia ficción · Acción", desc: "En una Ámsterdam futurista, un grupo de científicos intenta salvar al mundo de un ejército de robots.", file: "TearsOfSteel", film: true },
    { id: "ed", title: "Elephants Dream", year: 2006, dur: "11 min", genre: "Animación · Ciencia ficción", desc: "Dos personajes recorren una máquina infinita y caprichosa en la primera película abierta de la historia.", file: "ElephantsDream", film: true },
    { id: "blazes", title: "For Bigger Blazes", year: 2013, dur: "15 s", genre: "Corto", desc: "Un corto de demostración ideal para probar la reproducción.", file: "ForBiggerBlazes" },
    { id: "escapes", title: "For Bigger Escapes", year: 2013, dur: "15 s", genre: "Corto", desc: "Escenas rápidas para poner a prueba tu pantalla.", file: "ForBiggerEscapes" },
    { id: "fun", title: "For Bigger Fun", year: 2013, dur: "1 min", genre: "Corto", desc: "Un minuto de diversión en alta definición.", file: "ForBiggerFun" },
    { id: "joy", title: "For Bigger Joyrides", year: 2013, dur: "15 s", genre: "Corto", desc: "Velocidad y paisajes en pocos segundos.", file: "ForBiggerJoyrides" },
    { id: "melt", title: "For Bigger Meltdowns", year: 2013, dur: "15 s", genre: "Corto", desc: "Un corto lleno de acción para tu pantalla.", file: "ForBiggerMeltdowns" },
    { id: "subaru", title: "Subaru Outback On Street And Dirt", year: 2013, dur: "10 min", genre: "Motor", desc: "Una prueba de manejo por calle y terracería.", file: "SubaruOutbackOnStreetAndDirt" },
    { id: "bullrun", title: "We Are Going On Bullrun", year: 2013, dur: "1 min", genre: "Motor", desc: "Un viaje en carretera lleno de energía.", file: "WeAreGoingOnBullrun" }
  ];
  const tvPoster = (t) => GTV + "images/" + t.file + ".jpg";
  const tvSrc = (t) => GTV + t.file + ".mp4";
  let tvProgress = store.get("tvProgress", {});

  createApp("tv", {
    dark: true,
    build(sec) {
      const host = h("div", { class: "ap-navhost" });
      sec.appendChild(host);
      const nav = navStack(host);
      const root = view();
      const sc = scrollArea("tv-scroll");
      root.appendChild(sc);
      nav.reset(root);
      let heroTimer = null;

      function card(t, wide) {
        const prog = tvProgress[t.id];
        return h(
          "button",
          { type: "button", class: "tv-card" + (wide ? " wide" : ""), onclick: () => openDetail(t) },
          h("span", { class: "tv-card-img" }, h("img", { src: tvPoster(t), alt: "", loading: "lazy", referrerpolicy: "no-referrer" }), prog && prog.d ? h("span", { class: "tv-card-prog" }, h("i", { style: `width:${clamp((prog.t / prog.d) * 100, 2, 100)}%` })) : null),
          h("span", { class: "tv-card-title", text: t.title }),
          h("span", { class: "tv-card-sub", text: t.genre })
        );
      }

      function render() {
        sc.innerHTML = "";
        clearInterval(heroTimer);
        const films = TV_ITEMS.filter((t) => t.film);
        const hero = h("div", { class: "tv-hero" });
        films.forEach((t) =>
          hero.appendChild(
            h(
              "div",
              { class: "tv-hero-item", style: `background-image:url("${tvPoster(t)}")` },
              h("div", { class: "tv-hero-shade" }),
              h("div", { class: "tv-hero-text" }, h("div", { class: "tv-hero-kicker", text: "Película abierta · " + t.year }), h("div", { class: "tv-hero-title", text: t.title }), h("div", { class: "tv-hero-desc", text: t.desc }), h("button", { type: "button", class: "tv-play", onclick: () => play(t) }, h("span", { html: svg("play", 16) }), h("span", { text: tvProgress[t.id] ? "Reanudar" : "Reproducir" })))
            )
          )
        );
        const dots = h("div", { class: "tv-hero-dots" }, films.map((_, i) => h("i", { class: i === 0 ? "on" : "" })));
        hero.addEventListener("scroll", () => {
          const i = Math.round(hero.scrollLeft / Math.max(1, hero.clientWidth));
          dots.querySelectorAll("i").forEach((d, k) => d.classList.toggle("on", k === i));
        }, { passive: true });
        heroTimer = setInterval(() => {
          if (!hero.isConnected || B.currentUtil() !== "tv" || nav.depth() > 1) return;
          const i = Math.round(hero.scrollLeft / hero.clientWidth);
          hero.scrollTo({ left: ((i + 1) % films.length) * hero.clientWidth, behavior: "smooth" });
        }, 6000);
        sc.append(h("div", { class: "tv-hero-wrap" }, hero, dots));
        const cont = TV_ITEMS.filter((t) => tvProgress[t.id] && tvProgress[t.id].d && tvProgress[t.id].t / tvProgress[t.id].d < 0.97);
        if (cont.length) sc.append(h("div", { class: "ap-section-header big", text: "Seguir viendo" }), h("div", { class: "tv-row" }, cont.map((t) => card(t, true))));
        sc.append(h("div", { class: "ap-section-header big", text: "Películas abiertas de Blender" }), h("div", { class: "tv-row" }, films.map((t) => card(t, true))));
        sc.append(h("div", { class: "ap-section-header big", text: "Cortos y pruebas de pantalla" }), h("div", { class: "tv-row" }, TV_ITEMS.filter((t) => !t.film).map((t) => card(t, false))));
        sc.append(h("div", { class: "tv-credit", text: "Películas de Blender Foundation bajo licencia Creative Commons Attribution. Cortos de muestra públicos." }));
      }
      root._refresh = render;

      function openDetail(t) {
        const v = view("tv-detail");
        const s2 = scrollArea("tv-detail-scroll");
        const prog = tvProgress[t.id];
        s2.append(
          h("div", { class: "tv-detail-hero", style: `background-image:url("${tvPoster(t)}")` }, h("div", { class: "tv-hero-shade" })),
          h(
            "div",
            { class: "tv-detail-body" },
            h("div", { class: "tv-detail-title", text: t.title }),
            h("div", { class: "tv-detail-meta", text: `${t.year} · ${t.genre} · ${t.dur}` }),
            h("button", { type: "button", class: "tv-play big", onclick: () => play(t) }, h("span", { html: svg("play", 18) }), h("span", { text: prog ? "Reanudar " + fmtDuration(prog.t) : "Reproducir" })),
            prog ? h("button", { type: "button", class: "tv-restart", text: "Ver desde el principio", onclick: () => {
              delete tvProgress[t.id];
              store.set("tvProgress", tvProgress);
              play(t);
            } }) : null,
            h("p", { class: "tv-detail-desc", text: t.desc }),
            t.film ? h("div", { class: "tv-detail-lic", text: "© Blender Foundation · Creative Commons Attribution" }) : null
          )
        );
        v.append(s2, topbar(gbtn("back", () => nav.pop(), { label: "Atrás" }), "", null, "float"));
        nav.push(v);
      }

      const video = h("video", { class: "tv-video", controls: true, playsinline: true, preload: "metadata" });
      const pTitle = h("div", { class: "tv-player-title" });
      const pErr = h("div", { class: "tv-player-err hidden", text: "No se pudo cargar el video. Revisa tu conexión." });
      let current = null;
      let lastSave = 0;
      const player = h("div", { class: "tv-player" }, h("div", { class: "tv-player-top" }, gbtn("close", () => closePlayer(), { label: "Cerrar" }), pTitle), h("div", { class: "tv-player-stage" }, video, pErr));
      sec.appendChild(player);

      function saveProg(force) {
        if (!current || !video.duration) return;
        const now = Date.now();
        if (!force && now - lastSave < 4000) return;
        lastSave = now;
        tvProgress[current.id] = { t: Math.floor(video.currentTime), d: Math.floor(video.duration) };
        store.set("tvProgress", tvProgress);
      }
      video.addEventListener("timeupdate", () => saveProg(false));
      video.addEventListener("pause", () => saveProg(true));
      video.addEventListener("error", () => {
        if (video.getAttribute("src")) pErr.classList.remove("hidden");
      });
      video.addEventListener("ended", () => {
        if (current) {
          delete tvProgress[current.id];
          store.set("tvProgress", tvProgress);
        }
      });
      video.addEventListener("loadedmetadata", () => {
        const p = current && tvProgress[current.id];
        if (p && p.t && p.t < video.duration - 5) video.currentTime = p.t;
      });

      function play(t) {
        if (!B.isNetworkAllowed()) {
          appAlert(sec, "Sin conexión", netErrorText(), "OK", null, { noCancel: true, destructive: false });
          return;
        }
        current = t;
        pTitle.textContent = t.title;
        pErr.classList.add("hidden");
        video.poster = tvPoster(t);
        video.src = tvSrc(t);
        video.volume = S.volume;
        player.classList.add("open");
        video.play().catch(() => {});
      }

      function closePlayer() {
        saveProg(true);
        video.pause();
        video.removeAttribute("src");
        video.load();
        current = null;
        player.classList.remove("open");
        render();
        B.renderNowPlaying();
      }

      B.registerMediaSource({
        get: () => (current && video.getAttribute("src") ? { el: video, title: current.title, artist: "TV", cover: tvPoster(current) } : null),
        setVolume: (v) => (video.volume = v)
      });
      API.tv = { closePlayer, render };
      render();
    },
    open() {
      if (API.tv) API.tv.render();
    },
    close() {
      if (API.tv) API.tv.closePlayer();
    }
  });

  const YT_FEED = [
    { id: "YE7VzlLtp-4", t: "Big Buck Bunny", c: "Blender", cat: "films" },
    { id: "eRsGyueVLvQ", t: "Sintel", c: "Blender", cat: "films" },
    { id: "WhWc3b3KhnY", t: "Spring", c: "Blender", cat: "films" },
    { id: "dQw4w9WgXcQ", t: "Never Gonna Give You Up", c: "Rick Astley", cat: "music" },
    { id: "9bZkp7q19f0", t: "GANGNAM STYLE", c: "officialpsy", cat: "music" },
    { id: "kJQP7kiw5Fk", t: "Despacito", c: "Luis Fonsi", cat: "music" },
    { id: "jNQXAC9IVRw", t: "Me at the zoo", c: "jawed", cat: "classic" }
  ];
  let ytMeta = store.get("ytMeta", {});
  let ytLib = store.get("ytLib", { history: [], liked: [], later: [], subs: [] });
  const saveYtLib = () => store.set("ytLib", ytLib);
  const yt = { player: null, state: -1, video: null, ready: null };
  const ytThumb = (id) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;

  function ytInfo(v) {
    const m = ytMeta[v.id];
    return { id: v.id, t: (m && m.t) || v.t || "Video", c: (m && m.c) || v.c || "YouTube", cat: v.cat };
  }

  function parseYtId(text) {
    const s = String(text || "").trim();
    if (/^[\w-]{11}$/.test(s)) return s;
    const m = s.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/i);
    return m ? m[1] : null;
  }

  async function fetchYtMeta(id) {
    if (ytMeta[id] && ytMeta[id].t) return ytMeta[id];
    const r = await fetchTimeout("https://noembed.com/embed?url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + id), 7000);
    const j = await r.json();
    if (!j || j.error || !j.title) throw new Error("meta");
    ytMeta[id] = { t: j.title, c: j.author_name || "YouTube" };
    store.set("ytMeta", ytMeta);
    return ytMeta[id];
  }

  function loadYT() {
    if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
    if (yt.ready) return yt.ready;
    yt.ready = new Promise((resolve, reject) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prev === "function") prev();
        resolve(window.YT);
      };
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      s.async = true;
      s.onerror = () => {
        yt.ready = null;
        reject(new Error("yt"));
      };
      document.head.appendChild(s);
      setTimeout(() => {
        if (!(window.YT && window.YT.Player)) {
          yt.ready = null;
          reject(new Error("timeout"));
        }
      }, 12000);
    });
    return yt.ready;
  }

  const ytAdapter = {
    get paused() {
      return !yt.player || yt.state !== 1;
    },
    get currentTime() {
      try {
        return yt.player.getCurrentTime() || 0;
      } catch (_) {
        return 0;
      }
    },
    set currentTime(v) {
      try {
        yt.player.seekTo(v, true);
      } catch (_) {}
    },
    get duration() {
      try {
        return yt.player.getDuration() || 0;
      } catch (_) {
        return 0;
      }
    },
    set volume(v) {
      try {
        yt.player.setVolume(Math.round(v * 100));
      } catch (_) {}
    },
    play() {
      try {
        yt.player.playVideo();
      } catch (_) {}
      return Promise.resolve();
    },
    pause() {
      try {
        yt.player.pauseVideo();
      } catch (_) {}
    }
  };

  let invidiousCache = null;

  async function invidiousInstances() {
    if (invidiousCache) return invidiousCache;
    const fallback = ["https://inv.nadeko.net", "https://invidious.nerdvpn.de", "https://yewtu.be"];
    try {
      const r = await fetchTimeout("https://api.invidious.io/instances.json?sort_by=type,users", 6000);
      const arr = await r.json();
      const list = arr.filter((e) => e[1] && e[1].type === "https" && e[1].api && e[1].cors).map((e) => e[1].uri);
      invidiousCache = list.length ? list.slice(0, 5) : fallback;
    } catch (_) {
      invidiousCache = fallback;
    }
    return invidiousCache;
  }

  async function ytSearch(q) {
    const insts = await invidiousInstances();
    for (const base of insts) {
      try {
        const r = await fetchTimeout(`${base}/api/v1/search?q=${encodeURIComponent(q)}&type=video`, 6500);
        if (!r.ok) continue;
        const arr = await r.json();
        if (Array.isArray(arr) && arr.length) {
          return arr
            .filter((x) => x.videoId)
            .slice(0, 20)
            .map((x) => {
              ytMeta[x.videoId] = { t: x.title, c: x.author };
              return { id: x.videoId, t: x.title, c: x.author, len: x.lengthSeconds };
            });
        }
      } catch (_) {}
    }
    throw new Error("search");
  }

  createApp("videos", {
    dark: true,
    build(sec) {
      const host = h("div", { class: "ap-navhost" });
      sec.appendChild(host);
      const nav = navStack(host);
      const home = view();
      const homeSc = scrollArea("yv-scroll");
      const lib = view();
      const libSc = scrollArea("yv-scroll");
      home.appendChild(homeSc);
      lib.appendChild(libSc);
      let chip = "all";
      let tab = "home";

      function vcard(v, compact) {
        const info = ytInfo(v);
        return h(
          "button",
          { type: "button", class: "yv-card" + (compact ? " compact" : ""), onclick: () => openPlayer(info) },
          h("span", { class: "yv-thumb" }, h("img", { src: ytThumb(info.id), alt: "", loading: "lazy", referrerpolicy: "no-referrer" }), v.len ? h("span", { class: "yv-len", text: fmtDuration(v.len) }) : null),
          h("span", { class: "yv-meta" }, compact ? null : avatar(info.c, 34), h("span", { class: "yv-text" }, h("span", { class: "yv-title", text: info.t }), h("span", { class: "yv-sub", text: info.c })))
        );
      }

      function header() {
        return h(
          "div",
          { class: "yv-head" },
          h("div", { class: "yv-brand" }, h("span", { class: "yv-brand-ic", html: svg("play", 14) }), h("span", { text: "Videos" })),
          h("div", { class: "yv-head-actions" }, gbtn("link", () => pasteLink(), { label: "Pegar enlace" }), gbtn("search", () => openSearch(), { label: "Buscar" }))
        );
      }

      function renderHome() {
        homeSc.innerHTML = "";
        const chips = h("div", { class: "yv-chips" });
        [
          ["all", "Todo"],
          ["films", "Películas"],
          ["music", "Música"],
          ["classic", "Clásicos"],
          ["history", "Historial"]
        ].forEach(([id, label]) =>
          chips.appendChild(
            h("button", {
              type: "button",
              class: "yv-chip" + (chip === id ? " on" : ""),
              text: label,
              onclick: () => {
                chip = id;
                renderHome();
              }
            })
          )
        );
        homeSc.append(header(), chips);
        let list = chip === "history" ? ytLib.history.map((id) => YT_FEED.find((v) => v.id === id) || { id }) : YT_FEED.filter((v) => chip === "all" || v.cat === chip);
        if (!list.length) homeSc.append(emptyState("history", "Sin historial", "Los videos que veas aparecerán aquí."));
        list.forEach((v) => homeSc.append(vcard(v)));
        homeSc.append(h("div", { class: "yv-note", text: "Los videos se reproducen con el reproductor oficial de YouTube." }));
        YT_FEED.forEach((v) => {
          if (!ytMeta[v.id])
            fetchYtMeta(v.id)
              .then(() => {
                if (B.currentUtil() === "videos" && tab === "home" && nav.depth() === 1) renderHome();
              })
              .catch(() => {});
        });
      }

      function libSection(title, ids) {
        const box = h("div", { class: "ap-section" }, h("div", { class: "ap-section-header big", text: title }));
        if (!ids.length) box.appendChild(h("div", { class: "ap-empty-text pad", text: "Todavía no hay videos aquí." }));
        else box.appendChild(h("div", { class: "yv-hrow" }, ids.map((id) => vcard(YT_FEED.find((v) => v.id === id) || { id }, true))));
        return box;
      }

      function renderLib() {
        libSc.innerHTML = "";
        libSc.append(header(), largeTitle("Biblioteca"), libSection("Historial", ytLib.history), libSection("Ver más tarde", ytLib.later), libSection("Videos que te gustan", ytLib.liked));
      }

      home._refresh = renderHome;
      lib._refresh = renderLib;

      function showTab(id) {
        tab = id;
        nav.reset(id === "home" ? home : lib);
        if (id === "home") renderHome();
        else renderLib();
      }

      function destroyPlayer() {
        try {
          if (yt.player && yt.player.destroy) yt.player.destroy();
        } catch (_) {}
        yt.player = null;
        yt.state = -1;
        yt.video = null;
        B.renderNowPlaying();
      }

      async function mountPlayer(box, info) {
        destroyPlayer();
        yt.video = info;
        box.innerHTML = "";
        if (!B.isNetworkAllowed()) {
          box.appendChild(h("div", { class: "yv-offline", text: netErrorText() }));
          return;
        }
        const holder = h("div", { class: "yv-holder" });
        box.appendChild(holder);
        try {
          const YT = await loadYT();
          if (yt.video !== info || !holder.isConnected) return;
          const vars = { playsinline: 1, rel: 0, modestbranding: 1, autoplay: 1 };
          if (location.origin && location.origin !== "null") vars.origin = location.origin;
          yt.player = new YT.Player(holder, {
            videoId: info.id,
            host: "https://www.youtube-nocookie.com",
            playerVars: vars,
            events: {
              onReady: (e) => {
                try {
                  e.target.setVolume(Math.round(S.volume * 100));
                  e.target.playVideo();
                } catch (_) {}
              },
              onStateChange: (e) => {
                yt.state = e.data;
                if (e.data === 1) claimMedia("yt");
                B.renderNowPlaying();
              }
            }
          });
        } catch (_) {
          if (!holder.isConnected) return;
          holder.replaceWith(h("iframe", { class: "yv-iframe", src: `https://www.youtube-nocookie.com/embed/${info.id}?autoplay=1&playsinline=1&rel=0`, allow: "autoplay; encrypted-media; picture-in-picture; fullscreen", allowfullscreen: true, referrerpolicy: "strict-origin-when-cross-origin", title: info.t }));
        }
      }

      function addHistory(id) {
        ytLib.history = [id].concat(ytLib.history.filter((x) => x !== id)).slice(0, 30);
        saveYtLib();
      }

      function toggleIn(listName, id) {
        const on = ytLib[listName].includes(id);
        ytLib[listName] = on ? ytLib[listName].filter((x) => x !== id) : [id].concat(ytLib[listName]);
        saveYtLib();
        return !on;
      }

      function openPlayer(info) {
        addHistory(info.id);
        const v = view("yv-player");
        const box = h("div", { class: "yv-box" });
        const sc = scrollArea("yv-player-scroll");
        const titleEl = h("div", { class: "yv-p-title", text: info.t });
        const chanName = h("span", { class: "yv-p-chan", text: info.c });
        const subBtn = h("button", { type: "button", class: "yv-sub-btn" + (ytLib.subs.includes(info.c) ? " on" : ""), text: ytLib.subs.includes(info.c) ? "Suscrito" : "Suscribirse", onclick: () => {
          const on = toggleIn("subs", info.c);
          subBtn.classList.toggle("on", on);
          subBtn.textContent = on ? "Suscrito" : "Suscribirse";
          B.haptic(8);
        } });
        const act = (icon, iconOn, label, on, fn) => {
          const b = h("button", { type: "button", class: "yv-act" + (on ? " on" : "") }, h("span", { html: svg(on ? iconOn : icon, 18) }), h("span", { text: label }));
          b.addEventListener("click", () => {
            B.haptic(6);
            const st = fn();
            if (typeof st === "boolean") {
              b.classList.toggle("on", st);
              b.firstChild.innerHTML = svg(st ? iconOn : icon, 18);
            }
          });
          return b;
        };
        const url = "https://www.youtube.com/watch?v=" + info.id;
        sc.append(
          titleEl,
          h("div", { class: "yv-p-row" }, avatar(info.c, 38), chanName, subBtn),
          h(
            "div",
            { class: "yv-acts" },
            act("thumbUp", "thumbUpFill", "Me gusta", ytLib.liked.includes(info.id), () => toggleIn("liked", info.id)),
            act("later", "check", "Ver más tarde", ytLib.later.includes(info.id), () => toggleIn("later", info.id)),
            act("share", "share", "Compartir", false, () => shareData({ title: info.t, url }, url)),
            act("globe", "globe", "Abrir en YouTube", false, () => openExternal(url))
          ),
          h("div", { class: "ap-section-header big", text: "A continuación" }),
          ...YT_FEED.filter((x) => x.id !== info.id).map((x) => vcard(x, true))
        );
        v.append(h("div", { class: "yv-p-top" }, gbtn("down", () => nav.pop(), { label: "Cerrar" })), box, sc);
        v._onLeave = () => destroyPlayer();
        if (nav.depth() > 1) nav.popAll();
        nav.push(v);
        mountPlayer(box, info);
        if (!ytMeta[info.id] || !ytMeta[info.id].t)
          fetchYtMeta(info.id)
            .then((m) => {
              titleEl.textContent = m.t;
              chanName.textContent = m.c;
              if (yt.video && yt.video.id === info.id) {
                yt.video.t = m.t;
                yt.video.c = m.c;
              }
            })
            .catch(() => {});
      }

      function openSearch() {
        const v = view("yv-search");
        const results = h("div", { class: "yv-results" });
        const status = h("div", { class: "yv-status" });
        const run = async (q) => {
          if (!q) return;
          const id = parseYtId(q);
          if (id) {
            openPlayer({ id, t: "Video", c: "YouTube" });
            return;
          }
          results.innerHTML = "";
          status.textContent = "Buscando…";
          const local = YT_FEED.map(ytInfo).filter((x) => (x.t + " " + x.c).toLowerCase().includes(q.toLowerCase()));
          try {
            const found = await ytSearch(q);
            status.textContent = "Resultados de la web";
            found.forEach((x) => results.appendChild(vcard(x, true)));
          } catch (_) {
            status.textContent = local.length ? "El buscador en línea no respondió. Coincidencias en tu feed:" : "El buscador en línea no respondió.";
            local.forEach((x) => results.appendChild(vcard(x, true)));
            results.appendChild(row({ lead: sqIcon("globe", "#ff375f"), title: `Buscar “${q}” en YouTube`, sub: "Se abre en una pestaña nueva", onClick: () => openExternal("https://www.youtube.com/results?search_query=" + encodeURIComponent(q)) }));
          }
        };
        const sf = searchField("Buscar o pegar enlace", null, run);
        v.append(h("div", { class: "yv-search-top" }, gbtn("back", () => nav.pop(), { label: "Atrás" }), sf), scrollArea("yv-search-scroll"));
        v.lastChild.append(status, results);
        const hist = ytLib.history.slice(0, 5);
        if (hist.length) {
          status.textContent = "Vistos recientemente";
          hist.forEach((id) => results.appendChild(vcard(YT_FEED.find((x) => x.id === id) || { id }, true)));
        }
        nav.push(v);
        setTimeout(() => sf.input.focus(), 380);
      }

      async function pasteLink() {
        let text = "";
        try {
          text = await navigator.clipboard.readText();
        } catch (_) {}
        const id = parseYtId(text);
        if (id) openPlayer({ id, t: "Video", c: "YouTube" });
        else {
          B.showHud("link", "Copia un enlace de YouTube primero", "#ff9f0a");
          openSearch();
        }
      }

      const tb = tabbar(
        [
          { id: "home", icon: "home", label: "Inicio" },
          { id: "lib", icon: "list", label: "Biblioteca" }
        ],
        (id) => showTab(id)
      );
      sec.appendChild(tb.el);

      B.registerMediaSource({
        get: () => (yt.video && yt.player ? { el: ytAdapter, title: yt.video.t, artist: yt.video.c, cover: ytThumb(yt.video.id) } : null),
        setVolume: (vv) => {
          ytAdapter.volume = vv;
        }
      });
      API.videos = {
        pauseIfNot: (owner) => {
          if (owner !== "yt" && yt.player && yt.state === 1) ytAdapter.pause();
        },
        openPlayer,
        destroyPlayer,
        nav
      };
      tb.select("home");
    },
    open(arg) {
      if (arg && arg.id) API.videos.openPlayer({ id: arg.id, t: "Video", c: "YouTube" });
    },
    close() {
      if (API.videos) {
        API.videos.nav.popAll();
        API.videos.destroyPlayer();
      }
    }
  });

  let pcFollows = store.get("pcFollows", []);
  let pcPos = store.get("pcPos", {});
  const pc = { audio: null, ep: null, show: null, rate: 1 };
  const httpsify = (u) => String(u || "").replace(/^http:\/\//i, "https://");

  function pcShowFrom(r) {
    return { id: String(r.collectionId), name: r.collectionName || r.trackName, artist: r.artistName || "", art: httpsify(r.artworkUrl600 || r.artworkUrl100 || "") };
  }

  createApp("podcasts", {
    build(sec) {
      const audio = h("audio", { preload: "metadata", class: "hidden" });
      pc.audio = audio;
      sec.appendChild(audio);
      const host = h("div", { class: "ap-navhost" });
      sec.appendChild(host);
      const nav = navStack(host);
      const roots = { home: view(), search: view(), library: view() };
      Object.values(roots).forEach((r) => r.appendChild(scrollArea("pc-scroll")));
      let featured = null;
      let tab = "home";

      function showTile(s) {
        return h("button", { type: "button", class: "pc-tile", onclick: () => openShow(s) }, h("img", { src: s.art, alt: "", loading: "lazy", referrerpolicy: "no-referrer" }), h("span", { class: "pc-tile-name", text: s.name }), h("span", { class: "pc-tile-sub", text: s.artist }));
      }

      function loading(host2) {
        host2.appendChild(h("div", { class: "ap-loading" }, h("span", { class: "st-spinner" }), h("span", { text: "Cargando…" })));
      }

      function errorBox(host2, err, retry) {
        host2.appendChild(h("div", { class: "ap-error" }, h("div", { text: netErrorText(err) }), retry ? h("button", { type: "button", class: "ap-btn", text: "Reintentar", onclick: retry }) : null));
      }

      async function renderHome() {
        const sc = roots.home.firstChild;
        sc.innerHTML = "";
        sc.append(largeTitle("Inicio"));
        if (pcFollows.length) sc.append(h("div", { class: "ap-section-header big", text: "Tus programas" }), h("div", { class: "pc-row" }, pcFollows.map(showTile)));
        sc.append(h("div", { class: "ap-section-header big", text: "Destacados en tecnología" }));
        const box = h("div", { class: "pc-grid" });
        sc.append(box);
        if (featured) {
          featured.forEach((s) => box.appendChild(showTile(s)));
          return;
        }
        loading(box);
        try {
          const j = await jsonp("https://itunes.apple.com/search?media=podcast&entity=podcast&limit=12&country=MX&term=" + encodeURIComponent("tecnología"));
          featured = (j.results || []).map(pcShowFrom);
          box.innerHTML = "";
          featured.forEach((s) => box.appendChild(showTile(s)));
        } catch (e) {
          box.innerHTML = "";
          errorBox(box, e, renderHome);
        }
      }

      function renderSearch() {
        const sc = roots.search.firstChild;
        sc.innerHTML = "";
        const res = h("div", { class: "pc-grid" });
        const sf = searchField("Programas y episodios", null, async (q) => {
          if (!q) return;
          res.innerHTML = "";
          loading(res);
          try {
            const j = await jsonp("https://itunes.apple.com/search?media=podcast&entity=podcast&limit=20&country=MX&term=" + encodeURIComponent(q));
            res.innerHTML = "";
            const list = (j.results || []).map(pcShowFrom);
            if (!list.length) res.appendChild(emptyState("search", "Sin resultados", "Prueba con otro nombre."));
            list.forEach((s) => res.appendChild(showTile(s)));
          } catch (e) {
            res.innerHTML = "";
            errorBox(res, e);
          }
        });
        sc.append(largeTitle("Buscar"), sf, res);
        ["Noticias", "Comedia", "Ciencia", "Historia", "Deportes", "Música"].forEach((cat) => {
          res.appendChild(h("button", { type: "button", class: "pc-cat", style: `background:${colorFor(cat)}`, text: cat, onclick: () => {
            sf.input.value = cat;
            sf.input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
          } }));
        });
      }

      function renderLibrary() {
        const sc = roots.library.firstChild;
        sc.innerHTML = "";
        sc.append(largeTitle("Biblioteca"));
        if (!pcFollows.length) sc.append(emptyState("radio", "Sin programas", "Sigue un programa para verlo aquí."));
        else sc.append(group(pcFollows.map((s) => row({ lead: h("img", { class: "pc-thumb", src: s.art, alt: "", referrerpolicy: "no-referrer" }), title: s.name, sub: s.artist, chev: true, onClick: () => openShow(s) }))));
      }

      async function openShow(s) {
        const v = view("pc-show");
        const sc = scrollArea("pc-scroll");
        const eps = h("div");
        const following = () => pcFollows.some((f) => f.id === s.id);
        const followBtn = h("button", { type: "button", class: "ap-btn" + (following() ? " ghost" : ""), text: following() ? "Siguiendo" : "Seguir", onclick: () => {
          if (following()) pcFollows = pcFollows.filter((f) => f.id !== s.id);
          else pcFollows.unshift(s);
          store.set("pcFollows", pcFollows);
          followBtn.textContent = following() ? "Siguiendo" : "Seguir";
          followBtn.classList.toggle("ghost", following());
          B.haptic(8);
        } });
        sc.append(h("div", { class: "pc-show-head" }, h("img", { src: s.art, alt: "", referrerpolicy: "no-referrer" }), h("div", { class: "pc-show-name", text: s.name }), h("div", { class: "pc-show-artist", text: s.artist }), followBtn), h("div", { class: "ap-section-header big", text: "Episodios" }), eps);
        v.append(sc, topbar(gbtn("back", () => nav.pop(), { label: "Atrás" }), "", null, "float"));
        nav.push(v);
        loading(eps);
        try {
          const j = await jsonp(`https://itunes.apple.com/lookup?id=${encodeURIComponent(s.id)}&entity=podcastEpisode&limit=25&country=MX`);
          const list = (j.results || [])
            .filter((r) => r.wrapperType === "podcastEpisode" || r.kind === "podcast-episode")
            .map((r) => ({ id: String(r.trackId), title: r.trackName, url: httpsify(r.episodeUrl), date: r.releaseDate, dur: (r.trackTimeMillis || 0) / 1000, art: httpsify(r.artworkUrl600 || r.artworkUrl160 || s.art), desc: r.shortDescription || r.description || "" }))
            .filter((e) => e.url);
          eps.innerHTML = "";
          if (!list.length) eps.appendChild(emptyState("radio", "Sin episodios", "Este programa no tiene episodios disponibles."));
          list.forEach((ep) => {
            const pos = pcPos[ep.url];
            eps.appendChild(
              h(
                "button",
                { type: "button", class: "pc-ep", onclick: () => playEpisode(ep, s) },
                h("span", { class: "pc-ep-date", text: ep.date ? new Date(ep.date).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" }) : "" }),
                h("span", { class: "pc-ep-title", text: ep.title }),
                h("span", { class: "pc-ep-desc", text: ep.desc.replace(/<[^>]+>/g, " ").slice(0, 160) }),
                h("span", { class: "pc-ep-foot" }, h("span", { class: "pc-ep-play", html: svg("play", 12) }), h("span", { text: ep.dur ? (pos ? fmtDuration(ep.dur - pos) + " restantes" : fmtDuration(ep.dur)) : "Reproducir" }))
              )
            );
          });
        } catch (e) {
          eps.innerHTML = "";
          errorBox(eps, e);
        }
      }

      const miniArt = h("img", { alt: "", referrerpolicy: "no-referrer" });
      const miniTitle = h("span", { class: "mu-mini-title" });
      const miniPlay = h("button", { type: "button", class: "mu-mini-btn", html: svg("play", 22), "aria-label": "Reproducir", onclick: (e) => {
        e.stopPropagation();
        toggle();
      } });
      const miniFwd = h("button", { type: "button", class: "mu-mini-btn", html: svg("fwd30", 24), "aria-label": "Adelantar", onclick: (e) => {
        e.stopPropagation();
        skip(30);
      } });
      const mini = h("div", { class: "mu-mini", onclick: () => pc.ep && full.classList.add("open") }, h("span", { class: "mu-mini-art" }, miniArt), miniTitle, miniPlay, miniFwd);
      sec.appendChild(mini);

      const fArt = h("img", { alt: "", referrerpolicy: "no-referrer" });
      const fBg = h("div", { class: "mu-full-bg" });
      const fTitle = h("div", { class: "mu-full-title" });
      const fShow = h("div", { class: "mu-full-artist" });
      const fBar = progressBar("mu-full-bar");
      const fCur = h("span", { text: "0:00" });
      const fLeft = h("span", { text: "-0:00" });
      const fPlay = h("button", { type: "button", class: "mu-ctl big", html: svg("play", 44), onclick: () => toggle(), "aria-label": "Reproducir" });
      const rateBtn = h("button", { type: "button", class: "pc-rate", text: "1×", onclick: () => {
        const rates = [1, 1.25, 1.5, 2, 0.75];
        pc.rate = rates[(rates.indexOf(pc.rate) + 1) % rates.length];
        audio.playbackRate = pc.rate;
        rateBtn.textContent = String(pc.rate).replace(".", ",") + "×";
      } });
      const full = h(
        "div",
        { class: "mu-full" },
        fBg,
        h("button", { type: "button", class: "mu-full-close", html: svg("down", 26), "aria-label": "Cerrar", onclick: () => full.classList.remove("open") }),
        h("div", { class: "mu-full-art" }, fArt),
        h("div", { class: "mu-full-meta" }, fTitle, fShow),
        fBar,
        h("div", { class: "mu-full-times" }, fCur, fLeft),
        h("div", { class: "mu-full-ctls" }, h("button", { type: "button", class: "mu-ctl", html: svg("back15", 38), "aria-label": "Atrasar 15 s", onclick: () => skip(-15) }), fPlay, h("button", { type: "button", class: "mu-ctl", html: svg("fwd30", 38), "aria-label": "Adelantar 30 s", onclick: () => skip(30) })),
        h("div", { class: "mu-full-modes" }, rateBtn)
      );
      sec.appendChild(full);
      dragBar(fBar, (v) => {
        if (audio.duration) audio.currentTime = v * audio.duration;
        fBar.set(v);
      });

      function updateUI() {
        const playing = !audio.paused;
        miniPlay.innerHTML = svg(playing ? "pause" : "play", 22);
        fPlay.innerHTML = svg(playing ? "pause" : "play", 44);
        mini.classList.toggle("active", Boolean(pc.ep));
        full.classList.toggle("paused", !playing);
        if (pc.ep) {
          miniArt.src = pc.ep.art || pc.show.art;
          miniTitle.textContent = pc.ep.title;
          fArt.src = pc.ep.art || pc.show.art;
          fBg.style.backgroundImage = `url("${pc.ep.art || pc.show.art}")`;
          fTitle.textContent = pc.ep.title;
          fShow.textContent = pc.show.name;
        }
      }
      let lastSave = 0;
      audio.addEventListener("timeupdate", () => {
        const d = audio.duration || 0;
        const c = audio.currentTime || 0;
        if (!fBar.classList.contains("dragging")) fBar.set(d ? c / d : 0);
        fCur.textContent = fmtDuration(c);
        fLeft.textContent = "-" + fmtDuration(Math.max(0, d - c));
        if (pc.ep && Date.now() - lastSave > 5000) {
          lastSave = Date.now();
          pcPos[pc.ep.url] = Math.floor(c);
          store.set("pcPos", pcPos);
        }
      });
      audio.addEventListener("play", updateUI);
      audio.addEventListener("pause", updateUI);
      audio.addEventListener("ended", () => {
        if (pc.ep) {
          delete pcPos[pc.ep.url];
          store.set("pcPos", pcPos);
        }
      });
      audio.addEventListener("error", () => {
        if (audio.getAttribute("src")) B.showHud("radio", "No se pudo reproducir el episodio", "#ff3b30");
      });

      function playEpisode(ep, show) {
        if (!B.isNetworkAllowed()) {
          appAlert(sec, "Sin conexión", netErrorText(), "OK", null, { noCancel: true, destructive: false });
          return;
        }
        pc.ep = ep;
        pc.show = show;
        audio.src = ep.url;
        audio.playbackRate = pc.rate;
        audio.volume = S.volume;
        const pos = pcPos[ep.url];
        if (pos) {
          const seek = () => {
            audio.currentTime = pos;
            audio.removeEventListener("loadedmetadata", seek);
          };
          audio.addEventListener("loadedmetadata", seek);
        }
        audio.play().catch(() => {});
        updateUI();
        full.classList.add("open");
      }

      function toggle() {
        if (!pc.ep) return;
        if (audio.paused) audio.play().catch(() => {});
        else audio.pause();
      }

      function skip(sec2) {
        if (!audio.duration) return;
        audio.currentTime = clamp(audio.currentTime + sec2, 0, audio.duration - 0.5);
      }

      B.registerMediaSource({
        get: () => (pc.ep && audio.getAttribute("src") ? { el: audio, title: pc.ep.title, artist: pc.show.name, cover: pc.ep.art || pc.show.art, next: () => skip(30), prev: () => skip(-15) } : null),
        setVolume: (v) => (audio.volume = v)
      });

      const tb = tabbar(
        [
          { id: "home", icon: "home", label: "Inicio" },
          { id: "search", icon: "search", label: "Buscar" },
          { id: "library", icon: "list", label: "Biblioteca" }
        ],
        (id) => {
          tab = id;
          nav.reset(roots[id]);
          if (id === "home") renderHome();
          else if (id === "search") renderSearch();
          else renderLibrary();
        }
      );
      sec.appendChild(tb.el);
      API.podcasts = { tb, get tab() { return tab; } };
      tb.select("home");
    }
  });

  const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const EV_COLORS = ["#ff3b30", "#ff9f0a", "#ffcc00", "#30d158", "#0a84ff", "#bf5af2"];
  const ALERTS = [
    [null, "Ninguno"],
    [0, "A la hora del evento"],
    [5, "5 min antes"],
    [15, "15 min antes"],
    [30, "30 min antes"],
    [60, "1 hora antes"]
  ];

  let events = store.get("events", null);
  if (!events) {
    const now = new Date();
    const t1 = new Date(now.getTime() + 2 * 3600000);
    t1.setMinutes(0, 0, 0);
    const tm = new Date(now);
    tm.setDate(now.getDate() + 1);
    events = [
      { id: uid(), title: "Probar SaveTikiTo en el iPhone", date: dayKey(t1), time: hhmm(t1), allDay: false, alert: 15, notified: false, color: "#ff3b30" },
      { id: uid(), title: "Subir video a TikTok", date: dayKey(tm), time: "10:00", allDay: false, alert: 0, notified: false, color: "#0a84ff" }
    ];
    store.set("events", events);
  }
  const saveEvents = () => store.set("events", events);

  function eventDate(ev) {
    const d = parseDay(ev.date);
    if (ev.allDay || !ev.time) d.setHours(ev.allDay ? 9 : 0, 0, 0, 0);
    else {
      const [hh, mm] = ev.time.split(":").map(Number);
      d.setHours(hh, mm, 0, 0);
    }
    return d;
  }

  const eventsOn = (key) => events.filter((e) => e.date === key).sort((a, b) => (a.allDay ? -1 : 0) - (b.allDay ? -1 : 0) || String(a.time).localeCompare(String(b.time)));

  function updateCalWidget() {
    const el = $("calWidgetText");
    if (!el) return;
    const now = new Date();
    const list = eventsOn(dayKey(now)).filter((e) => e.allDay || eventDate(e) >= new Date(now.getTime() - 3600000));
    el.innerHTML = "";
    if (!list.length) {
      el.textContent = "No hay eventos hoy";
      el.classList.remove("has-events");
      return;
    }
    el.classList.add("has-events");
    list.slice(0, 2).forEach((e) => el.appendChild(h("div", { class: "cw-ev", style: `--c:${e.color}` }, h("span", { class: "cw-ev-title", text: e.title }), h("span", { class: "cw-ev-time", text: e.allDay ? "Todo el día" : timeText(eventDate(e)) }))));
    if (list.length > 2) el.appendChild(h("div", { class: "cw-more", text: `${list.length - 2} más` }));
  }

  function calendarTick() {
    const now = Date.now();
    let changed = false;
    events.forEach((ev) => {
      if (ev.notified || ev.alert === null || ev.alert === undefined) return;
      const at = eventDate(ev).getTime() - (ev.allDay ? 0 : ev.alert * 60000);
      if (now >= at) {
        ev.notified = true;
        changed = true;
        if (now - at < 6 * 3600000) {
          const d = eventDate(ev);
          B.pushSystemNotification({ app: "calendar", appName: "Calendario", title: ev.title, text: ev.allDay ? "Hoy · todo el día" : (ev.alert ? `En ${ev.alert} min · ` : "Ahora · ") + timeText(d), payload: { date: ev.date } });
        }
      }
    });
    if (changed) saveEvents();
    updateCalWidget();
  }
  ticks.push(calendarTick);

  function eventSheet(host, base, onSaved) {
    const ev = base || { title: "", date: dayKey(new Date()), time: hhmm(new Date(Math.ceil(Date.now() / 3600000) * 3600000)), allDay: false, alert: 15, color: "#ff3b30" };
    const title = inp({ placeholder: "Título", value: ev.title });
    const date = inp({ type: "date", value: ev.date });
    const time = inp({ type: "time", value: ev.time || "09:00" });
    let allDay = Boolean(ev.allDay);
    let color = ev.color;
    const timeField = field("Hora", time);
    timeField.classList.toggle("hidden", allDay);
    const alertSel = h("select", { class: "ap-input" }, ALERTS.map(([v, l]) => h("option", { value: v === null ? "" : String(v), text: l })));
    alertSel.value = ev.alert === null || ev.alert === undefined ? "" : String(ev.alert);
    const sw = h("div", { class: "ap-swatches" });
    EV_COLORS.forEach((c) =>
      sw.appendChild(
        h("button", {
          type: "button",
          class: "ap-swatch" + (c === color ? " on" : ""),
          style: `background:${c}`,
          "aria-label": "Color",
          onclick: (e) => {
            color = c;
            sw.querySelectorAll(".ap-swatch").forEach((b) => b.classList.remove("on"));
            e.currentTarget.classList.add("on");
          }
        })
      )
    );
    const body = h(
      "div",
      { class: "ap-form" },
      h("div", { class: "ap-group" }, field("", title)),
      h("div", { class: "ap-group" }, h("div", { class: "ap-field" }, h("span", { class: "ap-field-label", text: "Todo el día" }), toggle(allDay, (v) => {
        allDay = v;
        timeField.classList.toggle("hidden", v);
      })), field("Fecha", date), timeField),
      h("div", { class: "ap-group" }, field("Aviso", alertSel)),
      h("div", { class: "ap-group" }, h("div", { class: "ap-field" }, h("span", { class: "ap-field-label", text: "Color" }), sw)),
      base
        ? h("button", {
            type: "button",
            class: "ap-btn danger wide",
            text: "Eliminar evento",
            onclick: () => {
              events = events.filter((x) => x.id !== base.id);
              saveEvents();
              s.close();
              onSaved();
              updateCalWidget();
            }
          })
        : null
    );
    const s = openSheet(host, {
      title: base ? "Editar evento" : "Nuevo evento",
      body,
      onDone: () => {
        const t = title.value.trim();
        if (!t || !date.value) {
          B.showHud("calendar", "Escribe un título", "#ff9f0a");
          return false;
        }
        const data = { title: t, date: date.value, time: allDay ? "" : time.value || "09:00", allDay, alert: alertSel.value === "" ? null : Number(alertSel.value), color, notified: false };
        if (base) Object.assign(base, data);
        else events.push(Object.assign({ id: uid() }, data));
        const evd = eventDate(data);
        if (evd.getTime() - (data.alert || 0) * 60000 < Date.now() - 60000) {
          if (base) base.notified = true;
          else events[events.length - 1].notified = true;
        }
        saveEvents();
        onSaved(data.date);
        updateCalWidget();
        B.showHud("calendar", base ? "Evento actualizado" : "Evento agregado", "#ff3b30");
        return true;
      }
    });
    if (!base) setTimeout(() => title.focus(), 350);
  }

  createApp("calendar", {
    build(sec) {
      let view0 = new Date();
      view0.setDate(1);
      let sel = dayKey(new Date());
      const monthTitle = h("button", { type: "button", class: "cal-month", onclick: () => goToday() });
      const grid = h("div", { class: "cal-grid" });
      const dayTitle = h("div", { class: "cal-day-title" });
      const dayList = h("div");
      const sc = scrollArea("cal-scroll");
      sc.append(
        h("div", { class: "cal-head" }, monthTitle, h("div", { class: "cal-nav" }, gbtn("back", () => shift(-1), { label: "Mes anterior", size: 16 }), gbtn("fwd", () => shift(1), { label: "Mes siguiente", size: 16 }))),
        h("div", { class: "cal-week" }, ["L", "M", "M", "J", "V", "S", "D"].map((d) => h("span", { text: d }))),
        grid,
        h("div", { class: "cl-day" }, dayTitle, dayList)
      );
      sec.append(sc, topbar(gbtn(null, () => goToday(), { text: "Hoy" }), "", gbtn("plus", () => eventSheet(sec, null, (d) => {
        if (d) {
          sel = d;
          const nd = parseDay(d);
          view0 = new Date(nd.getFullYear(), nd.getMonth(), 1);
        }
        render();
      }), { label: "Nuevo evento" }), "float"));

      function shift(n) {
        view0 = new Date(view0.getFullYear(), view0.getMonth() + n, 1);
        render();
      }
      function goToday() {
        const t = new Date();
        view0 = new Date(t.getFullYear(), t.getMonth(), 1);
        sel = dayKey(t);
        render();
      }

      let sx = null;
      grid.addEventListener("pointerdown", (e) => (sx = e.clientX));
      grid.addEventListener("pointerup", (e) => {
        if (sx === null) return;
        const dx = e.clientX - sx;
        sx = null;
        if (Math.abs(dx) > 60) shift(dx < 0 ? 1 : -1);
      });

      function render() {
        const y = view0.getFullYear();
        const m = view0.getMonth();
        monthTitle.textContent = cap(MONTHS[m]) + " " + y;
        grid.innerHTML = "";
        const first = new Date(y, m, 1);
        const offset = (first.getDay() + 6) % 7;
        const days = new Date(y, m + 1, 0).getDate();
        const today = dayKey(new Date());
        for (let i = 0; i < offset; i++) grid.appendChild(h("span", { class: "cal-cell empty" }));
        for (let d = 1; d <= days; d++) {
          const key = dayKey(new Date(y, m, d));
          const evs = eventsOn(key);
          grid.appendChild(
            h(
              "button",
              {
                type: "button",
                class: "cal-cell" + (key === today ? " today" : "") + (key === sel ? " sel" : "") + (new Date(y, m, d).getDay() % 6 === 0 ? " weekend" : ""),
                onclick: () => {
                  sel = key;
                  B.haptic(4);
                  render();
                }
              },
              h("span", { class: "cl-num", text: String(d) }),
              h("span", { class: "cal-dots" }, evs.slice(0, 3).map((e) => h("i", { style: `background:${e.color}` })))
            )
          );
        }
        const sd = parseDay(sel);
        dayTitle.textContent = cap(sd.toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" }));
        dayList.innerHTML = "";
        const evs = eventsOn(sel);
        if (!evs.length) dayList.appendChild(h("div", { class: "cal-none", text: "Sin eventos" }));
        evs.forEach((e) =>
          dayList.appendChild(
            h(
              "button",
              { type: "button", class: "cal-ev", style: `--c:${e.color}`, onclick: () => eventSheet(sec, e, () => render()) },
              h("span", { class: "cal-ev-bar" }),
              h("span", { class: "cal-ev-main" }, h("span", { class: "cal-ev-title", text: e.title }), h("span", { class: "cal-ev-sub", text: e.allDay ? "Todo el día" : timeText(eventDate(e)) + (e.alert !== null && e.alert !== undefined ? " · 🔔" : "") }))
            )
          )
        );
      }
      API.calendar = {
        render,
        select: (key) => {
          if (!key) return;
          sel = key;
          const d = parseDay(key);
          view0 = new Date(d.getFullYear(), d.getMonth(), 1);
          render();
        }
      };
      render();
    },
    open(arg) {
      if (arg && arg.date) API.calendar.select(arg.date);
      else API.calendar.render();
    }
  });

  const ZONES = [
    ["Ciudad de México", "America/Mexico_City"],
    ["Madrid", "Europe/Madrid"],
    ["Nueva York", "America/New_York"],
    ["Los Ángeles", "America/Los_Angeles"],
    ["Bogotá", "America/Bogota"],
    ["Lima", "America/Lima"],
    ["Santiago", "America/Santiago"],
    ["Buenos Aires", "America/Argentina/Buenos_Aires"],
    ["São Paulo", "America/Sao_Paulo"],
    ["Londres", "Europe/London"],
    ["París", "Europe/Paris"],
    ["Berlín", "Europe/Berlin"],
    ["Moscú", "Europe/Moscow"],
    ["El Cairo", "Africa/Cairo"],
    ["Dubái", "Asia/Dubai"],
    ["Nueva Delhi", "Asia/Kolkata"],
    ["Tokio", "Asia/Tokyo"],
    ["Seúl", "Asia/Seoul"],
    ["Sídney", "Australia/Sydney"],
    ["Honolulu", "Pacific/Honolulu"]
  ];
  let clockCities = store.get("clockCities", ["America/Mexico_City", "Europe/Madrid", "America/New_York", "Asia/Tokyo"]);
  let alarms = store.get("alarms", [{ id: "a1", time: "07:00", label: "Alarma", enabled: false, days: [1, 2, 3, 4, 5], last: "" }]);
  const saveAlarms = () => store.set("alarms", alarms);
  const DAY_SHORT = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];

  function zoneInfo(tz) {
    const now = new Date();
    let p;
    try {
      p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(now).map((x) => [x.type, x.value]));
    } catch (_) {
      return { time: "--:--", ampm: "", label: "" };
    }
    const hr = Number(p.hour) % 24;
    const asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, hr, +p.minute);
    const localAsUTC = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), now.getMinutes());
    const diffH = Math.round((asUTC - localAsUTC) / 1800000) / 2;
    const dayDiff = Math.round((Date.UTC(+p.year, +p.month - 1, +p.day) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
    const dayLabel = dayDiff === 0 ? "Hoy" : dayDiff > 0 ? "Mañana" : "Ayer";
    const absH = Math.abs(diffH);
    const off = diffH === 0 ? "" : (diffH > 0 ? "+" : "−") + Math.floor(absH) + (absH % 1 ? ":30" : "") + " h";
    const time = P.clock24 ? `${pad2(hr)}:${p.minute}` : `${hr % 12 || 12}:${p.minute}`;
    return { time, ampm: P.clock24 ? "" : hr < 12 ? "a.m." : "p.m.", label: dayLabel + (off ? ", " + off : "") };
  }

  const sw = { running: false, start: 0, acc: 0, laps: [] };
  const swElapsed = () => sw.acc + (sw.running ? performance.now() - sw.start : 0);
  function fmtSW(ms) {
    const cs = Math.floor(ms / 10);
    return `${pad2(Math.floor(cs / 6000))}:${pad2(Math.floor(cs / 100) % 60)},${pad2(cs % 100)}`;
  }

  let alarmUI = null;
  const ringing = { alarm: null, int: null, stop: null };

  function alarmBeep() {
    const ctx = B.audioCtx();
    if (!ctx) return;
    const t0 = ctx.currentTime + 0.02;
    const vol = 0.22 * Math.max(0.35, S.volume);
    [0, 0.18, 0.36].forEach((dt, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "triangle";
      o.frequency.value = i === 2 ? 1318.5 : 1046.5;
      g.gain.setValueAtTime(0.0001, t0 + dt);
      g.gain.exponentialRampToValueAtTime(vol, t0 + dt + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + 0.16);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t0 + dt);
      o.stop(t0 + dt + 0.18);
    });
  }

  function stopRinging() {
    clearInterval(ringing.int);
    clearTimeout(ringing.stop);
    ringing.alarm = null;
    if (alarmUI) alarmUI.classList.remove("open");
  }

  function ringAlarm(a) {
    if (B.isScreenOff()) B.setScreenOff(false);
    if (!alarmUI) {
      alarmUI = h("div", { class: "alarm-ring" });
      $("iphoneScreen").appendChild(alarmUI);
    }
    const now = new Date();
    alarmUI.innerHTML = "";
    alarmUI.append(
      h("div", { class: "alarm-ring-ic", html: svg("alarm", 30) }),
      h("div", { class: "alarm-ring-time", text: timeText(now) }),
      h("div", { class: "alarm-ring-label", text: a.label || "Alarma" }),
      h("div", { class: "alarm-ring-btns" }, h("button", { type: "button", class: "alarm-snooze", text: "Posponer", onclick: () => {
        const label = a.label;
        stopRinging();
        B.showHud("alarm", "Pospuesta 9 minutos", "#ff9f0a");
        setTimeout(() => ringAlarm({ label: label || "Alarma" }), 9 * 60000);
      } }), h("button", { type: "button", class: "alarm-stop", text: "Detener", onclick: stopRinging }))
    );
    requestAnimationFrame(() => alarmUI.classList.add("open"));
    ringing.alarm = a;
    alarmBeep();
    clearInterval(ringing.int);
    ringing.int = setInterval(alarmBeep, 1300);
    clearTimeout(ringing.stop);
    ringing.stop = setTimeout(() => {
      stopRinging();
      B.pushSystemNotification({ app: "clock", appName: "Reloj", title: "Alarma no atendida", text: (a.label || "Alarma") + " · " + timeText(now), payload: { tab: "alarms" } });
    }, 60000);
    B.pushSystemNotification({ app: "clock", appName: "Reloj", title: a.label || "Alarma", text: "Alarma de las " + timeText(now), payload: { tab: "alarms" } });
    B.haptic([300, 150, 300]);
  }

  function alarmTick() {
    const now = new Date();
    const key = dayKey(now) + " " + hhmm(now);
    let changed = false;
    alarms.forEach((a) => {
      if (!a.enabled || a.time !== hhmm(now) || a.last === key) return;
      if (a.days.length && !a.days.includes(now.getDay())) return;
      a.last = key;
      if (!a.days.length) a.enabled = false;
      changed = true;
      ringAlarm(a);
    });
    if (changed) {
      saveAlarms();
      if (API.clock) API.clock.renderPane("alarms");
    }
  }
  ticks.push(alarmTick);

  createApp("clock", {
    dark: true,
    build(sec) {
      const panes = {};
      let tab = "world";
      let worldEdit = false;
      let raf = null;
      ["world", "alarms", "stopwatch", "timer"].forEach((id) => {
        panes[id] = h("div", { class: "ap-pane ck-pane ck-" + id });
        sec.appendChild(panes[id]);
      });

      function renderWorld() {
        const p = panes.world;
        p.innerHTML = "";
        const sc = scrollArea();
        sc.append(largeTitle("Reloj mundial"));
        const list = h("div", { class: "ck-world" });
        clockCities.forEach((tz) => {
          const z = ZONES.find((x) => x[1] === tz);
          const info = zoneInfo(tz);
          list.appendChild(
            h(
              "div",
              { class: "ck-city" },
              worldEdit
                ? h("button", {
                    type: "button",
                    class: "ms-del",
                    html: svg("minus", 14),
                    "aria-label": "Quitar",
                    onclick: () => {
                      clockCities = clockCities.filter((x) => x !== tz);
                      store.set("clockCities", clockCities);
                      renderWorld();
                    }
                  })
                : null,
              h("span", { class: "ck-city-main" }, h("span", { class: "ck-city-label", text: info.label }), h("span", { class: "ck-city-name", text: z ? z[0] : tz })),
              h("span", { class: "ck-city-time" }, info.time, h("small", { text: info.ampm ? " " + info.ampm : "" }))
            )
          );
        });
        if (!clockCities.length) list.appendChild(emptyState("world", "Sin ciudades", "Toca + para agregar una."));
        sc.append(list);
        p.append(
          sc,
          topbar(
            clockCities.length ? gbtn(null, () => {
              worldEdit = !worldEdit;
              renderWorld();
            }, { text: worldEdit ? "OK" : "Editar" }) : null,
            "",
            gbtn("plus", () => {
              const lst = h("div", { class: "ap-group" });
              const s = openSheet(sec, { title: "Elige una ciudad", body: h("div", { class: "ap-form" }, lst), tall: true });
              ZONES.filter((z) => !clockCities.includes(z[1])).forEach((z) =>
                lst.appendChild(
                  row({
                    title: z[0],
                    value: zoneInfo(z[1]).time,
                    onClick: () => {
                      clockCities.push(z[1]);
                      store.set("clockCities", clockCities);
                      s.close();
                      renderWorld();
                    }
                  })
                )
              );
            }, { label: "Agregar ciudad" }),
            "float"
          )
        );
      }

      function alarmSheet(base) {
        const a = base || { time: hhmm(new Date(Date.now() + 3600000)).slice(0, 3) + "00", label: "Alarma", days: [], enabled: true };
        const time = inp({ type: "time", value: a.time, class: "ap-input ck-time-input" });
        const label = inp({ placeholder: "Alarma", value: a.label });
        let days = a.days.slice();
        const dayRow = h("div", { class: "ck-days" });
        [1, 2, 3, 4, 5, 6, 0].forEach((d) =>
          dayRow.appendChild(
            h("button", {
              type: "button",
              class: "ck-day" + (days.includes(d) ? " on" : ""),
              text: DAY_SHORT[d],
              onclick: (e) => {
                days = days.includes(d) ? days.filter((x) => x !== d) : days.concat(d);
                e.currentTarget.classList.toggle("on");
              }
            })
          )
        );
        const s = openSheet(sec, {
          title: base ? "Editar alarma" : "Agregar alarma",
          body: h(
            "div",
            { class: "ap-form" },
            h("div", { class: "ck-time-wrap" }, time),
            h("div", { class: "ap-group" }, field("Etiqueta", label)),
            h("div", { class: "ap-section-header", text: "Repetir" }),
            dayRow,
            base
              ? h("button", {
                  type: "button",
                  class: "ap-btn danger wide",
                  text: "Eliminar alarma",
                  onclick: () => {
                    alarms = alarms.filter((x) => x !== base);
                    saveAlarms();
                    s.close();
                    renderAlarms();
                  }
                })
              : null
          ),
          onDone: () => {
            if (!time.value) return false;
            const data = { time: time.value, label: label.value.trim() || "Alarma", days, enabled: true, last: "" };
            if (base) Object.assign(base, data);
            else alarms.push(Object.assign({ id: uid() }, data));
            alarms.sort((x, y) => x.time.localeCompare(y.time));
            saveAlarms();
            renderAlarms();
            const [hh, mm] = data.time.split(":").map(Number);
            const next = new Date();
            next.setHours(hh, mm, 0, 0);
            if (next <= new Date()) next.setDate(next.getDate() + 1);
            const mins = Math.round((next - Date.now()) / 60000);
            B.showHud("alarm", `Sonará en ${Math.floor(mins / 60)} h ${mins % 60} min`, "#ff9f0a");
            return true;
          }
        });
      }

      function renderAlarms() {
        const p = panes.alarms;
        p.innerHTML = "";
        const sc = scrollArea();
        sc.append(largeTitle("Alarmas"));
        if (!alarms.length) sc.append(emptyState("alarm", "Sin alarmas", "Toca + para crear una."));
        alarms.forEach((a) => {
          const [hh, mm] = a.time.split(":").map(Number);
          const d = new Date();
          d.setHours(hh, mm, 0, 0);
          const t = timeText(d);
          const ampm = P.clock24 ? "" : hh < 12 ? " a.m." : " p.m.";
          const rep = a.days.length === 7 ? "todos los días" : a.days.length === 5 && !a.days.includes(0) && !a.days.includes(6) ? "entre semana" : a.days.length ? a.days.slice().sort((x, y) => ((x + 6) % 7) - ((y + 6) % 7)).map((x) => DAY_SHORT[x]).join(", ") : "";
          sc.append(
            h(
              "div",
              { class: "ck-alarm" + (a.enabled ? "" : " off") },
              h("button", { type: "button", class: "ck-alarm-main", onclick: () => alarmSheet(a) }, h("span", { class: "ck-alarm-time" }, t, h("small", { text: ampm })), h("span", { class: "ck-alarm-label", text: a.label + (rep ? ", " + rep : "") })),
              toggle(a.enabled, (v) => {
                a.enabled = v;
                a.last = "";
                saveAlarms();
                renderAlarms();
              })
            )
          );
        });
        p.append(sc, topbar(null, "", gbtn("plus", () => alarmSheet(null), { label: "Agregar alarma" }), "float"));
      }

      const swTime = h("div", { class: "ck-sw-time", text: "00:00,00" });
      const swLeft = h("button", { type: "button", class: "ck-round gray" });
      const swRight = h("button", { type: "button", class: "ck-round green" });
      const swLaps = h("div", { class: "ck-laps" });
      panes.stopwatch.append(h("div", { class: "ck-sw-face" }, swTime), h("div", { class: "ck-sw-btns" }, swLeft, swRight), swLaps);

      function renderSW() {
        swTime.textContent = fmtSW(swElapsed());
        swLeft.textContent = sw.running ? "Vuelta" : swElapsed() > 0 ? "Reiniciar" : "Vuelta";
        swLeft.disabled = !sw.running && swElapsed() === 0;
        swRight.textContent = sw.running ? "Detener" : "Iniciar";
        swRight.className = "ck-round " + (sw.running ? "red" : "green");
        swLaps.innerHTML = "";
        const total = swElapsed();
        const done = sw.laps.reduce((a, b) => a + b, 0);
        const all = sw.running || total > 0 ? [total - done].concat(sw.laps) : [];
        const finished = sw.laps.slice();
        const best = finished.length > 1 ? Math.min(...finished) : null;
        const worst = finished.length > 1 ? Math.max(...finished) : null;
        all.forEach((lap, i) => {
          const n = all.length - i;
          const cls = i > 0 && lap === best ? " best" : i > 0 && lap === worst ? " worst" : "";
          swLaps.appendChild(h("div", { class: "ck-lap" + cls }, h("span", { text: "Vuelta " + n }), h("span", { text: fmtSW(lap) })));
        });
      }

      swRight.addEventListener("click", () => {
        B.haptic(8);
        if (sw.running) {
          sw.acc = swElapsed();
          sw.running = false;
        } else {
          sw.start = performance.now();
          sw.running = true;
          loop();
        }
        renderSW();
      });
      swLeft.addEventListener("click", () => {
        B.haptic(6);
        if (sw.running) {
          const done = sw.laps.reduce((a, b) => a + b, 0);
          sw.laps.unshift(swElapsed() - done);
        } else {
          sw.acc = 0;
          sw.laps = [];
        }
        renderSW();
      });

      function loop() {
        cancelAnimationFrame(raf);
        const fr = () => {
          if (!sw.running || tab !== "stopwatch" || B.currentUtil() === null) return;
          swTime.textContent = fmtSW(swElapsed());
          const cur = swLaps.firstChild;
          if (cur) cur.lastChild.textContent = fmtSW(swElapsed() - sw.laps.reduce((a, b) => a + b, 0));
          raf = requestAnimationFrame(fr);
        };
        raf = requestAnimationFrame(fr);
      }

      const timerEl = $("timerScreen");
      if (timerEl) {
        timerEl.classList.remove("util-screen", "active");
        timerEl.classList.add("ck-timer-inner");
        panes.timer.appendChild(timerEl);
      }

      let worldInt = null;
      function renderPane(id) {
        if (id === "world") renderWorld();
        else if (id === "alarms") renderAlarms();
        else if (id === "stopwatch") {
          renderSW();
          if (sw.running) loop();
        } else if (id === "timer" && B.renderTimer) B.renderTimer();
      }

      const tb = tabbar(
        [
          { id: "world", icon: "world", label: "Mundial" },
          { id: "alarms", icon: "alarm", label: "Alarmas" },
          { id: "stopwatch", icon: "stopwatch", label: "Cronómetro" },
          { id: "timer", icon: "timer", label: "Temporizador" }
        ],
        (id) => {
          tab = id;
          Object.keys(panes).forEach((k) => panes[k].classList.toggle("active", k === id));
          renderPane(id);
          clearInterval(worldInt);
          if (id === "world") worldInt = setInterval(() => B.currentUtil() && renderWorld(), 15000);
        }
      );
      sec.appendChild(tb.el);
      API.clock = {
        select: (id) => tb.select(id),
        renderPane: (id) => tab === id && renderPane(id),
        get tab() {
          return tab;
        },
        onOpen: () => {
          renderPane(tab);
        }
      };
      tb.select("world");
    },
    open(arg) {
      if (arg && arg.tab) API.clock.select(arg.tab);
      else API.clock.onOpen();
    }
  });

  B.registerUtil("timer", {
    screenId: "app-clock",
    dark: true,
    onOpen: () => {
      ensureBuilt("clock");
      API.clock.select("timer");
    },
    onClose: () => {}
  });

  let notes = store.get("notes", null);
  if (!notes) {
    const now = Date.now();
    notes = [
      { id: "n1", text: "Ideas para videos 🎬\n- Tutorial de SaveTikiTo\n- Trucos del Centro de control\n- Probar la app de Videos", pinned: true, updated: now - 2 * 3600000 },
      { id: "n2", text: "Lista del súper\nLeche\nPan\nCafé\nFruta", pinned: false, updated: now - 86400000 },
      { id: "n3", text: "Frases para el canal\n«Descarga sin marca de agua en un toque»", pinned: false, updated: now - 5 * 86400000 }
    ];
    store.set("notes", notes);
  }
  const saveNotes = () => store.set("notes", notes);

  function noteTitle(n) {
    const line = n.text.split("\n").find((l) => l.trim());
    return line ? line.trim().slice(0, 60) : "Nota nueva";
  }
  function notePreview(n) {
    const lines = n.text.split("\n").filter((l) => l.trim());
    return lines.length > 1 ? lines[1].trim().slice(0, 80) : "Sin texto adicional";
  }

  API.notes = {
    search: (q) => notes.filter((n) => q && n.text.toLowerCase().includes(q)).map((n) => ({ id: n.id, title: noteTitle(n), preview: notePreview(n) }))
  };

  createApp("notes", {
    build(sec) {
      const host = h("div", { class: "ap-navhost" });
      sec.appendChild(host);
      const nav = navStack(host);
      const root = view();
      const sc = scrollArea("nt-scroll");
      const listHost = h("div");
      let q = "";
      const countEl = h("span", { class: "nt-count" });
      sc.append(largeTitle("Notas"), searchField("Buscar", (v) => {
        q = v.toLowerCase();
        renderList();
      }), listHost);
      root.append(sc, h("div", { class: "nt-bar" }, h("span"), countEl, gbtn("compose", () => openEditor(null), { label: "Nueva nota", cls: "tint-yellow" })));
      nav.reset(root);
      root._refresh = renderList;

      function noteRow(n) {
        return row({
          title: noteTitle(n),
          sub: fmtShortDate(n.updated) + "  " + notePreview(n),
          lead: n.pinned ? h("span", { class: "nt-pin", html: svg("pinFill", 13) }) : null,
          onClick: () => openEditor(n.id)
        });
      }

      function renderList() {
        listHost.innerHTML = "";
        const list = notes.filter((n) => !q || n.text.toLowerCase().includes(q)).sort((a, b) => b.updated - a.updated);
        countEl.textContent = notes.length + (notes.length === 1 ? " nota" : " notas");
        if (!list.length) {
          listHost.append(emptyState("note", q ? "Sin resultados" : "Sin notas", q ? null : "Toca el botón de redactar para crear una."));
          return;
        }
        const pinned = list.filter((n) => n.pinned);
        const rest = list.filter((n) => !n.pinned);
        if (pinned.length) listHost.append(group(pinned.map(noteRow), "Fijadas"));
        if (rest.length) listHost.append(group(rest.map(noteRow), pinned.length ? "Notas" : null));
      }

      function openEditor(id) {
        let n = notes.find((x) => x.id === id);
        if (!n) {
          n = { id: "n" + uid(), text: "", pinned: false, updated: Date.now() };
          notes.unshift(n);
        }
        const v = view("nt-editor");
        const ta = h("textarea", { class: "nt-text", placeholder: "Escribe aquí…", spellcheck: "true" });
        ta.value = n.text;
        const dateEl = h("div", { class: "nt-date", text: new Date(n.updated).toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" }) + ", " + timeText(new Date(n.updated)) });
        let saveT = null;
        ta.addEventListener("input", () => {
          n.text = ta.value;
          n.updated = Date.now();
          clearTimeout(saveT);
          saveT = setTimeout(saveNotes, 300);
        });
        const doneBtn = gbtn("check", () => ta.blur(), { label: "Listo", cls: "tint-yellow hidden" });
        ta.addEventListener("focus", () => doneBtn.classList.remove("hidden"));
        ta.addEventListener("blur", () => setTimeout(() => doneBtn.classList.add("hidden"), 160));
        const menu = () => {
          const body = h(
            "div",
            { class: "ap-form" },
            h(
              "div",
              { class: "ap-group" },
              row({
                lead: sqIcon("pinFill", "#ff9f0a"),
                title: n.pinned ? "Quitar de fijadas" : "Fijar nota",
                onClick: () => {
                  n.pinned = !n.pinned;
                  saveNotes();
                  s.close();
                  B.showHud("pinFill", n.pinned ? "Nota fijada" : "Nota sin fijar", "#ff9f0a");
                }
              }),
              row({
                lead: sqIcon("link", "#0a84ff"),
                title: "Copiar texto",
                onClick: () => {
                  copyText(n.text, "Nota copiada");
                  s.close();
                }
              }),
              row({
                lead: sqIcon("trash", "#ff3b30"),
                title: "Eliminar nota",
                cls: "destructive",
                onClick: () => {
                  s.close();
                  notes = notes.filter((x) => x !== n);
                  saveNotes();
                  nav.pop();
                  B.showHud("trash", "Nota eliminada", "#ff453a");
                }
              })
            )
          );
          const s = openSheet(sec, { title: noteTitle(n), body });
        };
        v.append(h("div", { class: "nt-paper" }, dateEl, ta), topbar(gbtn("back", () => nav.pop(), { label: "Notas" }), "", h("div", { class: "ap-top-group" }, gbtn("share", () => shareData({ title: noteTitle(n), text: n.text }, n.text), { label: "Compartir" }), gbtn("more", menu, { label: "Más" }), doneBtn), "float"));
        v._onLeave = () => {
          clearTimeout(saveT);
          if (!n.text.trim()) notes = notes.filter((x) => x !== n);
          saveNotes();
        };
        if (nav.depth() > 1) nav.popAll();
        nav.push(v);
        if (!id) setTimeout(() => ta.focus(), 420);
      }
      API.notes.openEditor = openEditor;
      renderList();
    },
    open(arg) {
      if (arg && arg.note) API.notes.openEditor(arg.note);
    }
  });

  let remLists = store.get("remLists", [
    { id: "l1", name: "Recordatorios", color: "#0a84ff" },
    { id: "l2", name: "Compras", color: "#ff9f0a" },
    { id: "l3", name: "Trabajo", color: "#ff375f" }
  ]);
  let remItems = store.get("remItems", null);
  if (!remItems) {
    const t = new Date();
    t.setHours(19, 0, 0, 0);
    remItems = [
      { id: uid(), list: "l1", title: "Probar el Centro de control", done: false, due: null, notes: "" },
      { id: uid(), list: "l1", title: "Llamar a mamá", done: false, due: `${dayKey(t)}T19:00`, notes: "" },
      { id: uid(), list: "l2", title: "Leche", done: false, due: null, notes: "" },
      { id: uid(), list: "l2", title: "Café", done: false, due: null, notes: "" },
      { id: uid(), list: "l3", title: "Publicar la landing en GitHub Pages", done: true, due: null, notes: "" }
    ];
    store.set("remItems", remItems);
  }
  const saveRem = () => {
    store.set("remItems", remItems);
    store.set("remLists", remLists);
  };
  const dueDate = (s) => {
    if (!s) return null;
    const [d, t] = s.split("T");
    const dd = parseDay(d);
    const [hh, mm] = (t || "09:00").split(":").map(Number);
    dd.setHours(hh, mm, 0, 0);
    return dd;
  };

  function dueLabel(s) {
    const d = dueDate(s);
    if (!d) return "";
    const now = new Date();
    const tm = new Date(now);
    tm.setDate(now.getDate() + 1);
    const day = isSameDay(d, now) ? "Hoy" : isSameDay(d, tm) ? "Mañana" : d.toLocaleDateString("es-MX", { day: "numeric", month: "short" });
    return day + ", " + timeText(d);
  }

  function overdueCount() {
    const now = new Date();
    return remItems.filter((i) => !i.done && i.due && dueDate(i.due) < now).length;
  }

  function remindersTick() {
    const now = new Date();
    let changed = false;
    remItems.forEach((i) => {
      if (i.done || !i.due || i.notified) return;
      const d = dueDate(i.due);
      if (d <= now) {
        i.notified = true;
        changed = true;
        if (now - d < 6 * 3600000) {
          const l = remLists.find((x) => x.id === i.list);
          B.pushSystemNotification({ app: "reminders", appName: "Recordatorios", title: i.title, text: (l ? l.name + " · " : "") + timeText(d), payload: { list: i.list } });
        }
      }
    });
    if (changed) saveRem();
    setBadge("reminders", overdueCount());
  }
  ticks.push(remindersTick);

  createApp("reminders", {
    build(sec) {
      const host = h("div", { class: "ap-navhost" });
      sec.appendChild(host);
      const nav = navStack(host);
      const root = view();
      const sc = scrollArea("rm-scroll");
      root.append(sc);
      nav.reset(root);
      root._refresh = renderRoot;
      let showDone = false;

      const SMART = [
        { id: "today", name: "Hoy", color: "#0a84ff", icon: "calendar", filter: (i) => !i.done && i.due && isSameDay(dueDate(i.due), new Date()) },
        { id: "scheduled", name: "Programados", color: "#ff3b30", icon: "clock", filter: (i) => !i.done && i.due },
        { id: "all", name: "Todos", color: "#5a5a5f", icon: "tray2", filter: (i) => !i.done },
        { id: "done", name: "Terminados", color: "#8e8e93", icon: "check", filter: (i) => i.done }
      ];

      function renderRoot() {
        sc.innerHTML = "";
        const tiles = h("div", { class: "rm-tiles" });
        SMART.forEach((s) =>
          tiles.appendChild(
            h(
              "button",
              { type: "button", class: "rm-tile", onclick: () => openList({ smart: s }) },
              h("span", { class: "rm-tile-ic", style: `background:${s.color}`, html: svg(s.icon, 18) }),
              h("span", { class: "rm-tile-count", text: String(remItems.filter(s.filter).length) }),
              h("span", { class: "rm-tile-name", text: s.name })
            )
          )
        );
        sc.append(
          largeTitle("Recordatorios"),
          tiles,
          group(
            remLists.map((l) => row({ lead: h("span", { class: "rm-list-ic", style: `background:${l.color}`, html: svg("list", 16) }), title: l.name, value: remItems.filter((i) => i.list === l.id && !i.done).length, chev: true, onClick: () => openList({ list: l }) })),
            "Mis listas"
          ),
          h("button", { type: "button", class: "rm-addlist", text: "Agregar lista", onclick: () => listSheet() })
        );
      }

      function listSheet() {
        const name = inp({ placeholder: "Nombre de la lista" });
        let color = EV_COLORS[4];
        const sw = h("div", { class: "ap-swatches center" });
        EV_COLORS.forEach((c) =>
          sw.appendChild(
            h("button", {
              type: "button",
              class: "ap-swatch" + (c === color ? " on" : ""),
              style: `background:${c}`,
              "aria-label": "Color",
              onclick: (e) => {
                color = c;
                sw.querySelectorAll(".ap-swatch").forEach((b) => b.classList.remove("on"));
                e.currentTarget.classList.add("on");
              }
            })
          )
        );
        openSheet(sec, {
          title: "Nueva lista",
          body: h("div", { class: "ap-form" }, h("div", { class: "ap-group" }, field("Nombre", name)), sw),
          onDone: () => {
            if (!name.value.trim()) return false;
            remLists.push({ id: "l" + uid(), name: name.value.trim(), color });
            saveRem();
            renderRoot();
            return true;
          }
        });
        setTimeout(() => name.focus(), 350);
      }

      function itemSheet(item, onChange) {
        const title = inp({ value: item.title, placeholder: "Título" });
        const notesTa = h("textarea", { class: "ap-input ap-textarea", placeholder: "Notas" });
        notesTa.value = item.notes || "";
        const due = inp({ type: "datetime-local", value: item.due || "" });
        const listSel = h("select", { class: "ap-input" }, remLists.map((l) => h("option", { value: l.id, text: l.name })));
        listSel.value = item.list;
        const s = openSheet(sec, {
          title: "Detalles",
          body: h(
            "div",
            { class: "ap-form" },
            h("div", { class: "ap-group" }, field("", title), h("div", { class: "ap-field col" }, notesTa)),
            h("div", { class: "ap-group" }, field("Fecha y hora", due), field("Lista", listSel)),
            h("button", {
              type: "button",
              class: "ap-btn danger wide",
              text: "Eliminar recordatorio",
              onclick: () => {
                remItems = remItems.filter((x) => x !== item);
                saveRem();
                s.close();
                onChange();
              }
            })
          ),
          onDone: () => {
            item.title = title.value.trim() || item.title;
            item.notes = notesTa.value;
            if ((item.due || "") !== due.value) item.notified = false;
            item.due = due.value || null;
            item.list = listSel.value;
            saveRem();
            onChange();
            return true;
          }
        });
      }

      function openList(o) {
        const v = view("rm-listview");
        const sc2 = scrollArea("rm-scroll");
        const color = o.list ? o.list.color : o.smart.color;
        const name = o.list ? o.list.name : o.smart.name;
        const itemsHost = h("div", { class: "rm-items" });
        const doneToggle = gbtn(null, () => {
          showDone = !showDone;
          doneToggle.querySelector("span").textContent = showDone ? "Ocultar terminados" : "Mostrar terminados";
          render();
        }, { text: showDone ? "Ocultar terminados" : "Mostrar terminados" });

        function itemRow(i) {
          const l = remLists.find((x) => x.id === i.list) || { color };
          const ttl = h("input", { class: "rm-title", value: i.title, spellcheck: "false" });
          ttl.addEventListener("change", () => {
            const tv = ttl.value.trim();
            if (tv) i.title = tv;
            else remItems = remItems.filter((x) => x !== i);
            saveRem();
            render();
          });
          ttl.addEventListener("keydown", (e) => {
            if (e.key === "Enter") ttl.blur();
          });
          const circle = h("button", {
            type: "button",
            class: "rm-circle" + (i.done ? " on" : ""),
            style: `--c:${l.color}`,
            "aria-label": "Completar",
            html: svg("check", 12),
            onclick: () => {
              B.haptic(8);
              const willDone = !i.done;
              circle.classList.toggle("on", willDone);
              if (willDone) B.playTones([1568, 2093], 0.05, 0.06);
              setTimeout(() => {
                i.done = willDone;
                saveRem();
                render();
                remindersTick();
              }, willDone && !showDone ? 650 : 120);
            }
          });
          const overdue = i.due && !i.done && dueDate(i.due) < new Date();
          return h(
            "div",
            { class: "rm-item" + (i.done ? " done" : "") },
            circle,
            h("div", { class: "rm-item-main" }, ttl, i.notes ? h("span", { class: "rm-item-notes", text: i.notes }) : null, i.due ? h("span", { class: "rm-item-due" + (overdue ? " late" : ""), text: dueLabel(i.due) }) : null, o.smart && remLists.find((x) => x.id === i.list) ? h("span", { class: "rm-item-list", style: `color:${l.color}`, text: remLists.find((x) => x.id === i.list).name }) : null),
            h("button", { type: "button", class: "rm-info", html: svg("info", 22), "aria-label": "Detalles", onclick: () => itemSheet(i, render) })
          );
        }

        function render() {
          itemsHost.innerHTML = "";
          let list = o.list ? remItems.filter((i) => i.list === o.list.id) : remItems.filter(o.smart.filter);
          if (o.list && !showDone) list = list.filter((i) => !i.done);
          if (o.smart && o.smart.id !== "done" && !showDone) list = list.filter((i) => !i.done);
          if (o.smart && o.smart.id === "scheduled") list = list.slice().sort((a, b) => dueDate(a.due) - dueDate(b.due));
          list.forEach((i) => itemsHost.appendChild(itemRow(i)));
          if (!list.length) itemsHost.appendChild(h("div", { class: "rm-empty", text: o.smart && o.smart.id === "done" ? "Nada terminado aún" : "Sin recordatorios" }));
        }

        sc2.append(h("h1", { class: "ap-ltitle rm-title-big", style: `color:${color}`, text: name }), itemsHost);
        const addBtn = o.list
          ? h("button", {
              type: "button",
              class: "rm-new",
              style: `color:${color}`,
              onclick: () => {
                const it = { id: uid(), list: o.list.id, title: "Nuevo recordatorio", done: false, due: null, notes: "" };
                remItems.push(it);
                saveRem();
                render();
                const inputs = itemsHost.querySelectorAll(".rm-title");
                const last = inputs[inputs.length - 1];
                if (last) {
                  last.focus();
                  last.select();
                }
              }
            }, h("span", { class: "rm-new-ic", html: svg("plus", 16) }), h("span", { text: "Nuevo recordatorio" }))
          : null;
        v.append(sc2, topbar(gbtn("back", () => nav.pop(), { label: "Listas" }), "", o.smart && o.smart.id === "done" ? null : doneToggle, "float"), ...(addBtn ? [addBtn] : []));
        render();
        nav.push(v);
      }
      API.reminders = {
        openListId: (id) => {
          const l = remLists.find((x) => x.id === id);
          if (l) {
            nav.popAll();
            openList({ list: l });
          }
        },
        render: renderRoot
      };
      renderRoot();
    },
    open(arg) {
      if (arg && arg.list) API.reminders.openListId(arg.list);
      else API.reminders.render();
    }
  });

  let mails = store.get("mails", null);
  if (!mails) {
    const now = Date.now();
    mails = [
      { id: "e1", box: "inbox", from: { name: "Equipo SaveTikiTo", email: "hola@example.com" }, subject: "¡Bienvenido a tu iPhone de demostración! 🎉", body: "Hola:\n\nGracias por probar la demo de SaveTikiTo. Este iPhone simulado ya tiene apps que funcionan: Mensajes, Teléfono, Música, Fotos, Mapas, Tiempo, Videos y muchas más.\n\nDesliza desde la esquina superior derecha para abrir el Centro de control y desde la izquierda para ver tus notificaciones.\n\nSaludos,\nEl equipo de SaveTikiTo", ts: now - 30 * 60000, read: false, flag: false },
      { id: "e2", box: "inbox", from: { name: "Ana López", email: "ana.lopez@example.com" }, subject: "Fotos del viaje 📸", body: "¡Hola!\n\n¿Me pasas las fotos de la playa? Las quiero subir hoy en la noche.\n\nAna", ts: now - 5 * 3600000, read: false, flag: false },
      { id: "e3", box: "inbox", from: { name: "Equipo de despliegue", email: "deploy@example.com" }, subject: "Tu sitio está publicado", body: "Tu landing page ya está disponible en internet. Los cambios pueden tardar unos minutos en verse en todos los dispositivos.", ts: now - 26 * 3600000, read: true, flag: true },
      { id: "e4", box: "inbox", from: { name: "Boletín Expressive", email: "boletin@example.com" }, subject: "Novedades de diseño: cristal líquido", body: "Esta semana: cómo crear interfaces con efecto de cristal, animaciones con resorte y menús flotantes que se sienten naturales.", ts: now - 3 * 86400000, read: true, flag: false }
    ];
    store.set("mails", mails);
  }
  const saveMails = () => store.set("mails", mails);
  const inboxUnread = () => mails.filter((m) => m.box === "inbox" && !m.read).length;
  const updateMailBadge = () => setBadge("mail", inboxUnread());
  const BOXES = [
    { id: "inbox", name: "Entrada", icon: "tray", filter: (m) => m.box === "inbox" },
    { id: "flagged", name: "Marcados", icon: "flag", filter: (m) => m.flag && m.box !== "trash" },
    { id: "sent", name: "Enviados", icon: "sent", filter: (m) => m.box === "sent" },
    { id: "trash", name: "Papelera", icon: "trash", filter: (m) => m.box === "trash" }
  ];

  createApp("mail", {
    build(sec) {
      const host = h("div", { class: "ap-navhost" });
      sec.appendChild(host);
      const nav = navStack(host);
      const root = view();
      const sc = scrollArea("ml-scroll");
      root.append(sc, h("div", { class: "nt-bar" }, h("span"), h("span", { class: "nt-count", text: "Actualizado ahora" }), gbtn("compose", () => compose({}), { label: "Redactar", cls: "tint" })));
      nav.reset(root);
      root._refresh = renderRoot;

      function renderRoot() {
        sc.innerHTML = "";
        sc.append(largeTitle("Buzones"), group(BOXES.map((b) => row({ lead: h("span", { class: "ml-box-ic", html: svg(b.icon, 20) }), title: b.name, value: b.id === "inbox" ? inboxUnread() || "" : mails.filter(b.filter).length || "", chev: true, onClick: () => openBox(b) })), "Todos los buzones"));
      }

      function openBox(b) {
        const v = view("ml-boxview");
        const sc2 = scrollArea("ml-scroll");
        const listHost = h("div");
        function render() {
          listHost.innerHTML = "";
          const list = mails.filter(b.filter).sort((x, y) => y.ts - x.ts);
          if (!list.length) listHost.append(emptyState(b.icon, "Sin correos"));
          const g = h("div", { class: "ml-list" });
          list.forEach((m) =>
            g.appendChild(
              h(
                "button",
                { type: "button", class: "ml-item" + (m.read ? "" : " unread"), onclick: () => openMail(m, render) },
                h("span", { class: "ml-dot" }),
                h(
                  "span",
                  { class: "ml-item-main" },
                  h("span", { class: "ml-item-top" }, h("span", { class: "ml-from", text: b.id === "sent" ? "Para: " + m.to : m.from.name }), h("span", { class: "ml-time", text: fmtShortDate(m.ts) })),
                  h("span", { class: "ml-subject" }, m.flag ? h("span", { class: "ml-flag", html: svg("flag", 11) }) : null, m.subject),
                  h("span", { class: "ml-prev", text: m.body.replace(/\s+/g, " ").slice(0, 120) })
                )
              )
            )
          );
          listHost.append(g);
        }
        sc2.append(largeTitle(b.name), listHost);
        v.append(sc2, topbar(gbtn("back", () => nav.pop(), { label: "Buzones" }), "", null, "float"), h("div", { class: "nt-bar" }, h("span"), h("span", { class: "nt-count", text: "" }), gbtn("compose", () => compose({}), { label: "Redactar", cls: "tint" })));
        v._refresh = render;
        render();
        nav.push(v);
      }

      function openMail(m, onChange) {
        m.read = true;
        saveMails();
        updateMailBadge();
        const v = view("ml-read");
        const sc2 = scrollArea("ml-scroll");
        const d = new Date(m.ts);
        sc2.append(
          h("div", { class: "ml-read-head" }, avatar(m.box === "sent" ? P.deviceName || "Yo" : m.from.name, 44), h("div", { class: "ml-read-who" }, h("div", { class: "ml-read-from", text: m.box === "sent" ? "Yo" : m.from.name }), h("div", { class: "ml-read-to", text: m.box === "sent" ? "Para: " + m.to : "Para: ti · " + m.from.email })), h("div", { class: "ml-read-date", text: fmtShortDate(m.ts) })),
          h("div", { class: "ml-read-subject", text: m.subject }),
          h("div", { class: "ml-read-date full", text: cap(d.toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long", year: "numeric" })) + ", " + timeText(d) }),
          h("div", { class: "ml-read-body", text: m.body })
        );
        const flagBtn = gbtn("flag", () => {
          m.flag = !m.flag;
          saveMails();
          flagBtn.classList.toggle("on", m.flag);
          B.showHud("flag", m.flag ? "Marcado" : "Sin marca", "#ff9f0a");
        }, { label: "Marcar", cls: m.flag ? "on flag" : "flag" });
        v.append(
          sc2,
          topbar(gbtn("back", () => nav.pop(), { label: "Atrás" }), "", gbtn(null, () => {
            m.read = false;
            saveMails();
            updateMailBadge();
            nav.pop();
          }, { text: "No leído" }), "float"),
          h(
            "div",
            { class: "ml-toolbar" },
            flagBtn,
            gbtn("trash", () => {
              if (m.box === "trash") mails = mails.filter((x) => x !== m);
              else m.box = "trash";
              saveMails();
              updateMailBadge();
              B.showHud("trash", "Movido a la papelera", "#ff453a");
              nav.pop();
              onChange();
            }, { label: "Eliminar" }),
            gbtn("reply", () => compose({ to: m.box === "sent" ? m.to : m.from.email, subject: (m.subject.startsWith("Re:") ? "" : "Re: ") + m.subject, body: "\n\n— El " + d.toLocaleDateString("es-MX") + ", " + (m.box === "sent" ? "yo" : m.from.name) + " escribió:\n" + m.body.split("\n").map((l) => "> " + l).join("\n") }), { label: "Responder" }),
            gbtn("compose", () => compose({}), { label: "Redactar", cls: "tint" })
          )
        );
        nav.push(v);
      }

      function compose(pre) {
        const to = inp({ type: "email", placeholder: "", value: pre.to || "" });
        const subject = inp({ placeholder: "", value: pre.subject || "" });
        const body = h("textarea", { class: "ml-body-input", placeholder: "Escribe tu mensaje…" });
        body.value = pre.body || "";
        const mailto = () => `mailto:${encodeURIComponent(to.value.trim())}?subject=${encodeURIComponent(subject.value)}&body=${encodeURIComponent(body.value)}`;
        openSheet(sec, {
          title: subject.value || "Mensaje nuevo",
          tall: true,
          doneIcon: "arrowUp",
          doneLabel: "Enviar",
          body: h(
            "div",
            { class: "ap-form ml-compose" },
            h("div", { class: "ap-group" }, field("Para:", to), field("Asunto:", subject)),
            body,
            h("a", { class: "ml-mailto", href: "#", text: "Enviar desde mi app de correo", onclick: (e) => {
              e.preventDefault();
              if (!to.value.includes("@")) {
                B.showHud("mail", "Escribe un correo válido", "#ff9f0a");
                return;
              }
              window.location.href = mailto();
            } })
          ),
          onDone: () => {
            const addr = to.value.trim();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addr)) {
              B.showHud("mail", "Escribe un correo válido", "#ff9f0a");
              return false;
            }
            const sent = { id: "e" + uid(), box: "sent", from: { name: P.deviceName || "Yo", email: "yo@example.com" }, to: addr, subject: subject.value.trim() || "(Sin asunto)", body: body.value, ts: Date.now(), read: true, flag: false };
            mails.push(sent);
            saveMails();
            B.playTones([660, 990], 0.08, 0.1);
            B.showHud("sent", "Mensaje enviado", "#0a84ff");
            const c = contacts.find((x) => x.email && x.email.toLowerCase() === addr.toLowerCase());
            if (c) {
              setTimeout(() => {
                mails.push({ id: "e" + uid(), box: "inbox", from: { name: c.name, email: c.email }, subject: "Re: " + sent.subject.replace(/^Re:\s*/, ""), body: pick(["¡Gracias! Lo reviso hoy mismo. 🙌", "Recibido 👍 Te contesto con calma más tarde.", "¡Perfecto! Justo lo que necesitaba 😊"]) + "\n\n" + c.name.split(" ")[0], ts: Date.now(), read: false, flag: false });
                saveMails();
                updateMailBadge();
                B.pushSystemNotification({ app: "mail", appName: "Mail", title: c.name, text: "Re: " + sent.subject, payload: { box: "inbox" } });
                const top = nav.top();
                if (top && top._refresh) top._refresh();
              }, 7000);
            }
            const top = nav.top();
            if (top && top._refresh) top._refresh();
            return true;
          }
        });
        setTimeout(() => {
          if (to.value) {
            body.focus();
            body.setSelectionRange(0, 0);
            body.scrollTop = 0;
          } else to.focus();
        }, 380);
      }
      API.mail = {
        compose,
        openInbox: () => {
          nav.popAll();
          openBox(BOXES[0]);
        },
        render: renderRoot
      };
      renderRoot();
    },
    open(arg) {
      if (arg && arg.compose) API.mail.compose(arg.compose);
      else if (arg && arg.box) API.mail.openInbox();
      else API.mail.render();
    }
  });

  function defaultPlace() {
    const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || "").trim();
    const table = {
      "Europe/Madrid": [40.4168, -3.7038, "Madrid"],
      "America/Bogota": [4.711, -74.0721, "Bogotá"],
      "America/Lima": [-12.0464, -77.0428, "Lima"],
      "America/Argentina/Buenos_Aires": [-34.6037, -58.3816, "Buenos Aires"],
      "America/Santiago": [-33.4489, -70.6693, "Santiago"],
      "America/New_York": [40.7128, -74.006, "Nueva York"],
      "America/Los_Angeles": [34.0522, -118.2437, "Los Ángeles"],
      "America/Monterrey": [25.6866, -100.3161, "Monterrey"],
      "America/Tijuana": [32.5149, -117.0382, "Tijuana"],
      "America/Cancun": [21.1619, -86.8515, "Cancún"],
      "America/Guatemala": [14.6349, -90.5069, "Guatemala"],
      "America/Caracas": [10.4806, -66.9036, "Caracas"]
    };
    const t = table[tz] || [19.4326, -99.1332, "Ciudad de México"];
    return { lat: t[0], lon: t[1], name: t[2] };
  }

  const MAP_LAYERS = [
    ["mapnik", "Estándar"],
    ["cyclemap", "Ciclismo"],
    ["transportmap", "Transporte"],
    ["hot", "Humanitario"]
  ];
  const mp = Object.assign({ zoom: 13, layer: 0, marker: null }, store.get("mapState", {}));
  if (typeof mp.lat !== "number") {
    const d = defaultPlace();
    mp.lat = d.lat;
    mp.lon = d.lon;
  }
  let mapFavs = store.get("mapFavs", []);
  let mapRecents = store.get("mapRecents", []);

  createApp("maps", {
    forceLight: true,
    build(sec) {
      const frame = h("iframe", { class: "mp-frame", title: "Mapa", referrerpolicy: "no-referrer-when-downgrade", loading: "lazy" });
      const offline = h("div", { class: "mp-offline hidden" }, h("span", { html: svg("location", 34) }), h("div", { text: "Mapas necesita conexión a Internet." }));
      const layerBtn = gbtn("layers", () => {
        mp.layer = (mp.layer + 1) % MAP_LAYERS.length;
        B.showHud("<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linejoin=\"round\"><path d=\"M12 3.5l8.5 4.5L12 12.5 3.5 8z\"/><path d=\"M3.5 12L12 16.5 20.5 12M3.5 16L12 20.5 20.5 16\"/></svg>", "Mapa " + MAP_LAYERS[mp.layer][1], "#0a84ff");
        update();
      }, { label: "Capas" });
      const locBtn = gbtn("location", () => locate(), { label: "Mi ubicación" });
      sec.append(
        frame,
        offline,
        h("div", { class: "mp-ctrls" }, h("div", { class: "mp-ctrl-col" }, layerBtn, locBtn), h("div", { class: "mp-ctrl-col" }, gbtn("plus", () => zoomBy(1), { label: "Acercar" }), gbtn("minus", () => zoomBy(-1), { label: "Alejar" })))
      );
      const content = h("div", { class: "mp-content" });
      const sf = searchField("Buscar en Mapas", null, (q) => search(q));
      sf.input.addEventListener("focus", () => sheet.classList.add("expanded"));
      const sheet = h("div", { class: "mp-sheet" }, h("button", { type: "button", class: "mp-grab", "aria-label": "Expandir", onclick: () => sheet.classList.toggle("expanded") }), sf, content);
      sec.appendChild(sheet);

      function save() {
        store.set("mapState", { lat: mp.lat, lon: mp.lon, zoom: mp.zoom, layer: mp.layer, marker: mp.marker });
      }

      function update() {
        save();
        if (!B.isNetworkAllowed()) {
          offline.classList.remove("hidden");
          return;
        }
        offline.classList.add("hidden");
        const W = sec.clientWidth || 390;
        const Hs = sec.clientHeight || 844;
        const dpp = (360 / (256 * Math.pow(2, mp.zoom))) * 0.9;
        const dlat = dpp * Math.cos((mp.lat * Math.PI) / 180);
        const bbox = [mp.lon - (W / 2) * dpp, mp.lat - Hs * 0.62 * dlat, mp.lon + (W / 2) * dpp, mp.lat + Hs * 0.38 * dlat].map((v) => v.toFixed(5)).join(",");
        let u = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=${MAP_LAYERS[mp.layer][0]}`;
        if (mp.marker) u += `&marker=${mp.marker.lat.toFixed(5)},${mp.marker.lon.toFixed(5)}`;
        if (frame.getAttribute("src") !== u) frame.src = u;
      }

      function zoomBy(d) {
        mp.zoom = clamp(mp.zoom + d, 3, 18);
        update();
      }

      function locate() {
        if (!navigator.geolocation) {
          B.showHud("location", "Ubicación no disponible", "#ff3b30");
          return;
        }
        B.showHud("location", "Buscando tu ubicación…", "#0a84ff");
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            mp.lat = pos.coords.latitude;
            mp.lon = pos.coords.longitude;
            mp.zoom = 16;
            mp.marker = { lat: mp.lat, lon: mp.lon, name: "Mi ubicación" };
            mp.myLoc = { lat: mp.lat, lon: mp.lon };
            locBtn.classList.add("on");
            update();
            showPlace({ name: "Mi ubicación", address: `${mp.lat.toFixed(5)}, ${mp.lon.toFixed(5)}`, lat: mp.lat, lon: mp.lon, mine: true });
          },
          () => B.showHud("location", "Permite el acceso a tu ubicación", "#ff9f0a"),
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
        );
      }

      function placeRow(p, onClick) {
        return row({ lead: sqIcon(p.fav ? "starFill" : "pin", p.fav ? "#ffcc00" : "#ff3b30", 32), title: p.name, sub: p.address, onClick });
      }

      function renderHome() {
        content.innerHTML = "";
        if (mapFavs.length) content.append(group(mapFavs.map((p) => placeRow(Object.assign({ fav: true }, p), () => showPlace(p))), "Favoritos"));
        if (mapRecents.length) content.append(group(mapRecents.slice(0, 6).map((p) => placeRow(p, () => showPlace(p))), "Recientes"));
        if (!mapFavs.length && !mapRecents.length) content.append(h("div", { class: "mp-hint", text: "Busca un lugar, una dirección o toca la flecha para ver dónde estás." }));
      }

      async function search(q) {
        if (!q) return;
        sheet.classList.add("expanded");
        content.innerHTML = "";
        content.append(h("div", { class: "ap-loading" }, h("span", { class: "st-spinner" }), h("span", { text: "Buscando…" })));
        try {
          const r = await fetchTimeout(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=8&accept-language=es&q=${encodeURIComponent(q)}`, 10000, { referrerPolicy: "strict-origin-when-cross-origin" });
          const arr = await r.json();
          content.innerHTML = "";
          if (!arr.length) {
            content.append(emptyState("search", "Sin resultados", "Prueba con otra búsqueda."));
            return;
          }
          content.append(
            group(
              arr.map((x) => {
                const parts = String(x.display_name || "").split(",");
                const p = { name: x.name || parts[0], address: parts.slice(x.name ? 0 : 1).join(",").trim().slice(0, 120), lat: Number(x.lat), lon: Number(x.lon), type: x.type };
                return placeRow(p, () => showPlace(p));
              }),
              "Resultados"
            )
          );
        } catch (e) {
          content.innerHTML = "";
          content.append(h("div", { class: "ap-error" }, h("div", { text: netErrorText(e) })));
        }
      }

      function showPlace(p) {
        mp.lat = p.lat;
        mp.lon = p.lon;
        mp.zoom = Math.max(mp.zoom, 15);
        mp.marker = { lat: p.lat, lon: p.lon, name: p.name };
        update();
        if (!p.mine) {
          mapRecents = [p].concat(mapRecents.filter((x) => x.name !== p.name || x.lat !== p.lat)).slice(0, 10);
          store.set("mapRecents", mapRecents);
        }
        sheet.classList.remove("expanded");
        sf.input.blur();
        const isFav = () => mapFavs.some((f) => f.lat === p.lat && f.lon === p.lon);
        const favBtn = h("button", { type: "button", class: "mp-act" }, h("span", { html: svg(isFav() ? "starFill" : "star", 20) }), h("span", { text: isFav() ? "Guardado" : "Guardar" }));
        favBtn.addEventListener("click", () => {
          if (isFav()) mapFavs = mapFavs.filter((f) => !(f.lat === p.lat && f.lon === p.lon));
          else mapFavs.unshift({ name: p.name, address: p.address, lat: p.lat, lon: p.lon });
          store.set("mapFavs", mapFavs);
          favBtn.firstChild.innerHTML = svg(isFav() ? "starFill" : "star", 20);
          favBtn.lastChild.textContent = isFav() ? "Guardado" : "Guardar";
          B.haptic(8);
        });
        const link = `https://www.openstreetmap.org/?mlat=${p.lat.toFixed(5)}&mlon=${p.lon.toFixed(5)}#map=17/${p.lat.toFixed(5)}/${p.lon.toFixed(5)}`;
        const route = mp.myLoc && !p.mine ? `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${mp.myLoc.lat.toFixed(5)}%2C${mp.myLoc.lon.toFixed(5)}%3B${p.lat.toFixed(5)}%2C${p.lon.toFixed(5)}` : `https://www.openstreetmap.org/directions?to=${p.lat.toFixed(5)}%2C${p.lon.toFixed(5)}`;
        content.innerHTML = "";
        content.append(
          h(
            "div",
            { class: "mp-card" },
            h("div", { class: "mp-card-head" }, h("div", {}, h("div", { class: "mp-card-title", text: p.name }), h("div", { class: "mp-card-sub", text: p.address || "" })), gbtn("close", () => {
              mp.marker = null;
              update();
              renderHome();
            }, { label: "Cerrar" })),
            h(
              "div",
              { class: "mp-acts" },
              h("button", { type: "button", class: "mp-act primary", onclick: () => openExternal(route) }, h("span", { html: svg("location", 20) }), h("span", { text: "Cómo llegar" })),
              p.mine ? null : favBtn,
              h("button", { type: "button", class: "mp-act", onclick: () => shareData({ title: p.name, url: link }, link) }, h("span", { html: svg("share", 20) }), h("span", { text: "Compartir" })),
              h("button", { type: "button", class: "mp-act", onclick: () => openExternal(link) }, h("span", { html: svg("globe", 20) }), h("span", { text: "Abrir" }))
            )
          )
        );
      }

      API.maps = { update, renderHome, search };
      update();
      renderHome();
    },
    open(arg) {
      API.maps.update();
      if (arg && arg.query) API.maps.search(arg.query);
    }
  });

  const WX_IC = {
    sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.8" fill="#ffd60a"/><g stroke="#ffd60a" stroke-width="2" stroke-linecap="round"><path d="M12 2.2v2.4M12 19.4v2.4M2.2 12h2.4M19.4 12h2.4M5 5l1.7 1.7M17.3 17.3L19 19M19 5l-1.7 1.7M6.7 17.3L5 19"/></g></svg>',
    moon: '<svg viewBox="0 0 24 24"><path d="M19.5 14.6A8 8 0 1 1 9.4 4.5a6.6 6.6 0 0 0 10.1 10.1z" fill="#f5f3e6"/></svg>',
    cloudSun: '<svg viewBox="0 0 24 24"><circle cx="8.5" cy="8.5" r="3.8" fill="#ffd60a"/><g stroke="#ffd60a" stroke-width="1.7" stroke-linecap="round"><path d="M8.5 1.8v1.6M2 8.5h1.6M3.9 3.9l1.1 1.1M13.1 3.9L12 5"/></g><path d="M9 20h9.2a3.8 3.8 0 0 0 .5-7.6 5.2 5.2 0 0 0-9.9 1.4A3.1 3.1 0 0 0 9 20z" fill="#f2f2f7"/></svg>',
    cloudMoon: '<svg viewBox="0 0 24 24"><path d="M12.5 7.6A5 5 0 1 1 6.2 2.3a4.2 4.2 0 0 0 6.3 5.3z" fill="#f5f3e6"/><path d="M9 20h9.2a3.8 3.8 0 0 0 .5-7.6 5.2 5.2 0 0 0-9.9 1.4A3.1 3.1 0 0 0 9 20z" fill="#d1d1d6"/></svg>',
    cloud: '<svg viewBox="0 0 24 24"><path d="M6.8 19h10.6a4.4 4.4 0 0 0 .6-8.8 6 6 0 0 0-11.5 1.6A3.7 3.7 0 0 0 6.8 19z" fill="#e5e5ea"/></svg>',
    fog: '<svg viewBox="0 0 24 24"><path d="M6.8 14h10.6a4.4 4.4 0 0 0 .6-8.8 6 6 0 0 0-11.5 1.6A3.7 3.7 0 0 0 6.8 14z" fill="#d1d1d6"/><g stroke="#d1d1d6" stroke-width="1.8" stroke-linecap="round"><path d="M4 17.5h16M6 20.5h12"/></g></svg>',
    drizzle: '<svg viewBox="0 0 24 24"><path d="M6.8 15h10.6a4.4 4.4 0 0 0 .6-8.8 6 6 0 0 0-11.5 1.6A3.7 3.7 0 0 0 6.8 15z" fill="#e5e5ea"/><g stroke="#64d2ff" stroke-width="1.8" stroke-linecap="round"><path d="M8 18l-.6 1.4M12 18l-.6 1.4M16 18l-.6 1.4"/></g></svg>',
    rain: '<svg viewBox="0 0 24 24"><path d="M6.8 14h10.6a4.4 4.4 0 0 0 .6-8.8 6 6 0 0 0-11.5 1.6A3.7 3.7 0 0 0 6.8 14z" fill="#e5e5ea"/><g stroke="#0a84ff" stroke-width="2" stroke-linecap="round"><path d="M8 16.5l-1.2 3M12 16.5l-1.2 3M16 16.5l-1.2 3"/></g></svg>',
    snow: '<svg viewBox="0 0 24 24"><path d="M6.8 14h10.6a4.4 4.4 0 0 0 .6-8.8 6 6 0 0 0-11.5 1.6A3.7 3.7 0 0 0 6.8 14z" fill="#e5e5ea"/><g fill="#ffffff"><circle cx="8" cy="18" r="1.3"/><circle cx="12" cy="20" r="1.3"/><circle cx="16" cy="18" r="1.3"/></g></svg>',
    storm: '<svg viewBox="0 0 24 24"><path d="M6.8 13.5h10.6a4.4 4.4 0 0 0 .6-8.8 6 6 0 0 0-11.5 1.6A3.7 3.7 0 0 0 6.8 13.5z" fill="#aeaeb2"/><path d="M12.5 12.5l-3.5 5h3l-1.5 4.5 4.8-6h-3l1.7-3.5z" fill="#ffd60a"/></svg>'
  };

  function wxInfo(code, day) {
    const c = Number(code);
    if (c === 0) return { t: day ? "Despejado" : "Despejado", ic: day ? "sun" : "moon", bg: day ? "clear" : "night" };
    if (c === 1) return { t: "Mayormente despejado", ic: day ? "sun" : "moon", bg: day ? "clear" : "night" };
    if (c === 2) return { t: "Parcialmente nublado", ic: day ? "cloudSun" : "cloudMoon", bg: day ? "cloudy" : "night" };
    if (c === 3) return { t: "Nublado", ic: "cloud", bg: day ? "cloudy" : "cloudnight" };
    if (c === 45 || c === 48) return { t: "Niebla", ic: "fog", bg: "fog" };
    if (c >= 51 && c <= 57) return { t: "Llovizna", ic: "drizzle", bg: "rain" };
    if (c >= 61 && c <= 67) return { t: c === 61 ? "Lluvia ligera" : c === 65 ? "Lluvia fuerte" : "Lluvia", ic: "rain", bg: "rain" };
    if (c >= 71 && c <= 77) return { t: "Nieve", ic: "snow", bg: "snow" };
    if (c >= 80 && c <= 82) return { t: "Chubascos", ic: "rain", bg: "rain" };
    if (c === 85 || c === 86) return { t: "Chubascos de nieve", ic: "snow", bg: "snow" };
    if (c >= 95) return { t: c === 95 ? "Tormenta" : "Tormenta con granizo", ic: "storm", bg: "storm" };
    return { t: "Variable", ic: "cloud", bg: "cloudy" };
  }

  const WX_BG = {
    clear: "linear-gradient(180deg, #2a7de1 0%, #4f9de8 55%, #7cb8ef 100%)",
    night: "linear-gradient(180deg, #0b1a3a 0%, #17285a 60%, #273a73 100%)",
    cloudy: "linear-gradient(180deg, #5d7a96 0%, #7d97af 60%, #9fb3c5 100%)",
    cloudnight: "linear-gradient(180deg, #232b36 0%, #36414f 100%)",
    fog: "linear-gradient(180deg, #737e8a 0%, #9aa3ac 100%)",
    rain: "linear-gradient(180deg, #34475a 0%, #4f6378 60%, #6b7f93 100%)",
    snow: "linear-gradient(180deg, #7d93ad 0%, #a9bad0 100%)",
    storm: "linear-gradient(180deg, #23263a 0%, #3c4060 100%)"
  };

  const wxIcon = (name, size) => (WX_IC[name] || WX_IC.cloud).replace("<svg ", `<svg width="${size}" height="${size}" `);
  let wxCities = store.get("wxCities", null);
  if (!wxCities) {
    const d = defaultPlace();
    wxCities = [{ name: d.name, admin: "", lat: d.lat, lon: d.lon }];
    store.set("wxCities", wxCities);
  }
  let wxSel = clamp(store.get("wxSel", 0), 0, wxCities.length - 1);
  const wxCache = {};
  const wxKey = (c) => `${c.lat.toFixed(3)},${c.lon.toFixed(3)}`;

  async function wxFetch(city, force) {
    const k = wxKey(city);
    const cached = wxCache[k] || store.get("wx_" + k, null);
    if (cached && !force && Date.now() - cached.ts < 30 * 60000) {
      wxCache[k] = cached;
      return cached.data;
    }
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day&hourly=temperature_2m,weather_code,precipitation_probability,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max&timezone=auto&forecast_days=10`;
      const r = await fetchTimeout(url, 10000);
      if (!r.ok) throw new Error("wx");
      const data = await r.json();
      if (!data || !data.current) throw new Error("wx");
      wxCache[k] = { ts: Date.now(), data };
      store.set("wx_" + k, wxCache[k]);
      return data;
    } catch (e) {
      if (cached) return cached.data;
      throw e;
    }
  }

  function updateWeatherWidget(city, data) {
    if (!data || !data.current) return;
    const info = wxInfo(data.current.weather_code, data.current.is_day);
    const set = (id, v) => {
      const el = $(id);
      if (el) el.textContent = v;
    };
    set("wwCity", city.name.length > 14 ? city.name.slice(0, 13) + "…" : city.name);
    set("wwTemp", Math.round(data.current.temperature_2m) + "°");
    set("wwCond", info.t);
    set("wwHl", `Máx. ${Math.round(data.daily.temperature_2m_max[0])}° Mín. ${Math.round(data.daily.temperature_2m_min[0])}°`);
    const ic = $("wwIcon");
    if (ic) ic.innerHTML = wxIcon(info.ic, 14);
    const w = $("weatherWidget");
    if (w) w.style.background = WX_BG[info.bg] || WX_BG.clear;
  }

  async function refreshWeatherWidget() {
    const city = wxCities[wxSel] || wxCities[0];
    if (!city) return;
    try {
      updateWeatherWidget(city, await wxFetch(city));
    } catch (_) {}
  }

  createApp("weather", {
    dark: true,
    build(sec) {
      const bg = h("div", { class: "wx-bg" });
      const sc = scrollArea("wx-scroll");
      sec.append(bg, sc);
      const listView = h("div", { class: "wx-list" });
      sec.appendChild(listView);
      const bar = h("div", { class: "wx-bar" }, gbtn("location", () => locate(), { label: "Mi ubicación" }), h("div", { class: "wx-dots" }), gbtn("list", () => openList(), { label: "Ciudades" }));
      sec.appendChild(bar);

      function locate() {
        if (!navigator.geolocation) {
          B.showHud("location", "Ubicación no disponible", "#ff3b30");
          return;
        }
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const c = { name: "Mi ubicación", admin: "", lat: pos.coords.latitude, lon: pos.coords.longitude, mine: true };
            wxCities = [c].concat(wxCities.filter((x) => !x.mine));
            wxSel = 0;
            store.set("wxCities", wxCities);
            store.set("wxSel", 0);
            render();
          },
          () => B.showHud("location", "Permite el acceso a tu ubicación", "#ff9f0a"),
          { timeout: 10000, maximumAge: 300000 }
        );
      }

      async function render(force) {
        const city = wxCities[wxSel] || wxCities[0];
        const dots = bar.querySelector(".wx-dots");
        dots.innerHTML = "";
        wxCities.forEach((_, i) => dots.appendChild(h("i", { class: i === wxSel ? "on" : "" })));
        sc.innerHTML = "";
        sc.append(h("div", { class: "wx-head" }, h("div", { class: "wx-city", text: city.name }), h("div", { class: "wx-temp", text: "--" }), h("div", { class: "wx-cond", text: "Cargando…" })));
        let data;
        try {
          data = await wxFetch(city, force);
        } catch (e) {
          sc.innerHTML = "";
          sc.append(h("div", { class: "wx-head" }, h("div", { class: "wx-city", text: city.name }), h("div", { class: "wx-temp", text: "--" }), h("div", { class: "wx-cond", text: netErrorText(e) })), h("button", { type: "button", class: "ap-btn glass", text: "Reintentar", onclick: () => render(true) }));
          bg.style.background = WX_BG.cloudy;
          return;
        }
        if (wxCities[wxSel] !== city) return;
        const cur = data.current;
        const info = wxInfo(cur.weather_code, cur.is_day);
        bg.style.background = WX_BG[info.bg] || WX_BG.clear;
        updateWeatherWidget(city, data);
        const d = data.daily;
        sc.innerHTML = "";
        sc.append(
          h("div", { class: "wx-head" }, h("div", { class: "wx-city", text: city.name }), h("div", { class: "wx-temp", text: Math.round(cur.temperature_2m) + "°" }), h("div", { class: "wx-cond", text: info.t }), h("div", { class: "wx-hl", text: `Máx.: ${Math.round(d.temperature_2m_max[0])}°  Mín.: ${Math.round(d.temperature_2m_min[0])}°` }))
        );
        const curHour = String(cur.time).slice(0, 13);
        let start = data.hourly.time.findIndex((t) => String(t).slice(0, 13) >= curHour);
        if (start < 0) start = 0;
        const hours = h("div", { class: "wx-hours" });
        for (let i = start; i < Math.min(start + 24, data.hourly.time.length); i++) {
          const hi = wxInfo(data.hourly.weather_code[i], data.hourly.is_day[i]);
          const pop = data.hourly.precipitation_probability ? data.hourly.precipitation_probability[i] : 0;
          const hr = Number(String(data.hourly.time[i]).slice(11, 13));
          hours.appendChild(h("div", { class: "wx-hour" }, h("span", { class: "wx-hour-t", text: i === start ? "Ahora" : P.clock24 ? pad2(hr) : `${hr % 12 || 12} ${hr < 12 ? "a.m." : "p.m."}` }), h("span", { class: "wx-hour-ic", html: wxIcon(hi.ic, 26) }), pop >= 30 ? h("span", { class: "wx-pop", text: pop + "%" }) : null, h("span", { class: "wx-hour-v", text: Math.round(data.hourly.temperature_2m[i]) + "°" })));
        }
        sc.append(h("div", { class: "wx-card" }, h("div", { class: "wx-card-title", text: "Pronóstico por hora" }), hours));
        const lo = Math.min(...d.temperature_2m_min);
        const hi2 = Math.max(...d.temperature_2m_max);
        const days = h("div", { class: "wx-days" });
        d.time.forEach((t, i) => {
          const di = wxInfo(d.weather_code[i], 1);
          const left = ((d.temperature_2m_min[i] - lo) / Math.max(1, hi2 - lo)) * 100;
          const width = ((d.temperature_2m_max[i] - d.temperature_2m_min[i]) / Math.max(1, hi2 - lo)) * 100;
          const curDot = i === 0 ? ((cur.temperature_2m - lo) / Math.max(1, hi2 - lo)) * 100 : null;
          const dl = i === 0 ? "Hoy" : cap(parseDay(t).toLocaleDateString("es-MX", { weekday: "short" }).replace(".", ""));
          days.appendChild(
            h(
              "div",
              { class: "wx-day" },
              h("span", { class: "wx-day-n", text: dl }),
              h("span", { class: "wx-day-ic" }, h("span", { html: wxIcon(di.ic, 24) }), d.precipitation_probability_max && d.precipitation_probability_max[i] >= 30 ? h("small", { text: d.precipitation_probability_max[i] + "%" }) : null),
              h("span", { class: "wx-day-lo", text: Math.round(d.temperature_2m_min[i]) + "°" }),
              h("span", { class: "wx-range" }, h("i", { style: `left:${left}%;width:${Math.max(6, width)}%` }), curDot !== null ? h("b", { style: `left:${clamp(curDot, 0, 100)}%` }) : null),
              h("span", { class: "wx-day-hi", text: Math.round(d.temperature_2m_max[i]) + "°" })
            )
          );
        });
        sc.append(h("div", { class: "wx-card" }, h("div", { class: "wx-card-title", text: "Pronóstico de 10 días" }), days));
        const tileT = (title, value, sub) => h("div", { class: "wx-tile" }, h("div", { class: "wx-card-title", text: title }), h("div", { class: "wx-tile-v", text: value }), sub ? h("div", { class: "wx-tile-s", text: sub }) : null);
        const tm = (s) => {
          const x = String(s || "").slice(11, 16);
          if (!x) return "--";
          const [hh, mm] = x.split(":").map(Number);
          return P.clock24 ? x : `${hh % 12 || 12}:${pad2(mm)} ${hh < 12 ? "a.m." : "p.m."}`;
        };
        const uv = d.uv_index_max ? Math.round(d.uv_index_max[0]) : 0;
        sc.append(
          h(
            "div",
            { class: "wx-tiles" },
            tileT("Sensación", Math.round(cur.apparent_temperature) + "°", cur.apparent_temperature < cur.temperature_2m ? "Se siente más fresco." : "Similar a la temperatura real."),
            tileT("Humedad", Math.round(cur.relative_humidity_2m) + "%", ""),
            tileT("Viento", Math.round(cur.wind_speed_10m) + " km/h", ""),
            tileT("Índice UV", String(uv), uv >= 8 ? "Muy alto" : uv >= 6 ? "Alto" : uv >= 3 ? "Moderado" : "Bajo"),
            tileT("Amanecer", tm(d.sunrise[0]), ""),
            tileT("Atardecer", tm(d.sunset[0]), "")
          ),
          h("div", { class: "wx-credit", text: "Datos meteorológicos de Open‑Meteo.com" })
        );
      }

      let sx = null;
      sc.addEventListener("pointerdown", (e) => (sx = e.clientX));
      sc.addEventListener("pointerup", (e) => {
        if (sx === null) return;
        const dx = e.clientX - sx;
        sx = null;
        if (Math.abs(dx) < 70 || wxCities.length < 2) return;
        wxSel = clamp(wxSel + (dx < 0 ? 1 : -1), 0, wxCities.length - 1);
        store.set("wxSel", wxSel);
        render();
      });

      function openList() {
        listView.innerHTML = "";
        let editing = false;
        const results = h("div");
        const cards = h("div", { class: "wx-cards" });
        let deb = null;
        let seq = 0;
        const sf = searchField("Buscar ciudad o aeropuerto", (q) => {
          clearTimeout(deb);
          deb = setTimeout(() => findCity(q), 380);
        });
        async function findCity(q) {
          const my = ++seq;
          results.innerHTML = "";
          if (q.length < 2) return;
          try {
            const r = await fetchTimeout(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=es&format=json`, 8000);
            const j = await r.json();
            if (my !== seq) return;
            results.innerHTML = "";
            const list = j.results || [];
            if (!list.length) results.appendChild(h("div", { class: "ap-empty-text pad", text: "Sin resultados" }));
            if (list.length)
              results.appendChild(
                group(
                  list.map((x) =>
                    row({
                      title: x.name,
                      sub: [x.admin1, x.country].filter(Boolean).join(", "),
                      onClick: () => {
                        wxCities.push({ name: x.name, admin: [x.admin1, x.country].filter(Boolean).join(", "), lat: x.latitude, lon: x.longitude });
                        wxSel = wxCities.length - 1;
                        store.set("wxCities", wxCities);
                        store.set("wxSel", wxSel);
                        listView.classList.remove("open");
                        render();
                      }
                    })
                  )
                )
              );
          } catch (e) {
            if (my !== seq) return;
            results.innerHTML = "";
            results.appendChild(h("div", { class: "ap-empty-text pad", text: netErrorText(e) }));
          }
        }
        function drawCards() {
          cards.innerHTML = "";
          wxCities.forEach((c, i) => {
            const t = h("div", { class: "wx-cc-temp", text: "--" });
            const cond = h("div", { class: "wx-cc-cond" });
            const hl = h("div", { class: "wx-cc-hl" });
            const card = h(
              "button",
              {
                type: "button",
                class: "wx-cc",
                onclick: () => {
                  if (editing) return;
                  wxSel = i;
                  store.set("wxSel", i);
                  listView.classList.remove("open");
                  render();
                }
              },
              h("div", { class: "wx-cc-left" }, h("div", { class: "wx-cc-name", text: c.name }), h("div", { class: "wx-cc-sub", text: c.mine ? "Tu ubicación" : c.admin || "" }), cond),
              h("div", { class: "wx-cc-right" }, t, hl),
              editing && wxCities.length > 1
                ? h("span", {
                    class: "wx-cc-del",
                    html: svg("minus", 14),
                    onclick: (e) => {
                      e.stopPropagation();
                      wxCities.splice(i, 1);
                      wxSel = clamp(wxSel, 0, wxCities.length - 1);
                      store.set("wxCities", wxCities);
                      store.set("wxSel", wxSel);
                      drawCards();
                    }
                  })
                : null
            );
            cards.appendChild(card);
            wxFetch(c)
              .then((data) => {
                const inf = wxInfo(data.current.weather_code, data.current.is_day);
                t.textContent = Math.round(data.current.temperature_2m) + "°";
                cond.textContent = inf.t;
                hl.textContent = `Máx.: ${Math.round(data.daily.temperature_2m_max[0])}° Mín.: ${Math.round(data.daily.temperature_2m_min[0])}°`;
                card.style.background = WX_BG[inf.bg];
              })
              .catch(() => {
                cond.textContent = "Sin datos";
                card.style.background = WX_BG.cloudy;
              });
          });
        }
        const editBtn = gbtn(null, () => {
          editing = !editing;
          editBtn.querySelector("span").textContent = editing ? "OK" : "Editar";
          drawCards();
        }, { text: "Editar" });
        listView.append(h("div", { class: "wx-list-top" }, gbtn("back", () => listView.classList.remove("open"), { label: "Atrás" }), h("div", { class: "wx-list-title", text: "Tiempo" }), editBtn), h("div", { class: "wx-list-scroll" }, sf, results, cards));
        drawCards();
        listView.classList.add("open");
      }

      API.weather = { render };
      render();
    },
    open() {
      if (API.weather) API.weather.render();
    }
  });

  let health = store.get("health", null);
  if (!health) {
    health = {};
    const r = mulberry(4242);
    for (let i = 6; i >= 1; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      health[dayKey(d)] = { steps: Math.round(3500 + r() * 7500), water: Math.round((900 + r() * 1400) / 50) * 50, sleep: Math.round((5.6 + r() * 2.6) * 4) / 4, weight: Math.round((71 + r() * 1.6) * 10) / 10 };
    }
    store.set("health", health);
  }
  const todayHealth = () => {
    const k = dayKey(new Date());
    if (!health[k]) health[k] = { steps: 0, water: 0, sleep: 0, weight: 0 };
    return health[k];
  };
  const saveHealth = () => store.set("health", health);
  const ped = { on: false, last: 0, avg: 9.8, up: false, got: false, handler: null };

  createApp("health", {
    build(sec) {
      const sc = scrollArea("hl-scroll");
      sec.appendChild(sc);
      const GOAL = 8000;

      function lastDays(n) {
        const out = [];
        for (let i = n - 1; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const k = dayKey(d);
          out.push({ d, k, v: health[k] || { steps: 0, water: 0, sleep: 0, weight: 0 } });
        }
        return out;
      }

      function bars(metric, color, fmt) {
        const days = lastDays(7);
        const max = Math.max(1, ...days.map((x) => x.v[metric] || 0));
        return h(
          "div",
          { class: "hl-bars" },
          days.map((x, i) =>
            h(
              "div",
              { class: "hl-bar" + (i === 6 ? " today" : "") },
              h("span", { class: "hl-bar-v", text: x.v[metric] ? fmt(x.v[metric]) : "" }),
              h("span", { class: "hl-bar-col" }, h("i", { style: `height:${((x.v[metric] || 0) / max) * 100}%;background:${color}` })),
              h("span", { class: "hl-bar-d", text: x.d.toLocaleDateString("es-MX", { weekday: "narrow" }).toUpperCase() })
            )
          )
        );
      }

      function card(icon, color, title, valueEl, extra) {
        return h("div", { class: "hl-card" }, h("div", { class: "hl-card-head", style: `color:${color}` }, h("span", { html: svg(icon, 16) }), h("span", { text: title }), h("span", { class: "hl-card-time", text: "Hoy" })), valueEl, extra);
      }

      function numSheet(title, label, value, step, unit, onSave) {
        const input = inp({ type: "number", step: String(step), min: "0", value: value ? String(value) : "", inputmode: "decimal" });
        openSheet(sec, {
          title,
          body: h("div", { class: "ap-form" }, h("div", { class: "ap-group" }, field(label + (unit ? ` (${unit})` : ""), input))),
          onDone: () => {
            const v = parseFloat(String(input.value).replace(",", "."));
            if (!isFinite(v) || v < 0) return false;
            onSave(v);
            saveHealth();
            render();
            return true;
          }
        });
        setTimeout(() => input.focus(), 350);
      }

      function render() {
        const t = todayHealth();
        sc.innerHTML = "";
        const pct = clamp(t.steps / GOAL, 0, 1);
        const ring = h("div", {
          class: "hl-ring",
          html: `<svg viewBox="0 0 120 120" width="112" height="112"><circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,55,95,0.22)" stroke-width="14"/><circle cx="60" cy="60" r="50" fill="none" stroke="#ff375f" stroke-width="14" stroke-linecap="round" stroke-dasharray="${(2 * Math.PI * 50).toFixed(1)}" stroke-dashoffset="${(2 * Math.PI * 50 * (1 - pct)).toFixed(1)}" transform="rotate(-90 60 60)"/></svg>`
        });
        ring.appendChild(h("span", { class: "hl-ring-t", text: Math.round(pct * 100) + "%" }));
        const pedBtn = h("button", { type: "button", class: "ap-btn small" + (ped.on ? " ghost" : ""), text: ped.on ? "Detener conteo" : "Contar con el sensor", onclick: () => togglePed() });
        sc.append(
          largeTitle("Resumen", cap(new Date().toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" }))),
          card(
            "walk",
            "#ff375f",
            "Pasos",
            h("div", { class: "hl-steps" }, h("div", {}, h("div", { class: "hl-big" }, t.steps.toLocaleString("es-MX"), h("small", { text: " pasos" })), h("div", { class: "hl-sub", text: `Meta: ${GOAL.toLocaleString("es-MX")} · ${(t.steps * 0.00075).toFixed(2).replace(".", ",")} km` }), h("div", { class: "hl-btns" }, pedBtn, h("button", { type: "button", class: "ap-btn small ghost", text: "Agregar", onclick: () => numSheet("Agregar pasos", "Pasos", "", 1, "", (v) => (t.steps += Math.round(v))) }))), ring),
            bars("steps", "#ff375f", (v) => (v >= 1000 ? Math.round(v / 1000) + "k" : String(v)))
          ),
          card(
            "drop",
            "#0a84ff",
            "Agua",
            h("div", { class: "hl-row" }, h("div", { class: "hl-big" }, String(t.water), h("small", { text: " ml" })), h("div", { class: "hl-btns" }, h("button", { type: "button", class: "ap-btn small ghost", text: "−250", onclick: () => {
              t.water = Math.max(0, t.water - 250);
              saveHealth();
              render();
            } }), h("button", { type: "button", class: "ap-btn small", text: "+250 ml", onclick: () => {
              t.water += 250;
              saveHealth();
              B.haptic(8);
              render();
            } }))),
            h("div", { class: "hl-progress" }, h("i", { style: `width:${clamp(t.water / 2000, 0, 1) * 100}%` }), h("span", { text: "Meta diaria: 2000 ml" }))
          ),
          card("bed", "#5e5ce6", "Sueño", h("div", { class: "hl-row" }, h("div", { class: "hl-big" }, t.sleep ? `${Math.floor(t.sleep)} h ${Math.round((t.sleep % 1) * 60)} min` : "—"), h("button", { type: "button", class: "ap-btn small", text: "Registrar", onclick: () => numSheet("Horas de sueño", "Horas", t.sleep, 0.25, "h", (v) => (t.sleep = clamp(v, 0, 24))) })), bars("sleep", "#5e5ce6", (v) => String(v).replace(".", ","))),
          card("scale", "#bf5af2", "Peso", h("div", { class: "hl-row" }, h("div", { class: "hl-big" }, t.weight ? String(t.weight).replace(".", ",") : "—", h("small", { text: " kg" })), h("button", { type: "button", class: "ap-btn small", text: "Registrar", onclick: () => numSheet("Peso", "Peso", t.weight, 0.1, "kg", (v) => (t.weight = Math.round(v * 10) / 10)) }))),
          h("div", { class: "hl-foot", text: "Tus datos de salud se guardan solo en este navegador." })
        );
      }

      function onMotion(e) {
        const a = e.accelerationIncludingGravity;
        if (!a || a.x === null || a.x === undefined) return;
        ped.got = true;
        const mag = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z);
        ped.avg = ped.avg * 0.92 + mag * 0.08;
        const diff = mag - ped.avg;
        const now = performance.now();
        if (!ped.up && diff > 1.3 && now - ped.last > 320) {
          ped.up = true;
          ped.last = now;
          todayHealth().steps += 1;
          if (todayHealth().steps % 10 === 0) saveHealth();
          if (B.currentUtil() === "health") {
            const big = sc.querySelector(".hl-steps .hl-big");
            if (big) big.firstChild.textContent = todayHealth().steps.toLocaleString("es-MX");
          }
        } else if (ped.up && diff < 0.3) ped.up = false;
      }

      async function togglePed() {
        if (ped.on) {
          window.removeEventListener("devicemotion", onMotion);
          ped.on = false;
          saveHealth();
          render();
          return;
        }
        if (typeof DeviceMotionEvent === "undefined") {
          B.showHud("walk", "Este dispositivo no tiene sensor", "#ff9f0a");
          return;
        }
        if (typeof DeviceMotionEvent.requestPermission === "function") {
          try {
            const st = await DeviceMotionEvent.requestPermission();
            if (st !== "granted") throw new Error("denied");
          } catch (_) {
            B.showHud("walk", "Permiso de movimiento denegado", "#ff3b30");
            return;
          }
        }
        ped.on = true;
        ped.got = false;
        window.addEventListener("devicemotion", onMotion);
        render();
        B.showHud("walk", "Contando pasos… camina con el teléfono", "#ff375f");
        setTimeout(() => {
          if (ped.on && !ped.got) {
            window.removeEventListener("devicemotion", onMotion);
            ped.on = false;
            render();
            B.showHud("walk", "No se detectó sensor de movimiento", "#ff9f0a");
          }
        }, 3500);
      }
      API.health = { render };
      render();
    },
    open() {
      if (API.health) API.health.render();
    }
  });

  const PASS_COLORS = ["linear-gradient(135deg,#5d54e8,#1d1866)", "linear-gradient(135deg,#ff9f0a,#ff375f)", "linear-gradient(135deg,#30d158,#0a7a4a)", "linear-gradient(135deg,#0a84ff,#003a8c)", "linear-gradient(135deg,#2c2c2e,#000000)", "linear-gradient(135deg,#bf5af2,#5e1e8c)"];
  let passes = store.get("passes", null);
  if (!passes) {
    passes = [
      { id: "p1", title: "SaveTikiTo Pass", sub: "Miembro Expressive", code: "SAVETIKITO-PASS-2026", color: 0, kind: "Membresía" },
      { id: "p2", title: "Cine · Sala 4", sub: "Big Buck Bunny · 20:30 · Fila F, asiento 12", code: "TKT-889215", color: 1, kind: "Boleto" },
      { id: "p3", title: "Tarjeta de regalo", sub: "Saldo: $500.00 MXN", code: "GIFT-5Y7Q-2K9D", color: 4, kind: "Regalo" }
    ];
    store.set("passes", passes);
  }
  const savePasses = () => store.set("passes", passes);

  createApp("wallet", {
    dark: true,
    build(sec) {
      const sc = scrollArea("wl-scroll");
      const stack = h("div", { class: "wl-stack" });
      sc.append(largeTitle("Cartera"), stack);
      sec.append(sc, topbar(null, "", gbtn("plus", () => addPass(), { label: "Agregar" }), "float"));
      let openId = null;

      function qr(code) {
        if (!B.isNetworkAllowed()) return h("div", { class: "wl-qr-off", text: code });
        const img = h("img", { class: "wl-qr", alt: "Código QR", referrerpolicy: "no-referrer", src: "https://api.qrserver.com/v1/create-qr-code/?size=360x360&margin=12&data=" + encodeURIComponent(code) });
        img.addEventListener("error", () => img.replaceWith(h("div", { class: "wl-qr-off", text: code })));
        return img;
      }

      function render() {
        stack.innerHTML = "";
        if (!passes.length) stack.appendChild(emptyState("card", "Sin pases", "Toca + para agregar una tarjeta o pase."));
        passes.forEach((p, i) => {
          const isOpen = openId === p.id;
          const card = h(
            "button",
            { type: "button", class: "wl-card" + (isOpen ? " open" : "") + (openId && !isOpen ? " dim" : ""), style: `background:${PASS_COLORS[p.color % PASS_COLORS.length]};z-index:${i + 1}`, onclick: () => {
              openId = isOpen ? null : p.id;
              B.haptic(8);
              render();
            } },
            h("div", { class: "wl-card-top" }, h("span", { class: "wl-card-kind", text: p.kind || "Pase" }), h("span", { class: "wl-card-ic", html: svg("card", 20) })),
            h("div", { class: "wl-card-title", text: p.title }),
            h("div", { class: "wl-card-sub", text: p.sub })
          );
          stack.appendChild(card);
          if (isOpen) {
            stack.appendChild(
              h(
                "div",
                { class: "wl-detail" },
                h("div", { class: "wl-qr-box" }, qr(p.code), h("div", { class: "wl-code", text: p.code })),
                h(
                  "div",
                  { class: "wl-detail-btns" },
                  h("button", { type: "button", class: "ap-btn glass", text: "Copiar código", onclick: () => copyText(p.code, "Código copiado") }),
                  h("button", { type: "button", class: "ap-btn danger", text: "Eliminar", onclick: () => appAlert(sec, "¿Eliminar pase?", p.title + " se quitará de la Cartera.", "Eliminar", () => {
                    passes = passes.filter((x) => x !== p);
                    savePasses();
                    openId = null;
                    render();
                  }) })
                )
              )
            );
          }
        });
      }

      function addPass() {
        const title = inp({ placeholder: "Ej. Tarjeta del gimnasio" });
        const sub = inp({ placeholder: "Ej. Socio #1024" });
        const code = inp({ placeholder: "Código o número" });
        let color = 3;
        const sw = h("div", { class: "ap-swatches center" });
        PASS_COLORS.forEach((c, i) =>
          sw.appendChild(
            h("button", {
              type: "button",
              class: "ap-swatch" + (i === color ? " on" : ""),
              style: `background:${c}`,
              "aria-label": "Color",
              onclick: (e) => {
                color = i;
                sw.querySelectorAll(".ap-swatch").forEach((b) => b.classList.remove("on"));
                e.currentTarget.classList.add("on");
              }
            })
          )
        );
        openSheet(sec, {
          title: "Agregar pase",
          body: h("div", { class: "ap-form" }, h("div", { class: "ap-group" }, field("Nombre", title), field("Detalle", sub), field("Código", code)), sw),
          onDone: () => {
            if (!title.value.trim() || !code.value.trim()) {
              B.showHud("card", "Escribe nombre y código", "#ff9f0a");
              return false;
            }
            passes.push({ id: "p" + uid(), title: title.value.trim(), sub: sub.value.trim(), code: code.value.trim(), color, kind: "Tarjeta" });
            savePasses();
            render();
            return true;
          }
        });
        setTimeout(() => title.focus(), 350);
      }
      API.wallet = { render };
      render();
    },
    open() {
      if (API.wallet) API.wallet.render();
    }
  });

  createApp("appstore", {
    build(sec) {
      const host = h("div", { class: "ap-navhost" });
      sec.appendChild(host);
      const nav = navStack(host);
      const roots = { today: view(), apps: view(), search: view() };
      Object.values(roots).forEach((r) => r.appendChild(scrollArea("as-scroll")));
      const installing = new Set();

      function actionBtn(a) {
        const installed = !hiddenApps.includes(a.id);
        const b = h("button", { type: "button", class: "as-get" + (installed ? "" : " get"), text: installed ? "ABRIR" : "OBTENER" });
        if (installing.has(a.id)) {
          b.classList.add("loading");
          b.textContent = "";
        }
        b.addEventListener("click", (e) => {
          e.stopPropagation();
          if (installing.has(a.id)) return;
          if (!hiddenApps.includes(a.id)) {
            if (a.id === "appstore") return;
            if (a.id === "settings") {
              B.closeUtilApp();
              setTimeout(() => $("openSettingsAppBtn").click(), 250);
              return;
            }
            if (a.id === "savetikito") {
              B.closeUtilApp();
              setTimeout(() => $("openSaveTikiToAppBtn").click(), 250);
              return;
            }
            launch(a.id);
            return;
          }
          installing.add(a.id);
          b.classList.add("loading");
          b.textContent = "";
          B.haptic(10);
          setTimeout(() => {
            installing.delete(a.id);
            showApp(a.id);
            B.showHud("download", a.name + " instalada", "#0a84ff");
            b.classList.remove("loading", "get");
            b.textContent = "ABRIR";
            const top = nav.top();
            if (top && top.classList.contains("as-detail") && top._refresh) top._refresh();
          }, 1600);
        });
        return b;
      }

      function appRow(a) {
        return h("div", { class: "as-row", onclick: () => openDetail(a) }, cloneIcon(a.id, 58), h("div", { class: "as-row-main" }, h("div", { class: "as-row-name", text: a.name }), h("div", { class: "as-row-cat", text: a.cat })), actionBtn(a));
      }

      function renderToday() {
        const sc = roots.today.firstChild;
        sc.innerHTML = "";
        const feat = (kicker, title, text, appId, bg) => {
          const a = catalogById(appId);
          return h(
            "div",
            { class: "as-feature", style: `background:${bg}`, onclick: () => openDetail(a) },
            h("div", { class: "as-feature-kicker", text: kicker }),
            h("div", { class: "as-feature-title", text: title }),
            h("div", { class: "as-feature-text", text }),
            h("div", { class: "as-feature-foot" }, cloneIcon(appId, 44), h("div", { class: "as-row-main" }, h("div", { class: "as-row-name", text: a.name }), h("div", { class: "as-row-cat", text: a.cat })), actionBtn(a))
          );
        };
        sc.append(
          largeTitle("Hoy", new Date().toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" }).toUpperCase()),
          feat("APP DEL DÍA", "Descarga sin marca de agua", "Guarda videos, carruseles y audio de TikTok en segundos.", "savetikito", "linear-gradient(160deg,#5d54e8,#1d1866)"),
          feat("NUEVO", "Tus videos favoritos, en un toque", "Pega cualquier enlace de YouTube y míralo aquí mismo.", "videos", "linear-gradient(160deg,#7b3cff,#2a1070)"),
          feat("PARA EMPEZAR", "El clima de tu ciudad", "Pronóstico real por hora y a 10 días.", "weather", "linear-gradient(160deg,#2a86e6,#0b3d7a)")
        );
      }

      function renderApps() {
        const sc = roots.apps.firstChild;
        sc.innerHTML = "";
        sc.append(largeTitle("Apps"), h("div", { class: "as-list" }, CATALOG.map(appRow)));
      }

      function renderSearch() {
        const sc = roots.search.firstChild;
        sc.innerHTML = "";
        const res = h("div", { class: "as-list" });
        const draw = (q) => {
          res.innerHTML = "";
          const list = CATALOG.filter((a) => !q || (a.name + " " + a.cat + " " + a.desc).toLowerCase().includes(q.toLowerCase()));
          list.forEach((a) => res.appendChild(appRow(a)));
          if (!list.length) res.appendChild(emptyState("search", "Sin resultados"));
        };
        sc.append(largeTitle("Buscar"), searchField("Juegos, apps y más", draw), res);
        draw("");
      }

      function openDetail(a) {
        const v = view("as-detail");
        const sc = scrollArea("as-scroll");
        const render = () => {
          sc.innerHTML = "";
          const installed = !hiddenApps.includes(a.id);
          sc.append(
            ...[
            h("div", { class: "as-d-head" }, cloneIcon(a.id, 110), h("div", { class: "as-d-texts" }, h("div", { class: "as-d-name", text: a.name }), h("div", { class: "as-row-cat", text: a.cat }), actionBtn(a))),
            h("div", { class: "as-d-stats" }, h("div", {}, h("b", { text: "4,8" }), h("span", { text: "★★★★★" })), h("div", {}, h("b", { text: "4+" }), h("span", { text: "Edad" })), h("div", {}, h("b", { text: a.size || "—" }), h("span", { text: "Tamaño" }))),
            h("div", { class: "as-d-desc", text: a.desc }),
            group([row({ title: "Proveedor", value: a.core ? "Sistema" : "SaveTikiTo Labs" }), row({ title: "Categoría", value: a.cat }), row({ title: "Compatibilidad", value: "iPhone" }), row({ title: "Idioma", value: "Español" })], "Información"),
            installed && !a.core
              ? h("button", { type: "button", class: "ap-btn danger wide", text: "Eliminar app", onclick: () => appAlert(sec, `¿Eliminar “${a.name}”?`, "Puedes volver a instalarla cuando quieras.", "Eliminar", () => {
                  hideApp(a.id);
                  B.showHud("trash", a.name + " eliminada", "#ff453a");
                  render();
                }) })
              : null
            ].filter(Boolean)
          );
        };
        v._refresh = render;
        render();
        v.append(sc, topbar(gbtn("back", () => nav.pop(), { label: "Atrás" }), "", null, "float"));
        nav.push(v);
      }

      roots.today._refresh = renderToday;
      roots.apps._refresh = renderApps;
      roots.search._refresh = renderSearch;
      const tb = tabbar(
        [
          { id: "today", icon: "rocket", label: "Hoy" },
          { id: "apps", icon: "layersApps", label: "Apps" },
          { id: "search", icon: "search", label: "Buscar" }
        ],
        (id) => {
          nav.reset(roots[id]);
          roots[id]._refresh();
        }
      );
      sec.appendChild(tb.el);
      API.appstore = { tb };
      tb.select("today");
    },
    open() {
      if (API.appstore) API.appstore.tb.select(API.appstore.tb.current || "today");
    }
  });
  const ond = {
    songs: store.get("ondas_songs", []),
    lists: store.get("ondas_lists", []),
    order: [],
    base: [],
    qi: -1,
    shuffle: false,
    repeat: "off",
    loading: false,
    audio: null
  };
  const ondCovers = {};
  const ondArt = {};
  const ondUrls = {};

  const ondSave = () => {
    store.set("ondas_songs", ond.songs);
    store.set("ondas_lists", ond.lists);
  };
  const ondSong = (id) => ond.songs.find((s) => s.id === id);
  const ondCur = () => (ond.qi >= 0 ? ondSong(ond.order[ond.qi]) : null);

  function ondGenArt(s) {
    if (ondArt[s.id]) return ondArt[s.id];
    const c = document.createElement("canvas");
    c.width = c.height = 200;
    const x = c.getContext("2d");
    const r = mulberry(hashStr(s.id + s.title));
    const h1 = Math.floor(r() * 360);
    const h2 = (h1 + 40 + Math.floor(r() * 90)) % 360;
    const g = x.createLinearGradient(0, 0, 200, 200);
    g.addColorStop(0, `hsl(${h1},70%,52%)`);
    g.addColorStop(1, `hsl(${h2},72%,30%)`);
    x.fillStyle = g;
    x.fillRect(0, 0, 200, 200);
    x.globalCompositeOperation = "screen";
    for (let i = 0; i < 3; i++) {
      const cx = r() * 200;
      const cy = r() * 200;
      const rg = x.createRadialGradient(cx, cy, 0, cx, cy, 90);
      rg.addColorStop(0, "rgba(255,255,255,0.28)");
      rg.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = rg;
      x.fillRect(0, 0, 200, 200);
    }
    x.globalCompositeOperation = "source-over";
    x.fillStyle = "rgba(255,255,255,0.88)";
    x.font = "700 92px -apple-system, system-ui, sans-serif";
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText((s.title || "♪").trim().charAt(0).toUpperCase() || "♪", 100, 108);
    ondArt[s.id] = c.toDataURL("image/jpeg", 0.82);
    return ondArt[s.id];
  }

  const ondArtOf = (s) => ondCovers[s.id] || ondGenArt(s);

  function ondDecode(b) {
    if (!b.length) return "";
    const enc = b[0];
    let body = b.subarray(1);
    let label = "iso-8859-1";
    if (enc === 1) {
      if (body[0] === 0xfe && body[1] === 0xff) label = "utf-16be";
      else label = "utf-16le";
      if (body[0] === 0xff || body[0] === 0xfe) body = body.subarray(2);
    } else if (enc === 2) label = "utf-16be";
    else if (enc === 3) label = "utf-8";
    try {
      return new TextDecoder(label).decode(body).replace(/\0+$/g, "").trim();
    } catch (_) {
      return "";
    }
  }

  function ondApic(b) {
    const enc = b[0];
    let i = 1;
    while (i < b.length && b[i] !== 0) i++;
    const mime = String.fromCharCode.apply(null, Array.from(b.subarray(1, i))).toLowerCase();
    i += 2;
    if (enc === 1 || enc === 2) {
      while (i + 1 < b.length && !(b[i] === 0 && b[i + 1] === 0)) i += 2;
      i += 2;
    } else {
      while (i < b.length && b[i] !== 0) i++;
      i += 1;
    }
    if (i >= b.length) return null;
    const type = mime.includes("png") ? "image/png" : "image/jpeg";
    return new Blob([b.slice(i)], { type });
  }

  async function ondTags(file) {
    const out = {};
    try {
      const buf = await file.slice(0, 3 * 1024 * 1024).arrayBuffer();
      const u = new Uint8Array(buf);
      const dv = new DataView(buf);
      if (u[0] === 0x49 && u[1] === 0x44 && u[2] === 0x33) {
        const ver = u[3];
        const size = ((u[6] & 0x7f) << 21) | ((u[7] & 0x7f) << 14) | ((u[8] & 0x7f) << 7) | (u[9] & 0x7f);
        const end = Math.min(buf.byteLength, 10 + size);
        let p = 10;
        while (p + 10 < end) {
          const id = String.fromCharCode(u[p], u[p + 1], u[p + 2], u[p + 3]);
          if (!/^[A-Z0-9]{4}$/.test(id)) break;
          const fs = ver === 4 ? ((u[p + 4] & 0x7f) << 21) | ((u[p + 5] & 0x7f) << 14) | ((u[p + 6] & 0x7f) << 7) | (u[p + 7] & 0x7f) : dv.getUint32(p + 4);
          const body = p + 10;
          if (fs <= 0 || body + fs > end) break;
          const data = u.subarray(body, body + fs);
          if (id === "TIT2" || id === "TPE1" || id === "TALB") out[id] = ondDecode(data);
          else if (id === "APIC" && !out.cover) out.cover = ondApic(data);
          p = body + fs;
        }
      }
    } catch (_) {}
    return out;
  }

  function ondDuration(blob) {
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
      setTimeout(() => done(0), 5000);
      a.src = url;
    });
  }

  async function ondUrl(s) {
    if (ondUrls[s.id]) return ondUrls[s.id];
    const blob = await B.idb.get("songs", "f:" + s.id);
    if (!blob) return "";
    ondUrls[s.id] = URL.createObjectURL(blob);
    return ondUrls[s.id];
  }

  async function ondLoadCovers() {
    for (const s of ond.songs) {
      if (!s.cover || ondCovers[s.id]) continue;
      try {
        const blob = await B.idb.get("songs", "cv:" + s.id);
        if (blob) ondCovers[s.id] = URL.createObjectURL(blob);
      } catch (_) {}
    }
  }

  function ondShuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  createApp("ondas", {
    dark: true,
    build(sec) {
      const audio = h("audio", { preload: "auto", class: "hidden" });
      ond.audio = audio;
      sec.appendChild(audio);
      const host = h("div", { class: "ap-navhost" });
      sec.appendChild(host);
      const nav = navStack(host);
      const views = { home: view(), search: view(), lib: view() };
      const scrolls = { home: scrollArea("on-scroll"), search: scrollArea("on-scroll"), lib: scrollArea("on-scroll") };
      Object.keys(views).forEach((k) => views[k].appendChild(scrolls[k]));
      let tab = "home";
      let query = "";
      let libTab = "songs";

      function greeting() {
        const hr = new Date().getHours();
        return hr < 6 ? "Buenas noches" : hr < 12 ? "Buenos días" : hr < 20 ? "Buenas tardes" : "Buenas noches";
      }

      function curId() {
        const c = ondCur();
        return c ? c.id : "";
      }

      function thumb(s, cls) {
        const playing = curId() === s.id;
        return h("span", { class: "mu-thumb" + (cls ? " " + cls : "") }, h("img", { src: ondArtOf(s), alt: "" }), playing ? h("span", { class: "mu-eq" + (audio.paused ? " paused" : "") }, h("i"), h("i"), h("i")) : null);
      }

      function songRow(s, ids) {
        return row({
          lead: thumb(s),
          title: s.title,
          sub: s.artist + (s.album ? " · " + s.album : ""),
          cls: curId() === s.id ? "mu-current" : "",
          trail: h("span", { class: "on-trail" }, s.fav ? h("span", { class: "on-heart", html: svg("heartFill", 15) }) : null, h("button", { type: "button", class: "on-more", "aria-label": "Más opciones", html: svg("more", 20), onclick: (e) => {
            e.stopPropagation();
            songMenu(s);
          } })),
          onClick: () => (curId() === s.id ? toggle() : playList(ids, s.id))
        });
      }

      function songGroup(list, ids) {
        return group(list.map((s) => songRow(s, ids || list.map((x) => x.id))));
      }

      function listCover(l) {
        const first = l.ids.map(ondSong).find(Boolean);
        return first ? ondArtOf(first) : ondGenArt({ id: l.id, title: l.name });
      }

      function addBtn() {
        return gbtn("plus", openPicker, { label: "Agregar canciones" });
      }

      function headRow(title) {
        return h("div", { class: "on-head" }, largeTitle(title), h("div", { class: "on-head-btn" }, addBtn()));
      }

      function emptyLib() {
        return h(
          "div",
          { class: "on-empty" },
          h("span", { class: "on-empty-ic", html: svg("music", 56) }),
          h("div", { class: "on-empty-title", text: "Tu música, tus archivos" }),
          h("div", { class: "on-empty-text", text: "Agrega canciones desde tu dispositivo (MP3, M4A, WAV, OGG…) y escúchalas aquí con tu propia biblioteca." }),
          h("button", { type: "button", class: "on-cta", text: "Agregar canciones", onclick: openPicker })
        );
      }

      function renderHome() {
        const sc = scrolls.home;
        sc.innerHTML = "";
        sc.appendChild(headRow("Ondas"));
        if (!ond.songs.length) {
          sc.appendChild(emptyLib());
          return;
        }
        sc.appendChild(h("div", { class: "on-greet", text: greeting() }));
        const quick = ond.songs.filter((s) => s.fav).concat(ond.songs.filter((s) => !s.fav).slice().sort((a, b) => b.added - a.added)).slice(0, 6);
        const ids = quick.map((s) => s.id);
        sc.appendChild(
          h(
            "div",
            { class: "on-tiles" },
            quick.map((s) =>
              h("button", { type: "button", class: "on-tile" + (curId() === s.id ? " on" : ""), onclick: () => (curId() === s.id ? toggle() : playList(ids, s.id)) }, h("img", { src: ondArtOf(s), alt: "" }), h("span", { text: s.title }))
            )
          )
        );
        const recent = ond.songs.slice().sort((a, b) => b.added - a.added);
        sc.appendChild(h("div", { class: "ap-section-header big", text: "Agregadas recientemente" }));
        sc.appendChild(
          h(
            "div",
            { class: "mu-cards" },
            recent.slice(0, 10).map((s) =>
              h("button", { type: "button", class: "mu-card", onclick: () => playList(recent.map((x) => x.id), s.id) }, h("img", { src: ondArtOf(s), alt: "" }), h("span", { class: "mu-card-title", text: s.title }), h("span", { class: "mu-card-sub", text: s.artist }))
            )
          )
        );
        if (ond.lists.length) {
          sc.appendChild(h("div", { class: "ap-section-header big", text: "Tus playlists" }));
          sc.appendChild(
            h(
              "div",
              { class: "mu-cards" },
              ond.lists.map((l) => h("button", { type: "button", class: "mu-card", onclick: () => openList(l.id) }, h("img", { src: listCover(l), alt: "" }), h("span", { class: "mu-card-title", text: l.name }), h("span", { class: "mu-card-sub", text: l.ids.length + (l.ids.length === 1 ? " canción" : " canciones") })))
            )
          );
        }
        sc.appendChild(h("div", { class: "ap-section-header big", text: "Todas las canciones" }));
        sc.appendChild(songGroup(ond.songs.slice().sort((a, b) => a.title.localeCompare(b.title))));
      }

      const searchBox = searchField("Canciones, artistas o álbumes", (q) => {
        query = q;
        renderSearchResults();
      });
      const searchOut = h("div");

      function renderSearch() {
        const sc = scrolls.search;
        sc.innerHTML = "";
        sc.append(largeTitle("Buscar"), h("div", { class: "on-search" }, searchBox), searchOut);
        renderSearchResults();
      }

      function renderSearchResults() {
        searchOut.innerHTML = "";
        const q = query.toLowerCase();
        if (!ond.songs.length) {
          searchOut.appendChild(emptyState("music", "Todavía no hay música", "Agrega canciones para poder buscarlas."));
          return;
        }
        if (!q) {
          searchOut.appendChild(emptyState("search", "Busca en tu música", "Escribe el nombre de una canción, artista o álbum."));
          return;
        }
        const found = ond.songs.filter((s) => (s.title + " " + s.artist + " " + (s.album || "")).toLowerCase().includes(q));
        if (!found.length) {
          searchOut.appendChild(emptyState("search", "Sin resultados", "No encontramos “" + query + "”."));
          return;
        }
        searchOut.appendChild(songGroup(found));
      }

      function renderLib() {
        const sc = scrolls.lib;
        sc.innerHTML = "";
        sc.appendChild(headRow("Tu biblioteca"));
        sc.appendChild(
          h(
            "div",
            { class: "on-seg" },
            segmented(
              [
                { id: "songs", label: "Canciones" },
                { id: "fav", label: "Favoritas" },
                { id: "lists", label: "Playlists" },
                { id: "artists", label: "Artistas" }
              ],
              libTab,
              (id) => {
                libTab = id;
                renderLibBody();
              }
            )
          )
        );
        sc.appendChild(h("div", { class: "on-lib-body" }));
        renderLibBody();
      }

      function renderLibBody() {
        const body = scrolls.lib.querySelector(".on-lib-body");
        if (!body) return;
        body.innerHTML = "";
        if (libTab === "lists") {
          body.appendChild(group([row({ lead: sqIcon("plus", "#2ee6a6", 44), title: "Nueva playlist", onClick: newList })]));
          if (ond.lists.length) {
            body.appendChild(
              group(
                ond.lists.map((l) =>
                  row({ lead: h("span", { class: "mu-thumb sq" }, h("img", { src: listCover(l), alt: "" })), title: l.name, sub: l.ids.length + (l.ids.length === 1 ? " canción" : " canciones"), chev: true, onClick: () => openList(l.id) })
                )
              )
            );
          } else body.appendChild(emptyState("list", "Sin playlists", "Crea una para organizar tus canciones."));
          return;
        }
        if (!ond.songs.length) {
          body.appendChild(emptyLib());
          return;
        }
        if (libTab === "artists") {
          const map = {};
          ond.songs.forEach((s) => {
            (map[s.artist] = map[s.artist] || []).push(s);
          });
          body.appendChild(
            group(
              Object.keys(map)
                .sort((a, b) => a.localeCompare(b))
                .map((a) =>
                  row({ lead: avatar(a, 44), title: a, sub: map[a].length + (map[a].length === 1 ? " canción" : " canciones"), chev: true, onClick: () => openDetail({ title: a, sub: "Artista", ids: map[a].map((x) => x.id), cover: ondArtOf(map[a][0]) }) })
                )
            )
          );
          return;
        }
        const list = libTab === "fav" ? ond.songs.filter((s) => s.fav) : ond.songs;
        if (!list.length) {
          body.appendChild(emptyState("heart", "Sin favoritas", "Toca los tres puntos de una canción para marcarla."));
          return;
        }
        body.appendChild(songGroup(list.slice().sort((a, b) => a.title.localeCompare(b.title))));
      }

      function refreshPages() {
        renderHome();
        renderLib();
        renderSearchResults();
        const top = nav.top();
        if (top && top._refresh && nav.depth() > 1) top._refresh();
      }

      function openDetail(o) {
        const v = view();
        const sc = scrollArea("on-scroll on-detail");
        v.appendChild(sc);
        function paint() {
          sc.innerHTML = "";
          const ids = o.ids().filter((id) => ondSong(id));
          const songs = ids.map(ondSong);
          sc.appendChild(topbar(gbtn("back", () => nav.pop(), { label: "Atrás" }), "", o.more ? gbtn("more", o.more, { label: "Más" }) : null));
          sc.appendChild(
            h(
              "div",
              { class: "on-dhead" },
              h("img", { class: "on-dcover", src: songs[0] ? ondArtOf(songs[0]) : o.cover, alt: "" }),
              h("div", { class: "on-dtitle", text: o.title }),
              h("div", { class: "on-dsub", text: o.sub + " · " + songs.length + (songs.length === 1 ? " canción" : " canciones") }),
              h(
                "div",
                { class: "on-dbtns" },
                h("button", { type: "button", class: "on-cta", html: svg("play", 18) + "<span>Reproducir</span>", onclick: () => songs.length && playList(ids, ids[0], false) }),
                h("button", { type: "button", class: "on-cta alt", html: svg("shuffle", 18) + "<span>Aleatorio</span>", onclick: () => songs.length && playList(ids, ids[0], true) })
              )
            )
          );
          if (songs.length) sc.appendChild(group(songs.map((s) => songRow(s, ids))));
          else sc.appendChild(emptyState("music", "Sin canciones", "Agrega canciones desde sus opciones."));
        }
        v._refresh = paint;
        paint();
        nav.push(v);
        return v;
      }

      function openList(id) {
        const l = ond.lists.find((x) => x.id === id);
        if (!l) return;
        openDetail({
          title: l.name,
          sub: "Playlist",
          cover: listCover(l),
          ids: () => (ond.lists.find((x) => x.id === id) || { ids: [] }).ids,
          more: () => listMenu(id)
        });
      }

      function listMenu(id) {
        const l = ond.lists.find((x) => x.id === id);
        if (!l) return;
        const sh = openSheet(sec, {
          title: l.name,
          body: group([
            row({ lead: sqIcon("edit", "#0a84ff", 30), title: "Cambiar nombre", onClick: () => {
              sh.close();
              renameList(id);
            } }),
            row({ lead: sqIcon("trash", "#ff453a", 30), title: "Eliminar playlist", onClick: () => {
              sh.close();
              appAlert(sec, "Eliminar playlist", "Las canciones seguirán en tu biblioteca.", "Eliminar", () => {
                ond.lists = ond.lists.filter((x) => x.id !== id);
                ondSave();
                nav.popAll();
                refreshPages();
              });
            } })
          ])
        });
      }

      function renameList(id) {
        const l = ond.lists.find((x) => x.id === id);
        if (!l) return;
        const input = inp({ value: l.name, maxlength: "40" });
        openSheet(sec, {
          title: "Cambiar nombre",
          body: group([field("Nombre", input)]),
          onDone: () => {
            const n = input.value.trim();
            if (!n) return false;
            l.name = n;
            ondSave();
            refreshPages();
            return true;
          }
        });
      }

      function newList(after) {
        const input = inp({ placeholder: "Mi playlist", maxlength: "40" });
        openSheet(sec, {
          title: "Nueva playlist",
          body: group([field("Nombre", input)]),
          onDone: () => {
            const n = input.value.trim();
            if (!n) return false;
            const l = { id: uid(), name: n, ids: [] };
            ond.lists.push(l);
            ondSave();
            refreshPages();
            if (typeof after === "function") after(l);
            return true;
          }
        });
        setTimeout(() => input.focus(), 380);
      }

      function addToList(s) {
        const body = ond.lists.length
          ? group(
              ond.lists.map((l) =>
                row({
                  lead: h("span", { class: "mu-thumb sq" }, h("img", { src: listCover(l), alt: "" })),
                  title: l.name,
                  value: l.ids.includes(s.id) ? "✓" : "",
                  onClick: () => {
                    if (!l.ids.includes(s.id)) l.ids.push(s.id);
                    ondSave();
                    sh.close();
                    refreshPages();
                    B.showHud("music", "Agregada a " + l.name, "#2ee6a6");
                  }
                })
              )
            )
          : emptyState("list", "Sin playlists", "Crea una para guardar esta canción.");
        const sh = openSheet(sec, { title: "Agregar a playlist", body: [body, group([row({ lead: sqIcon("plus", "#2ee6a6", 30), title: "Nueva playlist", onClick: () => {
          sh.close();
          newList((l) => {
            l.ids.push(s.id);
            ondSave();
            refreshPages();
          });
        } })])] });
      }

      function songMenu(s) {
        const sh = openSheet(sec, {
          title: s.title,
          body: group([
            row({ lead: sqIcon("next", "#0a84ff", 30), title: "Reproducir siguiente", onClick: () => {
              sh.close();
              queueNext(s.id, true);
            } }),
            row({ lead: sqIcon("list", "#5e5ce6", 30), title: "Agregar a la cola", onClick: () => {
              sh.close();
              queueNext(s.id, false);
            } }),
            row({ lead: sqIcon("plus", "#2ee6a6", 30), title: "Agregar a playlist…", onClick: () => {
              sh.close();
              addToList(s);
            } }),
            row({ lead: sqIcon(s.fav ? "heartFill" : "heart", "#ff375f", 30), title: s.fav ? "Quitar de favoritas" : "Marcar como favorita", onClick: () => {
              s.fav = !s.fav;
              ondSave();
              sh.close();
              refreshPages();
              updateUI();
            } }),
            row({ lead: sqIcon("trash", "#ff453a", 30), title: "Eliminar de Ondas", onClick: () => {
              sh.close();
              appAlert(sec, "Eliminar canción", "Se quitará “" + s.title + "” de tu biblioteca en este navegador.", "Eliminar", () => removeSong(s.id));
            } })
          ])
        });
      }

      function removeSong(id) {
        const cur = curId();
        ond.songs = ond.songs.filter((s) => s.id !== id);
        ond.lists.forEach((l) => {
          l.ids = l.ids.filter((x) => x !== id);
        });
        ond.order = ond.order.filter((x) => x !== id);
        ond.base = ond.base.filter((x) => x !== id);
        if (cur === id) {
          audio.pause();
          audio.removeAttribute("src");
          ond.qi = -1;
        } else ond.qi = cur ? ond.order.indexOf(cur) : -1;
        B.idb.del("songs", "f:" + id).catch(() => {});
        B.idb.del("songs", "cv:" + id).catch(() => {});
        [ondUrls, ondCovers].forEach((m) => {
          if (m[id]) {
            URL.revokeObjectURL(m[id]);
            delete m[id];
          }
        });
        delete ondArt[id];
        ondSave();
        refreshPages();
        updateUI();
      }

      function queueNext(id, next) {
        if (ond.qi < 0) {
          playList([id], id);
          return;
        }
        ond.order = ond.order.filter((x, i) => x !== id || i === ond.qi);
        ond.qi = ond.order.indexOf(curId());
        if (next) ond.order.splice(ond.qi + 1, 0, id);
        else ond.order.push(id);
        ond.base = ond.order.slice();
        B.showHud("music", next ? "Se reproducirá a continuación" : "Agregada a la cola", "#2ee6a6");
        renderQueue();
      }

      async function addFiles(files) {
        const okExt = /\.(mp3|m4a|aac|wav|ogg|oga|opus|flac|weba|webm|mp4)$/i;
        const list = Array.from(files).filter((f) => (f.type && f.type.startsWith("audio/")) || okExt.test(f.name));
        if (!list.length) {
          B.showHud("music", "Elige archivos de audio", "#ff453a");
          return;
        }
        let n = 0;
        for (const f of list) {
          if (f.size > 250 * 1024 * 1024) {
            B.showHud("music", "Archivo muy grande (máx. 250 MB)", "#ff453a");
            continue;
          }
          const id = uid();
          try {
            await B.idb.put("songs", "f:" + id, f);
          } catch (_) {
            B.showHud("music", "No se pudo guardar el archivo", "#ff453a");
            continue;
          }
          const tags = await ondTags(f);
          const dur = await ondDuration(f);
          let title = tags.TIT2 || f.name.replace(/\.[^.]+$/, "").replace(/[_]+/g, " ").trim();
          let artist = tags.TPE1 || "";
          if (!tags.TIT2 && !artist && title.includes(" - ")) {
            const parts = title.split(" - ");
            artist = parts.shift().trim();
            title = parts.join(" - ").trim();
          }
          let hasCover = false;
          if (tags.cover) {
            try {
              await B.idb.put("songs", "cv:" + id, tags.cover);
              ondCovers[id] = URL.createObjectURL(tags.cover);
              hasCover = true;
            } catch (_) {}
          }
          ond.songs.push({ id, title: title || "Canción", artist: artist || "Artista desconocido", album: tags.TALB || "", dur, added: Date.now() + n, fav: false, cover: hasCover, size: f.size });
          n++;
          ondSave();
          refreshPages();
        }
        if (n) B.showHud("music", n === 1 ? "Canción agregada" : n + " canciones agregadas", "#2ee6a6");
      }

      function openPicker() {
        const input = h("input", { type: "file", accept: "audio/*,.mp3,.m4a,.aac,.wav,.ogg,.opus,.flac", multiple: true });
        input.addEventListener("change", () => addFiles(input.files || []));
        input.click();
      }

      const miniArt = h("img", { alt: "" });
      const miniTitle = h("span", { class: "mu-mini-title", text: "No se reproduce" });
      const miniPlay = h("button", { type: "button", class: "mu-mini-btn", html: svg("play", 22), "aria-label": "Reproducir", onclick: (e) => {
        e.stopPropagation();
        toggle();
      } });
      const miniNext = h("button", { type: "button", class: "mu-mini-btn", html: svg("next", 22), "aria-label": "Siguiente", onclick: (e) => {
        e.stopPropagation();
        step(1);
      } });
      const mini = h("div", { class: "mu-mini", onclick: () => ondCur() && full.classList.add("open") }, h("span", { class: "mu-mini-art" }, miniArt), miniTitle, miniPlay, miniNext);

      const fArt = h("img", { alt: "" });
      const fBg = h("div", { class: "mu-full-bg" });
      const fTitle = h("div", { class: "mu-full-title" });
      const fArtist = h("div", { class: "mu-full-artist" });
      const fBar = progressBar("mu-full-bar");
      const fCur = h("span", { text: "0:00" });
      const fLeft = h("span", { text: "-0:00" });
      const fPlay = h("button", { type: "button", class: "mu-ctl big", html: svg("play", 44), "aria-label": "Reproducir", onclick: () => toggle() });
      const vol = progressBar("mu-vol");
      const fHeart = h("button", { type: "button", class: "mu-mode", html: svg("heart", 22), "aria-label": "Favorita", onclick: () => {
        const c = ondCur();
        if (!c) return;
        c.fav = !c.fav;
        ondSave();
        B.haptic(8);
        refreshPages();
        updateUI();
      } });
      const shuffleBtn = h("button", { type: "button", class: "mu-mode", html: svg("shuffle", 20), "aria-label": "Aleatorio", onclick: () => {
        ond.shuffle = !ond.shuffle;
        const c = curId();
        if (c) {
          ond.order = ond.shuffle ? [c].concat(ondShuffle(ond.base.filter((x) => x !== c))) : ond.base.slice();
          ond.qi = ond.order.indexOf(c);
        }
        updateUI();
        renderQueue();
      } });
      const repeatBtn = h("button", { type: "button", class: "mu-mode", html: svg("repeat", 20), "aria-label": "Repetir", onclick: () => {
        ond.repeat = ond.repeat === "off" ? "all" : ond.repeat === "all" ? "one" : "off";
        updateUI();
      } });
      const queueBtn = h("button", { type: "button", class: "mu-mode", html: svg("list", 22), "aria-label": "Cola", onclick: () => openQueue() });
      const full = h(
        "div",
        { class: "mu-full on-full" },
        fBg,
        h("button", { type: "button", class: "mu-full-close", html: svg("down", 26), "aria-label": "Cerrar", onclick: () => full.classList.remove("open") }),
        h("div", { class: "mu-full-art" }, fArt),
        h("div", { class: "on-full-meta" }, h("div", { class: "mu-full-meta" }, fTitle, fArtist), fHeart),
        fBar,
        h("div", { class: "mu-full-times" }, fCur, fLeft),
        h("div", { class: "mu-full-ctls" }, h("button", { type: "button", class: "mu-ctl", html: svg("prev", 34), "aria-label": "Anterior", onclick: () => step(-1) }), fPlay, h("button", { type: "button", class: "mu-ctl", html: svg("next", 34), "aria-label": "Siguiente", onclick: () => step(1) })),
        h("div", { class: "mu-full-vol" }, h("span", { html: svg("speakerLow", 16) }), vol, h("span", { html: svg("speaker", 18) })),
        h("div", { class: "mu-full-modes" }, shuffleBtn, repeatBtn, queueBtn)
      );
      dragBar(fBar, (v) => {
        if (audio.duration) audio.currentTime = v * audio.duration;
        fBar.set(v);
      });
      dragBar(vol, (v) => {
        B.setVolume(v, false);
        vol.set(v);
      });

      let queueSheet = null;
      function renderQueue() {
        if (!queueSheet) return;
        const body = queueSheet.sheet.querySelector(".ap-sheet-body");
        body.innerHTML = "";
        const upcoming = ond.order.map((id, i) => ({ s: ondSong(id), i })).filter((x) => x.s);
        body.appendChild(
          group(
            upcoming.map(({ s, i }) =>
              row({ lead: thumb(s), title: s.title, sub: s.artist, cls: i === ond.qi ? "mu-current" : "", onClick: () => playAt(i) })
            )
          )
        );
      }

      function openQueue() {
        if (!ond.order.length) return;
        queueSheet = openSheet(sec, { title: "A continuación", tall: true, body: h("div"), onClose: () => (queueSheet = null) });
        renderQueue();
      }

      function updateUI() {
        const s = ondCur();
        const playing = !audio.paused;
        miniPlay.innerHTML = svg(ond.loading ? "more" : playing ? "pause" : "play", 22);
        fPlay.innerHTML = svg(playing ? "pause" : "play", 44);
        mini.classList.toggle("active", Boolean(s));
        full.classList.toggle("paused", !playing);
        shuffleBtn.classList.toggle("on", ond.shuffle);
        repeatBtn.classList.toggle("on", ond.repeat !== "off");
        repeatBtn.classList.toggle("one", ond.repeat === "one");
        repeatBtn.setAttribute("data-mode", ond.repeat === "one" ? "1" : "");
        if (s) {
          const art = ondArtOf(s);
          miniArt.src = art;
          miniTitle.textContent = ond.loading ? "Preparando “" + s.title + "”…" : s.title;
          fArt.src = art;
          fBg.style.backgroundImage = `url("${art}")`;
          fTitle.textContent = s.title;
          fArtist.textContent = s.artist;
          fHeart.innerHTML = svg(s.fav ? "heartFill" : "heart", 22);
          fHeart.classList.toggle("on", Boolean(s.fav));
        }
        vol.set(S.volume);
        const sc = scrolls[tab];
        if (sc && nav.depth() === 1) {
          if (tab === "home") renderHome();
          else if (tab === "lib") renderLibBody();
        }
        const top = nav.top();
        if (nav.depth() > 1 && top && top._refresh) top._refresh();
        renderQueue();
      }

      function timeUI() {
        const d = audio.duration || 0;
        const c = audio.currentTime || 0;
        if (!fBar.classList.contains("dragging")) fBar.set(d ? c / d : 0);
        fCur.textContent = fmtDuration(c);
        fLeft.textContent = "-" + fmtDuration(Math.max(0, d - c));
      }

      async function playAt(i) {
        const id = ond.order[i];
        const s = ondSong(id);
        if (!s) return;
        ond.qi = i;
        ond.loading = true;
        audio.pause();
        updateUI();
        let url = "";
        try {
          url = await ondUrl(s);
        } catch (_) {
          url = "";
        }
        if (ondCur() !== s) return;
        ond.loading = false;
        if (!url) {
          B.showHud("music", "No se encontró el archivo", "#ff453a");
          updateUI();
          return;
        }
        audio.src = url;
        audio.volume = S.volume;
        await audio.play().catch(() => {});
        updateUI();
        B.renderNowPlaying();
      }

      function playList(ids, startId, shuffle) {
        ond.base = ids.filter((id) => ondSong(id));
        if (shuffle !== undefined) ond.shuffle = Boolean(shuffle);
        const start = shuffle ? ond.base[Math.floor(Math.random() * ond.base.length)] : startId;
        ond.order = ond.shuffle ? [start].concat(ondShuffle(ond.base.filter((x) => x !== start))) : ond.base.slice();
        playAt(Math.max(0, ond.order.indexOf(start)));
      }

      function toggle() {
        if (ond.qi < 0) {
          if (ond.songs.length) playList(ond.songs.map((s) => s.id), ond.songs[0].id);
          return;
        }
        if (ond.loading) return;
        if (audio.paused) audio.play().catch(() => {});
        else audio.pause();
      }

      function step(d, auto) {
        if (ond.qi < 0 || !ond.order.length) return;
        if (d < 0 && audio.currentTime > 3) {
          audio.currentTime = 0;
          return;
        }
        let n = ond.qi + d;
        if (n >= ond.order.length) {
          if (ond.repeat === "all" || !auto) n = 0;
          else {
            audio.pause();
            audio.currentTime = 0;
            updateUI();
            return;
          }
        }
        if (n < 0) n = ond.order.length - 1;
        playAt(n);
      }

      audio.addEventListener("play", updateUI);
      audio.addEventListener("pause", updateUI);
      audio.addEventListener("timeupdate", timeUI);
      audio.addEventListener("loadedmetadata", timeUI);
      audio.addEventListener("ended", () => {
        if (ond.repeat === "one") {
          audio.currentTime = 0;
          audio.play().catch(() => {});
        } else step(1, true);
      });

      B.registerMediaSource({
        get: () => {
          const s = ondCur();
          return s && audio.getAttribute("src") ? { el: audio, title: s.title, artist: s.artist, cover: ondArtOf(s), next: () => step(1), prev: () => step(-1) } : null;
        },
        setVolume: (v) => {
          audio.volume = v;
          vol.set(v);
        }
      });

      const tabs = tabbar(
        [
          { id: "home", icon: "home", label: "Inicio" },
          { id: "search", icon: "search", label: "Buscar" },
          { id: "lib", icon: "album", label: "Biblioteca" }
        ],
        (id) => {
          tab = id;
          nav.reset(views[id]);
          if (id === "home") renderHome();
          else if (id === "search") renderSearch();
          else renderLib();
        }
      );
      sec.append(mini, tabs.el, full);
      API.ondas = {
        tabs,
        nav,
        refresh: refreshPages,
        play: () => {
          if (!audio.paused) return;
          toggle();
        },
        closeFull: () => full.classList.remove("open")
      };
      ondLoadCovers().then(() => {
        if (nav.depth() === 1) {
          if (tab === "home") renderHome();
          else if (tab === "lib") renderLib();
        }
      });
      tabs.select("home");
    },
    open() {
      if (API.ondas) {
        API.ondas.nav.popAll();
        API.ondas.refresh();
      }
    }
  });
  const OO = { el: null, stage: null, step: "", stack: [], data: { lang: "en", region: "", gender: "", size: "normal", name: "", email: "", pin: "" }, timers: [], helloT: null };

  const OO_STR = {
    en: {
      swipe: "swipe up to begin", changing: "Changing language…", cont: "Continue", back: "Back", skip: "Skip",
      langT: "Language", regionT: "Select Your Country or Region", regionSug: "Suggested", regionAll: "All Countries and Regions",
      genderT: "Choose how to be addressed", genderS: "This is used to personalize your iPhone.", g1: "Masculine", g2: "Feminine", g3: "Neutral",
      sizeT: "Choose a Display Size", sizeS: "You can change this later in Settings.", sNormal: "Normal", sMid: "Medium", sBig: "Large",
      writeT: "Written and Spoken Languages", writeS: "Choose the languages you will use on this iPhone.", tryKb: "Tap to try the keyboard", primary: "Primary language",
      wifiT: "Choose a Wi‑Fi Network", wifiS: "Join a network to activate your iPhone.", cell: "Use Cellular Connection", pass: "Password", join: "Join", cancel: "Cancel", wrongPass: "Password must be at least 8 characters.",
      actT: "Activating your iPhone may take a few minutes…", actS: "Please keep your iPhone connected.",
      privT: "Data & Privacy", privS: "This icon appears when Apple features ask to use your personal information. Your data stays protected and under your control.", privMore: "Learn More…",
      pinT: "Create a Passcode", pinS: "A passcode is used to unlock your iPhone.", pinAgain: "Re-enter your passcode", pinBad: "Passcodes did not match. Try again.", pinNo: "Don't Use Passcode", pinNoMsg: "Without a passcode, your data is not protected.",
      accT: "Sign In with Your Pear Account", accS: "Use an invented email, name and password. Nothing is sent anywhere.", email: "Email", name: "Name", password: "Password", accBad: "Enter an email, a name and a password of 6+ characters.",
      termsT: "Terms and Conditions", agree: "Agree", disagree: "Disagree", termsAsk: "To continue you must agree to the terms and conditions.", termsBack: "Review", termsOk: "Agree",
      signing: "Signing in…", hi: "Hello",
      themeT: "Choose Your Look", themeS: "You can change this later in Settings.", tLight: "Light", tDark: "Dark", tAuto: "Automatic",
      locT: "Location Services", locS: "Location Services let apps such as Maps and Weather use your location to give you relevant information.", locOn: "Enable Location Services", locOff: "Not Now",
      welcome: "Welcome", swipeHome: "swipe up to get started", devSuffix: "'s iPhone"
    },
    es: {
      swipe: "desliza hacia arriba para empezar", changing: "Cambiando idioma…", cont: "Continuar", back: "Atrás", skip: "Omitir",
      langT: "Idioma", regionT: "Selecciona tu país o región", regionSug: "Sugerido", regionAll: "Todos los países y regiones",
      genderT: "Elige cómo quieres que te traten", genderS: "Se usa para personalizar tu iPhone.", g1: "Masculino", g2: "Femenino", g3: "Neutro",
      sizeT: "Elige un tamaño de pantalla", sizeS: "Puedes cambiarlo más tarde en Ajustes.", sNormal: "Normal", sMid: "Mediano", sBig: "Grande",
      writeT: "Idiomas escritos y hablados", writeS: "Elige los idiomas que usarás en este iPhone.", tryKb: "Toca para probar el teclado", primary: "Idioma principal",
      wifiT: "Elige una red Wi‑Fi", wifiS: "Conéctate a una red para activar tu iPhone.", cell: "Usar conexión celular", pass: "Contraseña", join: "Conectar", cancel: "Cancelar", wrongPass: "La contraseña debe tener al menos 8 caracteres.",
      actT: "Puede que la activación del iPhone tarde unos minutos…", actS: "Mantén tu iPhone conectado.",
      privT: "Tus datos y la privacidad", privS: "Este icono aparece cuando las funciones de Pear piden usar tu información personal. Tus datos están protegidos y bajo tu control.", privMore: "Más información…",
      pinT: "Crea un código", pinS: "El código sirve para desbloquear tu iPhone.", pinAgain: "Vuelve a escribir el código", pinBad: "Los códigos no coinciden. Inténtalo de nuevo.", pinNo: "No usar código", pinNoMsg: "Sin código, tus datos no están protegidos.",
      accT: "Inicia sesión con tu cuenta de Pera", accS: "Usa un correo, nombre y contraseña inventados. No se envía nada.", email: "Correo", name: "Nombre", password: "Contraseña", accBad: "Escribe un correo, un nombre y una contraseña de 6 o más caracteres.",
      termsT: "Términos y condiciones", agree: "Acepto", disagree: "No acepto", termsAsk: "Para continuar debes aceptar los términos y condiciones.", termsBack: "Revisar", termsOk: "Acepto",
      signing: "Iniciando sesión…", hi: "Hola",
      themeT: "Elige tu aspecto", themeS: "Puedes cambiarlo más tarde en Ajustes.", tLight: "Claro", tDark: "Oscuro", tAuto: "Automático",
      locT: "Localización", locS: "La localización permite que apps como Mapas y Tiempo usen tu ubicación para darte información relevante.", locOn: "Activar localización", locOff: "Ahora no",
      welcome: "Bienvenido", swipeHome: "desliza hacia arriba para empezar", devSuffix: ""
    }
  };

  const OO_LANGS = [["en", "English"], ["es", "Español"], ["fr", "Français"], ["de", "Deutsch"], ["it", "Italiano"], ["pt", "Português"], ["ja", "日本語"], ["zh", "中文"], ["ko", "한국어"], ["ar", "العربية"]];
  const OO_HELLO = [["hello", "swipe up to open"], ["hola", "Desliza hacia arriba para abrir"], ["bonjour", "Balayez vers le haut pour ouvrir"], ["hallo", "Zum Öffnen nach oben wischen"], ["ciao", "Scorri verso l'alto per aprire"], ["olá", "Deslize para cima para abrir"], ["こんにちは", "上にスワイプして開く"], ["你好", "向上轻扫以打开"], ["안녕하세요", "위로 쓸어올려 열기"], ["مرحبا", "اسحب لأعلى للفتح"]];
  const OO_REGIONS = "US MX ES AR CO CL PE VE EC GT CU BO DO HN PY SV NI CR PA UY PR GB CA FR DE IT PT BR NL BE CH AT SE NO DK FI IE PL JP KR CN IN AU NZ AE SA TR RU".split(" ");
  const OO_WIFI = [["Casa_5G", true], ["Cafe Libre", false], ["Oficina", true], ["SaveTikiTo-WiFi", true]];
  const OO_FONT = "'Sacramento','Snell Roundhand','Apple Chancery','Brush Script MT',cursive";
  const OO_WP = "https://i.ibb.co/CKGD0gDM/IMG-9710f371-98ea-4fbd-85d0-6b73525f98de.jpg";
  const OO_INFO = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v6" stroke-linecap="round"/><circle cx="12" cy="7.6" r="0.6" fill="currentColor"/></svg>';

  function T(k) {
    const d = OO.data;
    return (OO_STR[d.lang] || OO_STR.en)[k] || OO_STR.en[k] || k;
  }

  function ooLater(fn, ms) {
    const id = setTimeout(fn, ms);
    OO.timers.push(id);
    return id;
  }

  function ooClear() {
    OO.timers.forEach(clearTimeout);
    OO.timers = [];
    clearInterval(OO.helloT);
  }

  const PEAR = '<svg viewBox="0 0 64 64" width="100%" height="100%"><path d="M32 17C26 17 24 22 24 27C24 33 13 37 13 47C13 57 22 62 32 62C42 62 51 57 51 47C51 37 40 33 40 27C40 22 38 17 32 17Z" fill="#fff"/><path d="M33 15C32 9 35 4 41 2C42 8 39 13 33 15Z" fill="#fff"/><path d="M32 17L34 9" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>';

  function ooWp() {
    return h("div", { class: "oo-wp", style: "background-image:url(" + OO_WP + "),linear-gradient(180deg,#e4d8c6 0%,#c8b49a 38%,#8b7b78 66%,#3a3b52 100%)" });
  }

  function ooAlert(title, msg, btns) {
    const scrim = h("div", { class: "oo-scrim" });
    const box = h("div", { class: "oo-alert" }, h("b", { text: title }), h("p", { text: msg }), h("div", { class: "oo-alert-b" }, btns.map((b) => h("button", { type: "button", class: b.destructive ? "d" : "", text: b.label, onclick: () => {
      scrim.remove();
      if (b.onClick) b.onClick();
    } }))));
    scrim.appendChild(box);
    OO.el.appendChild(scrim);
    requestAnimationFrame(() => scrim.classList.add("in"));
  }

  function ooBtn(label, fn, cls) {
    return h("button", { type: "button", class: "oo-btn" + (cls ? " " + cls : ""), text: label, onclick: fn });
  }

  function ooPill(txt) {
    const p = h("div", { class: "oo-pill", text: txt });
    OO.el.appendChild(p);
    requestAnimationFrame(() => p.classList.add("in"));
    return p;
  }

  function ooPage(title, sub, body, foot, noBack) {
    const pg = h("div", { class: "oo-page" });
    if (!noBack && OO.stack.length > 1) pg.appendChild(h("button", { type: "button", class: "oo-back", "aria-label": T("back"), html: '<svg width="14" height="22" viewBox="0 0 14 22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M11 2L3 11l8 9"/></svg>', onclick: ooBack }));
    const head = h("div", { class: "oo-head" }, h("h1", { text: title }), sub ? h("p", { text: sub }) : null);
    pg.appendChild(head);
    const bd = h("div", { class: "oo-body" }, body);
    pg.appendChild(bd);
    if (foot) pg.appendChild(h("div", { class: "oo-foot" }, foot));
    return pg;
  }

  function ooShow(node, back) {
    const old = OO.stage.firstChild;
    node.classList.add(back ? "from-l" : "from-r");
    OO.stage.appendChild(node);
    requestAnimationFrame(() => requestAnimationFrame(() => node.classList.remove("from-l", "from-r")));
    if (old) {
      old.classList.add(back ? "out-r" : "out-l");
      setTimeout(() => old.remove(), 420);
    }
  }

  function ooGo(step, back) {
    ooClear();
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    if (!back) OO.stack.push(step);
    OO.step = step;
    const node = OO_VIEWS[step]();
    node.dataset.step = step;
    ooShow(node, back);
  }

  function ooBack() {
    if (OO.stack.length < 2) return;
    OO.stack.pop();
    ooGo(OO.stack[OO.stack.length - 1], true);
  }

  function ooNext() {
    const i = OO_ORDER.indexOf(OO.step);
    ooGo(OO_ORDER[i + 1]);
  }

  function ooSwipeUp(node, fn) {
    let sy = null;
    node.addEventListener("pointerdown", (e) => {
      sy = e.clientY;
    });
    node.addEventListener("pointerup", (e) => {
      if (sy !== null && sy - e.clientY > 60) fn();
      sy = null;
    });
    node.addEventListener("pointercancel", () => {
      sy = null;
    });
    const hint = node.querySelector(".oo-hint");
    if (hint) hint.addEventListener("click", fn);
  }

  function ooList(rows, selected, pick) {
    return h("div", { class: "oo-list" }, rows.map((r) => h("button", { type: "button", class: "oo-row" + (selected === r[0] ? " sel" : ""), onclick: () => pick(r[0]), dataset: { v: r[0] } }, h("span", { text: r[1] }), h("span", { class: "oo-chk", html: '<svg width="18" height="14" viewBox="0 0 18 14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 7.5l4.5 4.5L16 2"/></svg>' }))));
  }

  function ooRegionName(code) {
    try {
      return new Intl.DisplayNames([OO.data.lang], { type: "region" }).of(code) || code;
    } catch (_) {
      return code;
    }
  }

  function ooDetectRegion() {
    let code = "";
    try {
      const m = (navigator.language || "").match(/-([A-Za-z]{2})$/);
      if (m) code = m[1].toUpperCase();
    } catch (_) {}
    if (!code) code = "US";
    OO.data.region = OO.data.region || code;
    OO.detected = code;
    if (!navigator.geolocation) return;
    try {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          fetch("https://nominatim.openstreetmap.org/reverse?format=json&zoom=3&lat=" + pos.coords.latitude + "&lon=" + pos.coords.longitude)
            .then((r) => r.json())
            .then((j) => {
              const c = j && j.address && j.address.country_code ? j.address.country_code.toUpperCase() : "";
              if (c) {
                OO.detected = c;
                if (!OO.regionPicked) OO.data.region = c;
                if (OO.step === "region") ooGo("region", true);
              }
            })
            .catch(() => {});
        },
        () => {},
        { timeout: 4000, maximumAge: 600000 }
      );
    } catch (_) {}
  }

  const OO_ORDER = ["logo", "hello", "language", "region", "gender", "size", "writing", "wifi", "activating", "privacy", "passcode", "account", "terms", "signing", "theme", "location", "welcome"];

  const OO_VIEWS = {
    logo() {
      const n = h("div", { class: "oo-page oo-black" }, h("div", { class: "oo-logo", html: PEAR }));
      ooLater(() => n.classList.add("lit"), 60);
      ooLater(ooNext, 2600);
      return n;
    },
    hello() {
      const n = h("div", { class: "oo-page oo-hello" }, ooWp());
      const word = h("div", { class: "oo-word", style: "font-family:" + OO_FONT });
      n.appendChild(word);
      const hint = h("div", { class: "oo-hint" });
      n.appendChild(hint);
      n.appendChild(h("div", { class: "oo-info", html: OO_INFO }));
      let i = 0;
      const tick = () => {
        word.classList.remove("in");
        hint.style.opacity = "0";
        setTimeout(() => {
          const w = OO_HELLO[i % OO_HELLO.length];
          word.textContent = w[0];
          hint.textContent = w[1];
          hint.style.opacity = "";
          word.dir = w[0] === "مرحبا" ? "rtl" : "ltr";
          i++;
          word.classList.add("in");
        }, 380);
      };
      tick();
      OO.helloT = setInterval(tick, 3000);
      ooSwipeUp(n, ooNext);
      return n;
    },
    language() {
      const pick = (c) => {
        OO.data.lang = c;
        ooPill(T("changing"));
        ooLater(() => {
          OO.el.querySelectorAll(".oo-pill").forEach((p) => p.remove());
          ooNext();
        }, 1100);
      };
      return ooPage(T("langT"), "", ooList(OO_LANGS, OO.data.lang, pick), null, true);
    },
    region() {
      const sel = OO.data.region;
      const sug = [[OO.detected || sel, ooRegionName(OO.detected || sel)]];
      const rest = OO_REGIONS.filter((c) => c !== (OO.detected || sel)).map((c) => [c, ooRegionName(c)]).sort((a, b) => a[1].localeCompare(b[1]));
      const pick = (c) => {
        OO.data.region = c;
        OO.regionPicked = true;
        ooPill(T("changing"));
        ooLater(() => {
          OO.el.querySelectorAll(".oo-pill").forEach((p) => p.remove());
          ooNext();
        }, 1000);
      };
      const body = h("div", {}, h("div", { class: "oo-sec", text: T("regionSug") }), ooList(sug, sel, pick), h("div", { class: "oo-sec", text: T("regionAll") }), ooList(rest, sel, pick));
      return ooPage(T("regionT"), "", body);
    },
    gender() {
      const body = ooList([["m", T("g1")], ["f", T("g2")], ["n", T("g3")]], OO.data.gender, (v) => {
        OO.data.gender = v;
        ooGo("gender", true);
        ooLater(ooNext, 260);
      });
      return ooPage(T("genderT"), T("genderS"), body);
    },
    size() {
      const mk = (k, label, sc) => {
        const c = h("button", { type: "button", class: "oo-size" + (OO.data.size === k ? " sel" : ""), onclick: () => {
          OO.data.size = k;
          c.parentNode.querySelectorAll(".oo-size").forEach((x) => x.classList.toggle("sel", x === c));
        } }, h("div", { class: "oo-size-prev", style: "--sc:" + sc }, h("span", { class: "r1" }), h("span", { class: "r2" }), h("span", { class: "r3" })), h("b", { text: label }));
        return c;
      };
      const body = h("div", { class: "oo-sizes" }, mk("normal", T("sNormal"), 1), mk("mid", T("sMid"), 1.15), mk("big", T("sBig"), 1.3));
      return ooPage(T("sizeT"), T("sizeS"), body, ooBtn(T("cont"), ooNext));
    },
    writing() {
      const langs = ["en", "es"];
      const picked = new Set([OO.data.lang]);
      const list = h("div", { class: "oo-list" }, OO_LANGS.map((l) => {
        const r = h("button", { type: "button", class: "oo-row" + (picked.has(l[0]) ? " sel" : ""), onclick: () => {
          if (picked.has(l[0]) && picked.size > 1) picked.delete(l[0]);
          else picked.add(l[0]);
          r.classList.toggle("sel", picked.has(l[0]));
        } }, h("span", { text: l[1] }), h("span", { class: "oo-chk", html: '<svg width="18" height="14" viewBox="0 0 18 14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 7.5l4.5 4.5L16 2"/></svg>' }));
        return r;
      }));
      void langs;
      const test = h("input", { type: "text", class: "oo-input", placeholder: T("tryKb"), autocapitalize: "sentences" });
      const body = h("div", {}, h("div", { class: "oo-sec", text: T("primary") + ": " + (OO_LANGS.find((x) => x[0] === OO.data.lang) || OO_LANGS[0])[1] }), test, list);
      return ooPage(T("writeT"), T("writeS"), body, ooBtn(T("cont"), ooNext));
    },
    wifi() {
      const list = h("div", { class: "oo-list" });
      const lock = '<svg width="13" height="16" viewBox="0 0 13 16" fill="currentColor"><rect x="1" y="6.5" width="11" height="8.5" rx="2"/><path d="M3.5 6.5V4.5a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
      const wf = '<svg width="20" height="15" viewBox="0 0 20 15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M1.5 5a12 12 0 0 1 17 0M4.5 8.2a7.6 7.6 0 0 1 11 0M7.5 11.2a3.3 3.3 0 0 1 5 0"/><circle cx="10" cy="13.4" r="1" fill="currentColor"/></svg>';
      OO_WIFI.forEach((w) => {
        const r = h("button", { type: "button", class: "oo-row", onclick: () => ooJoin(w, r) }, h("span", { text: w[0] }), h("span", { class: "oo-ico", html: (w[1] ? lock : "") + wf }));
        list.appendChild(r);
      });
      const cell = h("button", { type: "button", class: "oo-link", text: T("cell"), onclick: ooNext });
      return ooPage(T("wifiT"), T("wifiS"), h("div", {}, list, cell));
    },
    activating() {
      const n = ooPage("", "", h("div", { class: "oo-act" }, h("div", { class: "oo-spin" }), h("h2", { text: T("actT") }), h("p", { text: T("actS") })), null, true);
      ooLater(ooNext, 3400);
      return n;
    },
    privacy() {
      const ic = '<svg viewBox="0 0 80 80" width="84" height="84" fill="none"><rect x="14" y="30" width="52" height="40" rx="10" fill="#2f7cff"/><path d="M26 30v-8a14 14 0 0 1 28 0v8" stroke="#2f7cff" stroke-width="7" stroke-linecap="round"/><circle cx="40" cy="48" r="6" fill="#fff"/></svg>';
      const body = h("div", { class: "oo-center" }, h("div", { html: ic }), h("p", { class: "oo-par", text: T("privS") }), h("button", { type: "button", class: "oo-link", text: T("privMore"), onclick: () => ooAlert(T("privT"), T("privS"), [{ label: "OK" }]) }));
      return ooPage(T("privT"), "", body, ooBtn(T("cont"), ooNext));
    },
    passcode() {
      let first = "";
      let cur = "";
      const dots = h("div", { class: "oo-dots" }, [0, 1, 2, 3, 4, 5].map(() => h("i")));
      const msg = h("p", { class: "oo-msg", text: T("pinS") });
      const title = h("h1", { text: T("pinT") });
      const paint = () => dots.childNodes.forEach((d, i) => d.classList.toggle("on", i < cur.length));
      const press = (k) => {
        if (k === "x") cur = cur.slice(0, -1);
        else if (cur.length < 6) cur += k;
        paint();
        if (cur.length === 6) {
          setTimeout(() => {
            if (!first) {
              first = cur;
              cur = "";
              title.textContent = T("pinAgain");
              msg.textContent = "";
              paint();
            } else if (cur === first) {
              OO.data.pin = "set";
              ooNext();
            } else {
              first = "";
              cur = "";
              title.textContent = T("pinT");
              msg.textContent = T("pinBad");
              dots.classList.add("shake");
              setTimeout(() => dots.classList.remove("shake"), 500);
              paint();
            }
          }, 180);
        }
      };
      const pad = h("div", { class: "oo-pad" }, ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "x"].map((k) => (k === "" ? h("span") : h("button", { type: "button", class: "oo-pk", html: k === "x" ? '<svg width="26" height="20" viewBox="0 0 26 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M8 1.5h14.5a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H8L1.5 10z"/><path d="M13 7l7 6M20 7l-7 6" stroke-linecap="round"/></svg>' : k, onclick: () => press(k) }))));
      const skip = h("button", { type: "button", class: "oo-link", text: T("pinNo"), onclick: () => {
        ooAlert(T("pinNo"), T("pinNoMsg"), [{ label: T("cancel") }, { label: T("pinNo"), destructive: true, onClick: ooNext }]);
      } });
      const pg = h("div", { class: "oo-page" }, h("button", { type: "button", class: "oo-back", html: '<svg width="14" height="22" viewBox="0 0 14 22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M11 2L3 11l8 9"/></svg>', onclick: ooBack }), h("div", { class: "oo-head" }, title, msg), dots, pad, skip);
      pg.classList.add("oo-pin");
      return pg;
    },
    account() {
      const email = h("input", { type: "email", class: "oo-input", placeholder: T("email"), autocapitalize: "off", enterkeyhint: "next" });
      const name = h("input", { type: "text", class: "oo-input", placeholder: T("name"), enterkeyhint: "next" });
      const pass = h("input", { type: "password", class: "oo-input", placeholder: T("password"), enterkeyhint: "go" });
      const err = h("p", { class: "oo-err" });
      const go = () => {
        const e = email.value.trim();
        const nm = name.value.trim();
        if (!/.+@.+\..+/.test(e) || !nm || pass.value.length < 6) {
          err.textContent = T("accBad");
          return;
        }
        OO.data.email = e;
        OO.data.name = nm;
        ooNext();
      };
      pass.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter") go();
      });
      const body = h("div", {}, h("div", { class: "oo-fields" }, email, name, pass), err);
      return ooPage(T("accT"), T("accS"), body, [ooBtn(T("cont"), go), h("button", { type: "button", class: "oo-link", text: T("skip"), onclick: () => {
        OO.data.name = "";
        OO.data.email = "";
        ooNext();
      } })]);
    },
    terms() {
      const txt = (OO.data.lang === "es"
        ? ["Estos términos regulan el uso de este iPhone de demostración y de los servicios simulados de la cuenta de Pera.", "1. Esta es una demostración: ningún dato sale de tu navegador.", "2. Las cuentas, correos y contraseñas que escribas no se envían a ningún servidor.", "3. SaveTikiTo es una app para guardar videos que tú tengas derecho a descargar. Respeta los derechos de autor.", "4. Puedes borrar todo desde Ajustes > General > Transferir o restablecer.", "5. Al aceptar confirmas que entiendes que esto es una simulación visual."]
        : ["These terms govern the use of this demo iPhone and the simulated Pear account services.", "1. This is a demo: no data leaves your browser.", "2. Accounts, emails and passwords you type are never sent to any server.", "3. SaveTikiTo is an app for saving videos you have the right to download. Respect copyright.", "4. You can erase everything in Settings > General > Transfer or Reset.", "5. By agreeing you confirm that you understand this is a visual simulation."]).map((t) => h("p", { text: t }));
      const box = h("div", { class: "oo-terms" }, txt);
      const foot = h("div", { class: "oo-two" }, h("button", { type: "button", class: "oo-btn ghost", text: T("disagree"), onclick: () => {
        ooAlert(T("termsT"), T("termsAsk"), [{ label: T("termsBack") }, { label: T("termsOk"), onClick: ooNext }]);
      } }), ooBtn(T("agree"), ooNext));
      return ooPage(T("termsT"), "", box, foot);
    },
    signing() {
      const n = h("div", { class: "oo-page oo-sign" });
      const ring = h("div", { class: "oo-ring" }, h("div", { class: "oo-ring-dots" }), h("div", { class: "oo-ring-logo", html: PEAR }));
      const dots = ring.querySelector(".oo-ring-dots");
      for (let i = 0; i < 28; i++) dots.appendChild(h("i", { style: "--a:" + (i * 360) / 28 + "deg;--d:" + i * 0.06 + "s" }));
      const apps = ["appstore", "music", "wallet", "photos", "mail", "messages", "safari", "notes"];
      apps.forEach((a, i) => {
        const src = document.querySelector('#iosHomeScreen [data-app="' + a + '"] .ios-icon');
        if (!src) return;
        const c = src.cloneNode(true);
        c.classList.add("oo-sa");
        c.style.setProperty("--a", (i * 360) / apps.length - 90 + "deg");
        ring.appendChild(c);
        ooLater(() => c.classList.add("in"), 500 + i * 420);
      });
      n.appendChild(ring);
      n.appendChild(h("h1", { class: "oo-uname", text: OO.data.name || T("hi") }));
      n.appendChild(h("p", { class: "oo-signing", text: T("signing") }));
      ooLater(ooNext, 4600);
      return n;
    },
    theme() {
      const mk = (k, label) => {
        const c = h("button", { type: "button", class: "oo-theme " + k + (OO.data.theme === k ? " sel" : ""), onclick: () => {
          OO.data.theme = k;
          c.parentNode.querySelectorAll(".oo-theme").forEach((x) => x.classList.toggle("sel", x === c));
        } }, h("div", { class: "oo-tp" }, h("span"), h("span"), h("span")), h("b", { text: label }));
        return c;
      };
      OO.data.theme = OO.data.theme || "dark";
      const body = h("div", { class: "oo-themes" }, mk("light", T("tLight")), mk("dark", T("tDark")), mk("auto", T("tAuto")));
      return ooPage(T("themeT"), T("themeS"), body, ooBtn(T("cont"), ooNext), true);
    },
    location() {
      const ic = '<svg viewBox="0 0 80 80" width="84" height="84"><path d="M40 6c-14 0-24 10-24 24 0 18 24 44 24 44s24-26 24-44C64 16 54 6 40 6z" fill="#2f7cff"/><circle cx="40" cy="30" r="9" fill="#fff"/></svg>';
      const body = h("div", { class: "oo-center" }, h("div", { html: ic }), h("p", { class: "oo-par", text: T("locS") }));
      const on = () => {
        OO.data.loc = true;
        try {
          if (navigator.geolocation) navigator.geolocation.getCurrentPosition(() => {}, () => {}, { timeout: 2500 });
        } catch (_) {}
        ooNext();
      };
      return ooPage(T("locT"), "", body, [ooBtn(T("locOn"), on), h("button", { type: "button", class: "oo-link", text: T("locOff"), onclick: ooNext })], true);
    },
    welcome() {
      const n = h("div", { class: "oo-page oo-hello" }, ooWp());
      const wd = h("div", { class: "oo-word", style: "font-family:" + OO_FONT, text: T("welcome") });
      n.appendChild(wd);
      ooLater(() => wd.classList.add("in"), 250);
      n.appendChild(h("div", { class: "oo-hint", text: T("swipeHome") }));
      n.appendChild(h("div", { class: "oo-info", html: OO_INFO }));
      ooSwipeUp(n, ooFinish);
      return n;
    }
  };

  function ooJoin(w, row) {
    const done = () => {
      row.classList.add("sel");
      ooLater(ooNext, 700);
    };
    if (!w[1]) {
      ooPill(T("join") + "…");
      ooLater(() => {
        OO.el.querySelectorAll(".oo-pill").forEach((p) => p.remove());
        done();
      }, 800);
      return;
    }
    const inp = h("input", { type: "password", class: "oo-input", placeholder: T("pass"), enterkeyhint: "go" });
    const err = h("p", { class: "oo-err" });
    const sheet = h("div", { class: "oo-sheet" }, h("h3", { text: w[0] }), inp, err, h("div", { class: "oo-two" }, h("button", { type: "button", class: "oo-btn ghost", text: T("cancel"), onclick: () => sheet.remove() }), ooBtn(T("join"), () => go())));
    const go = () => {
      if (inp.value.length < 8) {
        err.textContent = T("wrongPass");
        return;
      }
      sheet.remove();
      ooPill(T("join") + "…");
      ooLater(() => {
        OO.el.querySelectorAll(".oo-pill").forEach((p) => p.remove());
        done();
      }, 1100);
    };
    inp.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") go();
    });
    OO.el.appendChild(sheet);
    setTimeout(() => inp.focus(), 150);
  }

  function ooFinish() {
    ooClear();
    const d = OO.data;
    P.setupDone = true;
    P.lang = d.lang;
    P.region = d.region;
    P.gender = d.gender;
    P.uiSize = d.size;
    P.pinLen = d.pin ? 6 : 0;
    P.accountName = d.name;
    P.accountEmail = d.email;
    P.locOn = Boolean(d.loc);
    if (d.name) P.deviceName = d.name + (OO_STR[d.lang] ? OO_STR[d.lang].devSuffix : "'s iPhone") || P.deviceName;
    if (d.name && d.lang === "es") P.deviceName = "iPhone de " + d.name;
    const th = d.theme || "dark";
    P.settingsLight = th === "light" || (th === "auto" && new Date().getHours() >= 7 && new Date().getHours() < 19);
    B.savePrefs();
    B.applyPrefs();
    document.documentElement.classList.toggle("ui-big", d.size === "big");
    document.documentElement.classList.toggle("ui-mid", d.size === "mid");
    OO.el.classList.add("leaving");
    B.exitToIosHomeScreen();
    setTimeout(() => {
      OO.el.remove();
      OO.el = null;
    }, 700);
  }

  function ooInit() {
    if (P.setupDone) {
      document.documentElement.classList.toggle("ui-big", P.uiSize === "big");
      document.documentElement.classList.toggle("ui-mid", P.uiSize === "mid");
      return;
    }
    OO.el = h("div", { class: "oobe", id: "oobe" });
    OO.stage = h("div", { class: "oo-stage" });
    OO.el.appendChild(OO.stage);
    $("iphoneScreen").appendChild(OO.el);
    ooDetectRegion();
    ooGo("logo");
  }
  const KB = { el: null, target: null, shift: false, lock: false, page: "alpha", cat: 0, hideT: null, rep: null, built: false };
  const KB_CATS = [
    ["😀", "😀😃😄😁😆😅😂🤣🥲☺️😊😇🙂🙃😉😌😍🥰😘😗😙😚😋😛😝😜🤪🤨🧐🤓😎🥸🤩🥳😏😒😞😔😟😕🙁☹️😣😖😫😩🥺😢😭😤😠😡🤬🤯😳🥵🥶😱😨😰😥😓🤗🤔🫣🤭🤫🤥😶😐😑😬🙄😯😦😧😮😲🥱😴🤤😪😵🤐🥴🤢🤮🤧😷🤒🤕🤑🤠😈👿👹👺🤡💩👻💀☠️👽👾🤖🎃"],
    ["👋", "👋🤚🖐️✋🖖👌🤌🤏✌️🤞🤟🤘🤙👈👉👆👇☝️👍👎✊👊🤛🤜👏🙌👐🤲🤝🙏✍️💅🤳💪🦾🦵🦶👂👃🧠👀👁️👅👄💋❤️🧡💛💚💙💜🖤🤍🤎💔❣️💕💞💓💗💖💘💝"],
    ["🐶", "🐶🐱🐭🐹🐰🦊🐻🐼🐨🐯🦁🐮🐷🐸🐵🙈🙉🙊🐔🐧🐦🐤🦆🦅🦉🦇🐺🐗🐴🦄🐝🐛🦋🐌🐞🐜🐢🐍🦎🐙🦑🦀🐠🐟🐬🐳🐋🦈🐊🐅🐆🦓🐘🦒🐪🐑🐐🐕🐈🌵🎄🌲🌳🌴🌱🌿🍀🍁🍂🌸🌹🌺🌻🌼🌷"],
    ["🍎", "🍎🍐🍊🍋🍌🍉🍇🍓🫐🍒🍑🥭🍍🥥🥝🍅🥑🥦🥕🌽🌶️🥔🍞🥐🧀🍳🥞🥓🍔🍟🍕🌭🥪🌮🌯🍝🍜🍣🍤🍙🍚🍦🍩🍪🎂🍰🍫🍬🍭☕🍵🥤🍺🍷🍸🍹"],
    ["⚽", "⚽🏀🏈⚾🎾🏐🏉🎱🏓🏸🥊🥋⛳🎣🎿🏂🏋️🚴🏆🥇🥈🥉🎮🎲🎯🎸🎹🥁🎷🎺🎬🎤🎧🎨🎭"],
    ["🚗", "🚗🚕🚙🚌🏎️🚓🚑🚒🚚🚲🛵🏍️✈️🚀🛸🚁⛵🚢🚂🏠🏢🏰🗼🗽⛰️🌋🏝️🏖️🌅🌃🌉🌈☀️🌙⭐🌟⚡🔥💧🌊❄️☔"],
    ["💡", "⌚📱💻⌨️🖥️🖨️📷📹📺📻⏰💡🔋🔌💰💳💎🔧🔨⚙️🔒🔑🛒🎁🎈🎉🎊📦✉️📧📅📌📎✂️📝📚🔍🔔"],
    ["❤️", "✅❌⭕❗❓💯🔴🟠🟡🟢🔵🟣⚫⚪➕➖➗✖️♻️✔️☑️⚠️🚫🔞💤🆗🆕🆒🔝➡️⬅️⬆️⬇️↩️🔄▶️⏸️🎵🎶"]
  ];

  function kbSplit(str) {
    if (typeof Intl !== "undefined" && Intl.Segmenter) return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(str), (x) => x.segment);
    return str.match(/\p{Extended_Pictographic}(?:\uFE0F)?/gu) || [];
  }

  function kbTextTarget(el) {
    if (!el || !el.closest || !el.closest("#iphoneScreen") || el.closest(".kb")) return false;
    if (el.isContentEditable) return true;
    if (el.tagName === "TEXTAREA") return !el.readOnly && !el.disabled;
    if (el.tagName !== "INPUT") return false;
    const t = (el.type || "text").toLowerCase();
    if (["checkbox", "radio", "range", "file", "button", "submit", "reset", "color", "date", "time", "datetime-local", "image", "hidden"].includes(t)) return false;
    return !el.readOnly && !el.disabled;
  }

  function kbKind(el) {
    const t = (el.type || "text").toLowerCase();
    if (t === "tel" || t === "number") return "num";
    if (t === "email") return "email";
    if (t === "url") return "url";
    if (t === "search") return "search";
    if (t === "password") return "pass";
    return "text";
  }

  function kbValue(el) {
    return el.isContentEditable ? el.textContent : el.value;
  }

  function kbInsert(ch) {
    const el = KB.target;
    if (!el) return;
    if (el.isContentEditable) {
      document.execCommand("insertText", false, ch);
      return;
    }
    const max = el.maxLength > -1 ? el.maxLength : Infinity;
    let s = null;
    let e = null;
    try {
      s = el.selectionStart;
      e = el.selectionEnd;
    } catch (_) {}
    const len = el.value.length;
    if (s === null || s === undefined) {
      if (len + ch.length > max) return;
      el.value += ch;
    } else {
      if (len - (e - s) + ch.length > max) return;
      el.setRangeText(ch, s, e, "end");
    }
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function kbDelete() {
    const el = KB.target;
    if (!el) return;
    if (el.isContentEditable) {
      document.execCommand("delete");
      return;
    }
    let s = null;
    let e = null;
    try {
      s = el.selectionStart;
      e = el.selectionEnd;
    } catch (_) {}
    if (s === null || s === undefined) {
      el.value = Array.from(el.value).slice(0, -1).join("");
    } else if (s !== e) {
      el.setRangeText("", s, e, "end");
    } else if (s > 0) {
      const prev = el.value.charCodeAt(s - 1);
      const n = prev >= 0xdc00 && prev <= 0xdfff ? 2 : 1;
      el.setRangeText("", s - n, s, "end");
    } else return;
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function kbReturn() {
    const el = KB.target;
    if (!el) return;
    const ev = (type) => new KeyboardEvent(type, { key: "Enter", code: "Enter", keyCode: 13, which: 13, bubbles: true, cancelable: true });
    const down = ev("keydown");
    const ok = el.dispatchEvent(down);
    el.dispatchEvent(ev("keypress"));
    el.dispatchEvent(ev("keyup"));
    if (el.tagName === "TEXTAREA" || el.isContentEditable) {
      if (ok) {
        if (el.isContentEditable) document.execCommand("insertParagraph");
        else kbInsert("\n");
      }
    } else if (ok && el.getAttribute("enterkeyhint") !== "next") {
      el.blur();
    } else if (ok) {
      const all = Array.from(el.closest("#iphoneScreen").querySelectorAll("input,textarea")).filter(kbTextTarget);
      const nx = all[all.indexOf(el) + 1];
      if (nx) nx.focus();
    }
  }

  function kbAutoShift() {
    const el = KB.target;
    if (!el || KB.lock) return;
    const k = kbKind(el);
    if (k !== "text" && k !== "search") {
      KB.shift = false;
    } else if (el.getAttribute("autocapitalize") === "off") KB.shift = false;
    else {
      let before = "";
      try {
        before = kbValue(el).slice(0, el.selectionStart === null || el.selectionStart === undefined ? undefined : el.selectionStart);
      } catch (_) {
        before = kbValue(el);
      }
      KB.shift = before.length === 0 || /[.!?]\s+$/.test(before) || /\n$/.test(before);
    }
    kbPaint();
  }

  function kbPress(key, node) {
    B.haptic(4);
    B.playTones([2600], 0.01, 0.03);
    if (key === "shift") {
      const now = Date.now();
      if (KB.lastShift && now - KB.lastShift < 320) {
        KB.lock = true;
        KB.shift = true;
      } else {
        KB.lock = false;
        KB.shift = !KB.shift;
      }
      KB.lastShift = now;
      kbPaint();
      return;
    }
    if (key === "del") {
      kbDelete();
      kbAutoShift();
      return;
    }
    if (key === "ret") {
      kbReturn();
      kbAutoShift();
      return;
    }
    if (key === "cat") {
      KB.cat = Number(node.dataset.to);
      kbRender();
      return;
    }
    if (key === "page") {
      KB.page = node.dataset.to;
      kbRender();
      return;
    }
    if (key === "mic") {
      B.showHud("clock", "Dictado no disponible", "#8e8e93");
      return;
    }
    if (key === "globe") {
      B.showHud("clock", "Teclado: Español", "#0a84ff");
      return;
    }
    let ch = node.dataset.ch;
    if (key === "space") ch = " ";
    if (!ch) return;
    if (KB.page === "alpha" && KB.shift && ch.length === 1) ch = ch.toUpperCase();
    kbInsert(ch);
    if (KB.page === "alpha" && KB.shift && !KB.lock) KB.shift = false;
    if (key === "space") {
      const el = KB.target;
      if (el && !el.isContentEditable && /\.\s$/.test(el.value || "")) KB.shift = true;
    }
    kbAutoShift();
  }

  function kbKey(label, key, cls, extra) {
    const b = h("button", { type: "button", class: "kb-key" + (cls ? " " + cls : ""), tabindex: "-1", "aria-label": key === "ch" ? label : key, html: extra && extra.html ? extra.html : null, text: extra && extra.html ? null : label });
    if (key === "ch") b.dataset.ch = label;
    if (extra && extra.to) b.dataset.to = extra.to;
    b.dataset.k = key;
    const down = (e) => {
      e.preventDefault();
      if (key === "ch" && cls !== "sym") b.classList.add("pop");
      b.classList.add("on");
      kbPress(key, b);
      if (key === "del") {
        clearTimeout(KB.rep);
        KB.rep = setTimeout(function loop() {
          kbDelete();
          KB.rep = setTimeout(loop, 60);
        }, 420);
      }
    };
    const up = () => {
      b.classList.remove("pop", "on");
      if (key === "del") clearTimeout(KB.rep);
    };
    b.addEventListener("pointerdown", down);
    b.addEventListener("pointerup", up);
    b.addEventListener("pointerleave", up);
    b.addEventListener("pointercancel", up);
    b.addEventListener("mousedown", (e) => e.preventDefault());
    return b;
  }

  function kbRow(chars, cls) {
    return h("div", { class: "kb-row" + (cls ? " " + cls : "") }, chars.split("").map((c) => kbKey(c, "ch", KB.page === "alpha" ? "" : "sym")));
  }

  function kbRender() {
    const body = KB.el.querySelector(".kb-body");
    body.innerHTML = "";
    const el = KB.target;
    const kind = el ? kbKind(el) : "text";
    const SH = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3.5l8 8.5h-4.8v7.5H8.8V12H4z"/></svg>';
    const DEL = '<svg width="24" height="18" viewBox="0 0 26 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M8 1.5h14.5a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H8L1.5 10z"/><path d="M13 7l7 6M20 7l-7 6" stroke-linecap="round"/></svg>';
    body.classList.toggle("emoji", KB.page === "emoji");
    if (KB.page === "emoji") {
      body.appendChild(h("div", { class: "kb-emoji" }, kbSplit(KB_CATS[KB.cat][1]).map((e) => kbKey(e, "ch", "emo"))));
      body.appendChild(h("div", { class: "kb-cats" }, KB_CATS.map((c, i) => kbKey(c[0], "cat", "cat" + (i === KB.cat ? " act" : ""), { to: String(i) }))));
      body.appendChild(h("div", { class: "kb-row kb-bottom" }, kbKey("ABC", "page", "wide dark", { to: "alpha" }), kbKey("", "space", "space", { html: '<span class="kb-lang">ES</span>' }), kbKey("", "del", "wide dark", { html: DEL })));
      return;
    }
    if (kind === "num") {
      const pad = h("div", { class: "kb-pad" });
      ["1", "2", "3", "4", "5", "6", "7", "8", "9", "+", "0", "."].forEach((c) => pad.appendChild(kbKey(c, "ch", "num")));
      body.appendChild(pad);
      body.appendChild(h("div", { class: "kb-row kb-bottom" }, kbKey("", "del", "wide dark", { html: DEL }), kbKey("Listo", "ret", "wide accent")));
      return;
    }
    if (KB.page === "alpha") {
      body.appendChild(kbRow("qwertyuiop"));
      body.appendChild(kbRow("asdfghjkl", "pad"));
      body.appendChild(h("div", { class: "kb-row" }, kbKey("", "shift", "wide dark" + (KB.shift ? " active" : "") + (KB.lock ? " lock" : ""), { html: SH }), h("div", { class: "kb-mid" }, "zxcvbnm".split("").map((c) => kbKey(c, "ch", ""))), kbKey("", "del", "wide dark", { html: DEL })));
    } else if (KB.page === "num") {
      body.appendChild(kbRow("1234567890"));
      body.appendChild(kbRow("-/:;()$&@\"", "pad2"));
      body.appendChild(h("div", { class: "kb-row" }, kbKey("#+=", "page", "wide dark", { to: "sym" }), h("div", { class: "kb-mid" }, ".,?!'".split("").map((c) => kbKey(c, "ch", "sym"))), kbKey("", "del", "wide dark", { html: DEL })));
    } else {
      body.appendChild(kbRow("[]{}#%^*+="));
      body.appendChild(kbRow("_\\|~<>€£¥•", "pad2"));
      body.appendChild(h("div", { class: "kb-row" }, kbKey("123", "page", "wide dark", { to: "num" }), h("div", { class: "kb-mid" }, ".,?!'".split("").map((c) => kbKey(c, "ch", "sym"))), kbKey("", "del", "wide dark", { html: DEL })));
    }
    const hint = el ? el.getAttribute("enterkeyhint") : "";
    const retLabel = kind === "search" ? "Buscar" : hint === "send" ? "Enviar" : hint === "next" ? "Siguiente" : hint === "go" || kind === "url" ? "Ir" : el && el.tagName === "TEXTAREA" ? "return" : "Listo";
    const bottom = [kbKey(KB.page === "alpha" ? "123" : "ABC", "page", "wide dark", { to: KB.page === "alpha" ? "num" : "alpha" }), kbKey("", "page", "dark emo-btn", { html: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9.2"/><circle cx="9" cy="10" r=".7" fill="currentColor"/><circle cx="15" cy="10" r=".7" fill="currentColor"/><path d="M8 14.2c1 1.6 2.4 2.3 4 2.3s3-.7 4-2.3"/></svg>', to: "emoji" })];
    bottom[1].dataset.to = "emoji";
    const space = kbKey("", "space", "space", { html: '<span class="kb-lang">ES</span>' });
    bottom.push(space);
    if (kind === "email") {
      bottom.push(kbKey("@", "ch", "dark"), kbKey(".", "ch", "dark"));
    } else if (kind === "url") {
      bottom.push(kbKey(".", "ch", "dark"), kbKey("/", "ch", "dark"));
    } else {
      bottom.push(kbKey(retLabel, "ret", "wide " + (retLabel === "return" ? "dark" : "accent")));
    }
    body.appendChild(h("div", { class: "kb-row kb-bottom" }, bottom));
  }

  function kbPaint() {
    if (!KB.el) return;
    const up = KB.page === "alpha" && (KB.shift || KB.lock);
    KB.el.classList.toggle("caps", up);
    const sh = KB.el.querySelector('[data-k="shift"]');
    if (sh) {
      sh.classList.toggle("active", KB.shift);
      sh.classList.toggle("lock", KB.lock);
    }
  }

  function kbBuild() {
    if (KB.built) return;
    KB.built = true;
    const globe = h("button", { type: "button", class: "kb-ft", tabindex: "-1", "aria-label": "Teclado", html: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9.2"/><ellipse cx="12" cy="12" rx="4" ry="9.2"/><path d="M3 12h18"/></svg>' });
    const mic = h("button", { type: "button", class: "kb-ft", tabindex: "-1", "aria-label": "Dictado", html: '<svg width="22" height="26" viewBox="0 0 16 22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="5" y="1" width="6" height="12" rx="3"/><path d="M2 10.5a6 6 0 0 0 12 0M8 16.5V20"/></svg>' });
    [globe, mic].forEach((b, i) => {
      b.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        kbPress(i ? "mic" : "globe", b);
      });
      b.addEventListener("mousedown", (e) => e.preventDefault());
    });
    KB.el = h("div", { class: "kb" }, h("div", { class: "kb-body" }), h("div", { class: "kb-foot" }, globe, mic));
    KB.el.addEventListener("pointerdown", (e) => e.preventDefault());
    $("iphoneScreen").appendChild(KB.el);
  }

  function kbShow(el) {
    clearTimeout(KB.hideT);
    kbBuild();
    const kind = kbKind(el);
    const changed = KB.target !== el;
    KB.target = el;
    if (changed) KB.page = "alpha";
    KB.el.classList.toggle("light", Boolean(el.closest(".light, .ap-force-light")));
    kbRender();
    kbAutoShift();
    const scr = $("iphoneScreen");
    const h0 = kind === "num" ? 238 : 292;
    scr.style.setProperty("--kb-h", h0 + "px");
    scr.classList.add("kb-open");
    KB.el.classList.add("open");
    setTimeout(() => {
      try {
        el.scrollIntoView({ block: "nearest", behavior: "smooth" });
      } catch (_) {}
    }, 260);
  }

  function kbHide() {
    clearTimeout(KB.rep);
    if (!KB.el) return;
    KB.el.classList.remove("open");
    $("iphoneScreen").classList.remove("kb-open");
    KB.target = null;
  }

  function kbInit() {
    document.addEventListener(
      "pointerdown",
      (e) => {
        const t = e.target;
        if (kbTextTarget(t)) t.setAttribute("inputmode", "none");
      },
      true
    );
    document.addEventListener(
      "pointerdown",
      (e) => {
        const t = e.target;
        const a = document.activeElement;
        if (KB.target && a === KB.target && !kbTextTarget(t) && !(t.closest && t.closest(".kb"))) a.blur();
      },
      true
    );
    document.addEventListener(
      "focusin",
      (e) => {
        const t = e.target;
        if (kbTextTarget(t)) {
          t.setAttribute("inputmode", "none");
          kbShow(t);
        } else if (!(t.closest && t.closest(".kb"))) {
          clearTimeout(KB.hideT);
          KB.hideT = setTimeout(kbHide, 60);
        }
      },
      true
    );
    document.addEventListener(
      "focusout",
      () => {
        clearTimeout(KB.hideT);
        KB.hideT = setTimeout(() => {
          const a = document.activeElement;
          if (!kbTextTarget(a)) kbHide();
        }, 140);
      },
      true
    );
    const mo = new MutationObserver((list) => {
      list.forEach((m) =>
        m.addedNodes.forEach((n) => {
          if (n.nodeType !== 1) return;
          const fields = n.matches && n.matches("input,textarea") ? [n] : n.querySelectorAll ? Array.from(n.querySelectorAll("input,textarea")) : [];
          fields.forEach((f) => {
            if (kbTextTarget(f)) f.setAttribute("inputmode", "none");
          });
        })
      );
    });
    mo.observe($("iphoneScreen"), { childList: true, subtree: true });
    document.querySelectorAll("#iphoneScreen input, #iphoneScreen textarea").forEach((f) => {
      if (kbTextTarget(f)) f.setAttribute("inputmode", "none");
    });
    B.setHooks({ keyboardHide: kbHide });
  }
  const SWI = { el: null, list: [], open: false, scroller: null };
  const SWI_NAMES = { savetikito: "SaveTikiTo", settings: "Ajustes" };

  function swiMeta(name) {
    const src = document.querySelector('#iosHomeScreen [data-app="' + name + '"] .ios-icon');
    const lab = document.querySelector('#iosHomeScreen [data-app="' + name + '"] .ios-app-label');
    return { src, label: SWI_NAMES[name] || (lab ? lab.textContent : name) };
  }

  function swiTrack(name) {
    SWI.list = SWI.list.filter((n) => n !== name);
    SWI.list.unshift(name);
  }

  function swiCurrent() {
    if (B.currentUtil()) return B.currentUtil();
    if (!ST.isHomeScreenOpen) return "savetikito";
    return null;
  }

  function swiCard(name) {
    const m = swiMeta(name);
    const card = h("div", { class: "swi-card", dataset: { app: name } });
    const head = h("div", { class: "swi-head" });
    if (m.src) {
      const ic = m.src.cloneNode(true);
      ic.classList.add("swi-ic");
      head.appendChild(ic);
    }
    head.appendChild(h("span", { class: "swi-name", text: m.label }));
    const view = h("div", { class: "swi-view" });
    if (m.src) {
      const bg = getComputedStyle(m.src).backgroundImage;
      const bc = getComputedStyle(m.src).backgroundColor;
      view.style.background = bg && bg !== "none" ? bg : bc;
      const big = m.src.cloneNode(true);
      big.classList.add("swi-big");
      view.appendChild(big);
    }
    view.appendChild(h("span", { class: "swi-title", text: m.label }));
    const wrap = h("div", { class: "swi-wrap" }, head, view);
    card.appendChild(wrap);
    let sy = null;
    let sx = 0;
    let dy = 0;
    let moved = false;
    wrap.addEventListener("pointerdown", (e) => {
      sy = e.clientY;
      sx = e.clientX;
      dy = 0;
      moved = false;
      wrap.style.transition = "none";
    });
    wrap.addEventListener("pointermove", (e) => {
      if (sy === null) return;
      const ddy = e.clientY - sy;
      const ddx = e.clientX - sx;
      if (!moved && Math.abs(ddy) > 10 && Math.abs(ddy) > Math.abs(ddx)) {
        moved = true;
        try {
          wrap.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
      if (moved) {
        dy = Math.min(0, ddy);
        wrap.style.transform = "translateY(" + dy + "px)";
        wrap.style.opacity = String(Math.max(0.3, 1 + dy / 420));
      }
    });
    const end = () => {
      if (sy === null) return;
      sy = null;
      wrap.style.transition = "";
      if (moved && dy < -90) {
        wrap.style.transform = "translateY(-110%)";
        wrap.style.opacity = "0";
        setTimeout(() => swiRemove(name, card), 240);
      } else {
        wrap.style.transform = "";
        wrap.style.opacity = "";
      }
    };
    wrap.addEventListener("pointerup", end);
    wrap.addEventListener("pointercancel", end);
    wrap.addEventListener("click", () => {
      if (moved) {
        moved = false;
        return;
      }
      swiPick(name, card);
    });
    return card;
  }

  function swiRemove(name, card) {
    SWI.list = SWI.list.filter((n) => n !== name);
    card.remove();
    if (swiCurrent() === name) swiCloseCurrent(name);
    if (!SWI.list.length) swiClose();
  }

  function swiCloseCurrent(name) {
    if (name === "savetikito") {
      B.exitToIosHomeScreen();
    } else {
      B.closeUtilApp();
      B.exitToIosHomeScreen();
    }
  }

  function swiPick(name, card) {
    const cur = swiCurrent();
    swiClose();
    if (cur === name) return;
    setTimeout(() => {
      if (name === "savetikito") {
        if (B.currentUtil()) B.closeUtilApp();
        B.openSaveTikiToFromHome();
      } else {
        B.openUtilApp(name, card.querySelector(".swi-view"));
      }
    }, 120);
  }

  function swiBuild() {
    if (SWI.el) return;
    SWI.scroller = h("div", { class: "swi-scroll" });
    SWI.el = h("div", { class: "swi", "aria-hidden": "true" }, SWI.scroller, h("div", { class: "swi-empty", text: "Sin apps abiertas" }));
    SWI.el.addEventListener("click", (e) => {
      if (e.target === SWI.el || e.target === SWI.scroller || e.target.classList.contains("swi-card") || e.target.classList.contains("swi-empty")) swiClose();
    });
    $("iphoneScreen").appendChild(SWI.el);
  }

  function swiOpen() {
    if (SWI.open) return;
    swiBuild();
    const cur = swiCurrent();
    if (cur) swiTrack(cur);
    SWI.scroller.innerHTML = "";
    SWI.list.forEach((n) => SWI.scroller.appendChild(swiCard(n)));
    SWI.el.classList.toggle("none", !SWI.list.length);
    SWI.open = true;
    B.haptic(10);
    SWI.el.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => SWI.el.classList.add("show"));
    SWI.scroller.scrollLeft = 0;
  }

  function swiClose() {
    if (!SWI.open) return;
    SWI.open = false;
    SWI.el.classList.remove("show");
    SWI.el.setAttribute("aria-hidden", "true");
  }

  function swiInit() {
    B.setHooks({
      opened: swiTrack,
      switcher: swiOpen,
      home: () => {
        if (SWI.open) {
          swiClose();
          return true;
        }
        return false;
      }
    });
  }

  const SF_START_FAVS = [
    { title: "Wikipedia", url: "https://es.wikipedia.org/wiki/Wikipedia:Portada" },
    { title: "Hacker News", url: "https://news.ycombinator.com/" },
    { title: "MDN", url: "https://developer.mozilla.org/es/" },
    { title: "OpenStreetMap", url: "https://www.openstreetmap.org/about" },
    { title: "Gutenberg", url: "https://www.gutenberg.org/" },
    { title: "Example", url: "https://example.com/" }
  ];
  let sfFavs = store.get("sfFavs", SF_START_FAVS);
  let sfHistory = store.get("sfHistory", []);
  const sfCache = new Map();

  const hostOf = (u) => {
    try {
      return new URL(u).hostname.replace(/^www\./, "");
    } catch (_) {
      return u;
    }
  };
  const safeUrl = (u) => {
    try {
      const x = new URL(u);
      return x.protocol === "http:" || x.protocol === "https:" ? x.href : null;
    } catch (_) {
      return null;
    }
  };
  const htmlText = (s) => new DOMParser().parseFromString(String(s || ""), "text/html").body.textContent || "";

  function mdInline(text, onLink) {
    const out = [];
    const re = /(!\[([^\]]*)\]\(((?:[^()\s]|\([^()\s]*\))+)(?:\s+"[^"]*")?\))|(\[((?:[^[\]]|!\[[^\]]*\]\([^)]*\))*)\]\(((?:[^()\s]|\([^()\s]*\))+)(?:\s+"[^"]*")?\))|(`([^`]+)`)|(\*\*([^*]+)\*\*|__([^_]+)__)|(\*([^*\s][^*]*?)\*|\b_([^_\s][^_]*?)_\b)|(<(https?:\/\/[^\s>]+)>)/g;
    let last = 0;
    let m;
    while ((m = re.exec(text))) {
      if (m.index > last) out.push(document.createTextNode(text.slice(last, m.index)));
      if (m[1]) {
        const src = safeUrl(m[3]);
        if (src) out.push(h("img", { class: "sf-img", src, alt: m[2].replace(/^Image \d+:?\s*/, ""), loading: "lazy", referrerpolicy: "no-referrer", onerror: (e) => e.currentTarget.remove() }));
      } else if (m[4]) {
        const href = safeUrl(m[6]);
        const kids = mdInline(m[5], onLink);
        out.push(href ? h("a", { class: "sf-link", href, onclick: (e) => {
          e.preventDefault();
          onLink(href);
        } }, kids) : h("span", {}, kids));
      } else if (m[7]) out.push(h("code", { text: m[8] }));
      else if (m[9]) out.push(h("strong", {}, mdInline(m[10] || m[11], onLink)));
      else if (m[12]) out.push(h("em", {}, mdInline(m[13] || m[14], onLink)));
      else if (m[15]) {
        const href = safeUrl(m[16]);
        out.push(href ? h("a", { class: "sf-link", href, text: m[16], onclick: (e) => {
          e.preventDefault();
          onLink(href);
        } }) : document.createTextNode(m[0]));
      }
      last = re.lastIndex;
    }
    if (last < text.length) out.push(document.createTextNode(text.slice(last)));
    return out;
  }

  function mdRender(md, onLink) {
    const root = h("div", { class: "sf-md" });
    const lines = String(md || "").replace(/\r/g, "").split("\n");
    let i = 0;
    let para = [];
    const flush = () => {
      if (!para.length) return;
      root.appendChild(h("p", {}, mdInline(para.join(" "), onLink)));
      para = [];
    };
    const isTableSep = (l) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l);
    const cells = (l) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
    while (i < lines.length) {
      const line = lines[i];
      const t = line.trim();
      if (!t) {
        flush();
        i++;
        continue;
      }
      if (/^```/.test(t)) {
        flush();
        const buf = [];
        i++;
        while (i < lines.length && !/^```/.test(lines[i].trim())) buf.push(lines[i++]);
        i++;
        root.appendChild(h("pre", {}, h("code", { text: buf.join("\n") })));
        continue;
      }
      const hm = t.match(/^(#{1,6})\s+(.*?)\s*#*$/);
      if (hm) {
        flush();
        root.appendChild(h("h" + Math.min(6, hm[1].length + 1), {}, mdInline(hm[2], onLink)));
        i++;
        continue;
      }
      if (para.length && /^=+$/.test(t)) {
        const txt = para.join(" ");
        para = [];
        root.appendChild(h("h2", {}, mdInline(txt, onLink)));
        i++;
        continue;
      }
      if (para.length && /^-+$/.test(t)) {
        const txt = para.join(" ");
        para = [];
        root.appendChild(h("h3", {}, mdInline(txt, onLink)));
        i++;
        continue;
      }
      if (/^(\*\s*\*\s*\*|-\s*-\s*-|_\s*_\s*_)[\s*_-]*$/.test(t)) {
        flush();
        root.appendChild(h("hr"));
        i++;
        continue;
      }
      if (t.startsWith(">")) {
        flush();
        const buf = [];
        while (i < lines.length && lines[i].trim().startsWith(">")) buf.push(lines[i++].trim().replace(/^>\s?/, ""));
        root.appendChild(h("blockquote", {}, mdRender(buf.join("\n"), onLink).childNodes.length ? Array.from(mdRender(buf.join("\n"), onLink).childNodes) : null));
        continue;
      }
      if (t.includes("|") && i + 1 < lines.length && isTableSep(lines[i + 1])) {
        flush();
        const head = cells(t);
        i += 2;
        const body = [];
        while (i < lines.length && lines[i].includes("|") && lines[i].trim()) body.push(cells(lines[i++]));
        root.appendChild(h("div", { class: "sf-table-wrap" }, h("table", { class: "sf-table" }, h("thead", {}, h("tr", {}, head.map((c) => h("th", {}, mdInline(c, onLink))))), h("tbody", {}, body.map((r) => h("tr", {}, r.map((c) => h("td", {}, mdInline(c, onLink)))))))));
        continue;
      }
      const lm = line.match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
      if (lm) {
        flush();
        const ordered = /\d/.test(lm[2]);
        const list = h(ordered ? "ol" : "ul");
        while (i < lines.length) {
          const mm = lines[i].match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
          if (!mm) {
            if (lines[i].trim() && /^\s{2,}/.test(lines[i]) && list.lastChild) {
              list.lastChild.append(" ", ...mdInline(lines[i].trim(), onLink));
              i++;
              continue;
            }
            break;
          }
          const li = h("li", { class: mm[1].length >= 2 ? "sub" : "" }, mdInline(mm[3], onLink));
          list.appendChild(li);
          i++;
        }
        root.appendChild(list);
        continue;
      }
      para.push(t);
      i++;
    }
    flush();
    return root;
  }

  function parseReader(txt) {
    const s = String(txt || "");
    const title = (s.match(/^Title:\s*(.*)$/m) || [])[1] || "";
    const src = (s.match(/^URL Source:\s*(.*)$/m) || [])[1] || "";
    const idx = s.indexOf("Markdown Content:");
    const content = idx >= 0 ? s.slice(idx + 17).replace(/^\s*\n/, "") : s;
    const warn = (s.match(/^Warning:\s*(.*)$/m) || [])[1] || "";
    return { title: title.trim(), src: src.trim(), content, warn };
  }

  async function readerFetch(url) {
    if (sfCache.has(url)) return sfCache.get(url);
    const r = await fetchTimeout("https://r.jina.ai/" + url, 25000);
    if (!r.ok) throw new Error("http" + r.status);
    const data = parseReader(await r.text());
    sfCache.set(url, data);
    if (sfCache.size > 25) sfCache.delete(sfCache.keys().next().value);
    return data;
  }

  async function wikiSearch(q) {
    const r = await fetchTimeout(`https://es.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srlimit=8&format=json&origin=*`, 10000);
    const j = await r.json();
    return ((j.query && j.query.search) || []).map((x) => ({ title: x.title, url: "https://es.wikipedia.org/wiki/" + encodeURIComponent(x.title.replace(/ /g, "_")), snippet: htmlText(x.snippet) + "…", host: "es.wikipedia.org" }));
  }

  async function webSearch(q) {
    const data = await readerFetch("https://html.duckduckgo.com/html/?q=" + encodeURIComponent(q));
    const lines = data.content.split("\n");
    const out = [];
    const seen = new Set();
    for (let k = 0; k < lines.length && out.length < 10; k++) {
      const m = lines[k].match(/\[([^\]]{3,})\]\((https?:\/\/(?:html\.)?duckduckgo\.com\/l\/\?[^)\s]*uddg=([^&)\s]+)[^)\s]*)\)/);
      if (!m) continue;
      let url;
      try {
        url = decodeURIComponent(m[3]);
      } catch (_) {
        continue;
      }
      if (!safeUrl(url) || seen.has(url) || /duckduckgo\.com/.test(hostOf(url))) continue;
      const title = m[1].replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/[*_`#]/g, "").trim();
      if (!title || /^https?:\/\//.test(title) || title.length < 4) continue;
      let snippet = "";
      for (let j = k + 1; j < Math.min(lines.length, k + 6); j++) {
        const l = lines[j].trim();
        if (!l) continue;
        if (/uddg=/.test(l) && !/\]\(/.test(l.replace(/\[[^\]]*\]\([^)]*\)/g, ""))) {
          const inner = l.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*_`#]/g, "").trim();
          if (inner.length > 40) snippet = inner;
          if (inner.length > 40 || /^#+/.test(l)) break;
          continue;
        }
        snippet = l.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*_`#]/g, "").trim();
        break;
      }
      seen.add(url);
      out.push({ title, url, snippet: snippet.slice(0, 200), host: hostOf(url) });
    }
    return out;
  }

  function looksLikeUrl(s) {
    if (/^https?:\/\//i.test(s)) return true;
    if (/\s/.test(s)) return false;
    return /^[\w-]+(\.[\w-]+)+(:\d+)?(\/.*)?$/.test(s);
  }

  createApp("safari", {
    build(sec) {
      const content = h("div", { class: "sf-content" });
      const progress = h("i", { class: "sf-progress" });
      const pillText = h("span", { class: "sf-pill-text", text: "Buscar o ingresar sitio web" });
      const pillLock = h("span", { class: "sf-pill-lock hidden", html: svg("lock", 11) });
      const pill = h("button", { type: "button", class: "sf-pill", "aria-label": "Dirección", onclick: () => startEdit() }, pillLock, pillText, progress);
      const backBtn = gbtn("back", () => goBack(), { label: "Atrás" });
      const moreBtn = gbtn("more", () => menu(), { label: "Más" });
      const bar = h("div", { class: "sf-bar" }, backBtn, pill, moreBtn);
      const editInput = h("input", { class: "sf-edit-input", type: "url", inputmode: "url", autocomplete: "off", autocapitalize: "off", spellcheck: "false", placeholder: "Buscar o ingresar sitio web", enterkeyhint: "go" });
      const sugg = h("div", { class: "sf-sugg" });
      const editLayer = h("div", { class: "sf-edit" }, sugg, h("div", { class: "sf-edit-bar" }, h("label", { class: "sf-edit-field", html: svg("search", 15) }, editInput), h("button", { type: "button", class: "sf-edit-cancel", text: "Cancelar", onclick: () => endEdit() })));
      sec.append(content, bar, editLayer);

      const hist = [];
      let idx = -1;
      let loadSeq = 0;

      const cur = () => hist[idx] || { type: "start" };

      function setPill(entry, loading) {
        pill.classList.toggle("loading", Boolean(loading));
        if (entry.type === "page") {
          pillText.textContent = hostOf(entry.url);
          pillLock.classList.toggle("hidden", !/^https:/.test(entry.url));
        } else if (entry.type === "search") {
          pillText.textContent = entry.q;
          pillLock.classList.add("hidden");
        } else {
          pillText.textContent = "Buscar o ingresar sitio web";
          pillLock.classList.add("hidden");
        }
        backBtn.disabled = idx <= 0;
      }

      function navigate(entry) {
        hist.splice(idx + 1);
        hist.push(entry);
        idx = hist.length - 1;
        show();
      }

      function goBack() {
        if (idx <= 0) return;
        idx--;
        show();
      }

      function goFwd() {
        if (idx >= hist.length - 1) return;
        idx++;
        show();
      }

      function show() {
        const e = cur();
        content.scrollTop = 0;
        if (e.type === "page") loadPage(e);
        else if (e.type === "search") loadSearch(e);
        else renderStart();
      }

      function go(input) {
        const s = String(input || "").trim();
        if (!s) return;
        if (looksLikeUrl(s)) navigate({ type: "page", url: /^https?:\/\//i.test(s) ? s : "https://" + s });
        else navigate({ type: "search", q: s });
      }

      function openLink(url) {
        navigate({ type: "page", url });
      }

      function tile(f) {
        return h(
          "button",
          { type: "button", class: "sf-fav", onclick: () => openLink(f.url) },
          h("span", { class: "sf-fav-ic", style: `background:${colorFor(hostOf(f.url))}`, text: (f.title || hostOf(f.url)).charAt(0).toUpperCase() }),
          h("span", { class: "sf-fav-t", text: f.title || hostOf(f.url) })
        );
      }

      function renderStart() {
        setPill({ type: "start" }, false);
        content.innerHTML = "";
        const wrap = h("div", { class: "sf-start" });
        wrap.append(h("div", { class: "sf-sec-title", text: "Favoritos" }), h("div", { class: "sf-favs" }, sfFavs.map(tile)));
        const recent = sfHistory.slice(0, 8);
        if (recent.length) {
          wrap.append(
            h("div", { class: "sf-sec-title", text: "Visitados recientemente" }),
            h(
              "div",
              { class: "sf-recents" },
              recent.map((x) =>
                h(
                  "button",
                  { type: "button", class: "sf-recent", onclick: () => openLink(x.url) },
                  h("span", { class: "sf-recent-ic", style: `background:${colorFor(hostOf(x.url))}`, text: (x.title || hostOf(x.url)).charAt(0).toUpperCase() }),
                  h("span", { class: "sf-recent-main" }, h("span", { class: "sf-recent-t", text: x.title || hostOf(x.url) }), h("span", { class: "sf-recent-h", text: hostOf(x.url) }))
                )
              )
            )
          );
        }
        wrap.append(h("div", { class: "sf-privacy" }, h("span", { class: "sf-privacy-ic", html: svg("lock", 18) }), h("div", {}, h("div", { class: "sf-privacy-t", text: "Reporte de privacidad" }), h("div", { class: "sf-privacy-s", text: "Las páginas se abren en modo lectura, sin anuncios ni rastreadores." }))));
        content.appendChild(wrap);
      }

      function statusPage(icon, title, msg, retry) {
        content.innerHTML = "";
        content.appendChild(h("div", { class: "sf-status" }, h("span", { class: "sf-status-ic", html: svg(icon, 46) }), h("div", { class: "sf-status-t", text: title }), h("div", { class: "sf-status-m", text: msg }), retry ? h("button", { type: "button", class: "ap-btn", text: "Reintentar", onclick: retry }) : null));
      }

      function loadingPage(text) {
        content.innerHTML = "";
        content.appendChild(h("div", { class: "ap-loading sf-loading" }, h("span", { class: "st-spinner" }), h("span", { text })));
      }

      async function loadPage(e) {
        const my = ++loadSeq;
        setPill(e, true);
        if (!B.isNetworkAllowed()) {
          setPill(e, false);
          statusPage("globe", "No estás conectado a Internet", S.airplane ? "Safari no puede abrir la página porque el Modo avión está activado." : "Safari no puede abrir la página porque el iPhone no está conectado a Internet.", () => show());
          return;
        }
        loadingPage("Cargando " + hostOf(e.url) + "…");
        try {
          const data = await readerFetch(e.url);
          if (my !== loadSeq) return;
          setPill(e, false);
          const title = data.title || hostOf(e.url);
          e.title = title;
          sfHistory = [{ url: e.url, title, ts: Date.now() }].concat(sfHistory.filter((x) => x.url !== e.url)).slice(0, 60);
          store.set("sfHistory", sfHistory);
          content.innerHTML = "";
          const body = data.content.length > 90000 ? data.content.slice(0, 90000) + "\n\n…" : data.content;
          const art = h("article", { class: "sf-article" }, h("div", { class: "sf-art-host", text: hostOf(data.src || e.url) }), h("h1", { class: "sf-art-title", text: title }), data.warn && !data.content.trim() ? h("div", { class: "sf-warn", text: data.warn }) : null, mdRender(body, openLink), h("div", { class: "sf-art-foot" }, h("button", { type: "button", class: "ap-btn ghost", text: "Abrir página original", onclick: () => openExternal(e.url) })));
          content.appendChild(art);
        } catch (err) {
          if (my !== loadSeq) return;
          setPill(e, false);
          statusPage("globe", "Safari no puede abrir la página", B.isNetworkAllowed() ? "No se pudo cargar " + hostOf(e.url) + ". Revisa la dirección o inténtalo más tarde." : netErrorText(err), () => {
            sfCache.delete(e.url);
            show();
          });
        }
      }

      async function loadSearch(e) {
        const my = ++loadSeq;
        setPill(e, true);
        if (!B.isNetworkAllowed()) {
          setPill(e, false);
          statusPage("globe", "No estás conectado a Internet", S.airplane ? "Desactiva el Modo avión para buscar en la web." : "Conéctate a una red Wi‑Fi o activa los datos celulares.", () => show());
          return;
        }
        content.innerHTML = "";
        const head = h("div", { class: "sf-results-head" }, h("div", { class: "sf-results-q", text: e.q }), h("div", { class: "sf-results-s", text: "Resultados de la búsqueda" }));
        const webHost = h("div", {}, h("div", { class: "ap-loading" }, h("span", { class: "st-spinner" }), h("span", { text: "Buscando en la web…" })));
        const wikiHost = h("div");
        content.append(h("div", { class: "sf-results" }, head, webHost, wikiHost, h("button", { type: "button", class: "ap-btn ghost wide", text: "Buscar en otro navegador", onclick: () => openExternal("https://duckduckgo.com/?q=" + encodeURIComponent(e.q)) })));
        const card = (x) =>
          h(
            "button",
            { type: "button", class: "sf-result", onclick: () => openLink(x.url) },
            h("span", { class: "sf-result-host" }, h("span", { class: "sf-result-fav", style: `background:${colorFor(x.host)}`, text: x.host.charAt(0).toUpperCase() }), x.host),
            h("span", { class: "sf-result-t", text: x.title }),
            x.snippet ? h("span", { class: "sf-result-s", text: x.snippet }) : null
          );
        let gotAny = false;
        const wikiP = wikiSearch(e.q)
          .then((list) => {
            if (my !== loadSeq) return;
            if (list.length) {
              gotAny = true;
              wikiHost.append(h("div", { class: "sf-sec-title", text: "Wikipedia" }), h("div", { class: "sf-result-list" }, list.slice(0, 5).map(card)));
            }
          })
          .catch(() => {});
        const webP = webSearch(e.q)
          .then((list) => {
            if (my !== loadSeq) return;
            webHost.innerHTML = "";
            if (list.length) {
              gotAny = true;
              webHost.append(h("div", { class: "sf-sec-title", text: "Web" }), h("div", { class: "sf-result-list" }, list.map(card)));
            }
          })
          .catch(() => {
            if (my === loadSeq) webHost.innerHTML = "";
          });
        await Promise.all([wikiP, webP]);
        if (my !== loadSeq) return;
        setPill(e, false);
        if (!gotAny) {
          webHost.innerHTML = "";
          webHost.appendChild(h("div", { class: "sf-status small" }, h("div", { class: "sf-status-t", text: "Sin resultados" }), h("div", { class: "sf-status-m", text: "No se encontraron resultados para “" + e.q + "”." })));
        }
      }

      function renderSugg() {
        const q = editInput.value.trim().toLowerCase();
        sugg.innerHTML = "";
        if (!q) {
          sugg.append(h("div", { class: "sf-sec-title", text: "Favoritos" }), h("div", { class: "sf-favs compact" }, sfFavs.map((f) => {
            const t = tile(f);
            t.addEventListener("click", () => endEdit(true));
            return t;
          })));
          return;
        }
        const rows = [];
        rows.push(row({ lead: h("span", { class: "sf-sg-ic", html: svg("search", 16) }), title: editInput.value.trim(), sub: looksLikeUrl(q) ? "Ir al sitio" : "Buscar en la web", onClick: () => submit() }));
        const seen = new Set();
        sfFavs.concat(sfHistory).filter((x) => (x.title + " " + x.url).toLowerCase().includes(q)).forEach((x) => {
          if (seen.has(x.url) || rows.length > 7) return;
          seen.add(x.url);
          rows.push(row({ lead: h("span", { class: "sf-sg-ic", html: svg(sfFavs.includes(x) ? "star" : "clock", 16) }), title: x.title || hostOf(x.url), sub: hostOf(x.url), onClick: () => {
            endEdit(true);
            openLink(x.url);
          } }));
        });
        sugg.append(group(rows, "Sugerencias"));
      }

      function startEdit() {
        const e = cur();
        editInput.value = e.type === "page" ? e.url : e.type === "search" ? e.q : "";
        renderSugg();
        sec.classList.add("sf-editing");
        setTimeout(() => {
          editInput.focus();
          editInput.select();
        }, 60);
      }

      function endEdit(silent) {
        sec.classList.remove("sf-editing");
        editInput.blur();
        if (!silent) B.haptic(4);
      }

      function submit() {
        const v = editInput.value.trim();
        endEdit(true);
        if (v) go(v);
      }

      editInput.addEventListener("input", renderSugg);
      editInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          submit();
        } else if (e.key === "Escape") endEdit();
      });

      function menu() {
        const e = cur();
        const isPage = e.type === "page";
        const isFav = isPage && sfFavs.some((f) => f.url === e.url);
        const items = [];
        if (idx < hist.length - 1) items.push(row({ lead: sqIcon("fwd", "#0a84ff"), title: "Adelante", onClick: () => (s.close(), goFwd()) }));
        if (e.type !== "start") items.push(row({ lead: sqIcon("refresh", "#0a84ff"), title: "Volver a cargar", onClick: () => {
          s.close();
          if (isPage) sfCache.delete(e.url);
          show();
        } }));
        if (isPage) {
          items.push(row({ lead: sqIcon("share", "#0a84ff"), title: "Compartir", onClick: () => (s.close(), shareData({ title: e.title || hostOf(e.url), url: e.url }, e.url)) }));
          items.push(row({ lead: sqIcon("link", "#5e5ce6"), title: "Copiar enlace", onClick: () => (s.close(), copyText(e.url, "Enlace copiado")) }));
          items.push(
            row({
              lead: sqIcon(isFav ? "starFill" : "star", "#ff9f0a"),
              title: isFav ? "Quitar de Favoritos" : "Agregar a Favoritos",
              onClick: () => {
                s.close();
                if (isFav) sfFavs = sfFavs.filter((f) => f.url !== e.url);
                else sfFavs.push({ title: e.title || hostOf(e.url), url: e.url });
                store.set("sfFavs", sfFavs);
                B.showHud(isFav ? "star" : "starFill", isFav ? "Quitado de Favoritos" : "Agregado a Favoritos", "#ff9f0a");
              }
            })
          );
          items.push(row({ lead: sqIcon("globe", "#30d158"), title: "Abrir en el navegador", onClick: () => (s.close(), openExternal(e.url)) }));
        }
        items.push(row({ lead: sqIcon("home", "#8e8e93"), title: "Página de inicio", onClick: () => (s.close(), navigate({ type: "start" })) }));
        items.push(
          row({
            lead: sqIcon("trash", "#ff3b30"),
            title: "Borrar historial",
            cls: "destructive",
            onClick: () => {
              s.close();
              appAlert(sec, "¿Borrar historial?", "Se borrará el historial de navegación de este iPhone.", "Borrar", () => {
                sfHistory = [];
                store.set("sfHistory", sfHistory);
                sfCache.clear();
                if (cur().type === "start") renderStart();
                B.showHud("trash", "Historial borrado", "#ff453a");
              });
            }
          })
        );
        const s = openSheet(sec, { title: isPage ? e.title || hostOf(e.url) : "Safari", body: h("div", { class: "ap-form" }, h("div", { class: "ap-group" }, items)) });
      }

      API.safari = {
        go,
        openLink,
        start: () => {
          if (!hist.length) navigate({ type: "start" });
        }
      };
      navigate({ type: "start" });
    },
    open(arg) {
      if (arg && arg.query) API.safari.go(arg.query);
      else if (arg && arg.url) API.safari.openLink(arg.url);
      else API.safari.start();
    },
    close() {}
  });

  window.addEventListener(
    "keydown",
    (e) => {
      if (e.key !== "Escape") return;
      const stop = () => {
        e.preventDefault();
        e.stopImmediatePropagation();
      };
      const sp = $("spotlight");
      if (sp && sp.classList.contains("open") && spot) {
        stop();
        spot.close();
        return;
      }
      const ring = document.querySelector(".alarm-ring.open");
      if (ring) {
        stop();
        stopRinging();
        return;
      }
      const name = B.currentUtil();
      if (!name) return;
      const sec = $("app-" + name) || (name === "timer" ? $("app-clock") : null);
      if (!sec) return;
      const al = sec.querySelector(".ap-alert-scrim.open .ap-alert-btns button");
      if (al) {
        stop();
        al.click();
        return;
      }
      const sh = sec.querySelector(".ap-sheet-scrim.open .ap-sheet-head .ap-gbtn");
      if (sh) {
        stop();
        sh.click();
        return;
      }
      if (sec.classList.contains("sf-editing")) {
        stop();
        sec.querySelector(".sf-edit-cancel").click();
        return;
      }
      const full = sec.querySelector(".mu-full.open, .wx-list.open");
      if (full) {
        stop();
        full.classList.remove("open");
        return;
      }
      const pv = sec.querySelector(".tv-player.open .tv-player-top .ap-gbtn");
      if (pv) {
        stop();
        pv.click();
      }
    },
    true
  );

  function updateSettingsBadge() {
    setBadge("settings", B.swPending ? B.swPending() : 0);
  }

  function runTicks() {
    ticks.forEach((fn) => {
      try {
        fn();
      } catch (_) {}
    });
  }

  function initSettingsIcon() {
    [["settings", "https://i.ibb.co/qMqJKP84/IMG-6b442ac9-d081-4204-a0d6-f85dd5039daf.jpg"], ["appstore", "https://i.ibb.co/zhMxqQpS/IMG-bffc881e-ffef-4cae-87be-f0f3bdbdee67.webp"]].forEach((x) => {
      const im = new Image();
      im.onload = () => document.querySelectorAll(".icon-" + x[0]).forEach((e) => e.classList.add("has-img"));
      im.src = x[1];
    });
  }

  function initApps() {
    initSettingsIcon();
    kbInit();
    swiInit();
    ooInit();
    initHome();
    updatePhoneBadge();
    updateMessagesBadge();
    updateMailBadge();
    updateCalWidget();
    ticks.push(updateSettingsBadge);
    runTicks();
    setInterval(runTicks, 5000);
    refreshWeatherWidget();
    setInterval(refreshWeatherWidget, 30 * 60000);
    B.onPrefs(() => {
      updateSettingsBadge();
      updateCalWidget();
      if (API.clock && B.currentUtil() === "clock") API.clock.renderPane(API.clock.tab);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initApps);
  else initApps();
})();
