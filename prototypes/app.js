(function () {
  const D = window.DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const el = (id) => document.getElementById(id);
  const icons = () => window.lucide && lucide.createIcons();
  const ALL_CLS = D.CLASSES.map((c) => c.id);

  /* ============================== formatting ============================== */
  const loc = () => (LANG === "en" ? "en-GB" : "ru-RU");
  const fmtN = (n) => new Intl.NumberFormat(loc()).format(Math.round(n));
  const fmtP = (x, d = 1) => new Intl.NumberFormat(loc(), { maximumFractionDigits: d, minimumFractionDigits: d }).format(x * 100) + "%";
  const pad = (n) => String(n).padStart(2, "0");
  const hm = (d) => `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
  const hms = (d) => `${hm(d)}:${pad(d.getUTCSeconds())}`;
  const dm = (d) => new Intl.DateTimeFormat(loc(), { timeZone: "UTC", day: "2-digit", month: LANG === "en" ? "short" : "2-digit" }).format(d);
  const isToday = (d) => iso(d) === iso(D.clock());
  const dt = (d, sec) => (isToday(d) ? "" : dm(d) + " ") + (sec ? hms(d) : hm(d));
  const iso = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
  const dateTimeValue = (d) => iso(d) + "T" + hms(d);
  const escapeHtml = (v) => String(v ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const dateLabel = (d) => new Intl.DateTimeFormat(loc(), { timeZone: "UTC", day: "2-digit", month: "2-digit", year: "numeric" }).format(d);
  const intervalLabel = (start, end) => `${dateLabel(start)} · ${hm(start)}–${+end === +start + 86400000 ? "24:00" : (iso(start) === iso(end) ? hm(end) : (end.getUTCHours() === 0 && end.getUTCMinutes() === 0 ? "24:00" : iso(end) + " " + hm(end)))}`;
  const stamp = (d) => `${iso(d)} ${hms(d)}`;
  const chName = (id) => t("ch." + id);
  const chCode = (id) => "CH-0" + id.slice(2);
  const clsName = (id, full) => t("cls." + id + (full ? ".full" : ""));
  const dirName = (d) => t("dir." + d);
  const laneName = (n) => t("lane.n", { n });

  function glyphPaths(cls) {
    const w = (x, r = 3) => `<circle cx="${x}" cy="18" r="${r}" class="g-wheel"/>`;
    switch (cls) {
      case "car": return `<path d="M4 16 L8 10 Q10 8 14 8 L28 8 Q32 8 35 11 L40 12 Q44 13 44 16 L44 18 L4 18 Z" class="g-body"/>${w(12)}${w(36)}`;
      case "lcv": return `<path d="M4 6 H32 L38 9 L44 13 V18 H4 Z" class="g-body"/>${w(12)}${w(36)}`;
      case "truckM": return `<path d="M4 4 H30 V18 H4Z M31 8 H38 L44 13 V18 H31Z" class="g-body"/>${w(10)}${w(38)}`;
      case "truckH": return `<path d="M2 3 H32 V18 H2Z M33 7 H39 L45 12 V18 H33Z" class="g-body"/>${w(8)}${w(15)}${w(40)}`;
      case "semi": return `<path d="M1 4 H33 V16 H1Z M34 6 H40 L46 11 V18 H34 Z" class="g-body"/>${w(6, 2.6)}${w(12, 2.6)}${w(27, 2.6)}${w(41, 2.6)}`;
      case "bus": return `<path d="M3 6 Q3 4 6 4 H42 Q45 4 45 8 V18 H3Z" class="g-body"/><path d="M7 7 H40 V11 H7Z" class="g-win"/>${w(11)}${w(37)}`;
      case "moto": return `<circle cx="10" cy="17" r="5" class="g-ring"/><circle cx="37" cy="17" r="5" class="g-ring"/><path d="M10 17 L19 10 H30 L37 17 M19 10 L23 5 H28" class="g-line"/>`;
      case "bike": return `<circle cx="10" cy="17" r="5.5" class="g-ring thin"/><circle cx="37" cy="17" r="5.5" class="g-ring thin"/><path d="M10 17 L18 9 H30 L37 17 M18 9 L23 17 L30 9 M17 6 H21" class="g-line thin"/>`;
      case "special": return `<path d="M7 10 H34 V18 H7Z M27 4 H35 V10 H27Z" class="g-body"/><path d="M10 11 L42 2" class="g-line"/>${w(14, 3.5)}${w(30, 3.5)}`;
    }
    return "";
  }
  const glyph = (cls, extra = "") => `<svg viewBox="0 0 48 24" class="glyph ${extra}" style="color:${D.CLS[cls].color}" aria-hidden="true">${glyphPaths(cls)}</svg>`;
  const dot = (cls) => `<i class="cdot" style="background:${D.CLS[cls].color}"></i>`;

  function thumb(rec) {
    const c = D.CLS[rec.cls].color;
    const k = rec.cls === "moto" || rec.cls === "bike" ? 1.25 : 1.7;
    const tx = 80 - 24 * k, ty = 52 - 18 * k;
    return `<svg viewBox="0 0 160 90" class="thumb-svg" aria-hidden="true">
      <rect width="160" height="90" class="th-bg"/><path d="M30 90 L70 20 M130 90 L90 20" class="th-road"/><path d="M80 90 L80 20" class="th-dash"/>
      <g transform="translate(${tx} ${ty}) scale(${k})" style="color:${c}">${glyphPaths(rec.cls)}</g>
      <rect x="${tx - 6}" y="${ty - 8}" width="${48 * k + 12}" height="${24 * k + 12}" rx="2" class="th-box" style="stroke:${c}"/>
      <text x="${tx - 6}" y="${ty - 12}" class="th-lbl">#${rec.id}</text></svg>`;
  }

  let toastTimer;
  function toast(msg) {
    const tEl = el("toast"); tEl.textContent = msg; tEl.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => (tEl.hidden = true), 3200);
  }

  /* ============================== shared context (9.2) ============================== */
  const S = {
    view: "overview",
    ctx: { ch: "ch1", laneIdx: null, cls: [], period: "day", from: null, to: null },
    searchScroll: 0,
  };
  function setCtx(p, silent) { Object.assign(S.ctx, p); renderCtx(); }
  function periodLabel(o) {
    if (o.timeFrom != null && o.timeTo != null) return stamp(new Date(o.timeFrom)) + " — " + stamp(new Date(o.timeTo));
    if (o.period === "custom" && o.from && o.to) return t("ctx.period.custom", { from: dm(new Date(o.from + "T00:00Z")), to: dm(new Date(o.to + "T00:00Z")) });
    return t("ctx.period." + (o.period === "custom" ? "day" : o.period));
  }
  function clsSummary(list) {
    if (!list.length || list.length === ALL_CLS.length) return t("grp.all");
    if (list.length <= 2) return list.map((c) => clsName(c)).join(", ");
    return t("ctx.classes", { n: list.length });
  }
  function renderCtx() {
    const c = S.ctx;
    const items = [
      ["cctv", c.ch ? chName(c.ch) : c.channelIds?.length < D.CHANNELS.length ? t("common.selected", { n: c.channelIds.length }) : t("search.chipAllCh")],
      c.ch && c.laneIdx != null ? ["arrow-up-down", laneName(D.CH[c.ch].lanes[c.laneIdx].n)] :
        c.laneKeys?.size ? ["arrow-up-down", t("rev.laneCount", { n: c.laneKeys.size })] : null,
      ["car", clsSummary(c.cls)],
      ["calendar", periodLabel(c)],
    ].filter(Boolean);
    el("ctxBar").innerHTML = `<span class="ctx-lbl">${t("ctx.label")}</span>` +
      items.map(([i, s]) => `<span class="ctx-chip"><i data-lucide="${i}"></i>${s}</span>`).join("");
    icons();
  }

  /* ============================== navigation ============================== */
  const NAV = [
    ["overview", "layout-dashboard"], ["video", "cctv"], ["search", "scan-search"],
    ["report", "chart-column"], ["events", "siren"], ["scene", "spline"],
  ];
  function renderNav() {
    const open = D.EVENTS.filter((e) => e.status === "new").length;
    $$("[data-nav]").forEach((box) => {
      box.innerHTML = NAV.map(([v, i]) => `${v === "scene" ? `<div class="nav-config text-caption text-fg-muted">${t("rev.settings")}</div>` : ""}<a class="nav-item" href="#${v}" data-goto="${v}" ${S.view === v ? 'aria-current="page"' : ""}>
        <i data-lucide="${i}"></i><span>${t("nav." + v)}</span>${v === "events" && open ? `<span class="badge badge-warning ml-auto" aria-label="${t("rev.newEvents", { n: open })}">${open}</span>` : ""}</a>`).join("");
    });
  }
  function go(view, opts = {}) {
    if (S.view === "search" && view !== "search") S.searchScroll = document.querySelector(".views").scrollTop;
    S.view = view;
    $$(".view").forEach((s) => (s.hidden = s.dataset.view !== view));
    el("pageTitle").textContent = t("nav." + view);
    renderNav();
    if (!opts.keep) applyCtxTo(view);
    RENDER[view]();
    if (history.replaceState) history.replaceState(null, "", "#" + view);
    document.querySelectorAll(".drawer[data-open]").forEach((d) => window.kit.closeDrawer(d));
    icons();
    el("linePop").hidden = true;
    if (view === "video") startLoop(); else stopLoop();
    document.querySelector(".views").scrollTop = opts.restore ? S.searchScroll : 0;
  }
  document.addEventListener("click", (e) => {
    const g = e.target.closest("[data-goto]");
    if (g) {
      e.preventDefault();
      const restore = g.dataset.goto === "search" && S.view === "video" && V.fromSearch;
      go(g.dataset.goto, restore ? { keep: true, restore: true } : {});
      if (restore) syncSearchContext();
    }
  });

  function applyCtxTo(view) {
    const c = S.ctx;
    if (view === "search") {
      Object.assign(SR.f, { cls: c.cls.slice(), period: c.period, from: c.from, to: c.to, range: c.range ?? null,
        timeFrom: c.timeFrom ?? null, timeTo: c.timeTo ?? null, channelIds: c.channelIds ?? null, laneKeys: c.laneKeys ?? null, snapshotAt: c.snapshotAt ?? null });
      if (c.ch) { SR.f.scope = "one"; SR.f.ch = c.ch; SR.f.laneIdx = c.laneIdx == null ? "" : String(c.laneIdx); }
      else { SR.f.scope = "all"; SR.f.laneIdx = ""; }
      SR.page = 1;
      SR.selected.clear();
    }
    if (view === "report") {
      RP.chs = c.ch ? [c.ch] : c.channelIds?.slice() ?? D.CHANNELS.map((x) => x.id);
      RP.lanes = c.laneKeys ? new Set(c.laneKeys) : null;
      if (c.ch && c.laneIdx != null) RP.lanes = new Set([`${c.ch}:${c.laneIdx}`]);
      RP.cls = c.cls.length ? c.cls.slice() : ALL_CLS.slice();
      RP.period = c.period; RP.from = c.from; RP.to = c.to;
      RP.timeFrom = c.timeFrom ?? null; RP.timeTo = c.timeTo ?? null;
      fixStep();
      appliedReport = copyReport(RP);
      detailPage = 1;
    }
    if (view === "video" && c.ch && c.ch !== V.ch) { V.ch = c.ch; V.focus = null; V.selFeed = null; V.fromSearch = false; }
  }

  /* ============================== periods & aggregation ============================== */
  function periodDays(o) {
    if (o.timeFrom != null && o.timeTo != null) {
      const from = midnight(new Date(o.timeFrom)), to = midnight(new Date(o.timeTo - 1));
      return Array.from({ length: 60 }, (_, i) => i).filter((i) => D.dayDate(i) >= from && D.dayDate(i) <= to);
    }
    if (o.period === "week") return [0, 1, 2, 3, 4, 5, 6];
    if (o.period === "month") return Array.from({ length: 30 }, (_, i) => i);
    if (o.period === "custom" && o.from && o.to) {
      const base = D.dayDate(0);
      const a = Math.round((base - new Date(o.from + "T00:00Z")) / 864e5), b = Math.round((base - new Date(o.to + "T00:00Z")) / 864e5);
      const lo = Math.max(0, Math.min(a, b)), hi = Math.min(59, Math.max(a, b));
      return Array.from({ length: Math.max(0, hi - lo + 1) }, (_, i) => lo + i);
    }
    return [0];
  }
  function periodDates(period) {
    const n = period === "week" ? 7 : period === "month" ? 30 : 1;
    const to = D.dayDate(0), from = D.dayDate(n - 1);
    return [iso(from), iso(to)];
  }
  function slotStart(day, hour, q) { const d = D.dayDate(day); d.setUTCHours(hour, q ? q * 15 : 0, 0, 0); return d; }
  function midnight(date) { const day = new Date(date); day.setUTCHours(0, 0, 0, 0); return day; }
  function reportWindow(spec, now) {
    if (spec.timeFrom != null) return [spec.timeFrom, Math.min(spec.timeTo, +now)];
    const days = periodDays(spec);
    if (!days.length) return [+now, +now];
    return [+D.dayDate(days.at(-1)), Math.min(+now, +D.dayDate(days[0]) + 86400000)];
  }

  /* ============================== OVERVIEW ============================== */
  function laneSum(chId, day, hours, clsList = ALL_CLS) {
    let s = 0; const ch = D.CH[chId];
    ch.lanes.forEach((_, i) => clsList.forEach((c) => hours.forEach((h) => (s += D.count(chId, i, c, day, h)))));
    return s;
  }
  const H24 = Array.from({ length: 24 }, (_, i) => i);
  function offlineDuration(ch, now) {
    const mins = Math.max(0, Math.floor((now - ch.offlineAt) / 60000));
    return t("rev.outage", { time: hm(ch.offlineAt), hours: Math.floor(mins / 60), mins: mins % 60 });
  }
  function groupName(id) { return t("rev.group." + id); }
  function renderOverview() {
    const now = D.clock();
    el("ovFresh").textContent = t("rev.updated", { time: hms(now) }) + " · UTC+7 · " + t("rev.demoProfile");
    const byCls = Object.fromEntries(ALL_CLS.map((c) => [c, 0]));
    const byHour = H24.map(() => Object.fromEntries(ALL_CLS.map((c) => [c, 0])));
    D.CHANNELS.forEach((ch) => ch.lanes.forEach((_, i) => ALL_CLS.forEach((c) => H24.forEach((h) => {
      const v = D.count(ch.id, i, c, 0, h, undefined, undefined, now); byCls[c] += v; byHour[h][c] += v;
    }))));
    const total = Object.values(byCls).reduce((a, b) => a + b, 0);
    const nowH = now.getUTCHours();
    const previousCutoff = +D.dayDate(1) + (+now - +midnight(now));
    let yest = 0;
    for (const ch of D.CHANNELS) for (const [i] of ch.lanes.entries()) {
      for (const c of ALL_CLS) for (let h = 0; h <= nowH; h++) yest += D.count(ch.id, i, c, 1, h, undefined, previousCutoff, now);
    }
    const delta = yest ? (total - yest) / yest : 0;
    const offline = D.CHANNELS.filter((c) => c.offlineAt && +c.offlineAt <= +now).sort((a, b) => a.offlineAt - b.offlineAt);
    const online = D.CHANNELS.filter((c) => !offline.includes(c));
    const avgSpeed = online.reduce((a, c) => a + c.speed, 0) / online.length;
    const openEv = D.EVENTS.filter((e) => e.status === "new" || e.status === "work");
    const kpis = [
      [t("ov.kpiToday"), fmtN(total), `<span class="badge ${delta >= 0 ? "badge-info" : "badge-warning"}">${t("ov.vsYesterday", { d: (delta >= 0 ? "+" : "") + fmtP(delta) })}</span>`, t("ov.kpiTodayHint")],
      [t("ov.kpiSemi"), fmtP(byCls.semi / total), "", t("ov.kpiSemiHint", { n: fmtN(byCls.semi) })],
      [t("ov.kpiSpeed"), t("ov.kmh", { n: Math.round(avgSpeed) }), "", t("ov.kpiSpeedHint", { n: Math.round(avgSpeed * 1.27) })],
      [t("ov.kpiChannels"), `${online.length}<span class="kpi-of">/${D.CHANNELS.length}</span>`, `<span class="badge badge-danger">${t("ch.offline")}: ${offline.length}</span>`, offline.length ? chName(offline[0].id) + " · " + offlineDuration(offline[0], now) : ""],
      [t("ov.kpiEvents"), openEv.length, "", t("ov.kpiEventsHint", { n: openEv.filter((e) => e.prio === "high").length })],
    ];
    el("ovKpi").innerHTML = kpis.map(([l, v, b, h]) => `<div class="card p-4"><div class="text-label text-fg-muted">${l}</div>
      <div class="kpi-line"><span class="kpi-value">${v}</span>${b}</div><div class="text-caption text-fg-subtle mt-1">${h}</div></div>`).join("");

    const grouped = (row) => Object.fromEntries(Object.entries(D.OVERVIEW_GROUPS).map(([id, list]) => [id, list.reduce((sum, cls) => sum + row[cls], 0)]));
    const totals = grouped(byCls);
    const sorted = Object.keys(totals).sort((a, b) => totals[b] - totals[a]);
    el("ovLegend").innerHTML = sorted.map((id) => '<span class="lg-item" title="' + D.OVERVIEW_GROUPS[id].map((c) => clsName(c, true)).join(", ") +
      '"><i class="cdot group-pattern pattern-' + id + '" style="background-color:' + D.CLS[id].color + '"></i>' + groupName(id) + '</span>').join("");
    el("ovChart").innerHTML = stackedBars(byHour.map((row, h) => ({
      label: pad(h), row: grouped(row), title: intervalLabel(slotStart(0, h), new Date(+slotStart(0, h) + 3600000)),
      future: h > nowH, partial: h === nowH, drill: { day: 0, hour: h, group: true },
    })), sorted, { every: 3, groups: true });
    let acc = 0;
    const cone = sorted.map((c) => { const a0 = acc; acc += totals[c] / (total || 1); return `${D.CLS[c].color} ${a0 * 360}deg ${acc * 360}deg`; }).join(",");
    el("ovMix").innerHTML = `<div class="donut" style="background:conic-gradient(${cone})"><div class="donut-hole"><b>${fmtN(total)}</b><span>${t("ov.today")}</span></div></div>
      <ul class="mix-list">${sorted.map((c) => `<li><button class="mix-row" data-drill-cls="${c}"><i class="cdot group-pattern pattern-${c}" style="background-color:${D.CLS[c].color}"></i><span>${groupName(c)}</span>
      <span class="num">${fmtN(totals[c])}</span><span class="num text-fg-muted">${fmtP(totals[c] / (total || 1))}</span></button></li>`).join("")}</ul>`;

    el("ovChCount").textContent = `${online.length}/${D.CHANNELS.length}`;
    el("ovChannels").innerHTML = `<thead><tr><th>${t("ov.colCh")}</th><th>${t("ov.colStatus")}</th><th class="num">${t("ov.colHour")}</th><th class="num">${t("ov.colSpeed")}</th><th>${t("ov.colLoad")}</th><th></th></tr></thead><tbody>` +
      [...offline, ...online].map((ch) => {
        const off = offline.includes(ch);
        const lastH = off ? null : laneSum(ch.id, nowH ? 0 : 1, [nowH ? nowH - 1 : 23]);
        const [jam, norm] = D.DEMO_LOAD[ch.id];
        const state = ch.speed < jam ? "jam" : ch.speed < norm ? "dense" : "free";
        const load = { free: "badge-success", dense: "badge-warning", jam: "badge-danger" }[state];
        return `<tr><td><div class="text-body-md-medium">${chName(ch.id)}</div><div class="text-caption text-fg-muted">${chCode(ch.id)} · ${t("ch.lanes", { n: ch.lanes.length })}${ch.lpr ? " · " + t("ch.lpr") : ""}</div></td>
          <td>${off ? `<span class="badge badge-danger">${t("ch.offline")}</span><div class="text-caption">${offlineDuration(ch, now)}</div>` : `<span class="badge badge-success">${t("ch.online")}</span>`}</td>
          <td class="num">${off ? "—" : fmtN(lastH)}</td><td class="num">${off ? "—" : t("ov.kmh", { n: ch.speed })}</td>
          <td>${off ? "—" : `<details class="load-details"><summary><span class="badge ${load}">${t("load." + state)}</span> <span class="text-caption">${ch.speed < norm ? "↓" : "↑"} ${Math.abs(ch.speed - norm)} km/h</span></summary><p class="text-caption">${t("rev.loadRule", { jam, norm })}</p></details>`}</td>
          <td class="text-right nowrap"><button class="btn btn-subtle h-7 px-2 text-label" data-open-video="${ch.id}"><i data-lucide="cctv"></i>${t("ov.video")}</button>
          <button class="btn btn-subtle h-7 px-2 text-label" data-open-report="${ch.id}"><i data-lucide="chart-column"></i>${t("ov.report")}</button></td></tr>`;
      }).join("") + "</tbody>";

    el("ovEvents").innerHTML = openEv.slice(0, 6).map(evItem).join("");
  }
  function evItem(e) {
    const pr = { high: "bg-red", medium: "bg-orange", low: "bg-teal" }[e.prio];
    return `<li class="ev-item"><i class="ev-bar ${pr}"></i><div class="min-w-0 flex-1"><div class="text-body-md-medium truncate">${t("evt." + e.type)}</div>
      <div class="text-caption text-fg-muted truncate">${e.id} · ${chName(e.ch)} · ${laneName(D.CH[e.ch].lanes[e.laneIdx].n)} · ${hm(e.start)} · ${t("prio." + e.prio)}</div></div>
      <button class="btn btn-outline h-7 px-2 text-label" data-open-event="${e.id}">${t("common.open")}</button></li>`;
  }
  function legend(list) { return list.map((c) => `<span class="lg-item">${dot(c)}${clsName(c)}</span>`).join(""); }

  /** cols: [{label,row:{cls:n},title,future,partial,drill,peak}] */
  function stackedBars(cols, clsList, opt = {}) {
    const tot = cols.map((c) => clsList.reduce((a, k) => a + (c.row[k] || 0), 0));
    const max = Math.max(1, ...tot);
    const nice = niceMax(max);
    const ticks = [0, nice / 2, nice];
    const every = opt.every || Math.ceil(cols.length / 12);
    const dense = cols.length > 48 ? "dense" : "";
    return `<div class="bars-y">${ticks.map((v) => `<span style="bottom:${(v / nice) * 100}%">${fmtN(v)}</span>`).join("")}</div>
      <div class="bars-plot"><div class="bars-area">${ticks.map((v) => `<i class="grid-line" style="bottom:${(v / nice) * 100}%"></i>`).join("")}
      <div class="bars-cols ${dense}">${cols.map((c, i) => `<div class="bcol ${c.future ? "future" : ""} ${c.peak ? "peak" : ""} ${c.partial ? "partial" : ""} ${c.noData ? "no-data" : ""}">
        <div class="bstack-wrap" style="height:${(tot[i] / nice) * 100}%">${c.peak ? `<span class="peak-tag">${t("report.peak")}</span>` : ""}${c.partial && opt.groups ? `<span class="partial-tag">${t("rev.partial")}</span>` : ""}
        <div class="bstack">${clsList.map((k) => c.row[k] ? `<button class="bseg ${opt.groups ? "group-pattern pattern-" + k : ""}" style="flex:${c.row[k]} 1 0;background-color:${D.CLS[k].color}" aria-label="${c.title} · ${opt.groups ? groupName(k) : clsName(k)}: ${fmtN(c.row[k])}" title="${c.title} · ${opt.groups ? groupName(k) : clsName(k)}: ${fmtN(c.row[k])} / ${fmtN(tot[i])}" data-drill='${JSON.stringify({ ...c.drill, cls: k })}'></button>` : "").join("")}</div></div>
        <span class="bx ${i % every ? "hide" : ""}">${c.label}</span></div>`).join("")}</div></div></div>`;
  }
  function niceMax(v) { const p = Math.pow(10, Math.floor(Math.log10(v))); for (const m of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= v) return m * p; return 10 * p; }

  /* ============================== VIDEO & TRAJECTORIES (2.4–2.6) ============================== */
  const V = { ch: "ch1", mode: "live", tracks: "current", byClass: true, markup: true, focus: null, playing: true, still: false, t0: 0, dur: 60, t: 0, selFeed: null, base: +D.NOW, speed: 1, classes: [], fromSearch: false };
  const YB = 540, YH = 150, X0b = 110, X1b = 850, X0t = 425, X1t = 545, PL = 0.3;
  const W0 = X1b - X0b, WT = X1t - X0t;
  const ey = (p) => YB - (YB - YH) * p;
  const ex = (n, i, p) => { const xb = X0b + (W0 * i) / n, xt = X0t + (WT * i) / n; return xb + (xt - xb) * p; };
  const sc = (p) => 1 - (1 - WT / W0) * p;
  const pOf = (dir, u) => (dir === "in" ? 1 - Math.pow(1 - u, 1.6) : 1 - Math.pow(u, 1.6));
  const uLine = (dir) => (dir === "in" ? 1 - Math.pow(1 - PL, 1 / 1.6) : Math.pow(1 - PL, 1 / 1.6));
  const DIM = { car: [.5, .72], lcv: [.56, .86], truckM: [.62, .92], truckH: [.66, .96], semi: [.7, 1.02], bus: [.68, .98], moto: [.17, 1.5], bike: [.15, 1.5], special: [.72, .86] };
  const CONT = ["#9b4b3a", "#2f6e8f", "#6b7d3a", "#8a6a2c", "#5a4f8f", "#7c3b5d"];

  function sceneBg(chId, opt = {}) {
    const ch = D.CH[chId], n = ch.lanes.length;
    let s = `<defs><pattern id="hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0 V10" class="sc-hatch"/></pattern>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a222c"/><stop offset="1" stop-color="#2b3540"/></linearGradient></defs>
      <rect width="960" height="${YH + 4}" fill="url(#sky)"/><rect y="${YH}" width="960" height="${YB - YH}" class="sc-ground"/>`;
    // port skyline: cranes and container stacks
    const r = (k) => D.rnd(chId, "sky", k);
    for (let i = 0; i < 9; i++) {
      const x = i < 5 ? 10 + i * 70 + r(i) * 20 : 580 + (i - 5) * 92 + r(i) * 20, w = 46 + r(i + 9) * 30, h = 10 + Math.floor(r(i + 19) * 4) * 9;
      s += `<rect x="${x}" y="${YH - h}" width="${w}" height="${h}" fill="${CONT[i % CONT.length]}" opacity=".55"/>`;
    }
    [[150, 64], [700, 58], [860, 70]].forEach(([x, h]) => {
      s += `<path d="M${x} ${YH} V${YH - h} M${x + 34} ${YH} V${YH - h} M${x - 22} ${YH - h} H${x + 92} M${x - 10} ${YH - h} L${x + 17} ${YH - h - 18} L${x + 44} ${YH - h}" class="sc-crane"/>`;
    });
    s += `<polygon points="${X0b},${YB} ${X1b},${YB} ${X1t},${YH} ${X0t},${YH}" class="sc-road"/>`;
    s += `<polygon points="${X1b},${YB} 960,${YB} 960,${YB - 120} ${X1t + 10},${YH}" class="sc-shoulder"/>`;
    for (let i = 0; i <= n; i++) {
      const edge = i === 0 || i === n;
      const dirChange = !edge && ch.lanes[i - 1].dir !== ch.lanes[i].dir;
      s += `<line x1="${ex(n, i, 0)}" y1="${YB}" x2="${ex(n, i, 1)}" y2="${YH}" class="${edge ? "sc-edge" : dirChange ? "sc-solid" : "sc-dash"}"/>`;
    }
    if (opt.markup !== false) {
      const hl = opt.highlight;
      // exclusion zone
      s += `<polygon points="${X1b + 20},${YB} 960,${YB} 960,${YB - 110} ${X1t + 18},${YH + 6}" class="sc-excl ${hl === "excl" ? "hl" : ""}" fill="url(#hatch)"/>`;
      s += `<text x="905" y="${YB - 130}" class="sc-tag" text-anchor="end">EX</text>`;
      // detection zones (entry / exit)
      const z = (p0, p1, lanes, cls, label) => {
        if (!lanes.length) return "";
        const a = Math.min(...lanes), b = Math.max(...lanes) + 1;
        return `<polygon points="${ex(n, a, p0)},${ey(p0)} ${ex(n, b, p0)},${ey(p0)} ${ex(n, b, p1)},${ey(p1)} ${ex(n, a, p1)},${ey(p1)}" class="sc-zone ${cls} ${hl === "zone" ? "hl" : ""}"/>
          <text x="${ex(n, a, p1) + 6}" y="${ey(p1) + 16}" class="sc-tag">${label}</text>`;
      };
      const ins = ch.lanes.map((l, i) => (l.dir === "in" ? i : -1)).filter((i) => i >= 0);
      const outs = ch.lanes.map((l, i) => (l.dir === "out" ? i : -1)).filter((i) => i >= 0);
      s += z(0.5, 0.68, ins, "z-in", "Z1") + z(0.5, 0.68, outs, "z-out", "Z2");
      // lanes: number + direction painted near the bottom
      ch.lanes.forEach((l, i) => {
        const x = ex(n, i + 0.5, 0.06), y = ey(0.06);
        s += `<text x="${x}" y="${y}" class="sc-lane-no ${hl === "lane" ? "hl" : ""}" text-anchor="middle">${l.n} ${l.dir === "in" ? "↑" : "↓"}</text>`;
      });
      // counting lines L1..Ln (clickable, GoodVision)
      ch.lanes.forEach((l, i) => {
        const x1 = ex(n, i, PL) + 3, x2 = ex(n, i + 1, PL) - 3, y = ey(PL);
        const on = opt.hoverLane === i || (opt.selLane === i);
        s += `<g class="sc-line ${on ? "on" : ""} ${hl === "line" ? "hl" : ""}" data-lane="${i}">
          <line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" class="sc-line-hit"/>
          <line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" class="sc-line-vis"/>
          <circle cx="${(x1 + x2) / 2}" cy="${y}" r="6" class="sc-line-dot"/>
          <text x="${(x1 + x2) / 2}" y="${y + 26}" class="sc-line-lbl" text-anchor="middle">L${l.n}</text></g>`;
      });
    }
    return s;
  }

  function vehBox(lane, n, cls, p, rec, opt = {}) {
    const [kw, kh] = DIM[cls];
    const lw = W0 / n, s = sc(p), w = lw * kw * s, h = lw * kw * kh * s;
    const x = opt.x ?? ex(n, lane + 0.5, p), y = opt.y ?? ey(p);
    const col = opt.color || (V.byClass ? D.CLS[cls].color : "var(--one-accent-emphasis)");
    const rear = opt.dir === "in";
    let body = `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" rx="${3 * s + 1}" class="vb"/>`;
    if (cls === "semi" || cls === "truckH" || cls === "truckM") body += `<rect x="${x - w / 2 + 2}" y="${y - h + 2}" width="${w - 4}" height="${h * (rear ? .78 : .45)}" fill="${CONT[rec.id % CONT.length]}" opacity=".9"/>`;
    if (!rear || cls === "car" || cls === "bus" || cls === "lcv") body += `<rect x="${x - w * .38}" y="${y - h * .86}" width="${w * .76}" height="${h * .3}" class="vb-win"/>`;
    if (cls !== "moto" && cls !== "bike") body += `<rect x="${x - w / 2 + 2}" y="${y - h * .22}" width="${w * .14}" height="${h * .08}" class="${rear ? "vb-tail" : "vb-head"}"/><rect x="${x + w / 2 - 2 - w * .14}" y="${y - h * .22}" width="${w * .14}" height="${h * .08}" class="${rear ? "vb-tail" : "vb-head"}"/>`;
    if (opt.dim) return `<g opacity=".45">${body}</g>`;
    const fs = Math.max(10, 13 * Math.min(1, s * 1.3));
    const label = `${clsName(cls)} #${rec.id}`;
    const lwid = label.length * fs * 0.56 + 10;
    const show = opt.label !== false;
    return `<g class="veh" data-seed="${rec.seed}">${body}<rect x="${x - w / 2 - 3}" y="${y - h - 3}" width="${w + 6}" height="${h + 6}" class="vbox" style="stroke:${col}"/>
      ${show ? `<rect x="${x - w / 2 - 3}" y="${y - h - 5 - fs - 6}" width="${lwid}" height="${fs + 6}" rx="2" style="fill:${col}"/>
      <text x="${x - w / 2 + 2}" y="${y - h - 8}" class="vlbl" style="font-size:${fs}px">${label}</text>` : ""}</g>`;
  }
  function trackPts(lane, n, dir, u0, u1, opt = {}) {
    const pts = [], steps = Math.max(2, Math.ceil((u1 - u0) / 0.03));
    for (let j = 0; j <= steps; j++) {
      const u = u0 + ((u1 - u0) * j) / steps;
      let off = 0.5;
      if (opt.swerve) off = 0.5 + opt.swerve * Math.sin(Math.min(1, u * 1.4) * Math.PI / 2);
      const p = opt.reverse ? pOf(dir === "in" ? "out" : "in", u) : pOf(dir, u);
      pts.push([ex(n, lane + off, p), ey(p)]);
    }
    return pts;
  }
  const poly = (pts) => pts.map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join(" ");
  function arrow(pts, col, size = 13) {
    if (pts.length < 2) return "";
    const [x2, y2] = pts[pts.length - 1], [x1, y1] = pts[Math.max(0, pts.length - 3)];
    const a = Math.atan2(y2 - y1, x2 - x1), s = size;
    const p1 = [x2 + Math.cos(a) * s * .6, y2 + Math.sin(a) * s * .6], p2 = [x2 + Math.cos(a + 2.5) * s, y2 + Math.sin(a + 2.5) * s], p3 = [x2 + Math.cos(a - 2.5) * s, y2 + Math.sin(a - 2.5) * s];
    return `<polygon points="${poly([p1, p2, p3])}" style="fill:${col}"/>`;
  }

  /** Full trajectory of one vehicle: passed solid (green) + ahead dashed (blue) — DataFromSky style. */
  function focusTrack(lane, n, dir, u, opt = {}) {
    let s = "";
    const passed = trackPts(lane, n, dir, 0, Math.max(0.001, u), opt);
    if (opt.ahead !== false && u < 1) {
      const ahead = trackPts(lane, n, dir, u, 1, opt);
      s += `<polyline points="${poly(ahead)}" class="tr-ahead"/>` + arrow(ahead, "var(--one-accent-emphasis)", 16);
    }
    s += `<polyline points="${poly(passed)}" class="tr-passed" style="${opt.color ? "stroke:" + opt.color : ""}"/>`;
    if (opt.ahead === false) s += arrow(passed, opt.color || "var(--one-palette-green)", 14);
    return s;
  }

  let loopId = null, lastFrame = 0, lastFeed = 0;
  let sceneRecords = { key: "", rows: [] };
  const appeared = (r) => +r.ts - uLine(r.dir) * r.dur * 1000;
  const currentVideoTime = () => V.mode === "live" ? D.clock() : new Date(V.base + V.t * 1000);
  const sceneHasData = (time) => D.available(V.ch, time, +D.clock() + 1);
  const visibleClass = (cls) => !V.classes.length || V.classes.includes(cls);
  function tracksAround(time) {
    const sec = Math.floor(+time / 1000);
    const key = V.ch + ":" + sec + ":" + V.mode;
    if (key !== sceneRecords.key) {
      const after = +time - 180000, before = +time + 26000;
      const data = runSearch({ ch: V.ch, scope: "one", laneIdx: "", cls: [], timeFrom: after, timeTo: before,
        snapshotAt: V.mode === "live" ? +D.clock() + 26000 : +D.clock() }, { limit: Infinity, sort: "time" });
      sceneRecords = { key, rows: data.items };
    }
    return sceneRecords.rows.filter((r) => visibleClass(r.cls));
  }

  function frame(now) {
    loopId = requestAnimationFrame(frame);
    if (now - lastFrame < 33) return;
    const dtSec = (now - lastFrame) / 1000; lastFrame = now;
    if (V.mode === "archive" && V.playing && !V.still) {
      V.t = Math.min(V.dur, V.t + Math.min(dtSec, 0.1) * V.speed);
      if (V.t >= V.dur || !sceneHasData(currentVideoTime())) { V.playing = false; syncPlay(); renderArchiveScale(); }
      el("tlRange").value = Math.round((V.t / V.dur) * 1000);
    }
    drawDyn();
    if (now - lastFeed > 650) { lastFeed = now; renderFeed(); }
  }
  function startLoop() { if (!loopId) { lastFrame = performance.now(); loopId = requestAnimationFrame(frame); } }
  function stopLoop() { if (loopId) cancelAnimationFrame(loopId); loopId = null; }

  function drawDyn() {
    const svg = el("scene"), ch = D.CH[V.ch], n = ch.lanes.length;
    const time = currentVideoTime(), off = !sceneHasData(time);
    el("sceneOff").hidden = !off;
    if (off) {
      el("sceneOffHint").textContent = ch.offlineAt && +time >= +ch.offlineAt ?
        offlineDuration(ch, time) : t("rev.outsideArchive");
    }
    const dyn = svg.querySelector("#dyn");
    if (!dyn) return;
    let tracks = "";
    const rows = off ? [] : tracksAround(time).filter((r) => r.seed !== V.focus?.seed);
    if (!off && V.focus) rows.push(V.focus);
    const boxes = [];
    for (const r of rows) {
      const focused = r.seed === V.focus?.seed || r.seed === V.selFeed;
      const u = (+time - appeared(r)) / (r.dur * 1000);
      if (u < 0 || u > 1 && (V.tracks !== "all" || (+time - appeared(r)) / 1000 - r.dur > 45)) continue;
      const col = V.byClass ? D.CLS[r.cls].color : "var(--one-accent-emphasis)";
      const position = pOf(r.dir, Math.min(1, u));
      const pts = trackPts(r.laneIdx, n, r.dir, 0, Math.min(1, u));
      if (V.focus?.seed === r.seed && V.mode === "archive" && (V.tracks !== "off" || V.still)) {
        tracks += focusTrack(r.laneIdx, n, r.dir, Math.min(1, u));
      } else if (V.tracks !== "off" && !V.still) {
        tracks += '<polyline points="' + poly(pts) + '" class="' + (u > 1 ? "tr-old" : "tr-live") +
          '" style="stroke:' + col + '"/>' + (u <= 1 ? arrow(pts, col, 11) : "");
      }
      if (u <= 1) {
        REC.set(r.seed, r);
        boxes.push({ rec: r, position, focused });
      }
    }
    boxes.sort((a, b) => Number(b.focused) - Number(a.focused) || a.position - b.position);
    const labels = [];
    const elements = boxes.map(({ rec, position, focused }) => {
      const x = ex(n, rec.laneIdx + 0.5, position), y = ey(position);
      const width = (clsName(rec.cls).length + 8) * 8;
      const near = focused || (position < 0.7 && labels.length < 4 &&
        labels.every((p) => Math.abs(p.y - y) > 42 || x > p.x + p.width || x + width < p.x));
      if (near) labels.push({ x, y, width });
      return vehBox(rec.laneIdx, n, rec.cls, position, rec, { dir: rec.dir, label: near, dim: V.still && !focused,
        color: focused ? "var(--one-palette-amber)" : null });
    });
    dyn.innerHTML = tracks + elements.reverse().join("");
    const osd = '<span>' + chCode(V.ch) + ' · ' + chName(V.ch) + '</span><span class="osd-r ' + V.mode + '">' +
      (V.mode === "live" ? "● " + t("video.osdLive") : t("video.osdArchive")) + " " + stamp(time) + " · UTC+7</span>";
    if (el("sceneOsd").innerHTML !== osd) el("sceneOsd").innerHTML = osd;
    if (V.mode === "archive") el("tlNow").textContent = hms(time);
  }

  function renderSceneStatic(hoverLane) {
    el("scene").innerHTML = sceneBg(V.ch, { markup: V.markup, hoverLane, selLane: S.ctx.ch === V.ch ? S.ctx.laneIdx : null }) + `<g id="dyn"></g>`;
    drawDyn();
  }

  function renderVideo() {
    el("chList").innerHTML = D.CHANNELS.map((ch) => {
      const off = !!ch.offlineAt;
      return `<button class="ch-item" data-ch="${ch.id}" aria-selected="${ch.id === V.ch}">
        <span class="dot ${off ? "dot-bad" : "dot-ok"}"></span><span class="min-w-0 flex-1"><span class="ch-name truncate">${chName(ch.id)}</span>
        <span class="text-caption text-fg-muted">${chCode(ch.id)} · ${t("ch.lanes", { n: ch.lanes.length })}${ch.lpr ? " · " + t("ch.lpr") : ""} · ${off ? "◉ " + t("ch.offline") : t("ch.online")}</span></span></button>`;
    }).join("");
    const ch = D.CH[V.ch];
    el("vInfo").textContent = V.focus && V.mode === "archive" ? t("video.focus", { id: V.focus.id, cls: clsName(V.focus.cls) }) : t("video.info", { lanes: ch.lanes.length, lines: ch.lanes.length });
    setSeg("vMode", V.mode); setSeg("vTracks", V.tracks);
    el("vByClass").checked = V.byClass; el("vMarkup").checked = V.markup;
    el("timeline").hidden = V.mode !== "archive";
    el("tlStill").disabled = !V.focus;
    el("tlStillHint").hidden = !!V.focus;
    el("tlSpeed").value = String(V.speed);
    el("vClasses").innerHTML = '<div class="text-caption">' + t("search.classes") + '</div>' +
      '<button class="btn btn-outline h-7" data-video-heavy>' + t("rev.group.truckH") + '</button>' +
      D.CLASSES.map((c) => '<label class="choice choice-dense"><input type="checkbox" class="check" data-vclass="' + c.id +
        '"' + (V.classes.includes(c.id) ? " checked" : "") + ' />' + clsName(c.id, true) + '</label>').join("");
    el("vOptions").previousElementSibling.textContent = t("rev.display") + (V.classes.length ? " (" + V.classes.length + ")" : "");
    el("tlStill").setAttribute("aria-pressed", String(V.still));
    if (V.mode === "archive") {
      el("tlFrom").textContent = hms(new Date(V.base)); el("tlTo").textContent = hms(new Date(V.base + V.dur * 1000));
      renderArchiveScale();
      el("tlRange").value = Math.round((V.t / V.dur) * 1000);
      syncPlay();
    }
    el("sceneLegend").innerHTML = V.mode === "archive" && V.focus
      ? `<span><i class="lg-line lg-passed"></i>${t("video.passed")}</span><span><i class="lg-line lg-ahead"></i>${t("video.ahead")}</span>`
      : `<span class="text-caption">${t("video.lineHint")}</span>`;
    renderSceneStatic();
    renderFeed(true);
    icons();
  }
  function syncPlay() {
    el("tlPlay").innerHTML = '<i data-lucide="' + (V.playing ? "pause" : "play") + '"></i>' + t(V.playing ? "rev.pausePlayback" : "rev.playPlayback");
    icons();
  }

  function renderFeed(force) {
    const time = currentVideoTime();
    if (!sceneHasData(time)) {
      const html = '<li class="empty">' + t("rev.noDataShort") + '</li>';
      if (el("feed").dataset.sig !== html) { el("feed").innerHTML = html; el("feed").dataset.sig = html; }
      updateFeedBtn(); return;
    }
    const top = tracksAround(time).filter((r) => +r.ts <= +time).slice(0, 12).map((rec) => ({ rec }));
    const html = top.map(({ rec }) => `<li><button class="feed-item" data-rec="${rec.seed}" aria-selected="${V.selFeed === rec.seed}">${glyph(rec.cls)}
      <span class="min-w-0 flex-1"><span class="text-body-md-medium truncate">${clsName(rec.cls)} #${rec.id}</span>
      <span class="text-caption text-fg-muted">L${rec.lane} · ${dirName(rec.dir)} · ${rec.conf}%</span></span><span class="text-caption font-mono text-fg-muted">${hms(rec.ts)}</span></button></li>`).join("");
    if (el("feed").dataset.sig !== html) { el("feed").innerHTML = html; el("feed").dataset.sig = html; }
    top.forEach(({ rec }) => REC.set(rec.seed, rec));
    updateFeedBtn();
  }
  function updateFeedBtn() {
    const r = V.selFeed && REC.get(V.selFeed);
    $("#feedSearch span").textContent = r ? t("video.findClassN", { cls: clsName(r.cls) }) : t("video.findClass");
  }

  // video interactions
  el("chList").addEventListener("click", (e) => {
    const b = e.target.closest("[data-ch]"); if (!b) return;
    const time = currentVideoTime();
    V.ch = b.dataset.ch; V.focus = null; V.still = false; V.selFeed = null;
    if (V.mode === "archive") seekArchive(time);
    setCtx({ ch: V.ch, laneIdx: null, channelIds: null, laneKeys: null });
    el("linePop").hidden = true; renderVideo();
  });
  el("vMode").addEventListener("kit:seg", (e) => { if (e.detail === "archive") enterArchive(V.focus); else { V.mode = "live"; V.focus = null; V.still = false; } renderVideo(); });
  el("vTracks").addEventListener("kit:seg", (e) => { V.tracks = e.detail; drawDyn(); });
  el("vByClass").addEventListener("change", (e) => { V.byClass = e.target.checked; drawDyn(); });
  el("vMarkup").addEventListener("change", (e) => { V.markup = e.target.checked; renderSceneStatic(); });
  function setPlay(playing) {
    V.playing = playing;
    V.still = false; el("tlStill").setAttribute("aria-pressed", "false"); syncPlay();
  }
  function moveClip(time) {
    V.t = Math.max(0, Math.min(V.dur, time));
    el("tlRange").value = Math.round((V.t / V.dur) * 1000);
    if (!sceneHasData(currentVideoTime())) setPlay(false);
    drawDyn(); renderArchiveScale();
  }
  el("tlPlay").onclick = () => {
    if (V.playing) { setPlay(false); renderArchiveScale(); return; }
    if (V.t >= V.dur) moveClip(0);
    if (sceneHasData(currentVideoTime())) setPlay(true);
  };
  el("tlRange").oninput = (e) => { setPlay(false); moveClip((e.target.value / 1000) * V.dur); };
  el("tlSpeed").onchange = (e) => { V.speed = Number(e.target.value); };
  el("tlFrame").onclick = () => { setPlay(false); moveClip(V.t + 1 / 25); };
  el("tlStill").onclick = () => {
    if (!V.focus) return;
    V.still = !V.still; V.playing = false; syncPlay();
    if (V.still) moveClip((+V.focus.ts - V.base) / 1000);
    el("tlStill").setAttribute("aria-pressed", String(V.still)); drawDyn();
  };

  function renderArchiveScale() {
    if (V.mode !== "archive") return;
    const time = currentVideoTime(), day = midnight(time), cutoff = D.recordingEnd(V.ch), first = +D.dayDate(59);
    const coverage = Math.min(86400, Math.max(0, (cutoff - +day) / 1000));
    const recorded = +day >= first && coverage > 0;
    el("vRecording").style.width = (recorded ? coverage / 864 : 0) + "%";
    el("vDate").min = iso(D.dayDate(59)); el("vDate").max = iso(D.clock());
    el("vDate").value = iso(time); el("vTime").value = hms(time);
    el("vDay").value = Math.floor((+time - +day) / 1000);
    el("vNearest").hidden = sceneHasData(time);
    el("vCoverage").textContent = recorded ? t("rev.archiveCoverage", { end: coverage >= 86400 ? "24:00" : hms(new Date(+day + coverage * 1000)) }) : t("rev.outsideArchive");
    const events = D.EVENTS.filter((e) => e.ch === V.ch && iso(e.start) === iso(day));
    el("vEvent").disabled = !events.length;
    el("vMarkers").innerHTML = events.map((e) => '<button class="day-event" style="left:' + ((+e.start - +day) / 864000) +
      '%" data-timeline-event="' + e.id + '" title="' + e.id + ' · ' + hm(e.start) + ' · ' + t("evt." + e.type) + '" aria-label="' +
      e.id + ' · ' + hm(e.start) + '"></button>').join("");
    el("tlPlay").disabled = !sceneHasData(time) && V.t < V.dur;
    el("tlFrame").disabled = !sceneHasData(time);
  }
  function seekArchive(time, { play = false, focus = null, end = null } = {}) {
    if (!Number.isFinite(+time)) return;
    V.mode = "archive"; V.focus = focus; V.still = false; V.t = 0;
    V.base = +time;
    const limit = +midnight(time) + 86400000;
    const availableUntil = sceneHasData(time) ? D.recordingEnd(V.ch) : limit;
    V.dur = Math.max(0.04, (Math.min(limit, availableUntil, end ?? limit) - V.base) / 1000);
    el("tlRange").max = 1000;
    V.playing = play && sceneHasData(time);
  }
  function enterArchive(focus) {
    if (focus) {
      V.ch = focus.ch;
      const start = Math.max(appeared(focus), +D.dayDate(59));
      seekArchive(new Date(start), { play: true, focus, end: start + (focus.dur + 3) * 1000 });
    } else {
      seekArchive(new Date(+D.clock() - 90000), { play: true });
    }
  }
  function openArchive(rec) {
    if (!rec) return;
    V.fromSearch = S.view === "search";
    REC.set(rec.seed, rec);
    enterArchive(rec);
    setCtx({ ch: rec.ch, laneIdx: rec.laneIdx, cls: [rec.cls], channelIds: null, laneKeys: null });
    closeDialogs();
    go("video", { keep: true });
    toast(t("toast.ctx", { what: chName(rec.ch) + " · " + laneName(rec.lane) + " · #" + rec.id }));
  }
  function seekAndRender(time) {
    seekArchive(time);
    renderVideo();
  }
  el("vSeek").onclick = () => seekAndRender(new Date(el("vDate").value + "T" + el("vTime").value + "Z"));
  el("vBackMin").onclick = () => seekAndRender(new Date(+currentVideoTime() - 60000));
  el("vBackTen").onclick = () => seekAndRender(new Date(+currentVideoTime() - 600000));
  el("vDay").onchange = (e) => seekAndRender(new Date(+midnight(currentVideoTime()) + +e.target.value * 1000));
  el("vNearest").onclick = () => {
    const desired = +currentVideoTime();
    seekAndRender(new Date(Math.min(D.recordingEnd(V.ch) - 2000, Math.max(+D.dayDate(59), desired))));
  };
  el("vEvent").onclick = () => {
    const time = currentVideoTime();
    const matches = D.EVENTS.filter((e) => e.ch === V.ch && iso(e.start) === iso(time))
      .sort((a, b) => Math.abs(+a.start - +time) - Math.abs(+b.start - +time));
    if (matches[0]) seekAndRender(matches[0].start);
  };
  el("vMarkers").onclick = (e) => {
    const id = e.target.closest("[data-timeline-event]")?.dataset.timelineEvent;
    if (id) seekAndRender(D.EVENTS.find((item) => item.id === id).start);
  };
  function adjacentVehicle(direction) {
    const time = +(V.focus?.ts ?? currentVideoTime()), day = +midnight(new Date(time));
    const { items } = runSearch({ ch: V.ch, scope: "one", laneIdx: "", cls: V.classes,
      timeFrom: day, timeTo: day + 86400000 }, { sort: "time", limit: Infinity });
    const target = direction < 0 ? items.find((r) => +r.ts < time) : items.findLast((r) => +r.ts > time);
    if (target) { const restore = V.fromSearch; openArchive(target); V.fromSearch = restore; }
    else toast(t("rev.noNeighbour"));
  }
  el("tlPrev").onclick = () => adjacentVehicle(-1);
  el("tlNext").onclick = () => adjacentVehicle(1);
  el("vClasses").onchange = (e) => {
    if (!e.target.dataset.vclass) return;
    const c = e.target.dataset.vclass;
    V.classes = e.target.checked ? [...V.classes, c] : V.classes.filter((id) => id !== c);
    el("vOptions").previousElementSibling.textContent = t("rev.display") + (V.classes.length ? " (" + V.classes.length + ")" : "");
    drawDyn(); renderFeed(true);
  };
  el("vClasses").onclick = (e) => {
    if (!e.target.closest("[data-video-heavy]")) return;
    V.classes = V.classes.length === D.OVERVIEW_GROUPS.truckH.length && V.classes.every((c) => D.OVERVIEW_GROUPS.truckH.includes(c)) ? [] : D.OVERVIEW_GROUPS.truckH.slice();
    renderVideo();
  };
  el("vSaveFrame").onclick = () => {
    const svg = el("scene"), copy = svg.cloneNode(true);
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    copy.setAttribute("width", "960"); copy.setAttribute("height", "540");
    const elements = [...svg.querySelectorAll("*")], clones = [...copy.querySelectorAll("*")];
    elements.forEach((node, i) => {
      const css = getComputedStyle(node);
      ["fill", "stroke", "stroke-width", "stroke-dasharray", "font-size", "font-family", "font-weight", "opacity"].forEach((key) => {
        if (node.hasAttribute(key)) return;
        const value = css.getPropertyValue(key);
        if (value) clones[i].style.setProperty(key, value);
      });
    });
    window.downloadTrafficFile(chCode(V.ch) + "-" + stamp(currentVideoTime()).replace(/[: ]/g, "-") + ".svg",
      new XMLSerializer().serializeToString(copy), "image/svg+xml");
  };
  el("vClip").onclick = () => toast(t("rev.clipUnavailable"));

  // line click → popover with lane mini-report (GoodVision)
  const sceneSvg = el("scene");
  sceneSvg.addEventListener("mouseover", (e) => { const g = e.target.closest(".sc-line"); $$(".sc-line", sceneSvg).forEach((x) => x.classList.toggle("hover", x === g)); });
  sceneSvg.addEventListener("click", (e) => {
    const g = e.target.closest(".sc-line");
    if (g) { openLinePop(+g.dataset.lane, e); return; }
    const v = e.target.closest(".veh");
    if (v) { const r = REC.get(v.dataset.seed); if (r) { V.selFeed = r.seed; if (V.mode === "archive") { enterArchive(r); setPlay(false); renderVideo(); } else openVehicle(r); } return; }
    el("linePop").hidden = true;
  });
  function openLinePop(i, ev) {
    const ch = D.CH[V.ch], lane = ch.lanes[i], time = currentVideoTime(), nowH = time.getUTCHours();
    const day = Math.round((+D.dayDate(0) - +midnight(time)) / 86400000);
    const hours = [nowH - 5, nowH - 4, nowH - 3, nowH - 2, nowH - 1, nowH].filter((h) => h >= 0);
    const cols = hours.map((h) => ({ label: pad(h), title: `${pad(h)}:00`, row: Object.fromEntries(ALL_CLS.map((c) => [c, D.count(V.ch, i, c, day, h)])), drill: { day, hour: h, ch: V.ch, laneIdx: i }, partial: h === nowH }));
    const total = cols.reduce((a, c) => a + ALL_CLS.reduce((x, k) => x + c.row[k], 0), 0);
    setCtx({ ch: V.ch, laneIdx: i, channelIds: null, laneKeys: null, ...(V.mode === "archive" && !V.fromSearch ?
      { period: "custom", from: iso(time), to: iso(time), timeFrom: null, timeTo: null, range: null } : {}) });
    renderSceneStatic();
    const pop = el("linePop");
    pop.innerHTML = `<div class="flex items-center gap-2"><div class="min-w-0"><div class="text-heading-sm">${t("video.lineTitle", { n: lane.n })}</div>
      <div class="text-caption text-fg-muted">${t("video.lineSub", { dir: dirName(lane.dir) })} · ${fmtN(total)}</div></div>
      <button class="btn btn-icon ml-auto" data-close-pop aria-label="${t("common.close")}"><i data-lucide="x"></i></button></div>
      <div class="bars bars-mini">${stackedBars(cols, ALL_CLS, { every: 1 })}</div>
      <div class="flex gap-2 mt-2"><button class="btn btn-primary" data-lane-report="${i}"><i data-lucide="chart-column"></i>${t("video.lineReport")}</button>
      <button class="btn btn-outline" data-lane-search="${i}"><i data-lucide="search"></i>${t("video.lineSearch")}</button></div>`;
    pop.hidden = false;
    const wrap = el("sceneWrap").getBoundingClientRect(), f = Math.min(wrap.width / 960, wrap.height / 540);
    const ox = (wrap.width - 960 * f) / 2, oy = (wrap.height - 540 * f) / 2;
    const x = ox + ex(ch.lanes.length, i + 0.5, PL) * f, y = oy + ey(PL) * f;
    const pw = pop.offsetWidth, ph = pop.offsetHeight;
    pop.style.left = Math.max(8, Math.min(wrap.width - pw - 8, x + 24)) + "px";
    pop.style.top = Math.max(8, y - ph - 24) + "px";
    icons();
  }
  el("linePop").addEventListener("click", (e) => {
    if (e.target.closest("[data-close-pop]")) { el("linePop").hidden = true; return; }
    const r = e.target.closest("[data-lane-report]"), s = e.target.closest("[data-lane-search]");
    if (r) toLaneReport(V.ch, +r.dataset.laneReport);
    if (s) toSearch({ ch: V.ch, laneIdx: +s.dataset.laneSearch, cls: S.ctx.cls });
  });
  el("feed").addEventListener("click", (e) => {
    const b = e.target.closest("[data-rec]"); if (!b) return;
    V.selFeed = b.dataset.rec; const r = REC.get(V.selFeed);
    setCtx({ cls: [r.cls] }); renderFeed(); openVehicle(r);
  });
  el("feedSearch").addEventListener("click", () => {
    const r = V.selFeed && REC.get(V.selFeed);
    const center = +(r?.ts ?? currentVideoTime());
    const around = V.mode === "archive" ? { timeFrom: center - 300000, timeTo: center + 300000 } : {};
    toSearch({ ch: V.ch, laneIdx: null, cls: r ? [r.cls] : S.ctx.cls, ...around });
  });

  /* ============================== cross-view handoffs ============================== */
  const REC = new Map();
  function resetAttrs() { Object.assign(SR.f, { dir: "", line: "", trailer: false, body: "", make: "",
    speedFrom: "", speedTo: "", conf: "", dailyFrom: "", dailyTo: "" }); }
  function toSearch({ ch, laneIdx, cls, period, range, timeFrom, timeTo }) {
    const keepPeriod = !period && !range && timeFrom == null;
    setCtx({ ch, laneIdx: laneIdx == null ? null : laneIdx, cls: cls || [], period: period || (timeFrom != null ? "custom" : S.ctx.period),
      from: keepPeriod ? S.ctx.from : null, to: keepPeriod ? S.ctx.to : null,
      timeFrom: timeFrom ?? (keepPeriod ? S.ctx.timeFrom : null), timeTo: timeTo ?? (keepPeriod ? S.ctx.timeTo : null),
      range: range ?? null, channelIds: null, laneKeys: null, snapshotAt: null });
    closeDialogs(); resetAttrs();
    go("search");
    toast(t("toast.ctx", { what: [ch ? chName(ch) : t("search.chipAllCh"), laneIdx != null && ch ? laneName(D.CH[ch].lanes[laneIdx].n) : null, clsSummary(cls || [])].filter(Boolean).join(" · ") }));
  }
  function toLaneReport(ch, laneIdx, cls) {
    setCtx({ ch, laneIdx, cls: cls || S.ctx.cls, channelIds: null, laneKeys: null });
    closeDialogs();
    go("report");
    toast(t("toast.ctx", { what: `${chName(ch)} · ${laneName(D.CH[ch].lanes[laneIdx].n)}` }));
  }
  function closeDialogs() { $$("dialog[open]").forEach((d) => d.close()); el("linePop").hidden = true; }

  document.addEventListener("click", (e) => {
    const v = e.target.closest("[data-open-video]");
    if (v) { V.ch = v.dataset.openVideo; V.mode = "live"; V.focus = null; V.fromSearch = false; V.selFeed = null; setCtx({ ch: V.ch, laneIdx: null }); go("video", { keep: true }); return; }
    const r = e.target.closest("[data-open-report]");
    if (r) { setCtx({ ch: r.dataset.openReport, laneIdx: null, channelIds: null, laneKeys: null, timeFrom: null, timeTo: null, range: null, period: "day" }); go("report"); return; }
    const ev = e.target.closest("[data-open-event]");
    if (ev) { openEvent(ev.dataset.openEvent); return; }
    const mc = e.target.closest("[data-drill-cls]");
    if (mc) { toSearch({ ch: null, cls: D.OVERVIEW_GROUPS[mc.dataset.drillCls] || [mc.dataset.drillCls], period: "day" }); return; }
    const seg = e.target.closest(".bseg[data-drill]");
    if (seg && !seg.closest("#rChart")) {
      const d = JSON.parse(seg.dataset.drill);
      toSearch({ ch: d.ch || null, laneIdx: d.laneIdx, cls: d.group ? D.OVERVIEW_GROUPS[d.cls] : [d.cls], period: "day", range: { day: d.day, hour: d.hour } });
    }
  });

  /* ============================== SEARCH BY CLASS (4.6) ============================== */
  const SR = {
    f: { cls: [], period: "day", from: null, to: null, scope: "one", ch: "ch1", laneIdx: "", dir: "", line: "", trailer: false, body: "", make: "", range: null,
      timeFrom: null, timeTo: null, speedFrom: "", speedTo: "", conf: "", dailyFrom: "", dailyTo: "" },
    page: 1, size: 24, sort: "time", view: "tiles", demo: "data", selected: new Map(),
  };
  function combos(f) {
    const chs = f.channelIds ? f.channelIds.map((id) => D.CH[id]) : f.scope === "all" ? D.CHANNELS : [D.CH[f.ch]];
    const cls = f.cls.length ? f.cls : ALL_CLS, out = [];
    chs.forEach((ch) => ch.lanes.forEach((l, i) => {
      if (f.laneKeys && !f.laneKeys.has(`${ch.id}:${i}`)) return;
      if (f.scope === "one" && f.laneIdx !== "" && +f.laneIdx !== i) return;
      if (f.dir && l.dir !== f.dir) return;
      if (f.line) {
        if (f.line[0] === "L" && f.scope === "one" && +f.line.slice(1) - 1 !== i) return;
        if (f.line === "Zin" && l.dir !== "in") return;
        if (f.line === "Zout" && l.dir !== "out") return;
      }
      cls.forEach((c) => { out.push({ ch: ch.id, i, cls: c }); });
    }));
    return out;
  }
  function slots(f) {
    const out = [];
    if (f.range) {
      const hrs = f.range.hour == null ? H24.slice().reverse() : [f.range.hour];
      hrs.forEach((h) => out.push({ day: f.range.day, hour: h, q: f.range.q }));
      return out;
    }
    periodDays(f).forEach((d) => { for (let h = 23; h >= 0; h--) out.push({ day: d, hour: h }); });
    return out;
  }
  function runSearch(f, { offset = 0, limit = SR.size, sort = SR.sort, id = null } = {}) {
    const cs = combos(f), ss = slots(f);
    const now = f.snapshotAt == null ? D.clock() : new Date(f.snapshotAt);
    const filterRecords = !!(id || f.trailer || f.body || f.make || f.speedFrom || f.speedTo || f.conf || f.dailyFrom || f.dailyTo);
    const sortAll = sort !== "time";
    const matches = (r) => (!f.trailer || r.trailer) && (!f.body || f.body === r.body) &&
      (!f.make || r.make.toLowerCase().includes(f.make.toLowerCase())) &&
      (!f.speedFrom || r.speed >= +f.speedFrom) && (!f.speedTo || r.speed <= +f.speedTo) &&
      (!f.conf || r.conf >= +f.conf) &&
      ((!f.dailyFrom && !f.dailyTo) || withinDaily(hm(r.ts), f.dailyFrom, f.dailyTo));
    let total = 0; const items = [];
    for (const s of ss) {
      const slotRecs = [];
      const begin = s.q == null ? -Infinity : +slotStart(s.day, s.hour, s.q);
      const end = s.q == null ? Infinity : begin + 900000;
      for (const c of cs) {
        const bucket = D.bucket(c.ch, c.i, c.cls, s.day, s.hour, Math.max(begin, f.timeFrom ?? -Infinity), Math.min(end, f.timeTo ?? Infinity), now);
        const n = bucket.stop - bucket.skip;
        if (!filterRecords && !sortAll && items.length >= limit) { total += n; continue; }
        for (let k = bucket.skip; k < bucket.stop; k++) {
          if (id && 40000 + D.hash(D.bucketSeed(c.ch, c.i, c.cls, bucket, k)) % 59999 !== id) continue;
          const record = D.bucketRecord(c.ch, c.i, c.cls, bucket, k);
          if (matches(record)) slotRecs.push(record);
        }
      }
      if (slotRecs.length) {
        if (sortAll) for (const r of slotRecs) items.push(r);
        else if (items.length < limit) {
          const start = Math.max(0, offset - total);
          if (start < slotRecs.length) { slotRecs.sort(newest); items.push(...slotRecs.slice(start, start + limit - items.length)); }
        }
        total += slotRecs.length;
      }
    }
    if (sortAll) {
      items.sort((a, b) => (sort === "class" ? D.CLS[a.cls].n - D.CLS[b.cls].n : b[sort] - a[sort]) || newest(a, b));
      return { total, items: items.slice(offset, offset + limit), snapshotAt: +now };
    }
    return { total, items, snapshotAt: +now };
  }
  function newest(a, b) { return b.ts - a.ts || a.seed.localeCompare(b.seed); }
  function withinDaily(value, from, to) {
    if (from && to && from > to) return value >= from || value < to;
    return (!from || value >= from) && (!to || value < to);
  }

  function renderSearchFilters() {
    const f = SR.f;
    el("grpChips").innerHTML = [["all", ALL_CLS], ["heavy", D.GROUPS.heavy], ["two", D.GROUPS.two]].map(([g, list]) => {
      const on = g === "all" ? !f.cls.length || f.cls.length === ALL_CLS.length : list.every((c) => f.cls.includes(c)) && f.cls.length === list.length;
      return `<button class="btn btn-toggle h-7 px-2 text-label" aria-pressed="${on}" data-grp="${g}">${t("grp." + g)}</button>`;
    }).join("");
    el("clsTiles").innerHTML = D.CLASSES.map((c) => `<button class="cls-tile" aria-pressed="${f.cls.includes(c.id)}" data-cls="${c.id}" title="${clsName(c.id, true)}">
      ${glyph(c.id)}<span class="cls-tile-name">${clsName(c.id)}</span><span class="cls-tile-no">${c.n}</span></button>`).join("");
    setSeg("sPeriod", f.period === "custom" ? null : f.period);
    const [a, b] = searchBounds(f);
    el("sFrom").value = dateTimeValue(new Date(a)); el("sTo").value = dateTimeValue(new Date(b));
    el("sSort").value = SR.sort;
    for (const [id, key] of searchFields) el(id).value = f[key];
    setSeg("sScope", f.scope);
    el("sCh").innerHTML = D.CHANNELS.map((c) => `<option value="${c.id}" ${c.id === f.ch ? "selected" : ""}>${chCode(c.id)} · ${chName(c.id)}</option>`).join("");
    el("sCh").disabled = f.scope === "all";
    const lanes = D.CH[f.ch].lanes;
    el("sLane").innerHTML = `<option value="">${t("common.allLanes")}</option>` + lanes.map((l, i) => `<option value="${i}" ${String(i) === f.laneIdx ? "selected" : ""}>${laneName(l.n)} · ${dirName(l.dir)}</option>`).join("");
    el("sLane").disabled = f.scope === "all";
    el("sDir").innerHTML = `<option value="">${t("common.allDirs")}</option>` + ["in", "out"].map((d) => `<option value="${d}" ${d === f.dir ? "selected" : ""}>${dirName(d)}</option>`).join("");
    el("sLine").innerHTML = `<option value="">${t("common.allLines")}</option>` +
      (f.scope === "one" ? lanes.map((l) => `<option value="L${l.n}" ${f.line === "L" + l.n ? "selected" : ""}>${t("line.L", { n: l.n })}</option>`).join("") : "") +
      `<option value="Zin" ${f.line === "Zin" ? "selected" : ""}>${t("line.Zin")}</option><option value="Zout" ${f.line === "Zout" ? "selected" : ""}>${t("line.Zout")}</option>`;
    el("sTrailer").checked = f.trailer;
    const bodies = [...new Set(Object.values(D.BODIES).flat())];
    el("sBody").innerHTML = `<option value="">${t("body.any")}</option>` + bodies.map((b) => `<option value="${b}" ${b === f.body ? "selected" : ""}>${t("body." + b)}</option>`).join("");
    el("sMake").value = f.make;
    el("makeList").innerHTML = [...new Set(Object.values(D.MAKES).flat())].filter((m) => m !== "—").map((m) => `<option value="${m}">`).join("");
  }
  function chips() {
    const f = SR.f, out = [];
    (f.cls.length ? f.cls : []).forEach((c) => out.push([`cls:${c}`, dot(c) + clsName(c)]));
    if (!f.cls.length) out.push([null, t("grp.all")]);
    out.push([null, `<i data-lucide="calendar"></i>${periodLabel(f)}`]);
    if (f.range) out.push(["range", `<i data-lucide="clock"></i>${f.range.day ? dm(D.dayDate(f.range.day)) + " " : ""}${f.range.hour == null ? "" : `${pad(f.range.hour)}:${pad((f.range.q || 0) * 15)}–${f.range.q != null ? `${pad(f.range.hour + (f.range.q === 3 ? 1 : 0))}:${pad(f.range.q === 3 ? 0 : (f.range.q + 1) * 15)}` : `${pad(f.range.hour + 1)}:00`}`}`]);
    out.push([f.scope === "all" ? null : "scope", `<i data-lucide="cctv"></i>${f.scope === "all" ? t("search.chipAllCh") : chName(f.ch)}`]);
    if (f.scope === "one" && f.laneIdx !== "") out.push(["laneIdx", laneName(D.CH[f.ch].lanes[+f.laneIdx].n)]);
    if (f.dir) out.push(["dir", dirName(f.dir)]);
    if (f.line) out.push(["line", f.line[0] === "L" ? t("line.L", { n: f.line.slice(1) }) : t("line." + f.line)]);
    if (f.trailer) out.push(["trailer", t("search.chipTrailer")]);
    if (f.body) out.push(["body", t("body." + f.body)]);
    if (f.make) out.push(["make", escapeHtml(f.make)]);
    if (f.channelIds && f.scope === "all" && f.channelIds.length < D.CHANNELS.length) {
      out.splice(out.findIndex(([, name]) => name.includes('data-lucide="cctv"')), 1,
        ["scope", t("common.selected", { n: f.channelIds.length })]);
    }
    if (f.laneKeys?.size > 1) out.push([null, t("rev.laneCount", { n: f.laneKeys.size })]);
    if (f.speedFrom || f.speedTo) out.push(["speed", t("rev.speed") + " " + (f.speedFrom || "0") + "–" + (f.speedTo || "∞") + " km/h"]);
    if (f.conf) out.push(["conf", t("rev.confidence") + " " + f.conf + "%"]);
    if (f.dailyFrom || f.dailyTo) out.push(["daily", t("rev.dailyWindow") + " " + (f.dailyFrom || "00:00") + "–" + (f.dailyTo || "24:00")]);
    return out.map(([k, h]) => `<span class="chip">${h}${k ? `<button class="chip-x" data-chip="${k}" aria-label="${t("common.reset")}"><i data-lucide="x"></i></button>` : ""}</span>`).join("");
  }
  function renderSearch() {
    renderSearchFilters();
    const f = SR.f;
    el("sChips").innerHTML = chips();
    setSeg("sView", SR.view); setSeg("sDemo", SR.demo);
    const isData = SR.demo === "data";
    let res = { total: 0, items: [] };
    const start = (SR.page - 1) * SR.size;
    if (isData) res = runSearch(f, { offset: start });
    SR.last = res;
    res.items.forEach((r) => REC.set(r.seed, r));
    el("sCount").textContent = isData ? (res.total ? t("rev.pageRange", {
      first: fmtN(start + 1), last: fmtN(start + res.items.length), total: fmtN(res.total)
    }) : t("search.found", { n: "0" })) : "";
    const has = isData && res.total > 0;
    el("sBody2").hidden = !has; el("sEmpty").hidden = !(isData && !res.total);
    el("sLoading").hidden = SR.demo !== "loading"; el("sError").hidden = SR.demo !== "error";
    if (SR.demo === "loading") el("sLoading").innerHTML = Array.from({ length: 8 }, () => `<div class="tile"><div class="skeleton thumb-sk"></div><div class="skeleton h-4 mt-2"></div><div class="skeleton h-3 mt-1"></div></div>`).join("");
    el("sTiles").hidden = SR.view !== "tiles"; el("sTable").hidden = SR.view !== "list";
    if (has) {
      if (SR.view === "tiles") {
        el("sTiles").innerHTML = res.items.map((r) => `<div class="tile" data-rec="${r.seed}" tabindex="0">
          <div class="thumb">${thumb(r)}<span class="thumb-conf">${r.conf}%</span></div>
          <div class="tile-row">${searchCheckbox(r)}<span class="cls-lbl">${dot(r.cls)}${clsName(r.cls)}</span><span class="text-caption font-mono text-fg-muted ml-auto">${dt(r.ts, true)}</span></div>
          <div class="text-caption text-fg-muted truncate">${chName(r.ch)}</div>
          <div class="tile-row"><span class="text-caption text-fg-muted">${laneName(r.lane)} · ${dirName(r.dir)}</span>
          <button class="btn btn-subtle h-7 px-2 text-label ml-auto" data-archive="${r.seed}"><i data-lucide="history"></i>${t("search.toArchive")}</button></div></div>`).join("");
      } else {
        el("sTable").innerHTML = `<thead><tr><th></th><th>${t("search.colThumb")}</th><th>${t("common.time")}</th><th>${t("common.channel")}</th><th>${t("common.lane")}</th><th>${t("common.direction")}</th><th>${t("common.class")}</th><th class="num">${t("rev.speed")}</th><th class="num">${t("common.conf")}</th><th>${t("search.colPlate")}</th><th>${t("search.colTrack")}</th><th></th></tr></thead><tbody>` +
          res.items.map((r) => `<tr data-clickable data-rec="${r.seed}"><td>${searchCheckbox(r)}</td><td><div class="thumb thumb-sm">${thumb(r)}</div></td><td class="font-mono nowrap">${dt(r.ts, true)}</td>
          <td>${chName(r.ch)}</td><td>${r.lane}</td><td>${dirName(r.dir)}</td><td><span class="cls-lbl">${dot(r.cls)}${clsName(r.cls, true)}</span></td><td class="num">${r.speed}</td><td class="num">${r.conf}%</td>
          <td class="font-mono">${r.plate || `<span class="text-fg-subtle">${t("search.noLpr")}</span>`}</td><td class="font-mono text-fg-muted">#${r.id}</td>
          <td class="text-right"><button class="btn btn-subtle h-7 px-2 text-label" data-archive="${r.seed}"><i data-lucide="history"></i>${t("search.toArchive")}</button></td></tr>`).join("") + "</tbody>";
      }
      const pages = Math.ceil(res.total / SR.size) || 1;
      el("sPrev").disabled = SR.page <= 1; el("sMore").disabled = SR.page >= pages;
      el("sPage").value = SR.page; el("sPage").max = pages; el("sPageSize").value = SR.size;
    }
    renderSelected();
    icons();
  }
  function searchCheckbox(r) {
    return '<input type="checkbox" class="check" data-select-vehicle="' + r.seed + '" aria-label="' +
      t("rev.selectVehicle", { id: r.id }) + '"' + (SR.selected.has(r.seed) ? " checked" : "") + ' />';
  }
  function renderSelected() {
    el("sOpenSelected").hidden = !SR.selected.size;
    el("sOpenSelected").textContent = t("rev.openSelected", { n: SR.selected.size });
    el("sExportSelected").disabled = !SR.selected.size;
    el("sExportSelected").textContent = t("rev.exportSelected", { n: SR.selected.size });
  }
  function searchBounds(f) {
    if (f.timeFrom != null) return [f.timeFrom, f.timeTo];
    if (f.range) {
      const start = f.range.hour == null ? +D.dayDate(f.range.day) : +slotStart(f.range.day, f.range.hour, f.range.q);
      return [start, start + (f.range.hour == null ? 86400000 : f.range.q == null ? 3600000 : 900000)];
    }
    return reportWindow(f, D.clock());
  }
  const searchFields = [["sSpeedFrom", "speedFrom"], ["sSpeedTo", "speedTo"], ["sConfidence", "conf"], ["sDailyFrom", "dailyFrom"], ["sDailyTo", "dailyTo"]];
  function syncSearchContext() {
    const f = SR.f;
    const [start, end] = searchBounds(f);
    setCtx({ ch: f.scope === "all" ? null : f.ch, laneIdx: f.scope === "one" && f.laneIdx !== "" ? +f.laneIdx : null,
      cls: f.cls.slice(), period: f.period, from: f.from, to: f.to, range: f.range, channelIds: f.channelIds, laneKeys: f.laneKeys,
      snapshotAt: f.snapshotAt, timeFrom: f.range ? start : f.timeFrom, timeTo: f.range ? end : f.timeTo });
  }
  function searchChanged(p) {
    Object.assign(SR.f, p); SR.page = 1; SR.selected.clear();
    el("sTimeError").textContent = "";
    syncSearchContext();
    renderSearch();
  }
  el("clsTiles").addEventListener("click", (e) => {
    const b = e.target.closest("[data-cls]"); if (!b) return;
    const c = b.dataset.cls, cls = SR.f.cls.includes(c) ? SR.f.cls.filter((x) => x !== c) : [...SR.f.cls, c];
    searchChanged({ cls });
  });
  el("grpChips").addEventListener("click", (e) => {
    const b = e.target.closest("[data-grp]"); if (!b) return;
    searchChanged({ cls: b.dataset.grp === "all" ? [] : D.GROUPS[b.dataset.grp].slice() });
  });
  el("clsClear").addEventListener("click", () => searchChanged({ cls: [] }));
  el("sPeriod").addEventListener("kit:seg", (e) => searchChanged({ period: e.detail, from: null, to: null, range: null, timeFrom: null, timeTo: null, snapshotAt: null }));
  function applySearchTime(from, to) {
    if (!Number.isFinite(from) || !Number.isFinite(to) || to <= from) { el("sTimeError").textContent = t("rev.invalidRange"); return; }
    searchChanged({ period: "custom", timeFrom: from, timeTo: to, from: iso(new Date(from)), to: iso(new Date(to - 1)), range: null, snapshotAt: null });
  }
  ["sFrom", "sTo"].forEach((id) => el(id).addEventListener("change", () => applySearchTime(+new Date(el("sFrom").value + "Z"), +new Date(el("sTo").value + "Z"))));
  for (const [id, key] of searchFields) el(id).addEventListener("change", (e) => {
    if (e.target.checkValidity()) searchChanged({ [key]: e.target.value });
  });
  el("sScope").addEventListener("kit:seg", (e) => searchChanged({ scope: e.detail, laneIdx: "", line: "", channelIds: null, laneKeys: null }));
  el("sCh").addEventListener("change", (e) => searchChanged({ ch: e.target.value, laneIdx: "", line: "", channelIds: null, laneKeys: null }));
  el("sLane").addEventListener("change", (e) => searchChanged({ laneIdx: e.target.value, laneKeys: null }));
  el("sDir").addEventListener("change", (e) => searchChanged({ dir: e.target.value }));
  el("sLine").addEventListener("change", (e) => searchChanged({ line: e.target.value }));
  el("sTrailer").addEventListener("change", (e) => searchChanged({ trailer: e.target.checked }));
  el("sBody").addEventListener("change", (e) => searchChanged({ body: e.target.value }));
  let makeTimer;
  el("sMake").addEventListener("input", (e) => {
    clearTimeout(makeTimer);
    makeTimer = setTimeout(() => { if (S.view === "search") searchChanged({ make: e.target.value.trim() }); }, 300);
  });
  el("sSort").addEventListener("change", (e) => { SR.sort = e.target.value; SR.page = 1; renderSearch(); });
  el("sView").addEventListener("kit:seg", (e) => { SR.view = e.detail; renderSearch(); });
  el("sDemo").addEventListener("kit:seg", (e) => { SR.demo = e.detail; renderSearch(); });
  el("sRetry").addEventListener("click", () => { SR.demo = "data"; renderSearch(); });
  el("sReset").addEventListener("click", () => {
    resetAttrs();
    searchChanged({ cls: [], laneIdx: "", range: null, channelIds: null, laneKeys: null, scope: "all", timeFrom: null, timeTo: null, period: "day", snapshotAt: null });
  });
  function searchPage(page) {
    const last = Math.max(1, Math.ceil(SR.last.total / SR.size));
    SR.page = Math.min(last, Math.max(1, page || 1));
    renderSearch();
    el("sBody2").scrollIntoView({ block: "nearest" });
  }
  el("sMore").onclick = () => searchPage(SR.page + 1);
  el("sPrev").onclick = () => searchPage(SR.page - 1);
  el("sPage").onchange = (e) => searchPage(Number(e.target.value));
  el("sPageSize").onchange = (e) => { SR.size = Number(e.target.value); searchPage(1); };
  el("sChips").addEventListener("click", (e) => {
    const b = e.target.closest("[data-chip]"); if (!b) return;
    const k = b.dataset.chip;
    if (k.startsWith("cls:")) return searchChanged({ cls: SR.f.cls.filter((c) => c !== k.slice(4)) });
    const reset = { scope: { scope: "all", laneIdx: "", line: "", channelIds: null, laneKeys: null }, laneIdx: { laneIdx: "" }, dir: { dir: "" }, line: { line: "" }, trailer: { trailer: false }, body: { body: "" }, make: { make: "" }, speed: { speedFrom: "", speedTo: "" }, conf: { conf: "" }, daily: { dailyFrom: "", dailyTo: "" }, range: { range: null, timeFrom: null, timeTo: null } }[k];
    searchChanged(reset);
  });
  el("sTiles").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.matches(".tile[data-rec]")) openVehicle(REC.get(e.target.dataset.rec));
  });
  document.querySelector('[data-view="search"]').addEventListener("change", (e) => {
    const key = e.target.dataset.selectVehicle;
    if (!key) return;
    if (e.target.checked) SR.selected.set(key, REC.get(key)); else SR.selected.delete(key);
    renderSelected();
  });
  document.querySelector('[data-view="search"]').addEventListener("click", (e) => {
    const recent = e.target.closest("[data-recent]");
    if (recent) { const now = +D.clock(); applySearchTime(now - +recent.dataset.recent * 60000, now); return; }
    if (e.target.closest("[data-select-vehicle]")) return;
    const a = e.target.closest("[data-archive]");
    if (a) { e.stopPropagation(); openArchive(REC.get(a.dataset.archive)); return; }
    const r = e.target.closest(".tile[data-rec], tr[data-rec]");
    if (r) openVehicle(REC.get(r.dataset.rec));
  });

  /* ============================== LANE REPORT (7.8) ============================== */
  const RP = { chs: D.CHANNELS.map((c) => c.id), lanes: null, cls: ALL_CLS.slice(), period: "day", from: null, to: null,
    timeFrom: null, timeTo: null, step: 60 };
  let appliedReport = copyReport(RP), reportDemo = "data", detailPage = 1, stepChange = null;
  const reportCache = new WeakMap();
  function copyReport(spec) {
    return { ...spec, chs: spec.chs.slice(), cls: spec.cls.slice(), lanes: spec.lanes ? new Set(spec.lanes) : null, snapshotAt: +D.clock() };
  }
  function specSignature(spec) {
    return JSON.stringify([spec.chs, spec.lanes ? [...spec.lanes].sort() : null, spec.cls, spec.period, spec.from, spec.to, spec.timeFrom, spec.timeTo, spec.step]);
  }
  function stepsFor(o) {
    const n = periodDays(o).length;
    if (n <= 1) return [15, 60];
    if (n <= 7) return [60, 1440];
    return [1440];
  }
  function fixStep() {
    const allowed = stepsFor(RP);
    if (!allowed.includes(RP.step)) { stepChange = RP.step = allowed.at(-1); }
  }
  function repRows(spec) {
    const rows = [];
    spec.chs.forEach((id) => D.CH[id].lanes.forEach((l, i) => { if (!spec.lanes || spec.lanes.has(`${id}:${i}`)) rows.push({ ch: id, i, lane: l }); }));
    return rows;
  }
  function renderRepFilters() {
    el("rChLbl").textContent = RP.chs.length === D.CHANNELS.length ? t("report.allCh", { n: RP.chs.length }) : RP.chs.length === 1 ? chName(RP.chs[0]) : t("common.selected", { n: RP.chs.length });
    const allLanes = []; RP.chs.forEach((id) => D.CH[id].lanes.forEach((_, i) => allLanes.push(`${id}:${i}`)));
    const selLanes = RP.lanes ? allLanes.filter((k) => RP.lanes.has(k)) : allLanes;
    el("rLaneLbl").textContent = selLanes.length === allLanes.length ? t("report.allLanes", { n: allLanes.length }) : selLanes.length === 1 ? `${chName(selLanes[0].split(":")[0])} · ${laneName(+selLanes[0].split(":")[1] + 1)}` : t("common.selected", { n: selLanes.length });
    el("rClsLbl").textContent = RP.cls.length === ALL_CLS.length ? t("report.allCls", { n: ALL_CLS.length }) : clsSummary(RP.cls);
    el("rChMenu").innerHTML = `<label class="choice choice-dense"><input type="checkbox" class="check check-dense" data-rch="*" ${RP.chs.length === D.CHANNELS.length ? "checked" : ""}/><b>${t("common.all")}</b></label>` +
      D.CHANNELS.map((c) => `<label class="choice choice-dense"><input type="checkbox" class="check check-dense" data-rch="${c.id}" ${RP.chs.includes(c.id) ? "checked" : ""}/>${chCode(c.id)} · ${chName(c.id)}</label>`).join("");
    el("rLaneMenu").innerHTML = RP.chs.map((id) => `<div class="pop-grp">${chName(id)}</div>` + D.CH[id].lanes.map((l, i) => `<label class="choice choice-dense"><input type="checkbox" class="check check-dense" data-rlane="${id}:${i}" ${!RP.lanes || RP.lanes.has(`${id}:${i}`) ? "checked" : ""}/>${laneName(l.n)} · ${dirName(l.dir)}</label>`).join("")).join("");
    el("rClsMenu").innerHTML = `<div class="pop-chips">${[["all", ALL_CLS], ["heavy", D.GROUPS.heavy], ["two", D.GROUPS.two]].map(([g]) => `<button class="btn btn-outline h-7 px-2 text-label" data-rgrp="${g}">${t("grp." + g)}</button>`).join("")}</div>` +
      D.CLASSES.map((c) => `<label class="choice choice-dense"><input type="checkbox" class="check check-dense" data-rcls="${c.id}" ${RP.cls.includes(c.id) ? "checked" : ""}/>${dot(c.id)}${c.n}. ${clsName(c.id, true)}</label>`).join("");
    setSeg("rPeriod", RP.period === "custom" ? null : RP.period);
    const [a, b] = RP.timeFrom != null ? [iso(new Date(RP.timeFrom)), iso(new Date(RP.timeTo - 1))] : RP.period === "custom" ? [RP.from, RP.to] : periodDates(RP.period);
    el("rFrom").value = a; el("rTo").value = b;
    const allowed = stepsFor(RP);
    el("rStep").innerHTML = [15, 60, 1440].map((step) => '<button class="btn" value="' + step + '" aria-pressed="' +
      (step === RP.step) + '"' + (allowed.includes(step) ? "" : ' aria-disabled="true" aria-describedby="rDraftNotice"') +
      ' title="' + (allowed.includes(step) ? "" : t("rev.stepLimit", { step: t("step." + step) })) + '">' + t("step." + step) + '</button>').join("");
    setSeg("rDemo", reportDemo);
    const dirty = specSignature(RP) !== specSignature(appliedReport);
    el("rDraftNotice").textContent = [dirty ? t("rev.draftReport") : "", stepChange ? t("rev.stepChanged", { step: t("step." + stepChange) }) : "",
      allowed.length < 3 ? t("rev.stepHint") : ""].filter(Boolean).join(" · ");
  }
  function computeReport(spec) {
    if (reportCache.has(spec)) return reportCache.get(spec);
    const rows = repRows(spec), days = periodDays(spec).slice().reverse();
    const [windowStart, windowEnd] = reportWindow(spec, new Date(spec.snapshotAt));
    const cells = rows.map(() => Object.fromEntries(spec.cls.map((c) => [c, 0])));
    const intervals = [];
    const stepMs = spec.step * 60000;
    let observed = 0, expected = 0;
    for (const day of days) {
      for (let minute = 0; minute < 1440; minute += spec.step) {
        const hour = Math.floor(minute / 60), q = (minute % 60) / 15;
        const start = slotStart(day, hour, q), end = new Date(+start + stepMs);
        const from = Math.max(windowStart, +start), to = Math.min(windowEnd, +end);
        if (to <= from) continue;
        const row = Object.fromEntries(spec.cls.map((c) => [c, 0]));
        const drill = spec.step === 1440 ? { day } : spec.step === 60 ? { day, hour } : { day, hour, q };
        let observedMs = 0;
        rows.forEach((r, ri) => {
          const until = Math.min(to, D.recordingEnd(r.ch, spec.snapshotAt));
          if (until <= from) return;
          observedMs += until - from;
          for (let at = hour; at < hour + (spec.step === 1440 ? 24 : 1); at++) {
            for (const c of spec.cls) {
              const n = D.count(r.ch, r.i, c, day, at, from, until, spec.snapshotAt);
              cells[ri][c] += n; row[c] += n;
            }
          }
        });
        const fullMs = rows.length * stepMs;
        observed += observedMs;
        expected += (to - from) * rows.length;
        const partial = observedMs > 0 && observedMs < fullMs;
        const noData = !observedMs;
        intervals.push({ label: days.length === 1 ? hm(start) : (spec.step === 1440 || hour === 0 ? dm(start) : pad(hour)),
          title: intervalLabel(start, end), drill, start, end, row, partial, noData, future: false });
      }
    }
    const ivTot = intervals.map((iv) => spec.cls.reduce((n, c) => n + iv.row[c], 0));
    const peakI = intervals.reduce((best, iv, i) => iv.partial || iv.noData || !ivTot[i] || (best >= 0 && ivTot[i] <= ivTot[best]) ? best : i, -1);
    if (peakI >= 0) intervals[peakI].peak = true;
    const result = { rows, cells, intervals, ivTot, peakI, hours: Math.max(0, windowEnd - windowStart) / 3600000, observed, expected };
    reportCache.set(spec, result);
    return result;
  }

  function plural(key, n) {
    return t("rev." + key + "." + new Intl.PluralRules(loc()).select(n), { n: fmtN(n) });
  }

  function renderReport() {
    renderRepFilters();
    const spec = appliedReport;
    const isData = reportDemo === "data";
    const R = isData ? computeReport(spec) : null;
    const grand = R ? R.cells.reduce((a, row) => a + spec.cls.reduce((x, c) => x + row[c], 0), 0) : 0;
    const showData = isData && R.observed > 0;
    el("rStateBox").hidden = !showData;
    el("rLoading").hidden = reportDemo !== "loading";
    el("rEmpty").hidden = !(reportDemo === "empty" || (isData && !R.observed));
    el("rError").hidden = reportDemo !== "error";
    el("rKpi").hidden = !showData;
    if (!showData) { icons(); return; }

    const colTot = Object.fromEntries(spec.cls.map((c) => [c, R.cells.reduce((a, row) => a + row[c], 0)]));
    const heavy = D.GROUPS.heavy.filter((c) => spec.cls.includes(c)).reduce((a, c) => a + colTot[c], 0);
    const pcu = spec.cls.reduce((a, c) => a + colTot[c] * D.CLS[c].pcu, 0) / (R.hours || 1);
    const peak = R.intervals[R.peakI];
    const kpis = [
      [t("report.kpiTotal"), fmtN(grand), plural("lanes", R.rows.length) + " · " + plural("channels", new Set(R.rows.map((r) => r.ch)).size)],
      [t("report.kpiPeak"), peak ? peak.title : "—", t("report.kpiPeakHint", { n: fmtN(R.ivTot[R.peakI] || 0) })],
      [t("report.kpiHeavy"), fmtP(heavy / (grand || 1)), t("report.kpiHeavyHint", { n: fmtN(heavy) })],
      [t("report.kpiPcu"), fmtN(pcu), t("report.kpiPcuHint") + " · " + t("rev.coverage", { n: fmtP(R.observed / (R.expected || 1)) })],
    ];
    el("rKpi").innerHTML = kpis.map(([l, v, h]) => `<div class="card p-4"><div class="text-label text-fg-muted">${l}</div><div class="kpi-line"><span class="kpi-value">${v}</span></div><div class="text-caption text-fg-subtle mt-1">${h}</div></div>`).join("");

    el("rKpi").lastElementChild.insertAdjacentHTML("beforeend", '<details class="text-caption"><summary>' + t("rev.demoCoefficients") +
      '</summary><p>' + t("rev.pcuFormula", { hours: R.hours.toFixed(2) }) + '</p><ul>' +
      spec.cls.map((c) => '<li>' + clsName(c, true) + ' · ' + D.CLS[c].pcu + '</li>').join("") + '</ul></details>');
    // summary matrix: lane × class with row/column totals and shares
    const head = `<thead><tr><th>${t("report.laneCol")}</th>${spec.cls.map((c) => `<th class="num"><span class="th-cls">${dot(c)}${clsName(c)}</span></th>`).join("")}<th class="num">${t("report.total")}</th></tr></thead>`;
    const body = R.rows.map((r, ri) => {
      const rt = spec.cls.reduce((a, c) => a + R.cells[ri][c], 0);
      const covered = R.intervals.some((iv) => D.recordingEnd(r.ch, spec.snapshotAt) > Math.max(+iv.start, spec.timeFrom ?? -Infinity));
      const mx = Math.max(...spec.cls.map((c) => R.cells[ri][c]));
      return `<tr><td class="nowrap"><div class="text-body-md-medium">${chName(r.ch)}</div><div class="text-caption text-fg-muted">${laneName(r.lane.n)} · ${dirName(r.lane.dir)}</div></td>` +
        spec.cls.map((c) => { const v = R.cells[ri][c]; return `<td class="num cell ${v === mx && v ? "cell-max" : ""}" ${v ? `data-cell='${JSON.stringify({ ch: r.ch, i: r.i, cls: [c] })}' tabindex="0"` : ""}><div>${covered ? fmtN(v) : t("rev.noDataShort")}</div><div class="cell-share">${rt ? fmtP(v / rt) : ""}</div></td>`; }).join("") +
        `<td class="num cell cell-tot" data-cell='${JSON.stringify({ ch: r.ch, i: r.i, cls: spec.cls })}' tabindex="0"><div><b>${covered ? fmtN(rt) : t("rev.noDataShort")}</b></div><div class="cell-share">${fmtP(rt / (grand || 1))}</div></td></tr>`;
    }).join("");
    const foot = `<tfoot><tr><th>${t("report.total")}</th>${spec.cls.map((c) => `<th class="num">${fmtN(colTot[c])}</th>`).join("")}<th class="num">${fmtN(grand)}</th></tr>
      <tr class="share-row"><th>${t("report.shareCol")}</th>${spec.cls.map((c) => `<th class="num">${fmtP(colTot[c] / (grand || 1))}</th>`).join("")}<th class="num">100%</th></tr></tfoot>`;
    el("rMatrix").innerHTML = head + `<tbody>${body}</tbody>` + foot;

    // composition per lane (100% stacked)
    const compoRow = (label, row, tot) => `<div class="compo-row"><div class="compo-lbl truncate">${label}</div><div class="compo-bar">${spec.cls.map((c) => row[c] ? `<i style="flex:${row[c]};background:${D.CLS[c].color}" title="${clsName(c)}: ${fmtN(row[c])} · ${fmtP(row[c] / tot)}">${row[c] / tot > 0.08 ? fmtP(row[c] / tot, 0) : ""}</i>` : "").join("")}</div><div class="compo-n num">${fmtN(tot)}</div></div>`;
    el("rCompo").innerHTML = R.rows.map((r, ri) => compoRow(`${chName(r.ch)} · ${t("lane.short", { n: r.lane.n })}`, R.cells[ri], spec.cls.reduce((a, c) => a + R.cells[ri][c], 0))).join("") +
      `<div class="compo-sep"></div>` + compoRow(`<b>${t("report.total")}</b>`, colTot, grand) + `<div class="legend mt-2">${legend(spec.cls)}</div>`;

    // detailed: stacked bars per interval + interval table with peak highlight
    el("rDetailTitle").textContent = t("report.detailTitle", { step: t("step." + spec.step) });
    el("rLegend").innerHTML = legend(spec.cls);
    const every = spec.step === 15 ? 8 : spec.step === 60 ? (R.intervals.length > 24 ? 24 : 2) : Math.ceil(R.intervals.length / 15);
    el("rChart").innerHTML = stackedBars(R.intervals.map((iv) => ({ ...iv })), spec.cls, { every });
    el("rIntervals").innerHTML = `<thead><tr><th>${t("report.intervalCol")}</th>${spec.cls.map((c) => `<th class="num"><span class="th-cls">${dot(c)}${clsName(c)}</span></th>`).join("")}<th class="num">${t("report.total")}</th></tr></thead><tbody>` +
      R.intervals.slice((detailPage - 1) * 32, detailPage * 32).map((iv) => {
        const tot = spec.cls.reduce((a, c) => a + iv.row[c], 0);
        return `<tr class="${iv.peak ? "row-peak" : ""}"><td class="nowrap font-mono">${iv.title}${iv.partial ? ` <span class="badge badge-neutral">${t("rev.partial")}</span>` : ""}${iv.peak ? ` <span class="badge badge-warning">${t("report.peak")}</span>` : ""}</td>` +
          spec.cls.map((c) => `<td class="num cell" ${iv.row[c] ? `data-cell='${JSON.stringify({ range: iv.drill, cls: [c] })}' tabindex="0"` : ""}>${iv.noData ? t("rev.noDataShort") : fmtN(iv.row[c])}</td>`).join("") +
          `<td class="num"><b>${iv.noData ? t("rev.noDataShort") : fmtN(tot)}</b></td></tr>`;
      }).join("") + "</tbody>";
    const pages = Math.ceil(R.intervals.length / 32);
    el("rDetailPage").textContent = detailPage + " / " + pages;
    el("rDetailPrev").disabled = detailPage <= 1;
    el("rDetailNext").disabled = detailPage >= pages;
    icons();
  }
  function repDrill(d) {
    const spec = appliedReport, range = d.range ?? null;
    const chs = d.ch ? [d.ch] : spec.chs;
    const laneKeys = d.ch ? new Set([d.ch + ":" + d.i]) : spec.lanes;
    const one = chs.length === 1 ? chs[0] : null;
    const i = one && laneKeys?.size === 1 ? Number([...laneKeys][0].split(":")[1]) : null;
    const [start, end] = searchBounds({ range, period: spec.period, from: spec.from, to: spec.to });
    setCtx({ ch: one, laneIdx: i, channelIds: chs, laneKeys, cls: d.cls.length === ALL_CLS.length ? [] : d.cls,
      period: spec.period, from: spec.from, to: spec.to, range, snapshotAt: spec.snapshotAt,
      timeFrom: range ? Math.max(start, spec.timeFrom ?? start) : spec.timeFrom,
      timeTo: range ? Math.min(end, spec.timeTo ?? end) : spec.timeTo });
    resetAttrs();
    go("search");
  }
  const reportView = document.querySelector('[data-view="report"]');
  reportView.addEventListener("click", (e) => {
    const c = e.target.closest("[data-cell]");
    if (c) return repDrill(JSON.parse(c.dataset.cell));
    const seg = e.target.closest("#rChart .bseg[data-drill]");
    if (seg) { const d = JSON.parse(seg.dataset.drill); return repDrill({ range: { day: d.day, hour: d.hour, q: d.q }, cls: [d.cls] }); }
    const g = e.target.closest("[data-rgrp]");
    if (g) { RP.cls = g.dataset.rgrp === "all" ? ALL_CLS.slice() : D.GROUPS[g.dataset.rgrp].slice(); repChanged(); }
  });
  reportView.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches("[data-cell]")) repDrill(JSON.parse(e.target.dataset.cell)); });
  reportView.addEventListener("change", (e) => {
    const x = e.target;
    if (x.dataset.rch) {
      if (x.dataset.rch === "*") RP.chs = x.checked ? D.CHANNELS.map((c) => c.id) : [D.CHANNELS[0].id];
      else { RP.chs = x.checked ? [...new Set([...RP.chs, x.dataset.rch])] : RP.chs.filter((c) => c !== x.dataset.rch); if (!RP.chs.length) RP.chs = [x.dataset.rch]; }
      RP.chs.sort(); RP.lanes = null; repChanged(true);
    } else if (x.dataset.rlane) {
      const all = []; RP.chs.forEach((id) => D.CH[id].lanes.forEach((_, i) => all.push(`${id}:${i}`)));
      const set = RP.lanes ? new Set(RP.lanes) : new Set(all);
      x.checked ? set.add(x.dataset.rlane) : set.delete(x.dataset.rlane);
      if (!set.size) set.add(x.dataset.rlane);
      RP.lanes = set.size === all.length ? null : set; repChanged(true);
    } else if (x.dataset.rcls) {
      RP.cls = x.checked ? ALL_CLS.filter((c) => RP.cls.includes(c) || c === x.dataset.rcls) : RP.cls.filter((c) => c !== x.dataset.rcls);
      if (!RP.cls.length) RP.cls = [x.dataset.rcls];
      repChanged(true);
    } else if (x.id === "rFrom" || x.id === "rTo") {
      RP.period = "custom"; RP.from = el("rFrom").value; RP.to = el("rTo").value; RP.timeFrom = RP.timeTo = null; repChanged();
    }
  });
  function repChanged() {
    fixStep();
    renderRepFilters();
    icons();
  }
  el("rPeriod").addEventListener("kit:seg", (e) => {
    RP.period = e.detail; RP.from = RP.to = RP.timeFrom = RP.timeTo = null; stepChange = null;
    repChanged();
  });
  el("rStep").addEventListener("kit:seg", (e) => {
    if (stepsFor(RP).includes(+e.detail)) { RP.step = +e.detail; stepChange = null; }
    repChanged();
  });
  el("rApply").onclick = () => {
    if (RP.period === "custom" && RP.timeFrom == null && (!RP.from || !RP.to || RP.from > RP.to)) {
      el("rDraftNotice").textContent = t("rev.invalidRange"); return;
    }
    const lanes = RP.lanes ? [...RP.lanes] : null;
    const one = RP.chs.length === 1 ? RP.chs[0] : null;
    appliedReport = copyReport(RP); detailPage = 1;
    setCtx({ ch: one, laneIdx: one && lanes?.length === 1 ? +lanes[0].split(":")[1] : null,
      cls: RP.cls.length === ALL_CLS.length ? [] : RP.cls.slice(), channelIds: RP.chs.slice(), laneKeys: appliedReport.lanes,
      period: RP.period, from: RP.from, to: RP.to, timeFrom: RP.timeFrom, timeTo: RP.timeTo, range: null, snapshotAt: appliedReport.snapshotAt });
    renderReport();
  };
  el("rDemo").addEventListener("kit:seg", (e) => { reportDemo = e.detail; renderReport(); });
  el("rRetry").onclick = () => { reportDemo = "data"; renderReport(); };
  el("rDetailPrev").onclick = () => { detailPage--; renderReport(); };
  el("rDetailNext").onclick = () => { detailPage++; renderReport(); };

  function reportSnapshot() {
    return reportDemo === "data" ? { ...appliedReport, laneCount: repRows(appliedReport).length } : null;
  }
  function reportCsv(spec) {
    const result = computeReport(spec);
    const classes = spec.cls.map((c) => clsName(c, true));
    return [[t("report.period"), periodLabel(spec)], [t("rev.timezone"), D.TIME_ZONE], [t("report.step"), t("step." + spec.step)],
      [t("rev.coverage", { n: fmtP(result.observed / (result.expected || 1)) })],
      [t("rev.demoCoefficients"), ...classes], ["PCU", ...spec.cls.map((c) => D.CLS[c].pcu)], [t("rev.pcuFormula", { hours: result.hours.toFixed(2) })], [],
      [t("common.channel"), t("common.lane"), ...classes, t("report.total")],
      ...result.rows.map((r, i) => [chCode(r.ch) + " " + chName(r.ch), r.lane.n, ...spec.cls.map((c) => result.cells[i][c]),
        spec.cls.reduce((sum, c) => sum + result.cells[i][c], 0)]), [],
      [t("report.intervalCol"), t("events.colStatus"), ...classes, t("report.total")],
      ...result.intervals.map((iv, i) => [iv.title, iv.noData ? t("rev.noDataShort") : iv.partial ? t("rev.partial") : "",
        ...spec.cls.map((c) => iv.noData ? "" : iv.row[c]), iv.noData ? "" : result.ivTot[i]])];
  }
  function searchSnapshot(selected) {
    if (SR.demo !== "data") return null;
    const count = selected ? SR.selected.size : SR.last?.total;
    if (!count) return null;
    if (selected) return { count, rows: [...SR.selected.values()] };
    const filters = structuredClone(SR.f);
    filters.snapshotAt = SR.last.snapshotAt;
    return { count, filters, sort: SR.sort };
  }
  function searchCsv(snapshot) {
    const rows = snapshot.rows ?? runSearch(snapshot.filters, { limit: Infinity, sort: snapshot.sort }).items;
    return [[t("common.time"), t("common.channel"), t("common.lane"), t("common.class"), t("rev.speed"), t("common.conf"), t("search.colTrack")],
      ...rows.map((r) => [stamp(r.ts), chCode(r.ch), r.lane, clsName(r.cls, true), r.speed, r.conf, r.id])];
  }

  /* ============================== EVENTS (6.1–6.5) ============================== */
  const EVS = { type: "", status: "open", ch: "", prio: "", sort: "time", from: "", to: "" };
  const PRIO = { high: "badge-red", medium: "badge-orange", low: "badge-teal" };
  const STAT = { new: "badge-warning", work: "badge-info", confirmed: "badge-success", false: "badge-neutral" };
  const EV_ICON = { stop: "octagon-pause", jam: "traffic-cone", wrong: "arrow-down-up", speed: "gauge", drop: "trending-down", crash: "car-front", cargo: "package-open", noparking: "circle-parking-off", zone: "scan" };
  const responsibility = { lead: "Nguyễn Minh", dispatcher: "Trần Hương" };
  function eventQueue() {
    const rank = { high: 0, medium: 1, low: 2 };
    return D.EVENTS.filter((e) => (!EVS.type || e.type === EVS.type) && (!EVS.ch || e.ch === EVS.ch) &&
      (!EVS.prio || e.prio === EVS.prio) && (!EVS.from || e.start >= new Date(EVS.from + "Z")) && (!EVS.to || e.start < new Date(EVS.to + "Z")) &&
      (EVS.status === "all" || (EVS.status === "open" ? ["new", "work"].includes(e.status) : ["confirmed", "false"].includes(e.status))))
      .sort((a, b) => (EVS.sort === "prio" ? rank[a.prio] - rank[b.prio] : 0) || b.start - a.start || a.id.localeCompare(b.id));
  }
  function eventGroups(list) {
    const groups = [];
    for (const e of list) {
      const match = groups.find(([first]) => first.type === e.type && first.ch === e.ch &&
        first.laneIdx === e.laneIdx && Math.abs(first.start - e.start) <= 30 * 60000);
      if (match) match.push(e); else groups.push([e]);
    }
    return groups;
  }
  function renderEvents() {
    const options = (label, rows, value) => '<option value="">' + label + '</option>' + rows.map(([id, name]) =>
      '<option value="' + id + '"' + (id === value ? " selected" : "") + '>' + name + '</option>').join("");
    const types = [...new Set(D.EVENTS.map((e) => e.type))];
    el("eType").innerHTML = options(t("events.allTypes"), types.map((type) => [type, t("evt." + type)]), EVS.type);
    el("eCh").innerHTML = options(t("search.chipAllCh"), D.CHANNELS.map((ch) => [ch.id, chName(ch.id)]), EVS.ch);
    el("ePriority").innerHTML = options(t("rev.allPriorities"), Object.keys(PRIO).map((id) => [id, t("prio." + id)]), EVS.prio);
    el("eStatus").innerHTML = [["open", t("st.f.new") + " + " + t("st.f.work").toLowerCase()], ["all", t("st.all")], ["closed", t("st.f.closed")]]
      .map(([value, name]) => '<button class="btn" value="' + value + '" aria-pressed="' + (value === EVS.status) + '">' + name + '</button>').join("");
    const list = eventQueue();
    el("eCount").textContent = list.length;
    el("eTable").hidden = !list.length; el("eEmpty").hidden = !!list.length;
    const eventRow = (e) => '<tr data-clickable data-open-event="' + e.id + '"><td class="font-mono nowrap">' +
      hm(e.start) + (e.end ? "–" + hm(e.end) : "") + '</td><td><span class="ev-type"><i data-lucide="' + EV_ICON[e.type] + '"></i>' +
      t("evt." + e.type) + '</span><div class="text-caption text-fg-muted">' + e.id + '</div></td><td>' + chName(e.ch) +
      '<div class="text-caption text-fg-muted">' + laneName(D.CH[e.ch].lanes[e.laneIdx].n) + '</div></td><td><span class="veh-glyphs">' +
      e.vehicles.map((v) => glyph(v.cls)).join("") + '</span></td><td><span class="badge ' + PRIO[e.prio] + '">' + t("prio." + e.prio) +
      '</span></td><td><span class="badge ' + STAT[e.status] + '">' + t("st." + e.status) + '</span></td><td>' +
      (responsibility[e.assignee] || "—") + '</td><td><button class="btn btn-outline h-7" data-open-event="' + e.id + '">' + t("common.open") +
      '</button></td></tr>';
    const headings = ["events.colTime", "events.colType", "events.colPlace", "events.colVeh", "events.colPrio", "events.colStatus", "rev.assignee"];
    el("eTable").innerHTML = '<thead><tr>' + headings.map((h) => '<th>' + t(h) + '</th>').join("") + '<th></th></tr></thead><tbody>' +
      eventGroups(list).map((group) => {
        if (group.length === 1) return eventRow(group[0]);
        const e = group[0];
        return '<tr><td colspan="8"><details><summary>' + t("evt." + e.type) + ' · ' + chName(e.ch) + ' · ' + laneName(e.laneIdx + 1) +
          ' · ' + t("rev.repeated", { n: group.length }) + '</summary><table class="table"><tbody>' +
          group.map(eventRow).join("") + '</tbody></table></details></td></tr>';
      }).join("") + '</tbody>';
    icons();
  }
  for (const [id, key] of [["eType", "type"], ["eCh", "ch"], ["ePriority", "prio"], ["eSort", "sort"], ["eFrom", "from"], ["eTo", "to"]]) {
    el(id).onchange = (e) => { EVS[key] = e.target.value; renderEvents(); };
  }
  el("eStatus").addEventListener("kit:seg", (e) => { EVS.status = e.detail; renderEvents(); });

  let curEv = null;
  const PAL = ["var(--one-palette-amber)", "var(--one-accent-emphasis)", "var(--one-palette-magenta)"];
  function eventScene(e) {
    const n = D.CH[e.ch].lanes.length, dir = D.CH[e.ch].lanes[e.laneIdx].dir;
    let s = sceneBg(e.ch, { markup: true, selLane: e.laneIdx }), boxes = "";
    const moving = ["speed", "wrong", "zone", "drop"].includes(e.type);
    e.vehicles.forEach((v, k) => {
      const col = PAL[k % PAL.length];
      const reverse = e.type === "wrong";
      const swerve = e.type === "crash" && k === 1 ? -0.9 : 0;
      const lane = e.type === "crash" && k === 1 ? Math.min(n - 1, e.laneIdx + 1) : e.laneIdx;
      const uEnd = moving ? 0.55 : e.type === "jam" ? 0.62 - k * 0.12 : e.type === "crash" ? 0.5 : 0.55;
      const pts = trackPts(lane, n, dir, 0, uEnd, { reverse, swerve });
      s += `<polyline points="${poly(pts)}" class="tr-passed" style="stroke:${col}"/>` + arrow(pts, col, 14);
      const last = pts[pts.length - 1];
      const p = (YB - last[1]) / (YB - YH);
      boxes = vehBox(lane, n, v.cls, p, v, { dir: reverse ? (dir === "in" ? "out" : "in") : dir, color: col, x: last[0], y: last[1] }) + boxes;
    });
    if (e.type === "cargo") { const x = ex(n, e.laneIdx + 0.5, 0.42), y = ey(0.42); s += `<rect x="${x - 14}" y="${y - 10}" width="28" height="14" class="sc-object"/><circle cx="${x}" cy="${y - 3}" r="30" class="sc-ring"/>`; }
    return s + boxes;
  }
  function openEvent(id) {
    const e = D.EVENTS.find((x) => x.id === id); if (!e) return;
    const changed = curEv?.id !== e.id;
    curEv = e;
    if (changed) el("evNote").value = e.note ?? "";
    stopEventPlayback();
    renderEventFragment(e);
    const queue = cardQueue();
    const position = queue.findIndex((item) => item.id === e.id);
    el("evQueue").textContent = t("rev.queue", { n: Math.max(0, queue.length - position - 1) });
    el("evPrev").disabled = position <= 0;
    el("evNext").disabled = position < 0 || position >= queue.length - 1;
    e.vehicles.forEach((v) => REC.set(v.seed, v));
    el("evTitle").textContent = t("evt." + e.type);
    el("evSub").textContent = `${e.id} · ${chName(e.ch)} · ${laneName(D.CH[e.ch].lanes[e.laneIdx].n)} · ${hm(e.start)}`;
    el("evPrio").className = `badge ${PRIO[e.prio]} ml-auto`; el("evPrio").textContent = t("prio." + e.prio);
    el("evStatus").className = `badge ${STAT[e.status]}`; el("evStatus").textContent = t("st." + e.status);
    el("evScene").innerHTML = eventScene(e);
    el("evRel").innerHTML = e.vehicles.map((v, k) => `<li class="rel-item"><i class="rel-sw" style="background:${PAL[k % PAL.length]}"></i>${glyph(v.cls)}
      <span class="min-w-0 flex-1"><span class="text-body-md-medium">${clsName(v.cls, true)} #${v.id}</span><span class="text-caption text-fg-muted">${hms(v.ts)} · ${v.speed} km/h · ${v.conf}%${v.plate ? " · " + v.plate : ""}</span></span>
      <button class="btn btn-outline h-7 px-2 text-label" data-veh="${v.seed}"><i data-lucide="route"></i>${t("vh.track")}</button></li>`).join("");
    el("evAttrList").innerHTML = attrs([
      [t("ev.start"), dt(e.start, true)], [t("ev.end"), e.end ? dt(e.end, true) : `<span class="badge badge-warning">${t("ev.ongoing")}</span>`],
      [t("ev.place"), `${chCode(e.ch)} · ${chName(e.ch)} · ${laneName(D.CH[e.ch].lanes[e.laneIdx].n)}`],
      [t("ev.related"), e.vehicles.map((v) => `${clsName(v.cls)} #${v.id}`).join(", ")],
      [t("ev.source"), t("ev.sourceVal", { type: t("evt." + e.type) })],
      [t("rev.assignee"), responsibility[e.assignee] || "—"],
      [t("rev.deadline"), e.due ? stamp(new Date(e.due + "Z")) : "—"],
      [t("rev.history"), (e.history ?? []).map((item) => escapeHtml(stamp(item.at) + " · " +
        t("st." + item.status) + (item.note ? " · " + item.note : ""))).join("<br>") || "—"],
    ]);
    const closed = ["confirmed", "false"].includes(e.status);
    el("evConfirm").disabled = closed; el("evFalse").disabled = closed; el("evAssign").disabled = closed;
    if (!el("event").open) el("event").showModal();
    icons();
  }
  const attrs = (pairs) => pairs.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("");
  el("evRel").addEventListener("click", (e) => { const b = e.target.closest("[data-veh]"); if (b) openVehicle(REC.get(b.dataset.veh)); });
  let eventFrame = null, undoAction = null;
  let notices = [];
  let audioContext = null;
  el("noticeSound").checked = localStorage.getItem("traffic-event-sound") === "on";
  function stopEventPlayback() {
    cancelAnimationFrame(eventFrame);
    eventFrame = null;
    el("evPlay").textContent = t("rev.playDemo");
  }
  function eventBounds(e) {
    return [Math.max(+D.dayDate(59), +e.start - 30000), Math.min(D.recordingEnd(e.ch), e.end ? +e.end + 30000 : +D.clock())];
  }
  function renderEventFragment(e) {
    const [from, to] = eventBounds(e);
    el("evFragment").textContent = to > from ? t("rev.fragment", { from: hms(new Date(from)),
      start: hms(e.start), to: hms(new Date(to)) }) : t("rev.outsideArchive");
    el("evPlay").disabled = to <= from;
  }
  el("evPlay").onclick = () => {
    if (eventFrame) { stopEventPlayback(); return; }
    const e = curEv, started = performance.now(), [from, end] = eventBounds(e);
    el("evPlay").textContent = t("rev.stopDemo");
    function tick(now) {
      const progress = Math.min(1, (now - started) / 8000);
      const time = new Date(from + progress * (end - from));
      const n = D.CH[e.ch].lanes.length;
      let boxes = "";
      e.vehicles.forEach((v, i) => {
        const u = Math.max(0, Math.min(1, progress * 1.4 - i * 0.1));
        const p = pOf(v.dir, u);
        boxes += focusTrack(v.laneIdx, n, v.dir, u) + vehBox(v.laneIdx, n, v.cls, p, v, { dir: v.dir });
      });
      const base = e.vehicles.length ? sceneBg(e.ch, { markup: true, selLane: e.laneIdx }) : eventScene(e);
      el("evScene").innerHTML = base + boxes +
        '<text x="20" y="34" class="sc-tag">' + t("rev.demoFrame") + " · " + hms(time) + " · " + t("rev.eventStart") + " " + hms(e.start) + "</text>";
      if (progress < 1) eventFrame = requestAnimationFrame(tick);
      else stopEventPlayback();
    }
    eventFrame = requestAnimationFrame(tick);
  };
  el("event").addEventListener("close", stopEventPlayback);
  function cardQueue() {
    const list = eventQueue();
    if (curEv && !list.some((item) => item.id === curEv.id)) list.unshift(curEv);
    return list;
  }
  function nextEvent(direction) {
    const list = cardQueue();
    const index = list.findIndex((item) => item.id === curEv.id);
    if (list[index + direction]) openEvent(list[index + direction].id);
  }
  el("evPrev").onclick = () => nextEvent(-1);
  el("evNext").onclick = () => nextEvent(1);
  function refreshEvents() {
    renderNav();
    if (S.view === "events") renderEvents();
    if (S.view === "overview") renderOverview();
  }
  function mutateEvent(status, assignment) {
    const e = curEv, queue = cardQueue(), index = queue.findIndex((item) => item.id === e.id);
    const next = queue[index + 1];
    const saved = { status: e.status, assignee: e.assignee, due: e.due, note: e.note, history: e.history };
    const note = assignment ? assignment.note : el("evNote").value.trim();
    e.note = note;
    if (assignment) { e.assignee = assignment.user; e.due = assignment.due; }
    e.status = status;
    e.history = [...(e.history || []), { status, at: D.clock(), note }];
    if (assignment) {
      el("evNote").value = note;
      notify(e, t("rev.assignedNotice", { id: e.id, user: responsibility[e.assignee] }), false);
    } else undoAction = { event: e, saved };
    refreshEvents(); renderNotices();
    openEvent(el("evAuto").checked && next ? next.id : e.id);
  }
  el("evConfirm").onclick = () => mutateEvent("confirmed");
  el("evFalse").onclick = () => mutateEvent("false");
  el("evAssign").onclick = () => {
    el("evUser").value = curEv.assignee ?? "";
    el("evAssignNote").value = el("evNote").value;
    el("evDue").value = curEv.due ?? "";
    el("assignEvent").showModal();
  };
  el("evAssignForm").onsubmit = (e) => {
    e.preventDefault();
    el("assignEvent").close();
    mutateEvent("work", { user: el("evUser").value, due: el("evDue").value, note: el("evAssignNote").value.trim() });
  };
  el("evArchive").onclick = () => {
    const e = curEv;
    V.ch = e.ch; V.fromSearch = false; V.selFeed = null;
    seekArchive(e.start);
    const [from, to] = eventBounds(e);
    setCtx({ ch: e.ch, laneIdx: e.laneIdx, cls: [], range: null, channelIds: null, laneKeys: null,
      period: "custom", from: iso(e.start), to: iso(e.start), timeFrom: from, timeTo: to });
    closeDialogs(); go("video", { keep: true });
  };

  function renderNotices() {
    const pending = notices.filter((item) => !item.read);
    el("noticeCount").textContent = pending.length || "";
    const text = pending[0]?.message;
    el("actionNotice").hidden = !undoAction && !text;
    el("actionNotice").innerHTML = (undoAction ? '<div>' + t("rev.eventChanged", { id: undoAction.event.id }) +
      ' <button class="btn btn-outline h-8" data-undo-event>' + t("scene.undo") + '</button></div>' : "") +
      (text ? '<div>' + escapeHtml(text) + ' <button class="btn btn-outline h-8" data-action-open="' + pending[0].id + '">' + t("common.open") +
      '</button> <button class="btn btn-outline h-8" data-action-read="' + pending[0].id + '">' + t("rev.markRead") + '</button></div>' : "");
    el("evUndoArea").innerHTML = undoAction ? '<button class="btn btn-outline h-8" data-undo-event>' + t("scene.undo") + " " + undoAction.event.id + '</button>' : "";
    el("noticeList").innerHTML = (notices.length ? notices.map((item) => '<article class="traffic-entry"><p>' + escapeHtml(item.message) +
      '</p><div class="traffic-actions"><button class="btn btn-outline" data-action-open="' + item.id + '">' + t("common.open") + '</button>' +
      (item.read ? "" : '<button class="btn btn-outline" data-action-read="' + item.id + '">' + t("rev.markRead") + '</button>') + '</div></article>').join("") :
      '<p>' + t("rev.noNotifications") + '</p>') + '<button class="btn btn-outline" data-demo-event>' + t("rev.demoEvent") + '</button>';
  }
  function notify(e, message, sound) {
    notices = [{ id: String(Date.now()), event: e.id, message, read: false }, ...notices];
    if (sound && el("noticeSound").checked && audioContext?.state === "running") {
      const oscillator = audioContext.createOscillator(), gain = audioContext.createGain();
      oscillator.frequency.value = 620; gain.gain.value = 0.05;
      oscillator.connect(gain); gain.connect(audioContext.destination);
      oscillator.start(); oscillator.stop(audioContext.currentTime + 0.18);
    }
    renderNotices();
  }
  el("noticeSound").onchange = (e) => {
    localStorage.setItem("traffic-event-sound", e.target.checked ? "on" : "off");
    if (e.target.checked && window.AudioContext) {
      audioContext ||= new AudioContext();
      audioContext.resume();
    }
  };
  setTimeout(showDemoEvent, 60000);
  function showDemoEvent() {
    if (D.EVENTS.some((e) => e.id === "EV-5121")) return;
    const e = { id: "EV-5121", type: "cargo", ch: "ch1", laneIdx: 1, prio: "high", status: "new",
      start: new Date(+D.clock() - 15000), end: null, vehicles: [] };
    D.EVENTS.unshift(e);
    notify(e, e.id + " · " + t("evt." + e.type) + " · " + t("prio.high"), true);
    refreshEvents();
  }
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-undo-event]") && undoAction) {
      const restored = undoAction.event;
      Object.assign(restored, undoAction.saved);
      undoAction = null; refreshEvents(); renderNotices();
      if (el("event").open && curEv?.id === restored.id) {
        el("evNote").value = restored.note ?? ""; openEvent(restored.id);
      }
    }
    const open = e.target.closest("[data-action-open]"), read = e.target.closest("[data-action-read]");
    if (open || read) {
      const item = notices.find((n) => n.id === (open?.dataset.actionOpen ?? read?.dataset.actionRead));
      if (!item) return;
      if (read) { item.read = true; renderNotices(); }
      else { closeDialogs(); openEvent(item.event); }
    }
    if (e.target.closest("[data-demo-event]")) { el("notices").close(); showDemoEvent(); }
  });

  /* ============================== VEHICLE CARD (2.5, 2.6) ============================== */
  let curVeh = null, playRaf = null, vehicleSelection = [];
  el("sOpenSelected").onclick = () => {
    const rows = [...SR.selected.values()];
    if (rows.length) openVehicle(rows[0], rows);
  };
  function chooseSelectedVehicle(direction) {
    const position = vehicleSelection.findIndex((r) => r.seed === curVeh?.seed);
    if (vehicleSelection[position + direction]) openVehicle(vehicleSelection[position + direction], vehicleSelection);
  }
  el("vhSelectedPrev").onclick = () => chooseSelectedVehicle(-1);
  el("vhSelectedNext").onclick = () => chooseSelectedVehicle(1);
  function vehStill(r, u) {
    const n = D.CH[r.ch].lanes.length;
    const uu = u == null ? uLine(r.dir) : u, p = pOf(r.dir, uu);
    return sceneBg(r.ch, { markup: true, selLane: r.laneIdx }) + focusTrack(r.laneIdx, n, r.dir, uu) + vehBox(r.laneIdx, n, r.cls, p, r, { dir: r.dir, color: "var(--one-palette-amber)" });
  }
  function linkedEvents(r) {
    const direct = D.EVENTS.filter((e) => e.vehicles.some((v) => v.seed === r.seed));
    if (direct.length) return direct;
    return D.rnd(r.seed, "ev") < 0.18 ? D.EVENTS.filter((e) => e.ch === r.ch).slice(0, 1) : [];
  }
  function openVehicle(r, selection = []) {
    if (!r) return;
    curVeh = r;
    vehicleSelection = selection;
    const position = selection.findIndex((item) => item.seed === r.seed);
    el("vhSelectedNav").hidden = position < 0;
    el("vhSelectedCount").textContent = (position + 1) + " / " + selection.length;
    el("vhSelectedPrev").disabled = position <= 0;
    el("vhSelectedNext").disabled = position >= selection.length - 1; REC.set(r.seed, r);
    cancelAnimationFrame(playRaf);
    el("vhGlyph").innerHTML = glyph(r.cls, "glyph-lg");
    el("vhTitle").textContent = t("vh.title", { cls: clsName(r.cls, true), id: r.id });
    el("vhSub").textContent = t("vh.sub", { ch: chName(r.ch), lane: laneName(r.lane), dir: dirName(r.dir), time: dt(r.ts, true) });
    el("vhConf").textContent = t("vh.conf", { n: r.conf });
    el("vhScene").innerHTML = vehStill(r);
    const start = new Date(r.ts.getTime() - uLine(r.dir) * r.dur * 1000), end = new Date(start.getTime() + r.dur * 1000);
    el("vhPlayInfo").textContent = t("vh.playInfo", { from: hms(start), to: hms(end), dur: r.dur });
    el("vhAttrList").innerHTML = attrs([
      [t("attr.class"), `<span class="cls-lbl">${dot(r.cls)}${D.CLS[r.cls].n}. ${clsName(r.cls, true)}</span>`],
      [t("attr.subclass"), r.sub[LANG === "en" ? 1 : 0]],
      [t("attr.time"), dt(r.ts, true)],
      [t("attr.channel"), `${chCode(r.ch)} · ${chName(r.ch)}`],
      [t("attr.lane"), `${laneName(r.lane)} · ${dirName(r.dir)}`],
      [t("attr.speed"), t("ov.kmh", { n: r.speed })],
      [t("attr.trailer"), r.trailer ? t("yes") : t("no")],
      [t("attr.body"), r.body ? t("body." + r.body) : "—"],
      [t("attr.make"), r.make],
      [t("attr.plate"), r.plate ? `<span class="font-mono">${r.plate}</span>` : `<span class="text-fg-subtle">${t("attr.plateNa")}</span>`],
      [t("attr.color"), `<span class="text-fg-subtle">${t("attr.colorNa")}</span>`],
      [t("attr.track"), t("attr.trackVal", { id: r.id, n: Math.round(r.dur * 12.5), dur: r.dur })],
    ]);
    const evs = linkedEvents(r);
    el("vhEvCount").textContent = evs.length;
    el("vhEvList").innerHTML = evs.length ? evs.map(evItem).join("") : `<li class="text-caption text-fg-muted">${t("vh.noEvents")}</li>`;
    $$("#vhTabs [role=tab]").forEach((tb, i) => { tb.setAttribute("aria-selected", String(i === 0)); });
    $$("#vhTabs [role=tabpanel]").forEach((p, i) => (p.hidden = i !== 0));
    if (!el("vehicle").open) el("vehicle").showModal();
    icons();
  }
  el("vhPlay").addEventListener("click", () => {
    const r = curVeh; if (!r) return;
    cancelAnimationFrame(playRaf);
    const t0 = performance.now(), ms = r.dur * 1000;
    const step = (now) => {
      const u = Math.min(1, (now - t0) / ms);
      el("vhScene").innerHTML = vehStill(r, u);
      if (u < 1) playRaf = requestAnimationFrame(step); else el("vhScene").innerHTML = vehStill(r);
    };
    playRaf = requestAnimationFrame(step);
  });
  el("vehicle").addEventListener("close", () => cancelAnimationFrame(playRaf));
  el("vhArchive").addEventListener("click", () => openArchive(curVeh));
  el("vhSimilar").addEventListener("click", () => toSearch({ ch: curVeh.ch, laneIdx: null, cls: [curVeh.cls] }));
  el("vhReport").addEventListener("click", () => toLaneReport(curVeh.ch, curVeh.laneIdx, [curVeh.cls]));
  el("vhEvList").addEventListener("click", (e) => { const b = e.target.closest("[data-open-event]"); if (b) { e.stopPropagation(); el("vehicle").close(); openEvent(b.dataset.openEvent); } });

  /* ============================== SCENE SETUP (1.2, 1.3) ============================== */
  const sceneEditor = window.createSceneEditor({ D, el, setSeg, chCode, chName, dirName, sceneBg, ex, ey, icons, toast,
    onChannel: (ch) => setCtx({ ch, laneIdx: null, channelIds: null, laneKeys: null }) });
  const workflows = window.createTrafficWorkflows({ D, el, reportSnapshot, searchSnapshot, reportCsv, searchCsv, hm, iso, toast, periodLabel });
  function renderScene() { sceneEditor.selectChannel(S.ctx.ch); }
  function setSeg(id, v) { $$("#" + id + " > button").forEach((b) => b.setAttribute("aria-pressed", String(b.value === v))); }
  document.addEventListener("click", (e) => {
    const x = e.target.closest("[data-export]");
    if (x && !x.disabled) workflows.startExport(S.view, x.dataset.export);
  });
  document.addEventListener("kit:dialog", (e) => {
    if (e.detail.dialog.id === "about") el("abBody").innerHTML = t("about.body");
    if (e.detail.dialog.id === "lookup") { el("lookupValue").value = ""; el("lookupResults").textContent = ""; }
    if (e.detail.dialog.id === "notices") renderNotices();
  });
  el("lookupForm").onsubmit = (e) => {
    e.preventDefault();
    const id = el("lookupValue").value.trim().toUpperCase();
    const event = D.EVENTS.find((ev) => ev.id === id);
    if (event) { el("lookup").close(); openEvent(event.id); return; }
    const number = Number(id.replace(/^#/, ""));
    const isTrackNumber = !id.startsWith("EV-") && Number.isInteger(number) && number >= 40000 && number <= 99998;
    const matches = !isTrackNumber ? [] : runSearch({ scope: "all", cls: [], laneIdx: "",
      timeFrom: +D.dayDate(59), timeTo: +D.clock() }, { limit: Infinity, sort: "time", id: number }).items;
    if (isTrackNumber) {
      const known = [...REC.values(), ...D.EVENTS.flatMap((e) => e.vehicles)].filter((r) => r.id === number);
      const keys = new Set(matches.map((r) => r.seed));
      for (const r of known) if (!keys.has(r.seed)) { matches.push(r); keys.add(r.seed); }
    }
    matches.sort(newest);
    el("lookupResults").innerHTML = matches.length ? matches.map((r) => {
      REC.set(r.seed, r);
      return '<button class="btn btn-outline lookup-item" data-found-track="' + r.seed + '">#' + r.id + ' · ' +
        clsName(r.cls, true) + ' · ' + chCode(r.ch) + ' · ' + stamp(r.ts) + '</button>';
    }).join("") : '<p>' + t("rev.noId") + '</p>';
  };
  el("lookupResults").onclick = (e) => {
    const b = e.target.closest("[data-found-track]");
    if (b) { el("lookup").close(); openVehicle(REC.get(b.dataset.foundTrack)); }
  };

  function tickClock() { const c = D.clock(); el("clock").textContent = new Intl.DateTimeFormat(loc(), { timeZone: "UTC", day: "2-digit", month: "short", year: "numeric" }).format(c) + " · " + hms(c); }
  setInterval(tickClock, 1000);
  setInterval(() => { if (S.view === "overview" && !document.querySelector("#ovChannels details[open]")) renderOverview(); }, 30000);

  const RENDER = { overview: renderOverview, video: renderVideo, search: renderSearch, report: renderReport, events: renderEvents, scene: renderScene };

  function setLang(l) {
    window.LANG = l; localStorage.setItem("traffic-lang", l);
    setSeg("langSeg", l); applyI18n(); renderCtx(); renderNav(); tickClock();
    el("pageTitle").textContent = t("nav." + S.view);
    RENDER[S.view]();
    if (el("vehicle").open && curVeh) openVehicle(curVeh, vehicleSelection);
    if (el("event").open && curEv) openEvent(curEv.id);
    if (el("about").open) el("abBody").innerHTML = t("about.body");
    renderNotices(); workflows.renderExports(); workflows.renderMailings();
    if (el("schedule").open) workflows.updateScheduleForm();
    icons();
  }
  el("langSeg").addEventListener("kit:seg", (e) => setLang(e.detail));

  // boot
  renderNotices();
  applyI18n(); setSeg("langSeg", LANG); renderCtx(); tickClock();
  const start = (location.hash || "").slice(1);
  go(RENDER[start] ? start : "overview");
  window.addEventListener("hashchange", () => { const v = location.hash.slice(1); if (RENDER[v] && v !== S.view) go(v); });
})();
