'use strict';
/* ===== Network Map — drag & drop network topology builder ===== */

const $ = s => document.querySelector(s);
const board = $('#board'), wires = $('#wires'), palette = $('#palette');

/* ---------- Device catalog with inline SVG icons ---------- */
const S = (inner, color) => `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">${inner.replaceAll('CUR', color)}</svg>`;
const TYPES = {
  router: { name: 'راوتر', prefix: 'Router', icon: S(`
    <circle cx="32" cy="36" r="17" fill="#dbeafe" stroke="CUR" stroke-width="3"/>
    <path d="M24 30l6 6M40 30l-6 6M24 42l6-6M40 42l-6-6" stroke="CUR" stroke-width="3" stroke-linecap="round"/>
    <path d="M20 18a17 17 0 0124 0M24.5 12.5a24 24 0 0115 0" stroke="CUR" stroke-width="3" stroke-linecap="round"/>`, '#2563eb') },
  switch: { name: 'سويتش', prefix: 'Switch', icon: S(`
    <rect x="6" y="22" width="52" height="22" rx="4" fill="#dcfce7" stroke="CUR" stroke-width="3"/>
    <path d="M16 29v8M26 29v8M36 29v8M46 29v8" stroke="CUR" stroke-width="3" stroke-linecap="round"/>
    <path d="M14 14l6 5M50 14l-6 5" stroke="CUR" stroke-width="3" stroke-linecap="round"/>`, '#16a34a') },
  pc: { name: 'حاسوب', prefix: 'PC', icon: S(`
    <rect x="10" y="12" width="44" height="30" rx="3" fill="#e0e7ff" stroke="CUR" stroke-width="3"/>
    <path d="M32 42v6M22 54h20M32 48l-4 6h8l-4-6z" fill="CUR"/>
    <circle cx="32" cy="27" r="6" stroke="CUR" stroke-width="2.5"/>`, '#4f46e5') },
  laptop: { name: 'لابتوب', prefix: 'Laptop', icon: S(`
    <rect x="14" y="14" width="36" height="25" rx="3" fill="#fef3c7" stroke="CUR" stroke-width="3"/>
    <path d="M8 46l4-5h40l4 5c0 2-2 3-4 3H12c-2 0-4-1-4-3z" fill="CUR"/>
    <path d="M24 24h16M24 30h10" stroke="CUR" stroke-width="2.5" stroke-linecap="round"/>`, '#d97706') },
  server: { name: 'سيرفر', prefix: 'Server', icon: S(`
    <rect x="16" y="8" width="32" height="48" rx="4" fill="#e2e8f0" stroke="CUR" stroke-width="3"/>
    <path d="M16 24h32M16 40h32" stroke="CUR" stroke-width="2.5"/>
    <circle cx="23" cy="16" r="2.4" fill="#22c55e"/><circle cx="23" cy="32" r="2.4" fill="#22c55e"/><circle cx="23" cy="48" r="2.4" fill="#f59e0b"/>
    <path d="M32 16h10M32 32h10M32 48h10" stroke="CUR" stroke-width="2.5" stroke-linecap="round"/>`, '#475569') },
  ap: { name: 'أكسس بوينت', prefix: 'AP', icon: S(`
    <path d="M32 44v10M24 58h16" stroke="CUR" stroke-width="3" stroke-linecap="round"/>
    <circle cx="32" cy="40" r="4" fill="CUR"/>
    <path d="M21 29a16 16 0 0122 0M15.5 21.5a24 24 0 0133 0M27 36a7.5 7.5 0 0110 0" stroke="CUR" stroke-width="3" stroke-linecap="round"/>`, '#0891b2') },
  firewall: { name: 'فايروول', prefix: 'FW', icon: S(`
    <rect x="10" y="16" width="44" height="34" rx="3" fill="#fee2e2" stroke="CUR" stroke-width="3"/>
    <path d="M10 27h44M10 39h44M24 16v11M38 27v12M24 39v11" stroke="CUR" stroke-width="2.5"/>
    <path d="M32 6c2 3 5 4.5 5 8a5 5 0 01-10 0c0-3.5 3-5 5-8z" fill="#f97316"/>`, '#dc2626') },
  cloud: { name: 'إنترنت', prefix: 'Internet', icon: S(`
    <path d="M20 46a9 9 0 01-.8-17.9A13 13 0 0144.5 24 10.5 10.5 0 0144 46H20z" fill="#e0f2fe" stroke="CUR" stroke-width="3"/>
    <path d="M24 36h16M28 30l-3 6 3 6M36 30l3 6-3 6" stroke="CUR" stroke-width="0"/>`, '#0284c7') },
  printer: { name: 'طابعة', prefix: 'Printer', icon: S(`
    <path d="M20 8h24v10H20z" fill="#f1f5f9" stroke="CUR" stroke-width="3"/>
    <rect x="10" y="18" width="44" height="20" rx="4" fill="#e2e8f0" stroke="CUR" stroke-width="3"/>
    <path d="M20 32h24v16H20z" fill="#fff" stroke="CUR" stroke-width="3"/>
    <path d="M25 39h14M25 44h14" stroke="CUR" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="48" cy="25" r="2.2" fill="#22c55e"/>`, '#7c3aed') },
  phone: { name: 'هاتف IP', prefix: 'Phone', icon: S(`
    <path d="M14 10h10v44H14z" fill="#fce7f3" stroke="CUR" stroke-width="3"/>
    <path d="M40 14c6 3 10 7 12 12l-6 5-5-3a24 24 0 01-6-6l3-5z" fill="CUR"/>
    <circle cx="19" cy="20" r="2.4" fill="CUR"/><path d="M16 30h4M16 38h4M16 46h4" stroke="CUR" stroke-width="2.4" stroke-linecap="round"/>`, '#db2777') },
  camera: { name: 'كاميرا', prefix: 'Camera', icon: S(`
    <rect x="8" y="22" width="34" height="18" rx="5" fill="#ffedd5" stroke="CUR" stroke-width="3"/>
    <path d="M42 27l14-6v20l-14-6" fill="CUR"/>
    <circle cx="20" cy="31" r="4.5" stroke="CUR" stroke-width="2.5"/>
    <path d="M18 42v8M12 54h20" stroke="CUR" stroke-width="3" stroke-linecap="round"/>`, '#ea580c') },
};

/* ---------- State ---------- */
let devices = [];   // {id, type, x, y, label}
let links = [];     // {id, a, b}
let counters = {};  // per-type numbering
let selected = null;      // {kind:'device'|'link', id}
let cableMode = false;
let linkSource = null;    // device id while picking the second endpoint
let uid = 1;

const LS_KEY = 'networkmap_v1';
function save() {
  try { localStorage.setItem(LS_KEY, JSON.stringify({ devices, links, counters, uid })); } catch (e) {}
  updateStats();
}
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
    if (d && Array.isArray(d.devices)) { devices = d.devices; links = d.links || []; counters = d.counters || {}; uid = d.uid || 100; }
  } catch (e) {}
}

/* ---------- Helpers ---------- */
function toast(msg, ms = 2200) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), ms);
}
function boardPos(clientX, clientY) {
  const r = board.getBoundingClientRect();
  return { x: clientX - r.left, y: clientY - r.top, inside: clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom };
}
function clampToBoard(x, y) {
  const r = board.getBoundingClientRect();
  return { x: Math.max(46, Math.min(r.width - 46, x)), y: Math.max(36, Math.min(r.height - 30, y)) };
}
const devById = id => devices.find(d => d.id === id);

/* ---------- Palette ---------- */
function buildPalette() {
  for (const [key, t] of Object.entries(TYPES)) {
    const el = document.createElement('div');
    el.className = 'tile'; el.dataset.type = key;
    el.innerHTML = `<span class="icon">${t.icon}</span><span class="tname">${t.name}</span>`;
    palette.appendChild(el);
    attachPaletteDrag(el, key);
  }
  const cable = document.createElement('div');
  cable.className = 'tile tool'; cable.id = 'cableTile';
  cable.innerHTML = `<span class="icon"><svg viewBox="0 0 64 64" fill="none"><path d="M10 50C24 50 24 14 40 14" stroke="#2563eb" stroke-width="4" stroke-linecap="round"/><rect x="4" y="46" width="12" height="9" rx="2" fill="#475569"/><rect x="34" y="9" width="12" height="9" rx="2" fill="#475569"/></svg></span><span class="tname">سلك إنترنت</span>`;
  cable.addEventListener('click', () => setCableMode(!cableMode));
  palette.appendChild(cable);
}

/* Drag a tile from the palette onto the board (pointer events: mouse + touch) */
function attachPaletteDrag(el, type) {
  el.addEventListener('pointerdown', e => {
    e.preventDefault();
    const startX = e.clientX, startY = e.clientY;
    let ghost = null, moved = false;
    const move = ev => {
      if (!moved && Math.hypot(ev.clientX - startX, ev.clientY - startY) > 7) {
        moved = true;
        ghost = document.createElement('div');
        ghost.className = 'drag-ghost'; ghost.innerHTML = TYPES[type].icon;
        document.body.appendChild(ghost);
      }
      if (ghost) { ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px'; }
    };
    const up = ev => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      if (ghost) ghost.remove();
      const p = boardPos(ev.clientX, ev.clientY);
      if (moved && p.inside) {
        const c = clampToBoard(p.x, p.y);
        addDevice(type, c.x, c.y);
      } else if (!moved) {
        // simple tap/click on the tile: drop at a free spot near the center
        const r = board.getBoundingClientRect();
        const off = (devices.length % 5) * 26;
        const c = clampToBoard(r.width / 2 - 120 + off, r.height / 2 - 40 + off);
        addDevice(type, c.x, c.y);
      }
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  });
}

/* ---------- Devices ---------- */
function addDevice(type, x, y, label) {
  counters[type] = (counters[type] || 0) + 1;
  const d = { id: 'd' + (uid++), type, x, y, label: label || (TYPES[type].prefix + ' ' + counters[type]) };
  devices.push(d); renderDevices(); renderWires(); save();
  select('device', d.id);
  return d;
}
function renderDevices() {
  board.querySelectorAll('.device').forEach(n => n.remove());
  for (const d of devices) {
    const el = document.createElement('div');
    el.className = 'device' + (selected && selected.kind === 'device' && selected.id === d.id ? ' selected' : '')
      + (linkSource === d.id ? ' link-source' : '');
    el.dataset.id = d.id;
    el.style.left = d.x + 'px'; el.style.top = d.y + 'px';
    el.innerHTML = `<span class="icon">${TYPES[d.type].icon}</span><span class="label">${escapeHtml(d.label)}</span>`;
    attachDeviceEvents(el, d);
    board.appendChild(el);
  }
  $('#emptyHint').style.display = devices.length ? 'none' : 'flex';
}
function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

function attachDeviceEvents(el, d) {
  el.addEventListener('pointerdown', e => {
    e.preventDefault(); e.stopPropagation();
    if (cableMode) { pickLinkEndpoint(d); return; }
    select('device', d.id);
    const startX = e.clientX, startY = e.clientY, ox = d.x, oy = d.y;
    let dragging = false;
    const move = ev => {
      const dx = ev.clientX - startX, dy = ev.clientY - startY;
      if (!dragging && Math.hypot(dx, dy) > 4) dragging = true;
      if (dragging) {
        const c = clampToBoard(ox + dx, oy + dy);
        d.x = c.x; d.y = c.y;
        el.style.left = d.x + 'px'; el.style.top = d.y + 'px';
        renderWires();
      }
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      if (dragging) save();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  });
  el.addEventListener('dblclick', e => { e.stopPropagation(); renameDevice(d); });
}

function renameDevice(d) {
  const name = prompt('اسم الجهاز:', d.label);
  if (name && name.trim()) { d.label = name.trim().slice(0, 30); renderDevices(); save(); }
}

/* ---------- Links (cables) ---------- */
function setCableMode(on) {
  cableMode = on; linkSource = null;
  $('#cableTile').classList.toggle('active', on);
  board.classList.toggle('cable-mode', on);
  clearPreview(); renderDevices();
  $('#hintbar').textContent = on
    ? 'وضع التوصيل: اضغط على الجهاز الأول وبعدين على الجهاز التاني عشان يتوصل بينهم سلك. اضغط «سلك إنترنت» مرة تانية للإلغاء.'
    : 'اسحب أي جهاز من الأسفل إلى اللوحة البيضاء، وبعدين اختر «سلك إنترنت» واضغط على جهازين عشان توصّل بينهم.';
}
function pickLinkEndpoint(d) {
  if (!linkSource) {
    linkSource = d.id; select('device', d.id); renderDevices();
    toast('اختر الجهاز التاني للتوصيل مع «' + d.label + '»');
    return;
  }
  if (linkSource === d.id) { linkSource = null; clearPreview(); renderDevices(); return; }
  const a = linkSource, b = d.id; linkSource = null; clearPreview();
  if (links.some(l => (l.a === a && l.b === b) || (l.a === b && l.b === a))) {
    toast('الجهازان موصّلان بسلك من قبل'); renderDevices(); return;
  }
  links.push({ id: 'l' + (uid++), a, b });
  renderDevices(); renderWires(); save();
  toast('تم التوصيل ✅');
}
let previewLine = null;
function drawPreview(x2, y2) {
  const src = devById(linkSource); if (!src) return;
  if (!previewLine) {
    previewLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    previewLine.setAttribute('class', 'preview'); wires.appendChild(previewLine);
  }
  previewLine.setAttribute('x1', src.x); previewLine.setAttribute('y1', src.y);
  previewLine.setAttribute('x2', x2); previewLine.setAttribute('y2', y2);
}
function clearPreview() { if (previewLine) { previewLine.remove(); previewLine = null; } }

function renderWires() {
  wires.querySelectorAll('line.link').forEach(n => n.remove());
  const NS = 'http://www.w3.org/2000/svg';
  for (const l of links) {
    const a = devById(l.a), b = devById(l.b); if (!a || !b) continue;
    const line = document.createElementNS(NS, 'line');
    line.setAttribute('x1', a.x); line.setAttribute('y1', a.y);
    line.setAttribute('x2', b.x); line.setAttribute('y2', b.y);
    line.setAttribute('class', 'link' + (selected && selected.kind === 'link' && selected.id === l.id ? ' selected' : ''));
    line.addEventListener('pointerdown', e => { e.stopPropagation(); select('link', l.id); });
    wires.appendChild(line);
  }
  if (previewLine) wires.appendChild(previewLine); // keep preview on top
}

/* ---------- Selection / delete ---------- */
function select(kind, id) {
  selected = kind ? { kind, id } : null;
  renderDevices(); renderWires();
}
function deleteSelected() {
  if (!selected) { toast('اختر جهاز أو سلك أولاً عشان تحذفه'); return; }
  if (selected.kind === 'device') {
    devices = devices.filter(d => d.id !== selected.id);
    links = links.filter(l => l.a !== selected.id && l.b !== selected.id);
  } else {
    links = links.filter(l => l.id !== selected.id);
  }
  selected = null; linkSource = null; clearPreview();
  renderDevices(); renderWires(); save();
  toast('تم الحذف');
}

/* ---------- Board events ---------- */
board.addEventListener('pointerdown', e => {
  if (e.target === board || e.target === wires || e.target.id === 'emptyHint') {
    if (linkSource) { linkSource = null; clearPreview(); renderDevices(); }
    select(null, null);
  }
});
board.addEventListener('pointermove', e => {
  if (cableMode && linkSource) {
    const p = boardPos(e.clientX, e.clientY);
    drawPreview(p.x, p.y);
  }
});
document.addEventListener('keydown', e => {
  if ((e.key === 'Delete' || e.key === 'Backspace') && selected && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
    e.preventDefault(); deleteSelected();
  }
  if (e.key === 'Escape' && cableMode) setCableMode(false);
});

/* ---------- Toolbar ---------- */
$('#btnDelete').addEventListener('click', deleteSelected);
$('#btnRename').addEventListener('click', () => {
  if (selected && selected.kind === 'device') renameDevice(devById(selected.id));
  else toast('اختر جهاز أولاً عشان تعيد تسميته');
});
$('#btnClear').addEventListener('click', () => {
  if (!devices.length) return;
  if (confirm('مسح اللوحة بالكامل؟ كل الأجهزة والوصلات رح تنحذف.')) {
    devices = []; links = []; counters = {}; selected = null; linkSource = null; clearPreview();
    renderDevices(); renderWires(); save(); toast('تم مسح اللوحة');
  }
});
$('#btnExample').addEventListener('click', () => {
  const r = board.getBoundingClientRect(), W = r.width, H = r.height;
  devices = []; links = []; counters = {}; uid = 1;
  const net = addDevice('cloud', W * 0.5, H * 0.14, 'الإنترنت');
  const rtr = addDevice('router', W * 0.5, H * 0.36);
  const sw = addDevice('switch', W * 0.5, H * 0.58);
  const pc1 = addDevice('pc', W * 0.2, H * 0.84);
  const pc2 = addDevice('pc', W * 0.42, H * 0.84);
  const lap = addDevice('laptop', W * 0.64, H * 0.84);
  const prn = addDevice('printer', W * 0.85, H * 0.84);
  const ap = addDevice('ap', W * 0.82, H * 0.36);
  const srv = addDevice('server', W * 0.16, H * 0.36);
  const pairs = [[net, rtr], [rtr, sw], [rtr, ap], [rtr, srv], [sw, pc1], [sw, pc2], [sw, lap], [sw, prn]];
  for (const [a, b] of pairs) links.push({ id: 'l' + (uid++), a: a.id, b: b.id });
  selected = null;
  renderDevices(); renderWires(); save();
  toast('تم تحميل مثال جاهز — جرّب تسحب الأجهزة وتعيد ترتيبها');
});

function updateStats() {
  $('#statDevices').textContent = 'الأجهزة: ' + devices.length;
  $('#statLinks').textContent = 'الوصلات: ' + links.length;
}

/* ---------- Init ---------- */
buildPalette();
load();
renderDevices(); renderWires(); updateStats();
