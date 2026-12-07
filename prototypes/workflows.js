window.downloadTrafficFile = function (name, data, mime) {
  const url = URL.createObjectURL(new Blob([data], { type: mime }));
  const a = document.createElement("a");
  a.href = url; a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

window.createTrafficWorkflows = function ({ el, reportSnapshot, searchSnapshot, reportCsv, searchCsv, D, hm, iso, toast, periodLabel }) {
  const editions = [];
  const key = "traffic-mailings-v2";
  const mailings = JSON.parse(localStorage.getItem(key) || "[]");
  const zones = { "Asia/Ho_Chi_Minh": 7, "Europe/Moscow": 3, UTC: 0 };
  const formats = ["CSV", "XLSX", "PDF"];
  let editing = null;
  const escape = (v) => String(v ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const csv = (rows) => "\uFEFF" + rows.map((row) => row.map((field) => {
    let value = String(field ?? "");
    if (/^[=+\-@\t\r]/.test(value)) value = "'" + value;
    return '"' + value.replaceAll('"', '""') + '"';
  }).join(";")).join("\r\n");
  const save = () => localStorage.setItem(key, JSON.stringify(mailings));
  const fmtIso = (d) => iso(d) + " " + hm(d);
  const day = 86400000;
  const toActual = (d) => +d - zones[D.TIME_ZONE] * 3600000;
  const zoned = (epoch, zone) => new Date(epoch + zones[zone] * 3600000);
  const utcLabel = (epoch, zone) => {
    const d = zoned(epoch, zone);
    return d.toISOString().slice(0, 16).replace("T", " ") + " · " + zone;
  };

  function summary(snapshot) {
    return t("rev.snapshot", { ch: snapshot.chs.length, lanes: snapshot.lanes?.size ?? snapshot.laneCount, cls: snapshot.cls.length,
      step: t("step." + snapshot.step) });
  }

  function renderExports() {
    el("exportList").innerHTML = editions.length ? editions.map((x) =>
      '<article class="traffic-entry"><strong>' + escape(x.name) + '</strong> <span class="badge badge-neutral">' + t("rev.export." + x.state) + '</span>' +
      '<p class="text-caption">' + escape(x.context) + '</p><p class="text-caption">' + escape(x.started) + '</p>' +
      (x.state === "ready" ? '<button class="btn btn-primary" data-download="' + x.id + '">' + t("rev.download") + '</button>' :
        x.state === "error" ? '<button class="btn btn-outline" data-retry-export="' + x.id + '">' + t("common.retry") + '</button>' : "") + '</article>').join("") :
      '<p>' + t("rev.noExports") + '</p>';
  }
  function prepare(x) {
    x.state = "working";
    renderExports();
    setTimeout(() => {
      try {
        x.data = x.format === "CSV" ? csv(x.makeRows()) : null;
        x.state = x.data ? "ready" : "demo";
        if (x.state === "ready") toast(t("rev.export.ready"));
      } catch {
        x.state = "error";
      }
      renderExports();
    }, 350);
  }
  function startExport(view, selectedFormat) {
    const report = view === "report";
    const data = report ? reportSnapshot() : searchSnapshot(selectedFormat === "selected");
    if (!data) { toast(t("rev.noExportData")); return; }
    const format = selectedFormat === "selected" ? "CSV" : selectedFormat;
    if (!formats.includes(format)) return;
    const now = D.clock(), id = editions.length + 1;
    const x = { id, format, started: fmtIso(now), name: (report ? "lane-report-" : "vehicle-search-") + iso(now) + "-" + id + "." + format.toLowerCase(),
      context: report ? summary(data) + " · " + periodLabel(data) :
        (selectedFormat === "selected" ? t("rev.exportSelected", { n: data.count }) : t("rev.exportAllCount", { n: data.count })),
      makeRows: () => report ? reportCsv(data) : searchCsv(data) };
    editions.unshift(x);
    prepare(x);
    if (!el("exportHistory").open) el("exportHistory").showModal();
  }
  el("exportList").addEventListener("click", (e) => {
    const button = e.target.closest("button");
    const x = editions.find((row) => row.id === Number(button?.dataset.download ?? button?.dataset.retryExport));
    if (!x) return;
    if (button.dataset.download) window.downloadTrafficFile(x.name, x.data, "text/csv;charset=utf-8");
    else prepare(x);
  });

  function nextRun(entry, after) {
    const local = zoned(after, entry.zone);
    const midnight = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate());
    const [hour, minute] = entry.time.split(":").map(Number);
    for (let i = 0; i < 63; i++) {
      const current = new Date(midnight + i * day);
      if (entry.frequency === "w" && (current.getUTCDay() || 7) !== entry.day) continue;
      if (entry.frequency === "m" && current.getUTCDate() !== entry.day) continue;
      const candidate = +current + (hour - zones[entry.zone]) * 3600000 + minute * 60000;
      if (candidate > after) return candidate;
    }
    return null;
  }

  function renderMailings() {
    el("mailList").innerHTML = mailings.length ? mailings.map((row) => {
      const next = row.active && row.next != null ? utcLabel(row.next, row.zone) : "—";
      const last = row.history[0];
      return '<article class="traffic-entry"><strong>' + escape(t("rev." + ({ d: "daily", w: "weekly", m: "monthly" })[row.frequency])) + ' · ' + escape(row.time) + '</strong> ' +
        '<span class="badge badge-neutral">' + t(row.active ? "rev.enabled" : "rev.disabled") + '</span>' +
        '<p class="text-caption">' + escape(summary(row.snapshot)) + ' · ' + escape(t("rev.rule." + row.rule)) + ' · ' + row.format + '</p>' +
        '<p class="text-caption">' + row.recipients.map(escape).join(", ") + '</p>' +
        '<p>' + t("rev.nextRun") + ' · ' + escape(next) + ' &nbsp; ' + t("rev.lastRun") + ' · ' + escape(last ? utcLabel(last.at, last.zone) : "—") + '</p>' +
        '<div class="traffic-actions"><button class="btn btn-outline" data-mail-action="edit" data-mail-id="' + row.id + '">' + t("rev.edit") + '</button>' +
        '<button class="btn btn-outline" data-mail-action="toggle" data-mail-id="' + row.id + '">' + t(row.active ? "rev.pauseMail" : "rev.enableMail") + '</button>' +
        '<button class="btn btn-outline" data-mail-action="run" data-mail-id="' + row.id + '"' + (row.active ? "" : " disabled") + '>' + t("rev.demoRun") + '</button></div>' +
        (last ? '<details><summary>' + t("rev.sendHistory") + '</summary><ul>' + row.history.map((run) => '<li>' + escape(utcLabel(run.at, run.zone)) +
          ' · ' + t("rev.demoSent") + ' · ' + escape(run.period) + ' · ' + escape(run.recipients.join(", ")) + '</li>').join("") + '</ul></details>' : "") + '</article>';
    }).join("") : '<p>' + t("rev.noMailings") + '</p>';
  }

  function updateScheduleForm() {
    const freq = el("schFreq").value;
    el("schDayField").hidden = freq === "d";
    el("schDay").max = freq === "w" ? 7 : 31;
    el("schDayLabel").textContent = t(freq === "w" ? "rev.weekday" : "rev.monthday");
    el("schPeriod").textContent = t("rev.rule." + freq) + " · " + t("rev.demoMail");
  }
  function openSchedule(row) {
    editing = row ?? null;
    el("schFreq").value = row?.frequency ?? "d";
    el("schDay").value = row?.day ?? 1;
    el("schTime").value = row?.time ?? "07:00";
    el("schZone").value = row?.zone ?? D.TIME_ZONE;
    el("schFmt").value = row?.format ?? "CSV";
    el("schTo").value = row?.recipients.join(",\n") ?? "";
    el("schError").textContent = "";
    updateScheduleForm();
    if (!el("schedule").open) el("schedule").showModal();
  }
  function saveSchedule() {
    const recipients = [...new Set(el("schTo").value.trim().split(/[\s,;]+/).filter(Boolean))];
    const mailInput = document.createElement("input");
    mailInput.type = "email";
    const valid = recipients.length && recipients.every((value) => {
      mailInput.value = value;
      return mailInput.checkValidity() && value.includes("@") && value.slice(value.lastIndexOf("@")).includes(".");
    });
    const frequency = el("schFreq").value;
    const time = el("schTime").value;
    if (!valid) { el("schError").textContent = t("rev.invalidEmail"); el("schTo").focus(); return; }
    if (!time || (frequency !== "d" && (!el("schDay").value || !el("schDay").checkValidity()))) {
      el("schError").textContent = t("rev.invalidSchedule"); return;
    }
    const data = editing?.snapshot ?? reportSnapshot();
    if (!data) { el("schError").textContent = t("rev.noExportData"); return; }
    const { chs, lanes, cls, step, laneCount } = data;
    const snapshot = { chs: chs.slice(), lanes: lanes ? Array.from(lanes) : null, cls: cls.slice(), step, laneCount };
    const row = editing ?? { id: String(Date.now()), history: [], active: true };
    Object.assign(row, { frequency, day: Number(el("schDay").value), time, zone: el("schZone").value, recipients,
      snapshot, rule: frequency, format: el("schFmt").value });
    row.next = row.active ? nextRun(row, toActual(D.clock())) : null;
    if (!editing) mailings.unshift(row);
    save(); el("schedule").close(); renderMailings();
    if (!el("mailings").open) el("mailings").showModal();
  }
  function runMail(row, at) {
    const local = zoned(at, row.zone);
    const y = local.getUTCFullYear(), m = local.getUTCMonth(), date = local.getUTCDate();
    const end = row.rule === "m" ? Date.UTC(y, m, 1) : Date.UTC(y, m, date);
    const start = row.rule === "m" ? Date.UTC(y, m - 1, 1) : end - (row.rule === "w" ? 7 : 1) * day;
    row.history.unshift({ at, zone: row.zone, period: new Date(start).toISOString().slice(0, 10) + " — " + new Date(end - day).toISOString().slice(0, 10),
      recipients: row.recipients.slice() });
    row.history = row.history.slice(0, 20);
  }
  el("mailList").addEventListener("click", (e) => {
    const b = e.target.closest("[data-mail-action]");
    const row = mailings.find((item) => item.id === b?.dataset.mailId);
    if (!row) return;
    if (b.dataset.mailAction === "edit") { openSchedule(row); return; }
    if (b.dataset.mailAction === "run" && row.active) runMail(row, toActual(D.clock()));
    if (b.dataset.mailAction === "toggle") {
      row.active = !row.active;
      row.next = row.active ? nextRun(row, toActual(D.clock())) : null;
    }
    save(); renderMailings();
  });
  setInterval(() => {
    const at = toActual(D.clock());
    const due = mailings.filter((row) => row.active && row.next != null && row.next <= at);
    if (!due.length) return;
    due.forEach((row) => { runMail(row, row.next); row.next = nextRun(row, at); });
    save(); renderMailings();
  }, 10000);
  el("schFreq").onchange = updateScheduleForm;
  el("schSave").onclick = saveSchedule;
  el("mailNew").onclick = () => openSchedule();
  document.addEventListener("kit:dialog", (e) => {
    const id = e.detail.dialog.id;
    if (id === "mailings") renderMailings();
    if (id === "exportHistory") renderExports();
    if (id === "schedule") {
      editing = null;
      el("schFreq").value = "d"; el("schDay").value = 1; el("schTime").value = "07:00";
      el("schZone").value = D.TIME_ZONE; el("schFmt").value = "CSV"; el("schTo").value = ""; el("schError").textContent = "";
      updateScheduleForm();
    }
  });
  return { startExport, renderExports, renderMailings, updateScheduleForm };
};
