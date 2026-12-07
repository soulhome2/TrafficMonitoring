window.createSceneEditor = function ({ D, el, setSeg, chCode, chName, dirName, sceneBg, ex, ey, icons, toast, onChannel }) {
  const svg = el("scScene");
  const versions = [3, 3, 2, 4, 1, 1, 2, 5];
  const key = "traffic-scenes-v2";
  const source = JSON.parse(localStorage.getItem(key) || "{}");
  const states = new Map();
  let channel = "ch1", tool = "lane", selected = null, drawing = null, drag = null, message = "";
  const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const cross = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  const edges = (points) => points.map((p, i) => [p, points[(i + 1) % points.length]]);
  const onSegment = (a, b, p) => Math.abs(cross(a, b, p)) < 0.001 &&
    [0, 1].every((i) => p[i] >= Math.min(a[i], b[i]) - 0.001 && p[i] <= Math.max(a[i], b[i]) + 0.001);
  const intersects = (a, b, c, d) => (cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0)
    || onSegment(a, b, c) || onSegment(a, b, d) || onSegment(c, d, a) || onSegment(c, d, b);
  const inside = (p, points) => edges(points).reduce((inPoly, [a, b]) =>
    (a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0] ? !inPoly : inPoly, false);

  function initial(ch) {
    const n = ch.lanes.length;
    const p = (i, depth) => [ex(n, i, depth), ey(depth)];
    const area = (a, b, lo, hi) => [p(a, lo), p(b, lo), p(b, hi), p(a, hi)];
    const items = ch.lanes.flatMap((l, i) => [
      { id: "P" + l.n, type: "lane", dir: l.dir, points: area(i, i + 1, 0.02, 0.96) },
      { id: "L" + l.n, type: "line", lane: "P" + l.n, points: [p(i, 0.3), p(i + 1, 0.3)] }
    ]);
    ["in", "out"].forEach((dir, i) => {
      const indices = ch.lanes.flatMap((l, j) => l.dir === dir ? [j] : []);
      if (indices.length) items.push({ id: "Z" + (i + 1), type: "zone", dir, points: area(indices[0], indices.at(-1) + 1, 0.5, 0.68) });
    });
    items.push({ id: "EX1", type: "excl", points: [[870, 530], [950, 530], [950, 440], [575, 175]] });
    return { items, scale: null, check: null, metres: 12, checkMetres: 3.5 };
  }

  function state() {
    if (!states.has(channel)) {
      const saved = source[channel];
      states.set(channel, { version: saved?.version ?? versions[Number(channel.slice(2)) - 1],
        draft: structuredClone(saved?.draft ?? initial(D.CH[channel])), history: [] });
    }
    return states.get(channel);
  }

  function remember() {
    state().history.push(structuredClone(state().draft));
  }

  function validate(item, items) {
    const p = item.points;
    if (item.type === "line") {
      if (p.length !== 2 || distance(...p) < 8) return "rev.badShape";
      const lane = items.find((other) => other.id === item.lane);
      if (!lane || !(p.some((a) => inside(a, lane.points)) || edges(lane.points).some(([a, b]) => intersects(...p, a, b)))) return "rev.lineOutside";
      return "";
    }
    const sides = edges(p);
    if (p.length < 3 || sides.some(([a, b]) => distance(a, b) < 8)) return "rev.badShape";
    if (sides.some(([a, b], i) => sides.slice(i + 2).some(([c, d], j) =>
      !(i === 0 && i + 2 + j === sides.length - 1) && intersects(a, b, c, d)))) return "rev.badShape";
    const twiceArea = sides.reduce((sum, [a, b]) => sum + a[0] * b[1] - b[0] * a[1], 0);
    return Math.abs(twiceArea) < 80 ? "rev.badShape" : "";
  }

  function snapToLane(point, lane) {
    if (!lane) return point;
    let best = point;
    let limit = 12;
    for (const [a, b] of edges(lane.points)) {
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const length = dx * dx + dy * dy;
      if (!length) continue;
      const projection = Math.max(0, Math.min(1, ((point[0] - a[0]) * dx + (point[1] - a[1]) * dy) / length));
      const candidate = [a[0] + projection * dx, a[1] + projection * dy];
      const gap = distance(candidate, point);
      if (gap < limit) { best = candidate; limit = gap; }
    }
    return best;
  }

  function warnOverlap(items) {
    const zones = items.filter((item) => item.type === "zone" || item.type === "excl");
    return zones.some((a, i) => zones.slice(i + 1).some((b) =>
      a.points.some((p) => inside(p, b.points)) || b.points.some((p) => inside(p, a.points)) ||
      edges(a.points).some(([p, q]) => edges(b.points).some(([r, s]) => intersects(p, q, r, s)))));
  }

  function shape(item) {
    const { points, type, id } = item;
    const coords = points.map((p) => p.join(",")).join(" ");
    const active = selected === id;
    const tag = type === "line" ? "polyline" : "polygon";
    const x = points.reduce((sum, p) => sum + p[0], 0) / points.length;
    const y = points.reduce((sum, p) => sum + p[1], 0) / points.length;
    return '<' + tag + ' class="edit-shape edit-' + type + (active ? ' edit-active' : '') + '" data-shape="' + id + '" points="' + coords + '"/>' +
      '<text class="sc-tag edit-label" x="' + x + '" y="' + (y - 10) + '" text-anchor="middle">' + id + (item.dir === "in" ? " ↑" : item.dir === "out" ? " ↓" : "") + '</text>' +
      (active && !drawing ? points.map(([px, py], i) =>
        '<circle class="edit-handle" tabindex="0" role="button" aria-label="' + t("rev.vertex", { n: i + 1 }) +
        '" data-vertex="' + i + '" cx="' + px + '" cy="' + py + '" r="8"/>').join("") : "");
  }

  function draw() {
    const draft = state().draft;
    const sorted = draft.items.slice().sort((a, b) => Number(a.id === selected) - Number(b.id === selected));
    let markup = sorted.map(shape).join("");
    const line = (points, label) => {
      const coords = points.map((p) => p.join(",")).join(" ");
      const [x, y] = points.at(-1);
      return '<polyline class="edit-measure" points="' + coords + '"/>' +
        points.map(([px, py]) => '<circle class="edit-dot" cx="' + px + '" cy="' + py + '" r="4"/>').join("") +
        (label ? '<text class="sc-tag edit-label" x="' + x + '" y="' + (y - 10) + '">' + label + '</text>' : "");
    };
    if (draft.scale) markup += line(draft.scale, draft.metres + " m");
    if (draft.check) markup += line(draft.check, draft.checkMetres + " m");
    if (drawing?.points.length) markup += line(drawing.points);
    svg.querySelector("#scOverlay").innerHTML = markup;
  }

  function render() {
    const { version, history, draft } = state();
    const item = draft.items.find((other) => other.id === selected);
    if (!svg.querySelector("#scOverlay") || svg.dataset.channel !== channel) {
      svg.dataset.channel = channel;
      svg.innerHTML = sceneBg(channel, { markup: false }) + '<g id="scOverlay"></g>';
    }
    el("scCh").innerHTML = D.CHANNELS.map((c) => '<option value="' + c.id + '">' + chCode(c.id) + " · " + chName(c.id) + "</option>").join("");
    el("scCh").value = channel;
    el("scSync").textContent = t("rev.sceneVersion", { n: version }) + (history.length ? " · " + t("rev.draft") : "");
    setSeg("scTool", tool);
    el("scUndo").disabled = !history.length;
    el("scPush").disabled = !history.length || !!drawing;
    el("scFinish").hidden = !drawing || ["scale", "check"].includes(drawing.type);
    el("scCancel").hidden = !drawing;
    el("scNew").disabled = !!drawing;
    el("scRemove").disabled = !item || !!drawing;
    el("scCheck").disabled = !draft.scale || !!drawing;
    el("scMeasure").disabled = !!drawing;
    el("scDist").value = draft.metres;
    el("scWidth").value = draft.checkMetres;
    el("scList").innerHTML = draft.items.map((row) =>
      '<li><button class="sc-item w-full ' + (row.id === selected ? "on" : "") + '" data-sc-item="' + row.id +
      '" aria-pressed="' + (row.id === selected) + '">' + t("scene.t" + ({ lane: "Lane", line: "Line", zone: "Zone", excl: "Excl" })[row.type]) +
      " " + row.id + (row.dir ? " · " + dirName(row.dir) : "") + "</button></li>").join("");
    el("scFields").innerHTML = item?.type === "line" ? '<label class="label">' + t("common.lane") + ' <select class="field" id="scLaneBind">' +
      draft.items.filter((row) => row.type === "lane").map((row) => '<option value="' + row.id + '"' + (row.id === item.lane ? " selected" : "") + '>' + row.id + '</option>').join("") + '</select></label>' :
      item?.dir ? '<label class="label">' + t("common.direction") + ' <select class="field" id="scDirection">' +
      ["in", "out"].map((dir) => '<option value="' + dir + '"' + (dir === item.dir ? " selected" : "") + '>' + dirName(dir) + '</option>').join("") + '</select></label>' : "";
    el("scMessage").textContent = t(message || (drawing ? "rev.pickPoints" : warnOverlap(draft.items) ? "rev.zoneOverlap" : "rev.editorHelp"));
    let result = draft.scale ? t("rev.scaleReady") : t("rev.scaleUnset");
    if (draft.scale && draft.check) {
      const estimated = distance(...draft.check) * draft.metres / distance(...draft.scale);
      const error = Math.abs(estimated / draft.checkMetres - 1) * 100;
      result = t("rev.scaleError", { n: error.toFixed(1) });
    }
    el("scScaleResult").textContent = result;
    draw(); icons();
  }

  const clamp = (x, y) => [Math.min(960, Math.max(0, x)), Math.min(540, Math.max(0, y))];
  function position(e) {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return clamp(p.x, p.y);
  }
  function begin(type) {
    drawing = { type, points: [] };
    message = "";
    render();
  }
  function finish() {
    if (!drawing) return;
    const { type, points } = drawing;
    const { draft } = state();
    if (["scale", "check"].includes(type)) {
      if (points.length !== 2 || distance(...points) < 8) { drawing.points.pop(); message = "rev.badShape"; render(); return; }
      remember(); draft[type] = points;
    } else {
      const prefix = { lane: "P", line: "L", zone: "Z", excl: "EX" }[type];
      const n = Math.max(0, ...draft.items.filter((row) => row.type === type).map((row) => +row.id.slice(prefix.length))) + 1;
      const item = { type, points, id: prefix + n };
      if (type === "line") {
        const lanes = draft.items.filter((row) => row.type === "lane");
        item.lane = lanes.find((row) => !validate({ ...item, lane: row.id }, draft.items))?.id ?? lanes[0]?.id;
        const lane = lanes.find((row) => row.id === item.lane);
        item.points = item.points.map((point) => snapToLane(point, lane));
      }
      if (type === "lane" || type === "zone") item.dir = "in";
      const error = validate(item, draft.items);
      if (error) { message = error; if (type === "line") drawing.points.pop(); render(); return; }
      remember(); draft.items.push(item); selected = item.id;
    }
    drawing = null; message = ""; render();
  }
  svg.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    if (drawing) {
      drawing.points.push(position(e));
      if (["line", "scale", "check"].includes(drawing.type) && drawing.points.length === 2) finish();
      else draw();
      return;
    }
    const vertex = e.target.dataset.vertex;
    const item = state().draft.items.find((row) => row.id === selected);
    if (vertex !== undefined && item) {
      drag = { item, index: Number(vertex), original: structuredClone(state().draft), changed: false };
      svg.setPointerCapture(e.pointerId);
      e.preventDefault();
    } else if (e.target.dataset.shape) selectItem(e.target.dataset.shape);
  });
  svg.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const lane = state().draft.items.find((row) => row.id === drag.item.lane);
    drag.item.points[drag.index] = e.shiftKey ? position(e) : snapToLane(position(e), lane);
    drag.changed = true;
    draw();
  });
  svg.addEventListener("pointerup", () => {
    if (!drag) return;
    if (drag.changed) state().history.push(drag.original);
    drag = null; render();
  });
  svg.addEventListener("pointercancel", () => {
    if (drag) state().draft = drag.original;
    drag = null; render();
  });
  svg.addEventListener("keydown", (e) => {
    const vertex = e.target.dataset.vertex;
    const delta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (vertex === undefined || !delta) return;
    e.preventDefault(); remember();
    const item = state().draft.items.find((row) => row.id === selected);
    const [x, y] = item.points[vertex], step = e.shiftKey ? 10 : 2;
    item.points[vertex] = clamp(x + delta[0] * step, y + delta[1] * step);
    render(); svg.querySelector('[data-vertex="' + vertex + '"]').focus();
  });
  function selectChannel(id) {
    if (id && id !== channel) {
      channel = id; drawing = null; selected = null; message = "";
    }
    render();
  }
  function selectItem(id) {
    const item = state().draft.items.find((row) => row.id === id);
    if (!item) return;
    selected = id; tool = item.type; drawing = null; message = ""; render();
  }
  el("scCh").addEventListener("change", (e) => { selectChannel(e.target.value); onChannel(e.target.value); });
  el("scTool").addEventListener("kit:seg", (e) => { tool = e.detail; drawing = null; message = ""; render(); });
  el("scList").addEventListener("click", (e) => {
    const b = e.target.closest("[data-sc-item]");
    if (!b) return;
    selectItem(b.dataset.scItem);
    el("scList").querySelector('[data-sc-item="' + selected + '"]').focus();
  });
  el("scFields").addEventListener("change", (e) => {
    const item = state().draft.items.find((row) => row.id === selected);
    if (!item) return;
    remember();
    if (e.target.id === "scLaneBind") item.lane = e.target.value; else item.dir = e.target.value;
    message = ""; render();
  });
  el("scNew").onclick = () => begin(tool);
  el("scMeasure").onclick = () => begin("scale");
  el("scCheck").onclick = () => begin("check");
  el("scFinish").onclick = finish;
  el("scCancel").onclick = () => { drawing = null; message = ""; render(); };
  el("scRemove").onclick = () => {
    if (!selected) return;
    remember();
    state().draft.items = state().draft.items.filter((row) => row.id !== selected && row.lane !== selected);
    selected = null; message = ""; render();
  };
  for (const [id, field] of [["scDist", "metres"], ["scWidth", "checkMetres"]]) {
    el(id).addEventListener("change", (e) => {
      const value = Number(e.target.value);
      if (!(value >= 0.1 && value <= 1000)) message = "rev.badMetres";
      else { remember(); state().draft[field] = value; message = ""; }
      render();
    });
  }
  el("scUndo").onclick = () => {
    const s = state();
    if (s.history.length) s.draft = s.history.pop();
    message = ""; drawing = null; render();
  };
  el("scPush").onclick = () => {
    const s = state();
    const invalid = s.draft.items.find((item) => validate(item, s.draft.items));
    if (invalid) {
      selected = invalid.id; message = validate(invalid, s.draft.items); render(); return;
    }
    s.version++; s.history = []; message = "";
    source[channel] = { version: s.version, draft: structuredClone(s.draft) };
    localStorage.setItem(key, JSON.stringify(source));
    render(); toast(t("rev.sceneSaved", { n: s.version }));
  };
  return { selectChannel };
};
