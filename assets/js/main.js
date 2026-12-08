/* Farmacia Mar del Plata — interacciones (sin dependencias) */
(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CFG = window.FARMACIA || { festivos: [] };

  const toMin = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
  const OPEN = toMin(document.body.dataset.open || "09:00");
  const CLOSE = toMin(document.body.dataset.close || "22:00");
  const pad = (n) => String(n).padStart(2, "0");
  const fmt = (min) => `${Math.floor(min / 60) % 24}:${pad(min % 60)}`;
  const DAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

  /* Hora actual en Sevilla, sea cual sea la zona horaria del visitante */
  function nowMadrid() {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
    }).formatToParts(new Date()).reduce((a, p) => (a[p.type] = p.value, a), {});
    const h = Number(parts.hour) % 24;
    const date = new Date(Date.UTC(+parts.year, +parts.month - 1, +parts.day));
    return { min: h * 60 + Number(parts.minute), sec: Number(parts.second), date };
  }
  const isoDate = (d) => d.toISOString().slice(0, 10);
  const holidayOn = (d) => (CFG.festivos || []).find((f) => String(f.date).slice(0, 10) === isoDate(d));
  const isOpenAt = (min) => min >= OPEN && min < CLOSE;
  const durationTxt = (m) => {
    const h = Math.floor(m / 60), r = m % 60;
    return h ? `${h} h${r ? ` ${r} min` : ""}` : `${r} min`;
  };

  /* ---------- Estado abierto / cerrado ---------- */
  function updateStatus() {
    const { min } = nowMadrid();
    const open = isOpenAt(min);
    const pill = $("[data-status-pill]");
    if (pill) {
      pill.classList.toggle("is-closed", !open);
      $("[data-status-short]", pill).innerHTML = open ? `Abierta<span class="s-extra"> · hasta ${fmt(CLOSE)}</span>` : `Cerrada<span class="s-extra"> · abre ${fmt(OPEN)}</span>`;
      pill.setAttribute("title", open ? "Abierta ahora" : "Cerrada ahora");
    }
    const label = $("[data-status-label]");
    if (label) {
      label.textContent = open ? "Abierta ahora" : "Cerrada ahora";
      label.classList.toggle("is-closed", !open);
      const toClose = CLOSE - min;
      const toOpen = (OPEN - min + 1440) % 1440;
      $("[data-status-detail]").textContent = open
        ? `Cierra en ${durationTxt(toClose)}`
        : `Abrimos a las ${fmt(OPEN)} (en ${durationTxt(toOpen)})`;
      $("[data-clock]").textContent = fmt(min).padStart(5, "0");
    }
    const hand = $("[data-dial-hand]");
    if (hand) hand.style.transform = `rotate(${(min / 1440) * 360}deg)`;

    const facade = $("[data-facade]");
    if (facade && !facade.dataset.manual) {
      facade.dataset.state = open ? "open" : "closed";
      syncFacadeBtn();
    }
    $$(".hours-table tr").forEach((tr) => tr.classList.toggle("is-today", Number(tr.dataset.day) === nowMadrid().date.getUTCDay()));
  }

  /* ---------- Esfera de 24 h ---------- */
  function buildDial() {
    const arc = $("[data-dial-arc]"), ticks = $("[data-dial-ticks]");
    if (!arc) return;
    const C = 160, R = 132;
    const pt = (min, r) => {
      const a = (min / 1440) * 2 * Math.PI - Math.PI / 2;
      return [C + r * Math.cos(a), C + r * Math.sin(a)];
    };
    const [x1, y1] = pt(OPEN, R), [x2, y2] = pt(CLOSE, R);
    const large = (CLOSE - OPEN) / 1440 > 0.5 ? 1 : 0;
    arc.setAttribute("d", `M${x1},${y1} A${R},${R} 0 ${large} 1 ${x2},${y2}`);
    const len = arc.getTotalLength();
    arc.style.strokeDasharray = len;
    arc.style.strokeDashoffset = reduced ? 0 : len;
    requestAnimationFrame(() => setTimeout(() => (arc.style.strokeDashoffset = 0), 200));

    const ns = "http://www.w3.org/2000/svg";
    for (let h = 0; h < 24; h++) {
      const major = h % 3 === 0;
      const [ax, ay] = pt(h * 60, 146), [bx, by] = pt(h * 60, major ? 138 : 142);
      const l = document.createElementNS(ns, "line");
      l.setAttribute("x1", ax); l.setAttribute("y1", ay); l.setAttribute("x2", bx); l.setAttribute("y2", by);
      if (major) l.classList.add("major");
      ticks.appendChild(l);
      if (major) {
        const [tx, ty] = pt(h * 60, 104);
        const t = document.createElementNS(ns, "text");
        t.setAttribute("x", tx); t.setAttribute("y", ty); t.textContent = h;
        ticks.appendChild(t);
      }
    }
    // Pista: al pasar el ratón por la esfera, muestra esa hora
    const svg = $(".dial-svg");
    const clock = $("[data-clock]"), detail = $("[data-status-detail]"), label = $("[data-status-label]");
    let hovering = false;
    svg.addEventListener("pointermove", (e) => {
      const r = svg.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      if (Math.hypot(x, y) < r.width * 0.28) return;
      hovering = true;
      let a = Math.atan2(y, x) + Math.PI / 2; if (a < 0) a += 2 * Math.PI;
      const m = Math.round(((a / (2 * Math.PI)) * 1440) / 15) * 15 % 1440;
      $("[data-dial-hand]").style.transform = `rotate(${(m / 1440) * 360}deg)`;
      clock.textContent = fmt(m).padStart(5, "0");
      label.textContent = isOpenAt(m) ? "A esa hora" : "A esa hora";
      label.classList.toggle("is-closed", !isOpenAt(m));
      detail.textContent = isOpenAt(m) ? "estamos abiertos" : "estamos cerrados";
    });
    svg.addEventListener("pointerleave", () => { if (hovering) { hovering = false; updateStatus(); } });
  }

  /* ---------- Fachada día/noche ---------- */
  function syncFacadeBtn() {
    const f = $("[data-facade]"), b = $("[data-facade-toggle]");
    if (!f || !b) return;
    const night = f.dataset.state === "closed";
    b.textContent = night ? "Ver de día (abierta)" : "Ver de noche (cerrada)";
    b.setAttribute("aria-pressed", String(night));
    const cap = $("[data-facade-caption]");
    if (cap) cap.textContent = night
      ? `De noche bajamos la persiana. Volvemos a abrir a las ${fmt(OPEN)}.`
      : "Así nos encontrarás: el toldo verde, los azulejos y la puerta abierta.";
  }
  function initFacade() {
    const f = $("[data-facade]"), b = $("[data-facade-toggle]");
    if (!f) return;
    const toggle = () => { f.dataset.manual = "1"; f.dataset.state = f.dataset.state === "open" ? "closed" : "open"; syncFacadeBtn(); };
    b && b.addEventListener("click", toggle);
    f.addEventListener("click", toggle);
  }

  /* ---------- Planificador "¿Llego a tiempo?" ---------- */
  function initPlanner() {
    const wrap = $("[data-planner-days]"), range = $("[data-planner-time]");
    if (!wrap || !range) return;
    const { min, date } = nowMadrid();
    let sel = 0;
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(date); d.setUTCDate(d.getUTCDate() + i);
      days.push(d);
      const hol = holidayOn(d);
      const b = document.createElement("button");
      b.type = "button"; b.className = "chip" + (hol ? " is-holiday" : "");
      b.setAttribute("role", "radio"); b.setAttribute("aria-checked", i === 0 ? "true" : "false");
      const name = i === 0 ? "Hoy" : i === 1 ? "Mañana" : DAYS[d.getUTCDay()].replace(/^./, (c) => c.toUpperCase());
      b.innerHTML = `${name}<small>${hol ? hol.name : `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`}</small>`;
      b.addEventListener("click", () => {
        sel = i; $$("[role=radio]", wrap).forEach((x, j) => x.setAttribute("aria-checked", j === i ? "true" : "false")); render(true);
      });
      wrap.appendChild(b);
    }
    range.value = Math.floor(min / 15) * 15;
    const box = $("[data-planner-answer]");
    function render(bump) {
      const t = Number(range.value), d = days[sel], hol = holidayOn(d);
      const dayName = sel === 0 ? "Hoy" : sel === 1 ? "Mañana" : DAYS[d.getUTCDay()].replace(/^./, (c) => c.toUpperCase());
      $("[data-planner-when]").textContent = `${dayName}${hol ? ` (${hol.name})` : ""} a las ${fmt(t)}`;
      const open = isOpenAt(t);
      let extra;
      if (sel === 0 && t + 15 <= min && open) {
        extra = "Esa hora ya ha pasado hoy, pero sí: a esa hora estamos abiertos todos los días.";
      } else if (open) {
        const left = CLOSE - t;
        extra = left <= 30 ? `Ojo: cerramos a las ${fmt(CLOSE)}, te quedan ${left} min. ¡Date prisa!` : `Tendrás ${durationTxt(left)} de margen antes de que cerremos a las ${fmt(CLOSE)}.${hol ? " Sí, también en festivo." : ""}`;
      } else {
        extra = t < OPEN ? `Abrimos a las ${fmt(OPEN)}, en ${durationTxt(OPEN - t)}.` : `Cerramos a las ${fmt(CLOSE)}. Te esperamos al día siguiente desde las ${fmt(OPEN)}. Para urgencias, consulta la farmacia de guardia más cercana.`;
      }
      $("[data-planner-verdict]").textContent = open ? "Sí, estaremos abiertos" : "A esa hora estamos cerrados";
      $("[data-planner-extra]").textContent = extra;
      box.classList.toggle("is-no", !open);
      range.setAttribute("aria-valuetext", fmt(t));
      if (bump && !reduced) { box.classList.remove("bump"); void box.offsetWidth; box.classList.add("bump"); }
    }
    let last = null;
    range.addEventListener("input", () => { const o = isOpenAt(+range.value); render(o !== last); last = o; });
    render(false);
  }

  /* ---------- Próximos festivos ---------- */
  function initHolidays() {
    const ul = $("[data-holidays]");
    if (!ul || !CFG.festivos) return;
    const today = isoDate(nowMadrid().date);
    const next = CFG.festivos.filter((f) => String(f.date).slice(0, 10) >= today).slice(0, 4);
    if (!next.length) return;
    ul.innerHTML = next.map((f) => {
      const [y, m, d] = String(f.date).slice(0, 10).split("-");
      return `<li><strong>${d}/${m}</strong> ${f.name} · ${fmt(OPEN)}–${fmt(CLOSE)}</li>`;
    }).join("");
  }

  /* ---------- Filtros (servicios y blog) ---------- */
  function initFilters() {
    $$("[data-filter-group]").forEach((group) => {
      const target = $(`[data-filter-target="${group.dataset.filterGroup}"]`);
      if (!target) return;
      group.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-filter]");
        if (!btn) return;
        $$("[data-filter]", group).forEach((b) => b.classList.toggle("is-active", b === btn));
        const f = btn.dataset.filter;
        [...target.children].forEach((el) => {
          const tags = (el.dataset.tags || el.dataset.cat || "").split(" ");
          el.classList.toggle("is-hidden", f !== "*" && !tags.includes(f));
          if (f === "*" || tags.includes(f)) el.classList.add("is-in");
        });
        filterSearch();
      });
    });
    const search = $("[data-blog-search]");
    search && search.addEventListener("input", filterSearch);
  }
  function filterSearch() {
    const search = $("[data-blog-search]");
    if (!search) return;
    const q = search.value.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const active = ($("[data-filter-group=blog] .is-active") || {}).dataset?.filter || "*";
    let visible = 0;
    $$("[data-filter-target=blog] > *").forEach((el) => {
      const text = el.textContent.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
      const okCat = active === "*" || el.dataset.cat === active;
      const ok = okCat && (!q || text.includes(q));
      el.classList.toggle("is-hidden", !ok);
      if (ok) { visible++; el.classList.add("is-in"); }
    });
    const empty = $("[data-blog-empty]");
    if (empty) empty.hidden = visible > 0;
  }

  /* ---------- Mapa (carga bajo demanda) ---------- */
  function initMap() {
    $$("[data-map]").forEach((m) => {
      const b = $("[data-map-load]", m);
      b && b.addEventListener("click", () => {
        const f = document.createElement("iframe");
        f.src = m.dataset.src; f.loading = "lazy"; f.title = "Mapa de situación de la farmacia";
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
      $(".sr-only", btn).textContent = open ? "Cerrar menú" : "Abrir menú";
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("is-open")) btn.click(); });
    const onScroll = () => header.classList.toggle("is-scrolled", scrollY > 10);
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }

  /* ---------- Aparición al hacer scroll + contadores ---------- */
  function initReveal() {
    const els = $$(".reveal");
    if (!("IntersectionObserver" in window) || reduced) { els.forEach((e) => e.classList.add("is-in")); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    }), { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    els.forEach((e) => io.observe(e));

    const counters = $$("[data-count]");
    const cio = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target, end = +el.dataset.count, t0 = performance.now();
      const step = (t) => { const k = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step); cio.unobserve(el);
    }), { threshold: 0.6 });
    counters.forEach((c) => cio.observe(c));
  }

  /* ---------- Artículos: índice, barra de lectura, copiar enlace ---------- */
  function initPost() {
    const body = $("[data-post-body]");
    if (!body) return;
    const hs = $$("h2[id]", body);
    const toc = $("[data-toc]");
    if (toc && hs.length >= 3) {
      $("ol", toc).innerHTML = hs.map((h) => `<li><a href="#${h.id}">${h.textContent}</a></li>`).join("");
      toc.hidden = false;
    }
    const bar = document.createElement("div"); bar.className = "reading-bar"; document.body.appendChild(bar);
    const onScroll = () => {
      const r = body.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight * 0.6)));
      bar.style.width = `${p * 100}%`;
    };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
    const copy = $("[data-copy-link]");
    copy && copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(location.href); copy.textContent = "¡Copiado!"; } catch { copy.textContent = location.href; }
      setTimeout(() => (copy.textContent = "Copiar enlace"), 2000);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    buildDial(); initFacade(); updateStatus(); setInterval(updateStatus, 30000);
    initPlanner(); initHolidays(); initFilters(); initMap(); initHeader(); initReveal(); initPost();
  });
})();
