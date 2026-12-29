/* Farmacia Mar del Plata — interacciones (sin dependencias)
   - Tema día/noche (según el sol de Sevilla o el interruptor)
   - Escena "Triana de día y de noche" con deslizador de hora
   - Estantería de albarelos, filtros del blog, mapa bajo demanda, etc. */
(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CFG = window.FARMACIA || { festivos: [], lang: "es" };
  const EN = CFG.lang === "en";

  const toMin = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
  const OPEN = toMin(document.body.dataset.open || "09:00");
  const CLOSE = toMin(document.body.dataset.close || "22:00");
  const pad = (n) => String(n).padStart(2, "0");
  const fmt = (min) => `${Math.floor(min / 60) % 24}:${pad(min % 60)}`;
  const DAYS = EN ? ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] : ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const MONTHS = EN ? ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] : ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  /* Salida y puesta de sol aproximadas en Sevilla (hora local, minutos), por mes */
  const SUNRISE = [515, 495, 460, 480, 445, 425, 440, 465, 490, 515, 485, 505];
  const SUNSET = [1100, 1135, 1165, 1250, 1275, 1300, 1300, 1275, 1235, 1190, 1095, 1085];

  function nowMadrid() {
    const o = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false })
      .formatToParts(new Date()).reduce((a, p) => (a[p.type] = p.value, a), {});
    return { min: (Number(o.hour) % 24) * 60 + Number(o.minute), date: new Date(Date.UTC(+o.year, +o.month - 1, +o.day)) };
  }
  const isoDate = (d) => d.toISOString().slice(0, 10);
  const holidayOn = (d) => (CFG.festivos || []).find((f) => String(f.date).slice(0, 10) === isoDate(d));
  const holName = (h) => (EN ? h.name_en || h.name : h.name);
  const isOpenAt = (min) => min >= OPEN && min < CLOSE;
  const dur = (m) => { const h = Math.floor(m / 60), r = m % 60; return h ? `${h} h${r ? ` ${r} min` : ""}` : `${r} min`; };

  /* ---------- Tema día / noche ---------- */
  const setTheme = (t, remember = true) => {
    if (root.dataset.theme !== t) root.dataset.theme = t;
    const sw = $("[data-theme-toggle]");
    if (sw) sw.setAttribute("aria-checked", String(t === "night"));
    if (remember) try { sessionStorage.setItem("fmdp-theme", t); } catch (e) {}
  };

  /* ---------- Estado abierto / cerrado (cabecera) ---------- */
  function updateStatus() {
    const { min, date } = nowMadrid();
    const open = isOpenAt(min);
    const pill = $("[data-status-pill]");
    if (pill) {
      const L = pill.dataset;
      pill.classList.toggle("is-closed", !open);
      $("[data-status-short]", pill).innerHTML = open
        ? `${L.lOpen}<span class="s-extra"> · ${L.lUntil} ${fmt(CLOSE)}</span>`
        : `${L.lClosed}<span class="s-extra"> · ${L.lOpens} ${fmt(OPEN)}</span>`;
    }
    $$(".hours-table tr").forEach((tr) => tr.classList.toggle("is-today", Number(tr.dataset.day) === date.getUTCDay()));
  }

  /* ---------- Escena de Triana ---------- */
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(",")})`; };
  function skyAt(t, rise, set) {
    const N = ["#0A1226", "#1B2A4A"], D = ["#7FB9DA", "#D8ECF2"];
    const K = [
      [0, ...N], [rise - 60, ...N], [rise - 15, "#2B3A6B", "#E89A6B"], [rise + 30, "#8EC5DE", "#F6D9A6"], [rise + 120, ...D],
      [set - 120, ...D], [set - 25, "#E58B5A", "#F6C27A"], [set + 20, "#4A3A6B", "#C9705A"], [set + 60, ...N], [1440, ...N],
    ];
    for (let i = 0; i < K.length - 1; i++) {
      const [t0, a0, b0] = K[i], [t1, a1, b1] = K[i + 1];
      if (t >= t0 && t <= t1) { const k = t1 === t0 ? 0 : (t - t0) / (t1 - t0); return [mix(a0, a1, k), mix(b0, b1, k)]; }
    }
    return N;
  }
  function darkAt(t, rise, set) {
    const ramp = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));
    if (t < rise + 30) return 1 - ramp(t, rise - 40, rise + 30);
    return ramp(t, set - 10, set + 50);
  }

  function initScene() {
    const scene = $("[data-scene]"), range = $("[data-scene-range]");
    if (!scene || !range) return null;
    const hero = $("[data-hero]"), L = hero.dataset;
    const q = (s) => $(s, scene);
    const sky = [$("[data-sky-top]"), $("[data-sky-bot]")];
    const els = {
      stars: q("[data-stars]"), sun: q("[data-sun]"), moon: q("[data-moon]"), birds: q("[data-birds]"), tint: q("[data-tint]"),
      lights: q("[data-lights]"), lamp: q("[data-lamp]"), bulb: q("[data-lamp-bulb]"), shop: q("[data-shop-light]"), shutter: q("[data-shutter]"),
      cross: q("[data-cross]"), crossGlow: q("[data-cross-glow]"), cat: q("[data-cat]"), far: q("[data-far]"),
      bubble: q("[data-scene-bubble]"), time: q("[data-scene-time]"), verdict: q("[data-scene-verdict]"), extra: q("[data-scene-extra]"),
    };
    const { min: nowMin, date: today } = nowMadrid();
    const month = today.getUTCMonth(), rise = SUNRISE[month], set = SUNSET[month];

    // Días (hoy + 6)
    const daysWrap = $("[data-scene-days]"), verdictEl = $("[data-tour-verdict]");
    const days = [];
    let sel = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date(today); d.setUTCDate(d.getUTCDate() + i); days.push(d);
      const hol = holidayOn(d);
      const b = document.createElement("button");
      b.type = "button"; b.className = "chip" + (hol ? " is-holiday" : "");
      b.setAttribute("role", "radio"); b.setAttribute("aria-checked", String(i === 0));
      const name = i === 0 ? L.lToday : i === 1 ? L.lTomorrow : DAYS[d.getUTCDay()];
      b.innerHTML = `${name}<small>${hol ? holName(hol) : `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`}</small>`;
      b.addEventListener("click", () => { sel = i; $$("[role=radio]", daysWrap).forEach((x, j) => x.setAttribute("aria-checked", String(j === i))); render(true); });
      daysWrap.appendChild(b);
    }

    const toldos = [...scene.querySelectorAll("[data-toldo]")], walker = scene.querySelector("[data-walk]"), door = scene.querySelector("[data-door]"), rods = [...scene.querySelectorAll("[data-rod]")];
    let lastOpen = null, followTheme = true, wasBusy = null, walkT;
    let tourT = null, state = null; // tourT: hora que impone el recorrido 3D al hacer scroll
    function render(bump) {
      const t = tourT === null ? Number(range.value) : tourT;
      const [top, bot] = skyAt(t, rise, set);
      sky[0].setAttribute("stop-color", top); sky[1].setAttribute("stop-color", bot);
      const dark = darkAt(t, rise, set);
      const open = isOpenAt(t);
      els.stars.style.opacity = Math.max(0, dark * 1.2 - 0.2);
      els.birds.style.opacity = 1 - dark;
      els.tint.setAttribute("opacity", (dark * 0.58).toFixed(3));
      els.far.setAttribute("fill", mix("#9BB3BF", "#1E2C47", dark));
      [...els.lights.children].forEach((r) => (r.style.opacity = dark > 0.45 ? 1 : 0));
      els.lamp.style.opacity = dark > 0.45 ? 1 : 0;
      els.bulb.setAttribute("fill", dark > 0.45 ? "#FFE7A3" : "#F6E7B8");
      els.shop.style.opacity = open ? 0.25 + dark * 0.75 : 0;
      els.shutter.style.transform = open ? "scaleY(0)" : "scaleY(1)";
      els.cross.setAttribute("fill", open ? "#2BC160" : "#46564E");
      els.crossGlow.style.display = open ? "" : "none";
      els.cat.style.opacity = dark > 0.6 ? 1 : 0;
      // toldos: recogidos por la mañana; se echan hacia las 12:00, cuando aprieta el sol,
      // y se recogen hacia las 20:00 (primero el izquierdo, luego el derecho)
      const cl = (v) => Math.min(1, Math.max(0, v));
      const am = t < 960;
      const fold = [0, 20].map((o) => am ? 1 - cl((t - 705 - o) / 25) : cl((t - 1185 - o) / 25));
      toldos.forEach((g, i) => {
        g.style.transform = `scaleY(${1 - 0.82 * fold[i]})`;
        g.querySelector("text").style.opacity = 1 - fold[i];
      });
      const moving = (f) => f > 0 && f < 1;
      state = { t, rise, set, top, bot, dark, open, fold, busy: (t > 700 && t < 752) || (t > 1180 && t < 1230), rod: am ? t >= 730 : t >= 1210 };
      // la farmacéutica sale por la puerta, trabaja y vuelve a entrar
      const busy = (t > 700 && t < 752) || (t > 1180 && t < 1230);
      if (busy !== wasBusy) {
        const place = () => { walker.style.transform = busy ? "translateX(0px)" : "translateX(24px)"; walker.style.opacity = busy ? 1 : 0; };
        if (wasBusy === null || reduced) { walker.style.transition = "none"; place(); walker.getBoundingClientRect(); walker.style.transition = ""; }
        else {
          door.style.opacity = 1; walker.classList.add("is-walking"); place();
          clearTimeout(walkT); walkT = setTimeout(() => { door.style.opacity = 0; walker.classList.remove("is-walking"); }, 1700);
        }
        wasBusy = busy;
      }
      const rod = moving(fold[0]) ? "0" : moving(fold[1]) ? "1" : (am ? (t < 715 ? "0" : "1") : (fold[0] < 1 ? "0" : "1"));
      rods.forEach((r) => (r.style.opacity = r.dataset.rod === rod ? 1 : 0));
      // sol y luna
      if (t > rise - 20 && t < set + 20) {
        const p = (t - rise) / (set - rise);
        els.sun.setAttribute("transform", `translate(${100 + p * 1240} ${470 - Math.sin(Math.PI * Math.min(1, Math.max(0, p))) * 380})`);
        els.sun.style.opacity = 1;
      } else els.sun.style.opacity = 0;
      const nightLen = 1440 - set + rise;
      const np = ((t - set + 1440) % 1440) / nightLen;
      if (np >= 0 && np <= 1 && dark > 0.2) {
        els.moon.setAttribute("transform", `translate(${100 + np * 1240} ${440 - Math.sin(Math.PI * np) * 340})`);
        els.moon.style.opacity = dark;
      } else els.moon.style.opacity = 0;
      // burbuja
      const d = days[sel], hol = holidayOn(d);
      const dayName = sel === 0 ? L.lToday : sel === 1 ? L.lTomorrow : DAYS[d.getUTCDay()];
      els.time.textContent = `${dayName} · ${fmt(t)}`;
      els.verdict.textContent = open ? L.lOpen : L.lClosed;
      let extra;
      if (open) extra = (CLOSE - t <= 30 ? L.lHurry : L.lLeft).replace("{t}", dur(CLOSE - t));
      else extra = t < OPEN ? L.lOpens.replace("{t}", dur(OPEN - t)) : L.lAfter;
      if (hol) extra = L.lHoliday.replace("{n}", holName(hol)) + " " + extra;
      els.extra.textContent = extra;
      els.bubble.classList.toggle("is-closed", !open);
      if (verdictEl) { verdictEl.innerHTML = `${fmt(t)} · <b>${open ? L.lOpen : L.lClosed}</b>`; verdictEl.classList.toggle("is-closed", !open); verdictEl.title = extra; }
      range.classList.toggle("is-dark", dark > 0.5);
      range.setAttribute("aria-valuetext", `${fmt(t)} · ${open ? L.lOpen : L.lClosed}`);
      if ((bump || open !== lastOpen) && lastOpen !== null && !reduced) { els.bubble.classList.remove("bump"); void els.bubble.offsetWidth; els.bubble.classList.add("bump"); }
      lastOpen = open;
      if (followTheme) setTheme(dark > 0.5 ? "night" : "day", false);
    }

    let anim;
    function animateTo(target) {
      cancelAnimationFrame(anim);
      const from = Number(range.value), t0 = performance.now(), D = reduced ? 1 : 1100;
      const step = (now) => {
        const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
        range.value = Math.round(from + (target - from) * e); render();
        if (k < 1) anim = requestAnimationFrame(step);
      };
      anim = requestAnimationFrame(step);
    }
    range.addEventListener("input", () => { cancelAnimationFrame(anim); render(); try { sessionStorage.setItem("fmdp-theme", root.dataset.theme); } catch (e) {} });
    $("[data-scene-now]").addEventListener("click", () => { sel = 0; $$("[role=radio]", daysWrap).forEach((x, j) => x.setAttribute("aria-checked", String(j === 0))); animateTo(nowMin); });

    // Al cargar: si el visitante eligió un tema en otra página, respétalo; si no, la hora real.
    let stored = null; try { stored = sessionStorage.getItem("fmdp-theme"); } catch (e) {}
    const realDark = darkAt(nowMin, rise, set) > 0.5 ? "night" : "day";
    range.value = stored && stored !== realDark ? (stored === "night" ? 1290 : 780) : nowMin;
    render();
    return {
      onToggle: null,
      toggle() { const t = root.dataset.theme === "night" ? 780 : 1290; if (!(this.onToggle && this.onToggle(t))) animateTo(t); },
      get state() { return state; }, get base() { return Number(range.value); },
      setTour(t) { if (t !== tourT) { tourT = t; render(); } },
    };
  }

  function initThemeSwitch(scene) {
    const sw = $("[data-theme-toggle]");
    if (!sw) return;
    sw.setAttribute("aria-checked", String(root.dataset.theme === "night"));
    sw.addEventListener("click", () => {
      if (scene) { scene.toggle(); try { sessionStorage.setItem("fmdp-theme", root.dataset.theme === "night" ? "day" : "night"); } catch (e) {} }
      else setTheme(root.dataset.theme === "night" ? "day" : "night");
    });
  }

  /* ---------- Estantería de albarelos ---------- */
  function initShelf() {
    const shelf = $("[data-shelf]");
    if (!shelf) return;
    const jars = $$("[data-jar]", shelf), panel = $("[data-shelf-panel]", shelf), listeners = [];
    const pick = (b, focus) => {
      listeners.forEach((f) => f(jars.indexOf(b)));
      jars.forEach((j) => { j.setAttribute("aria-selected", String(j === b)); j.tabIndex = j === b ? 0 : -1; });
      $("[data-shelf-name]", panel).textContent = b.dataset.name;
      $("[data-shelf-tag]", panel).textContent = b.dataset.tag;
      $("[data-shelf-long]", panel).textContent = b.dataset.long;
      panel.setAttribute("aria-labelledby", b.id);
      if (!reduced) { panel.classList.remove("is-swap"); void panel.offsetWidth; panel.classList.add("is-swap"); }
      if (focus) b.focus();
    };
    jars.forEach((b, i) => {
      b.tabIndex = b.getAttribute("aria-selected") === "true" ? 0 : -1;
      b.addEventListener("click", () => pick(b));
      b.addEventListener("keydown", (e) => {
        const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
        if (d) { e.preventDefault(); pick(jars[(i + d + jars.length) % jars.length], true); }
      });
    });
    return { pick: (i) => pick(jars[i]), onPick: (f) => listeners.push(f) };
  }

  /* ---------- Recorrido 3D ----------
     El scroll recorre la calle y el día (p de 0 a OUT). Entrar es voluntario:
     un botón lleva la cámara dentro (p > OUT) sin que el scroll intervenga. */
  function initTour(scene, shelf) {
    const journey = $("[data-journey]");
    if (!journey || !scene || !root.classList.contains("is-3d")) return;
    const canvas = $("[data-canvas]"), stage = $("[data-stage]"), clockEl = $("[data-day-clock]"), textEl = $("[data-day-text]"), lines = JSON.parse(textEl.dataset.lines);
    const cl = (v) => Math.min(1, Math.max(0, v)), sm = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
    const OUT = 0.54, range = () => journey.offsetHeight - stage.offsetHeight, goal = () => cl(-journey.getBoundingClientRect().top / range()) * OUT;
    const goTo = (p) => scrollTo({ top: journey.getBoundingClientRect().top + scrollY + (range() * p) / OUT, behavior: "instant" });
    // de 8:45 a 21:30 mientras se baja; al final vuelve la hora elegida
    const D0 = 0.13, D1 = 0.45, B0 = 0.465, B1 = 0.51, T0 = 525, T1 = 1290;
    const tourTime = (p, base) => {
      if (p <= 0.05 || p >= B1) return null;
      if (p < D0) return base + (T0 - base) * sm(0.05, D0, p);
      if (p < B0) return T0 + (T1 - T0) * cl((p - D0) / (D1 - D0));
      return T1 + (base - T1) * sm(B0, B1, p);
    };
    const chaps = [
      { el: $("[data-hero]"), a: -1, b: -1, c: 0.05, d: 0.1 }, { el: $('[data-chap="day"]'), a: 0.12, b: 0.15, c: 0.45, d: 0.475 },
      { el: $('[data-chap="enter"]'), a: 0.485, b: 0.515, c: 2, d: 3 },
    ];
    const forced = /3d=si/.test(location.search), lite = matchMedia("(pointer: coarse)").matches || innerWidth < 760;
    let probe = 0, cost = 0, p = goal(), last = performance.now(), view = null, line = "", seen = true, still = 0, skip = false, owed = 0;
    let trip = null, room = null, hold = null; // trip: viaje de cámara en curso · room: "counter" | "shelf" | null · hold: hora congelada dentro
    function captions() {
      chaps.forEach((c) => {
        const o = hold !== null ? 0 : c.a < 0 ? 1 - sm(c.c, c.d, p) : Math.min(sm(c.a, c.b, p), 1 - sm(c.c, c.d, p)), key = o.toFixed(3);
        if (c.key === key) return; c.key = key;
        c.el.style.setProperty("--o", key); c.el.style.setProperty("--y", `${((p < (c.b < 0 ? 0 : c.b) ? 1 : -1) * (1 - o) * 46).toFixed(1)}px`);
        c.el.classList.toggle("is-off", o < 0.02);
      });
      const t = scene.state.t, ck = fmt(Math.floor(t / 5) * 5); if (clockEl.textContent !== ck) clockEl.textContent = ck;
      const l = lines.reduce((r, x) => (t >= x.at ? x : r), lines[0]).text;
      if (l !== line) { line = l; textEl.textContent = l; textEl.classList.remove("in"); void textEl.offsetWidth; textEl.classList.add("in"); }
    }
    function tick(now) {
      requestAnimationFrame(tick);
      const raw = (now - last) / 1000, dt = Math.min(0.1, raw); last = now;
      if (!seen || document.hidden) return;
      const p0 = p;
      if (trip) {
        trip.k = Math.min(1, trip.k + Math.min(0.3, raw) / trip.s); p = trip.from + (trip.to - trip.from) * sm(0, 1, trip.k);
        if (trip.k === 1) { const f = trip.done; trip = null; f && f(); }
      } else if (!room) { const g = goal(); p += (g - p) * (1 - Math.exp(-dt * 7)); if (Math.abs(g - p) < 0.0002) p = g; }
      scene.setTour(hold !== null ? hold : tourTime(p, scene.base)); captions();
      root.classList.toggle("on-tour", journey.getBoundingClientRect().bottom > 80);
      // equipo demasiado lento al empezar: mejor la escena ilustrada, fluida
      if (view && probe < 40 && !forced) { probe++; if (probe > 10) cost += raw; if (probe === 40 && cost / 30 > 0.09 && goal() < 0.05 && !room && !trip) return giveUp(); }
      if (!view) return;
      // en móvil, con la cámara quieta basta la mitad de fotogramas: menos calor y batería
      still = p === p0 && !trip ? still + 1 : 0; owed += raw;
      if (lite && still > 30 && (skip = !skip)) return;
      const step = owed; owed = 0;
      const S = { ...scene.state, entering: hold !== null }; if (S.entering || (p > B0 && p < B1)) S.busy = false;
      view.frame(step > 0.5 ? 0.016 : step, p, S, still > 30);
    }
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!seen) root.classList.remove("on-tour"); }).observe(journey);
    root.classList.add("on-tour"); requestAnimationFrame(tick);
    // teclado: si el foco entra en un capítulo que no se ve, el recorrido va hasta él
    chaps[0].el.addEventListener("focusin", () => { if (goal() > 0.06) goTo(0); });
    // el interruptor sol/luna, a mitad del día, salta a esa hora del recorrido
    scene.onToggle = (t) => { if (!root.classList.contains("is-3d") || hold !== null || p <= 0.05 || p >= B0) return false; goTo(D0 + ((t - T0) / (T1 - T0)) * (D1 - D0)); return true; };

    /* --- entrar y salir --- */
    const box = $("[data-inside]"), SPOT = { counter: 0.73, shelf: 0.95 }, outside = $$(".site-header, .site-footer, .fab-call, .skip").concat([...journey.parentElement.children].filter((e) => e !== journey));
    let opener = null;
    const travel = (to, done) => { trip = { from: p, to, k: 0, s: Math.min(3.4, Math.max(1.1, Math.abs(to - p) * 9)), done }; };
    const go = (spot) => {
      room = spot; box.dataset.room = ""; $$("[data-in-view]", box).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.inView === spot)));
      travel(SPOT[spot], () => { box.dataset.room = spot; });
    };
    const enter = (b) => {
      if (!view || room || trip) return;
      opener = b; goTo(goal()); hold = scene.state.t; box.hidden = false; root.classList.add("is-inside"); outside.forEach((e) => (e.inert = true));
      history.pushState({ inside: 1 }, ""); go("counter"); $("[data-exit]").focus({ preventScroll: true });
    };
    const leave = () => {
      if (!room) return;
      room = null; box.dataset.room = ""; box.hidden = true;
      travel(goal(), () => { hold = null; root.classList.remove("is-inside"); outside.forEach((e) => (e.inert = false)); setTimeout(() => opener && opener.focus({ preventScroll: true }), 120); });
    };
    const back = () => { if (room) history.back(); };
    $$("[data-enter]").forEach((b) => b.addEventListener("click", () => enter(b)));
    $("[data-exit]").addEventListener("click", back);
    addEventListener("popstate", leave); // el botón "atrás" del móvil también saca de la farmacia
    addEventListener("keydown", (e) => { if (e.key === "Escape") back(); });
    $$("[data-in-view]", box).forEach((b) => b.addEventListener("click", () => { if (room && room !== b.dataset.inView) go(b.dataset.inView); }));
    const jars = $$("[data-jar]"); let sel = 0;
    shelf.onPick((i) => { sel = i; const d = jars[i].dataset; $("[data-in-tag]").textContent = d.tag; $("[data-in-name]").textContent = d.name; $("[data-in-long]").textContent = d.long; $("[data-in-count]").textContent = `${i + 1} / ${jars.length}`; });
    $$("[data-in-step]", box).forEach((b) => b.addEventListener("click", () => shelf.pick((sel + Number(b.dataset.inStep) + jars.length) % jars.length)));

    const giveUp = () => { view = trip = room = hold = null; box.hidden = true; outside.forEach((e) => (e.inert = false)); root.classList.remove("is-3d", "on-tour", "is-inside", "tour-ready"); scene.setTour(null); seen = false; chaps.forEach((c) => c.el.classList.remove("is-off")); };
    const load = () => import(CFG.tour).then((m) => m.start({ canvas, services: CFG.services, onPick: (i) => shelf.pick(i), force: forced, lite }))
      .then((v) => { shelf.onPick((i) => v.select(i)); v.select(sel); view = v; requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add("tour-ready"))); })
      .catch((e) => { console.warn("Recorrido 3D no disponible:", e); giveUp(); });
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); giveUp(); });
    if ("requestIdleCallback" in window) requestIdleCallback(load, { timeout: 1200 }); else setTimeout(load, 250);
  }

  /* ---------- Papeles en 3D: la receta se posa y el prospecto se despliega con el scroll ---------- */
  function initPaper() {
    const rx = $(".rx-pad"), lf = $(".leaflet");
    if (reduced || !rx || !lf) return;
    root.classList.add("has-paper");
    const cl = (v) => Math.min(1, Math.max(0, v)), at = (el, a, b) => { const y = el.getBoundingClientRect().top / innerHeight; return cl((a - y) / (a - b)); };
    let q = false;
    const end = innerWidth < 760 ? 0.55 : 0.3; // en móvil el prospecto se abre antes: la hoja es más larga que la pantalla
    const paint = () => { q = false; rx.style.setProperty("--k", (1 - Math.pow(1 - at(rx, 1, 0.25), 2)).toFixed(3)); lf.style.setProperty("--k", at(lf, 0.95, end).toFixed(3)); rx.classList.toggle("is-stamped", at(rx, 1, 0.25) > 0.8); };
    const ask = () => { if (!q) { q = true; requestAnimationFrame(paint); } };
    addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); paint();
  }

  /* ---------- Filtros y buscador del blog ---------- */
  function initFilters() {
    $$("[data-filter-group]").forEach((group) => {
      const target = $(`[data-filter-target="${group.dataset.filterGroup}"]`);
      if (!target) return;
      group.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-filter]");
        if (!btn) return;
        $$("[data-filter]", group).forEach((b) => b.classList.toggle("is-active", b === btn));
        filterSearch(target, group);
      });
      const search = $("[data-blog-search]", group);
      search && search.addEventListener("input", () => filterSearch(target, group));
    });
  }
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  function filterSearch(target, group) {
    const f = ($(".is-active", group) || {}).dataset?.filter || "*";
    const search = $("[data-blog-search]", group), q = search ? norm(search.value.trim()) : "";
    let visible = 0;
    [...target.children].forEach((el) => {
      const tags = (el.dataset.tags || el.dataset.cat || "").split(" ");
      const ok = (f === "*" || tags.includes(f)) && (!q || norm(el.textContent).includes(q));
      el.classList.toggle("is-hidden", !ok);
      if (ok) { visible++; el.classList.add("is-in"); }
    });
    const empty = $("[data-blog-empty]");
    if (empty) empty.hidden = visible > 0;
  }

  /* ---------- Mapa bajo demanda ---------- */
  function initMap() {
    $$("[data-map]").forEach((m) => {
      const b = $("[data-map-load]", m);
      b && b.addEventListener("click", () => {
        const f = document.createElement("iframe");
        f.src = m.dataset.src; f.loading = "lazy"; f.title = "Google Maps · Farmacia Mar del Plata";
        f.referrerPolicy = "no-referrer-when-downgrade"; f.allowFullscreen = true;
        m.appendChild(f); m.classList.add("is-loaded");
      });
    });
  }

  /* ---------- Menú y cabecera ---------- */
  function initHeader() {
    const btn = $("[data-menu-toggle]"), nav = $("[data-nav]"), header = $("[data-header]");
    btn && btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
      $(".sr-only", btn).textContent = open ? btn.dataset.lClose : btn.dataset.lOpen;
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav && nav.classList.contains("is-open")) btn.click(); });
    const onScroll = () => header.classList.toggle("is-scrolled", scrollY > 10);
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }

  /* ---------- Aparición al hacer scroll ---------- */
  function initReveal() {
    const els = $$(".reveal");
    if (!("IntersectionObserver" in window) || reduced) { els.forEach((e) => e.classList.add("is-in")); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    }), { rootMargin: "0px 0px -6% 0px", threshold: 0.01 });
    els.forEach((e) => io.observe(e));
  }

  /* ---------- Artículos ---------- */
  function initPost() {
    const body = $("[data-post-body]");
    if (!body) return;
    const hs = $$("h2[id]", body), toc = $("[data-toc]");
    if (toc && hs.length >= 3) { $("ol", toc).innerHTML = hs.map((h) => `<li><a href="#${h.id}">${h.textContent}</a></li>`).join(""); toc.hidden = false; }
    const bar = document.createElement("div"); bar.className = "reading-bar"; document.body.appendChild(bar);
    const onScroll = () => { const r = body.getBoundingClientRect(); bar.style.width = `${Math.min(1, Math.max(0, -r.top / (r.height - innerHeight * 0.6))) * 100}%`; };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
    const copy = $("[data-copy-link]");
    copy && copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(location.href); copy.textContent = copy.dataset.lCopied; } catch (e) { copy.textContent = location.href; }
      setTimeout(() => (copy.textContent = copy.dataset.lCopy), 2000);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    updateStatus(); setInterval(updateStatus, 30000);
    const scene = initScene();
    initThemeSwitch(scene);
    const shelf = initShelf(); initTour(scene, shelf); initPaper();
    initFilters(); initMap(); initHeader(); initReveal(); initPost();
  });
})();
