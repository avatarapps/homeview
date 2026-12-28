// Homeview house configurator – shared engine for every client.
// The page (a client's index.html) only loads this file; everything client-specific
// (houses, option lists, texts) comes from client.js next to that page.
import { LIBRARY, GROUPS, TEXTS } from './options.js';

const ENGINE = new URL('./', import.meta.url);           // .../engine/
const PAGE = new URL('./', document.baseURI);            // the client's folder
const C = (await import(new URL('client.js', PAGE).href)).default;
const FILES = C.files ? new URL(C.files, PAGE) : PAGE;   // models, posters and app files (a client may use another folder's)
const T = { ...TEXTS, ...(C.texts || {}) };
const OPTIONS = { ...structuredClone(LIBRARY), ...(C.options || {}) };
const HIDDEN = new Set(C.hidden || []);
// a maker's choices (tryahouse.com), per house: house.choices = { off: {group: [ids]}, hide: [groups], noCustom: [groups] }
// (or C.off / C.noCustom for the whole page). Lists keep every option (links store positions): an option switched off is only left out.
let OFF = {}, NOCUSTOM = new Set(), HID = new Set();
const isOff = (k, id) => !!(OFF[k] && OFF[k].has(id));
function useChoices(h) {
  const c = (h && h.choices) || { off: C.off || {}, noCustom: C.noCustom || [], hide: [] };
  OFF = Object.fromEntries(Object.entries(c.off || {}).map(([k, v]) => [k, new Set(v)]));
  NOCUSTOM = new Set(c.noCustom || []);
  HID = new Set(c.hide || []);
  for (const k of Object.keys(OPTIONS)) if (k !== 'size' && OPTIONS[k].every(o => isOff(k, o.id))) HID.add(k);
  document.querySelectorAll('.panel [data-bind]').forEach(r => {
    const k = r.dataset.bind; if (k === 'size') return;
    buildRow(r);
    const g = document.getElementById('grp-' + k); if (g) g.hidden = HID.has(k);
    const cu = g && g.querySelector('.custom'); if (cu) cu.hidden = NOCUSTOM.has(k);
  });
}
const EXTRAS = C.extras || [];
const HOUSES = C.houses;
const BUILD = C.build || '1';                            // bump in client.js on every model update (cache)
const KEY = 'hv5-' + C.id;                               // per-client storage: clients never see each other's state

// ---- open log (Second Sun): which demo was opened, AR presses and inquiries; no cookies, no personal data.
// A personal link ?k=<code> says who the general demo was sent to (the code is kept for the whole visit).
const LOG_URL = 'https://homeview.secondsun.ee/api/hv-event';
const OPENED = Date.now();
const ss = (k, v) => { try { if (v !== undefined) sessionStorage.setItem(k, v); return sessionStorage.getItem(k); } catch { return v || null; } };
const VISIT = ss('hv-visit') || ss('hv-visit', Math.random().toString(36).slice(2, 12));
const LINK_K = (new URLSearchParams(location.search).get('k') || '').slice(0, 12);
const VISIT_K = LINK_K ? ss('hv-k', LINK_K) : (ss('hv-k') || '');
function logEv(ev, extra) {
  if (C.onEvent) { try { C.onEvent(ev, extra || {}); } catch {} return; }   // the page logs its own events (tryahouse.com/h/)
  try {
    let hn = ''; try { hn = house ? house.name : ''; } catch {}
    const body = JSON.stringify({ ev, visit: VISIT, site: C.id, k: VISIT_K, house: hn,
      dur: Math.round((Date.now() - OPENED) / 1000), ref: (document.referrer || '').slice(0, 200), ...(extra || {}) });
    if (!(navigator.sendBeacon && navigator.sendBeacon(LOG_URL, body))) fetch(LOG_URL, { method: 'POST', body, keepalive: true, mode: 'no-cors' });
  } catch {}
}
logEv('open');
let didDesign = false;   // the first option a buyer changes ("houses designed")
const designed = () => { if (!didDesign) { didDesign = true; logEv('design'); } };
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') logEv('leave'); });
addEventListener('pagehide', () => logEv('leave'));

// ---- page --------------------------------------------------------------------------
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
const head = (tag, attrs) => { const e = document.createElement(tag); Object.assign(e, attrs); document.head.appendChild(e); return e; };
head('link', { rel:'stylesheet', href:'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;1,500&display=swap' });
if (C.css) head('link', { rel:'stylesheet', href: new URL(C.css, PAGE).href });   // a client's own look on top of configurator.css
const qrLib = new Promise(r => { const s = head('script', { src:'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js' }); s.onload = r; s.onerror = r; });
// 3D view: the Try a House renderer (client.js renderer:'tah') or model-viewer (every other client for now)
const TAH = C.renderer === 'tah';
if (TAH) await new Promise((res, rej) => { const s = head('script', { src: new URL('tah-render.js?v=3h', ENGINE).href }); s.onload = res; s.onerror = rej; });
else await import('https://cdn.jsdelivr.net/npm/@google/model-viewer@4/dist/model-viewer.min.js');

const groupHtml = g => {
  const label = (C.labels || {})[g.key] || g.label;
  const custom = g.custom ? `<label class="custom"><input type="color" data-custom="${g.key}"><input type="text" maxlength="7" data-custom-hex="${g.key}" placeholder="#2C3243"><span>${esc(T.customColour)}</span></label>` : '';
  return `<div class="group" id="grp-${g.key}"><div class="label">${esc(label)} <b id="lbl-${g.key}"></b></div><div class="row" data-bind="${g.key}"></div>${custom}</div>`;
};
// texts.choose (e.g. 'Choose…'): nothing chosen in advance, so the seller never gets an answer the buyer didn't give
const opts = list => (T.choose ? `<option value="" selected>${esc(T.choose)}</option>` : '') + list.map(o => `<option>${esc(o)}</option>`).join('');
document.body.insertAdjacentHTML('afterbegin', `
<header>
  <h1><span class="hn"></span><span class="tail"> – ${esc(T.tagline)}</span></h1>
  <button class="hdr-ar" type="button" id="hdr-ar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2.8 20 7.3v9.4l-8 4.5-8-4.5V7.3z"/><path d="M4 7.3l8 4.5 8-4.5M12 11.8v9.4"/></svg>${esc(T.arButton)}</button>
</header>
${TAH ? `<model-viewer id="mv" class="tah">
  <div class="tah-stage"><img class="tah-poster" alt=""><canvas aria-label="${esc(T.modelAlt)}" role="img"></canvas></div>` : `<model-viewer id="mv" alt="${esc(T.modelAlt)}"
  ar ar-modes="webxr quick-look scene-viewer" ar-scale="fixed" ar-placement="floor"
  camera-controls touch-action="pan-y" shadow-intensity="1" shadow-softness="0.35"
  tone-mapping="aces" exposure="0.95"
  camera-orbit="-25deg 74deg 30m" field-of-view="32deg" camera-target="0m 2m -7m" min-camera-orbit="auto auto 10m" max-camera-orbit="auto 88deg 80m"
  interaction-prompt="none">`}
  <button class="house-nav prev" type="button" id="nav-prev" aria-label="${esc(T.navPrev)}"><span class="arr">←</span><span class="nm"></span></button>
  <button class="house-nav next" type="button" id="nav-next" aria-label="${esc(T.navNext)}"><span class="nm"></span><span class="arr">→</span></button>
  <span class="lock">${esc(T.lock)}</span>
  <div class="plan-tabs" id="plan-tabs" hidden><button type="button" data-pv="3d" aria-pressed="true">3D</button><button type="button" data-pv="plan" aria-pressed="false">${esc(T.planTab || 'Floor plan')}</button></div>
  <div class="plan-view" id="plan-view" hidden><a id="plan-link" target="_blank" rel="noopener"><img id="plan-img" alt="${esc(T.planTab || 'Floor plan')}"></a><div class="plan-floors" id="plan-floors"></div></div>
  <button slot="ar-button" class="ar-btn">${esc(T.arButton)}</button>
  <div class="ar-bar">
    <div class="row" data-bind="facadeColor" data-compact></div>
    <div class="row" data-bind="roofColor" data-compact></div>
  </div>
</model-viewer>
<div class="spacer"></div>
<div class="panel">
  <aside class="qr-card" aria-label="${esc(T.arButton)}">
    <div class="qr-title">${esc(T.qrTitle)}</div>
    <div id="qr"></div>
    <div class="qr-sub">${esc(T.qrSub)}</div>
  </aside>
  ${GROUPS.filter(g => !HIDDEN.has(g.key)).map(groupHtml).join('\n  ')}
  ${C.dayNight && TAH ? `<div class="group" id="grp-mood"><div class="label">${esc(T.mood)}</div><div class="row">${T.moods.map((m, i) => `<button type="button" class="chip" data-mood="${i ? 'dusk' : 'day'}" aria-pressed="${!i}">${esc(m)}</button>`).join('')}</div></div>` : ''}
  <div class="group" id="grp-addons" hidden><div class="label">${esc(T.addons || 'Add-ons')}</div><div class="addons" id="addons"></div></div>
  <div class="group"><div class="label">${esc(T.extras)}</div><div class="row" id="extras"></div></div>
  <p class="note">${esc(T.note)}</p>
  <div class="group">
    <div class="label">${esc(T.yourChoice)}</div>
    <dl id="summary"></dl>
    <div class="cta-bar">
      <button class="secondary" type="button" id="copy-link">${esc(T.copyLink)}</button>
    </div>
  </div>
</div>
<section class="quote" id="pakkumine"${C.quote === false ? ' hidden' : ''}>
  <h2>${esc(T.askQuote)}</h2>
  <form id="qform">
    ${C.inquiryNote ? `<p class="inquiry-note">${esc(C.inquiryNote)}</p>` : ''}
    <label>${esc(T.fName)}<input name="nimi" required autocomplete="name"></label>
    <label>${esc(T.fEmail)}<input name="email" type="email" required autocomplete="email"></label>
    <label>${esc(T.fPhone)}<input name="tel" type="tel" autocomplete="tel"></label>
    <label>${esc(T.fPlot)}<input name="krunt" placeholder="${esc(T.fPlotPh)}"></label>
    <label>${esc(T.fStage)}<select name="valmidus">${opts(T.stages)}</select></label>
    <label>${esc(T.fWhen)}<select name="aeg">${opts(T.timings)}</select></label>
    <div class="files"><span class="flabel">${esc(T.fPhotos)}</span><label class="secondary file-btn">${esc(T.fAddPhotos)}<input name="pildid" type="file" accept="image/*" multiple></label></div>
    <div id="thumbs"></div>
    <label>${esc(T.fInfo)}<textarea name="info" rows="3" placeholder="${esc(T.fInfoPh)}"></textarea></label>
    <input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">
    <button class="primary" type="submit">${esc(T.askQuote)}</button>
    <div class="sub" id="qmsg"></div>
  </form>
</section>
<div class="price-bar" id="pbar" hidden><div class="pt"><b id="ptot"></b> <span id="pvat"></span> <span id="pask"></span></div><small id="pnote"></small></div>
${C.madeWith === false ? '' : `<footer class="made-with-foot"><a class="made-with" href="https://tryahouse.com/?ref=${encodeURIComponent(C.id)}" target="_blank" rel="noopener">${esc(T.madeWith || 'Made with Try a House')}</a></footer>`}`);

// ---- state -------------------------------------------------------------------------
if (HOUSES.length < 2) document.documentElement.classList.add('single-house');
let house = HOUSES[0];
let pendingCam = null;
const saved = {};
let touched = new Set();
const SWATCH_GROUPS = GROUPS.filter(g => g.swatches).map(g => g.key);
const state = { custom:{} };
for (const x of EXTRAS) state[x.id] = false;

const mv = document.getElementById('mv');
let cache = {};
const tex = name => cache[name] ??= mv.createTexture(new URL(`tex/${name}.png`, ENGINE).href);
const mat = name => mv.model?.getMaterialByName(name);
const find = (k, id) => OPTIONS[k].find(o => o.id === id);
const colourOf = k => state.custom[k] ?? find(k, state[k] ?? OPTIONS[k][0].id)?.hex ?? (k === 'facadeColor' ? '#2C3243' : colourOf('facadeColor'));
const hasExtra = id => house.extras.includes(id) && state[id];
const hasGarage = () => (house.garage || []).includes(state.size);
// house.glb: one finished model (Try a House pipeline) instead of the size/extras/muntins variants
const houseTitle = sz => sz && sz.short ? `${house.name} ${sz.short} m²` : house.name;   // a pipeline house may have no area
const glbName = () => house.glb ? house.id : `${house.id}${state.size}_c${+hasExtra('carport')}_p${+hasExtra('panels')}_m${state.muntins === 'jah' ? 1 : 0}`;
const glbUrl = n => { const h = HOUSES.find(x => x.id === n && x.glb); return h ? new URL(h.glb, PAGE).href : new URL(`${n}.glb?v=${BUILD}`, FILES).href; };

async function setTex(m, base, normal = true) {
  if (!m) return;
  m.pbrMetallicRoughness.baseColorTexture.setTexture(await tex(base));
  if (normal && m.normalTexture) m.normalTexture.setTexture(await tex(base + '_n'));
}
const col = (name, hex) => mat(name)?.pbrMetallicRoughness.setBaseColorFactor(hex);

// ---- Try a House renderer ------------------------------------------------------------
// The house sits in a canvas below the header; the poster (house.poster, the house's default look)
// stays until the first real 3D frame, textures included.
let view = null, tahLoading = Promise.resolve();
// for the page around the configurator (tryahouse.com/h/: the picture of this house with the current choices)
window.hvEngine = { get view() { return view; }, state, find, get house() { return house; } };
if (TAH) {
  const T = {}, tx = n => new URL(`tex/${n}.png`, ENGINE).href;
  for (const n of ['boards_v','boards_h','plaster','logs','seam','metaltile','shingle','tile','claytile','woodshingle','deck','brick','fibrecement','membrane']) { T[n] = tx(n); T[n + '_n'] = tx(n + '_n'); }
  T.soffit = tx('boards_h'); T.soffit_n = tx('boards_h_n'); T.curtain = tx('curtain');
  const canvas = mv.querySelector('canvas');
  view = window.TAHouse.create(canvas, { mode:'hero', textures:T, zoomable:true, onFrame: () => mv.classList.add('ready') });
  canvas.style.touchAction = 'pan-y';   // vertical swipes scroll the page, sideways ones turn the house
}
// day / evening (client.js dayNight:true): a fresh canvas and view in the other mood, same house
function tahCreate(mood) {
  const old = mv.querySelector('.tah-stage canvas'), canvas = old.cloneNode(false);
  if (view) { try { view.dispose(); } catch (e) {} }
  old.replaceWith(canvas);
  const T = {}, tx = n => new URL(`tex/${n}.png`, ENGINE).href;
  for (const n of ['boards_v','boards_h','plaster','logs','seam','metaltile','shingle','tile','claytile','woodshingle','deck','brick','fibrecement','membrane']) { T[n] = tx(n); T[n + '_n'] = tx(n + '_n'); }
  T.soffit = tx('boards_h'); T.soffit_n = tx('boards_h_n'); T.curtain = tx('curtain');
  view = window.TAHouse.create(canvas, { mode:'hero', mood, textures:T, zoomable:true, onFrame: () => mv.classList.add('ready') });
  canvas.style.touchAction = 'pan-y';
  mv.classList.toggle('dusk', mood === 'dusk');
}
if (TAH && C.dayNight) document.querySelectorAll('[data-mood]').forEach(b => b.addEventListener('click', () => {
  if (b.getAttribute('aria-pressed') === 'true') return;
  document.querySelectorAll('[data-mood]').forEach(x => x.setAttribute('aria-pressed', x === b));
  tahCreate(b.dataset.mood === 'dusk' ? 'dusk' : undefined);
  tahLoad(mv.dataset.glb, false);
}));
const isDefaultLook = () => Object.entries(house.defaults).every(([k, v]) => state[k] === v) && !Object.keys(state.custom).length && !EXTRAS.some(x => state[x.id]);
function tahLoad(n, newHouse) {
  if (newHouse) {
    mv.classList.remove('ready');
    const p = mv.querySelector('.tah-poster');
    if (house.poster && isDefaultLook()) { p.src = new URL(house.poster, FILES).href; p.hidden = false; } else { p.removeAttribute('src'); p.hidden = true; }
  }
  const [, , az = -25] = house.cam[state.size];
  tahLoading = view.setHouse({ src: glbUrl(n), az, keepCam: !newHouse }).catch(() => {});
  apply();
}
function tahApply() {
  const fm = find('facadeMat', state.facadeMat), rm = find('roofMat', state.roofMat);
  view.applyConfig({
    facade: colourOf('facadeColor'), facadeMat: fm.tex,
    roof: colourOf('roofColor'), roofMat: rm.tex, roofRough: rm.rough, roofMetal: rm.metal,
    frame: colourOf('frame'), fascia: find('fascia', state.fascia).hex ?? colourOf('facadeColor'), deck: colourOf('deck'),
    door: state.custom.door ?? find('door', state.door).hex ?? colourOf('facadeColor'), garage: colourOf('garage'),
    muntins: state.muntins === 'jah',   // pipeline houses: bars are their own 'muntin' material
  });
}

let applying = Promise.resolve();   // the AR export waits for colours and textures to be in place
function apply() { applying = applyNow(); return applying; }
async function applyNow() {
  if (TAH) { tahApply(); render(); return; }
  if (!mv.model) return;
  const fm = find('facadeMat', state.facadeMat), rm = find('roofMat', state.roofMat);
  await setTex(mat('wall'), fm.tex);
  col('wall', colourOf('facadeColor'));
  await setTex(mat('roof'), rm.tex);
  col('roof', colourOf('roofColor'));
  mat('roof')?.pbrMetallicRoughness.setRoughnessFactor(rm.rough);
  mat('roof')?.pbrMetallicRoughness.setMetallicFactor(rm.metal);
  await setTex(mat('soffit'), 'boards_h');
  await setTex(mat('deck'), 'deck');
  await setTex(mat('curtain'), 'curtain', false);
  col('frame', colourOf('frame'));
  col('fascia', find('fascia', state.fascia).hex ?? colourOf('facadeColor'));
  col('deck', colourOf('deck'));
  col('door', state.custom.door ?? find('door', state.door).hex ?? colourOf('facadeColor'));
  col('garage', colourOf('garage'));
  render();
}

function setModel() {
  const n = glbName();
  if (mv.dataset.glb !== n) {
    const camKey = house.id + state.size;
    if (TAH) { const nh = mv.dataset.cam !== camKey; mv.dataset.cam = camKey; mv.dataset.glb = n; tahLoad(n, nh); return; }
    if (mv.dataset.cam !== camKey) { mv.dataset.cam = camKey; const [d0, tz, az = -25, dm, ty = 2] = house.cam[state.size]; const d = innerWidth < 700 ? (dm ?? d0) : d0; pendingCam = [`${az}deg 74deg ${d}m`, `0m ${ty}m ${tz}m`]; }
    mv.dataset.glb = n; mv.src = glbUrl(n);
    mv.alt = `${house.name} 3D-mudel`;
  }
  else apply();
}

let render = function () {
  document.querySelectorAll('[data-bind]').forEach(row => {
    const k = row.dataset.bind;
    row.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', !state.custom[k] && b.dataset.id === state[k]));
    const lbl = document.getElementById('lbl-' + k);
    if (lbl) lbl.textContent = state.custom[k] ?? find(k, state[k] ?? OPTIONS[k][0].id)?.name ?? '';
  });
  document.querySelectorAll('#extras button').forEach(b => b.setAttribute('aria-pressed', state[b.dataset.id]));
  document.querySelectorAll('[data-custom]').forEach(i => { i.value = colourOf(i.dataset.custom).toLowerCase(); });
  document.querySelectorAll('[data-custom-hex]').forEach(i => { if (document.activeElement !== i) i.value = colourOf(i.dataset.customHex); });
};

function buildRow(row) {
  const k = row.dataset.bind, compact = row.hasAttribute('data-compact');
  row.innerHTML = '';
  for (const o of OPTIONS[k]) {
    if (isOff(k, o.id)) continue;
    const b = document.createElement('button');
    b.dataset.id = o.id; b.title = o.name; b.setAttribute('aria-label', o.name);
    if (SWATCH_GROUPS.includes(k)) { b.className = 'sw'; b.style.background = o.hex; }
    else {
      b.className = 'chip';
      const dot = 'hex' in o ? `<span class="dot" style="background:${o.hex ?? 'linear-gradient(135deg,#fff 50%,#2C3243 50%)'}"></span>` : '';
      b.innerHTML = dot + esc(compact ? o.name.split(' ').slice(-1)[0] : o.name);
    }
    b.addEventListener('click', e => {
      e.stopPropagation(); state[k] = o.id; delete state.custom[k]; if (k !== 'size') { touched.add(k); designed(); }
      (k === 'muntins' || k === 'size') ? setModel() : apply();
    });
    row.appendChild(b);
  }
}
// size is per house: filled in by useHouse()
document.querySelectorAll('[data-bind]').forEach(r => { if (r.dataset.bind !== 'size') buildRow(r); });
for (const x of EXTRAS) {
  const b = document.createElement('button');
  b.className = 'chip'; b.dataset.id = x.id; b.textContent = '+ ' + x.name;
  b.addEventListener('click', () => { state[x.id] = !state[x.id]; setModel(); });
  document.getElementById('extras').appendChild(b);
}

const valid = h => /^#[0-9a-fA-F]{6}$/.test(h);
document.querySelectorAll('[data-custom]').forEach(i => i.addEventListener('input', e => {
  state.custom[i.dataset.custom] = e.target.value.toUpperCase(); touched.add(i.dataset.custom); apply();
}));
document.querySelectorAll('[data-custom-hex]').forEach(i => i.addEventListener('input', e => {
  let v = e.target.value.trim(); if (!v.startsWith('#')) v = '#' + v;
  if (valid(v)) { state.custom[i.dataset.customHex] = v.toUpperCase(); touched.add(i.dataset.customHex); apply(); }
}));

mv.environmentImage = new URL('sky.hdr', ENGINE).href;
mv.addEventListener('load', () => {
  cache = {};
  if (pendingCam) { mv.cameraOrbit = pendingCam[0]; mv.cameraTarget = pendingCam[1]; mv.jumpCameraToGoal(); pendingCam = null; }
  apply();
});

// ---- persistence: URL hash + localStorage ---------------------------------------------
// Link format (do not change – links are in customers' emails):
// #h<house index><one base-36 digit per ORDER group><carport><panels><garage>[-<group index><hex>]...
async function updateQR() {
  await qrLib;
  const box = document.getElementById('qr'); if (!box || typeof qrcode === 'undefined') return;
  const q = qrcode(0, 'M'); q.addData(configLink().replace('#', '?ar=1#')); q.make();   // the phone opens straight into AR
  box.innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
}
const ORDER = ['size','facadeMat','facadeColor','roofMat','roofColor','frame','muntins','door','fascia','deck'];
const CORDER = [...ORDER, 'garage'];
function encodeState() {
  let s = ORDER.map(k => Math.max(0, OPTIONS[k].findIndex(o => o.id === state[k])).toString(36)).join('');
  s += (state.carport ? 1 : 0) + '' + (state.panels ? 1 : 0);
  s += Math.max(0, OPTIONS.garage.findIndex(o => o.id === state.garage)).toString(36);
  for (const [k, hex] of Object.entries(state.custom || {})) { const i = CORDER.indexOf(k); if (i >= 0) s += '-' + i.toString(36) + hex.replace('#', ''); }
  // the add-ons the buyer picked (checks and one-of-group choices): ~ and their places in the list
  const ax = addons().map((x, i) => x.type !== 'always' && axOn(x) && (x.type !== 'one' || (state.ax || {})['g:' + x.group]) ? i.toString(36) : '').filter(Boolean);
  if (ax.length) s += '~' + ax.join('.');
  return s;
}
function loadState(s) {
  try {
    const [st, axs] = s.split('~');
    const [main, ...cus] = st.split('-');
    if (main.length < ORDER.length + 2) return false;
    ORDER.forEach((k, i) => { const o = OPTIONS[k][parseInt(main[i], 36)]; if (o) state[k] = o.id; });
    state.carport = main[ORDER.length] === '1'; state.panels = main[ORDER.length + 1] === '1';
    state.garage = OPTIONS.garage[parseInt(main[ORDER.length + 2] || '0', 36)]?.id ?? OPTIONS.garage[0].id;
    state.custom = {};
    cus.forEach(c => { const k = CORDER[parseInt(c[0], 36)]; const hex = '#' + c.slice(1).toUpperCase(); if (k && /^#[0-9A-F]{6}$/.test(hex)) state.custom[k] = hex; });
    state.ax = {};
    const list = (house && house.prices && house.prices.extras) || [];   // addons() is defined further down
    (axs || '').split('.').filter(Boolean).forEach(c => { const x = list[parseInt(c, 36)]; if (!x) return; if (x.type === 'one') state.ax['g:' + x.group] = x.id; else state.ax[x.id] = true; });
    return true;
  } catch { return false; }
}
const hIdx = () => HOUSES.indexOf(house);
const snapshot = () => JSON.parse(JSON.stringify(state));
const store = (k, v) => { try { localStorage.setItem(`${KEY}-${k}`, JSON.stringify(v)); } catch {} };
const recall = (k, d) => { try { return JSON.parse(localStorage.getItem(`${KEY}-${k}`)) ?? d; } catch { return d; } };
function persist() {
  const enc = encodeState();
  saved[house.id] = snapshot();
  store('house', house.id); store('saved', saved); store('touched', [...touched]);
  try { history.replaceState(null, '', location.pathname + location.search + '#h' + hIdx() + enc); } catch {}
  updateQR();
}
// ---- floor plan (Eva 28.12): the maker's own plan sheets beside the 3D view; no plans = no tab ----
// house.plans = [{ src, label: 'ground'|'upper'|'basement'|null }]
let planOn = false, planIx = 0;
const planName = (p, i) => ({ ground: T.floorGround, upper: T.floorUpper, basement: T.floorBasement })[p.label] || (T.floorN || 'Floor {n}').replace('{n}', i + 1);
function showPlans() {
  const tabs = document.getElementById('plan-tabs'), list = house.plans || [];
  if (!tabs) return;
  tabs.hidden = !list.length; planIx = 0;
  if (!list.length) planOn = false;
  renderPlan();
}
function renderPlan() {
  const list = house.plans || [], v = document.getElementById('plan-view');
  document.querySelectorAll('#plan-tabs [data-pv]').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.pv === 'plan') === planOn)));
  v.hidden = !planOn; document.body.classList.toggle('plan-on', planOn);
  if (!planOn || !list.length) return;
  const p = list[Math.min(planIx, list.length - 1)];
  document.getElementById('plan-img').src = p.src; document.getElementById('plan-link').href = p.src;
  const f = document.getElementById('plan-floors');
  f.innerHTML = list.length > 1 ? list.map((x, i) => `<button type="button" class="chip" data-pf="${i}" aria-pressed="${i === planIx}">${esc(planName(x, i))}</button>`).join('') : '';
}
document.getElementById('plan-tabs').addEventListener('click', e => {
  const b = e.target.closest('[data-pv]'); e.stopPropagation(); if (!b) return;
  planOn = b.dataset.pv === 'plan'; renderPlan();
});
document.getElementById('plan-view').addEventListener('click', e => {
  const b = e.target.closest('[data-pf]'); if (b) { e.preventDefault(); e.stopPropagation(); planIx = +b.dataset.pf; renderPlan(); }
});
['pointerdown', 'touchstart', 'wheel'].forEach(t => document.getElementById('plan-view').addEventListener(t, e => e.stopPropagation(), { passive: true }));
function useHouse(h) {
  house = h; OPTIONS.size = h.sizes; logEv('house'); useChoices(h);
  showPlans();
  const row = document.querySelector('.panel [data-bind="size"]'); if (row) buildRow(row);
}
const fresh = h => Object.assign(state, h.defaults, { custom:{}, ax:{} }, Object.fromEntries(EXTRAS.map(x => [x.id, false])));
function switchHouse(dir) {
  saved[house.id] = snapshot();
  const next = HOUSES[(hIdx() + dir + HOUSES.length) % HOUSES.length];
  useHouse(next);
  for (const k of Object.keys(state)) delete state[k];
  if (saved[next.id]) Object.assign(state, saved[next.id]);
  else fresh(next);                                   // first visit: the house opens with its own look
  setModel(); render();
}
document.getElementById('nav-prev').addEventListener('click', e => { e.stopPropagation(); switchHouse(-1); });
document.getElementById('nav-next').addEventListener('click', e => { e.stopPropagation(); switchHouse(1); });
Object.assign(saved, recall('saved', {})); touched = new Set(recall('touched', []));
let fromHash = false;
useHouse(house); fresh(house);
if (location.hash.startsWith('#h')) {
  const h = HOUSES[parseInt(location.hash[2], 10)];
  if (h) { useHouse(h); fromHash = loadState(location.hash.slice(3)); }
} else if (location.hash.startsWith('#c')) {
  fromHash = loadState(location.hash.slice(2));            // older single-house links
} else if (location.hash.length > 1) {                      // #moon: a house by its id or name, default look
  const q = decodeURIComponent(location.hash.slice(1)).toLowerCase();
  const h = HOUSES.find(x => x.id.toLowerCase() === q || x.name.toLowerCase() === q);
  if (h) { useHouse(h); fresh(h); fromHash = true; }
}
if (!fromHash) {
  const h = HOUSES.find(x => x.id === recall('house', null));
  if (h) { useHouse(h); if (saved[h.id]) Object.assign(state, saved[h.id]); }
}
if (!OPTIONS.size.some(o => o.id === state.size)) fresh(house);

// ---- summary -------------------------------------------------------------------------
const labelOf = k => (C.labels || {})[k] || GROUPS.find(g => g.key === k).label;
const SUMMARY = ['facadeMat','facadeColor','roofMat','roofColor','frame','muntins','door','fascia','deck'].filter(k => !HIDDEN.has(k));
// ---- prices and add-ons (Eva 17.12): only the maker's own numbers, the configurator only adds them up -----------------------
// house.prices = { on, base, opt: {group: {optionId: price}}, extras: [{id, name, price, type: 'always'|'check'|'one', group}], cur, vat: 'incl'|'excl'|'hide' }
// A group without any prices is included in the base price; an option or add-on without a price is "price on request".
const PR = () => house.prices || null;
const prOn = () => !!(PR() && PR().on);
const LOCALE = { en: 'en-GB', et: 'et-EE', fi: 'fi-FI', sv: 'sv-SE', no: 'nb-NO', de: 'de-DE' }[C.lang || 'et'] || 'en-GB';
const isNum = v => typeof v === 'number' && isFinite(v);
const money = n => { try { return new Intl.NumberFormat(LOCALE, { style: 'currency', currency: PR().cur || 'EUR', maximumFractionDigits: 0 }).format(n); } catch { return Math.round(n) + ' ' + (PR().cur || 'EUR'); } };
const optPrice = k => {   // undefined: included (an empty price is included, Eva 17.12); null: on request (an own colour); a number
  const g = prOn() && (PR().opt || {})[k]; if (!g || !Object.keys(g).length) return undefined;
  if (state.custom[k]) return null;
  return isNum(g[state[k]]) && g[state[k]] !== 0 ? g[state[k]] : undefined;
};
const addons = () => (PR() && PR().extras) || [];
const axOn = x => x.type === 'always' || (x.type === 'one' ? (state.ax || {})['g:' + x.group] === x.id || (!((state.ax || {})['g:' + x.group]) && addons().find(y => y.type === 'one' && y.group === x.group) === x) : !!(state.ax || {})[x.id]);
const prText = v => v === undefined ? '' : v === null ? T.onRequest : money(v);
function priceTotal() {
  if (!prOn()) return null;
  let total = 0, ask = 0;
  if (isNum(PR().base)) total += PR().base; else ask++;
  for (const k of [...SUMMARY, ...(hasGarage() ? ['garage'] : [])]) { if (HID.has(k) || HIDDEN.has(k)) continue; const v = optPrice(k); if (v === null) ask++; else if (isNum(v)) total += v; }
  for (const x of addons()) if (axOn(x)) { if (isNum(x.price)) total += x.price; else ask++; }
  return { total, ask };
}
const vatText = () => ({ incl: T.vatIncl, excl: T.vatExcl }[PR().vat || 'incl'] || '');
const askText = n => n === 1 ? T.askOne : T.askN.replace('{n}', n);
function summaryRows() {
  const sz = find('size', state.size), on = prOn();
  const rows = [[T.houseRow, `${houseTitle(sz)}` + (sz.brutto ? ` – ${T.areaA} ${sz.brutto} m²` : '') + (sz.netto ? `, ${T.areaB} ${sz.netto} m²` : '') + (hasGarage() ? T.withGarage : ''), on ? prText(isNum(PR().base) ? PR().base : null) : '']];
  for (const k of SUMMARY) {
    if (HID.has(k)) continue;
    const o = find(k, state[k]);
    const v = state.custom[k] ? `${T.ownTone} ${state.custom[k]}` : (o.name + (o.hex ? ` (${o.hex})` : ''));
    rows.push([labelOf(k), v, prText(optPrice(k))]);
  }
  if (hasGarage() && !HIDDEN.has('garage') && !HID.has('garage')) {
    const o = find('garage', state.garage);
    rows.push([labelOf('garage'), state.custom.garage ? `${T.ownTone} ${state.custom.garage}` : o.name + (o.hex ? ` (${o.hex})` : ''), prText(optPrice('garage'))]);
  }
  if (house.extras.length) rows.push([T.extras, EXTRAS.filter(x => hasExtra(x.id)).map(x => x.name.toLowerCase()).join(', ') || T.none]);
  for (const x of addons()) if (axOn(x)) rows.push([x.type === 'one' ? x.group : (T.addons || 'Add-ons'), x.name, on ? prText(isNum(x.price) ? x.price : null) : '']);
  const t = priceTotal();
  if (t) rows.push([T.priceTotal, money(t.total) + (vatText() ? ' ' + vatText() : '') + (t.ask ? ' ' + askText(t.ask) : ''), '']);
  return rows.map(r => r[2] ? r : r.slice(0, 2));
}
function renderSummary() {
  document.getElementById('summary').innerHTML = summaryRows().map(([a, b, c]) => `<dt>${esc(a)}</dt><dd>${esc(b)}${c ? ` <span class="pr">${esc(c)}</span>` : ''}</dd>`).join('');
}
// add-ons right after the 3D choices, no extra step: always included (a line), a tick, or one of a group
function renderAddons() {
  const list = addons(), box = document.getElementById('addons'), g = document.getElementById('grp-addons');
  g.hidden = !list.length; if (!list.length) { box.innerHTML = ''; return; }
  const on = prOn(), pr = x => on ? `<span class="pr">${esc(isNum(x.price) ? money(x.price) : T.onRequest)}</span>` : '';
  const groups = [...new Set(list.filter(x => x.type === 'one').map(x => x.group))];
  box.innerHTML = list.filter(x => x.type === 'always').map(x => `<div class="ad al"><span>${esc(x.name)}</span>${pr(x)}</div>`).join('')
    + list.filter(x => x.type === 'check').map(x => `<button type="button" class="ad ck" data-ax="${esc(x.id)}" aria-pressed="${axOn(x)}"><i>${axOn(x) ? '✓' : ''}</i><span>${esc(x.name)}</span>${pr(x)}</button>`).join('')
    + groups.map(gr => `<div class="ad-g"><div class="ad-gl">${esc(gr)}</div>${list.filter(x => x.type === 'one' && x.group === gr).map(x => `<button type="button" class="ad one" data-ag="${esc(gr)}" data-ax="${esc(x.id)}" aria-pressed="${axOn(x)}"><i></i><span>${esc(x.name)}</span>${pr(x)}</button>`).join('')}</div>`).join('');
  box.querySelectorAll('[data-ax]').forEach(b => b.onclick = () => {
    state.ax = state.ax || {};
    if (b.dataset.ag) state.ax['g:' + b.dataset.ag] = b.dataset.ax; else state.ax[b.dataset.ax] = !state.ax[b.dataset.ax];
    designed(); render();
  });
}
// the dashboard's offer editor has this page in a frame (?pm=1): it gets the house as it is now, rows and prices (Eva 17.12)
const PM = new URLSearchParams(location.search).has('pm') && window.parent !== window;
function postCfg() {
  if (!PM) return;
  const t = priceTotal(), rows = summaryRows();
  if (t) rows.pop();   // the total: the offer adds it up itself
  try { window.parent.postMessage({ type: 'tah-cfg', cfg: '#h' + hIdx() + encodeState(), rows, base: t ? t.total : null, ask: t ? t.ask : 0, house: house.name }, location.origin); } catch (e) {}
}
// the total, always in sight while prices are on
function renderPriceBar() {
  const bar = document.getElementById('pbar'), t = priceTotal();
  bar.hidden = !t; document.body.classList.toggle('has-pbar', !!t); if (!t) return;
  document.getElementById('ptot').textContent = money(t.total);
  document.getElementById('pvat').textContent = vatText();
  document.getElementById('pask').textContent = t.ask ? askText(t.ask) : '';
  document.getElementById('pnote').textContent = T.priceNote.replace('{maker}', C.maker || C.name || '');
}
const _render = render;
render = function () {
  _render(); renderAddons(); renderSummary(); renderPriceBar(); persist(); postCfg();
  const sz = find('size', state.size);
  document.querySelector('h1 .hn').textContent = `${houseTitle(sz)}`;
  document.title = `${houseTitle(sz)} – ${T.tagline}`;
  const ex = document.getElementById('extras');
  ex.closest('.group').style.display = house.extras.length ? '' : 'none';
  const gg = document.getElementById('grp-garage'); if (gg) gg.style.display = hasGarage() ? '' : 'none';
  ex.querySelectorAll('button').forEach(b => {
    const x = EXTRAS.find(e => e.id === b.dataset.id);
    b.style.display = house.extras.includes(x.id) ? '' : 'none';
    b.textContent = (state[x.id] ? '✓ ' : '+ ') + x.name;
  });
  const n = HOUSES.length, i = hIdx();
  document.querySelector('#nav-prev .nm').textContent = HOUSES[(i - 1 + n) % n].name;
  document.querySelector('#nav-next .nm').textContent = HOUSES[(i + 1) % n].name;
};

const PUBLIC_URL = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : C.publicUrl;
const configLink = () => PUBLIC_URL + '#h' + hIdx() + encodeState();
document.getElementById('copy-link').addEventListener('click', async e => {
  const btn = e.currentTarget;
  try { await navigator.clipboard.writeText(configLink()); } catch {}
  btn.textContent = T.copied; setTimeout(() => btn.textContent = T.copyLink, 1600);
});

// ---- quote request -------------------------------------------------------------------
const fileInput = document.querySelector('#qform input[type=file]');
fileInput.addEventListener('change', () => {
  const t = document.getElementById('thumbs'); t.innerHTML = '';
  [...fileInput.files].forEach(f => { const i = document.createElement('img'); i.src = URL.createObjectURL(f); t.appendChild(i); });
});
const STARTED = Date.now();
const API = () => typeof C.inquiryApi === 'function' ? C.inquiryApi(house) : (C.inquiryApi || 'https://www.secondsun.ee/api/homeview-paring');   // a function: per house (tryahouse.com/m/)
document.getElementById('qform').addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.target, f = new FormData(form), msg = document.getElementById('qmsg');
  const btn = form.querySelector('button[type=submit]');
  const sz = find('size', state.size);
  const meta = {
    client: C.id, clientName: C.name,
    house: `${houseTitle(sz)}`, summary: summaryRows(), link: configLink(), lang: C.lang || '', ...(() => { const t = priceTotal(); return t && t.total ? { value: t.total, currency: PR().cur || 'EUR' } : {}; })(),
    name: f.get('nimi'), email: f.get('email'), phone: f.get('tel'), plot: f.get('krunt'),
    stage: f.get('valmidus'), timing: f.get('aeg'), info: f.get('info'), website: f.get('website'), startedAt: STARTED,
  };
  const body = new FormData();
  body.append('meta', JSON.stringify(meta));
  [...fileInput.files].slice(0, 5).forEach(file => body.append('files', file, file.name));
  btn.disabled = true; btn.textContent = T.sending; msg.textContent = '';
  try {
    const res = await fetch(API(), { method: 'POST', body });
    const out = await res.json().catch(() => ({}));
    if (res.ok && out.ok) {
      form.reset(); document.getElementById('thumbs').innerHTML = '';
      btn.textContent = T.sentBtn;
      { const t = priceTotal(); logEv('inquiry', t && t.total ? { value: t.total, currency: PR().cur || 'EUR' } : {}); }
      msg.textContent = T.sent;
      return;
    }
    msg.textContent = out.message || T.sendFail;
  } catch {
    msg.textContent = T.sendFailNet;
  }
  btn.disabled = false; btn.textContent = T.askQuote;
});

const IS_IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
if (IS_IOS) document.body.classList.add('is-ios');
const hdrAr = document.getElementById('hdr-ar');
// --- AR distance: the house is pushed this far away from the point where AR anchors it,
// so it lands where it should stand on the plot instead of on top of the viewer.
const arDist = 10;                     // the house's front is placed 10 m away; the viewer moves it in AR
const sceneOf = v => { const k = Object.getOwnPropertySymbols(v).find(x => x.description === 'scene'); return k ? v[k] : null; };
let arShift = 0;
const shiftHouse = dz => {
  const sc = sceneOf(mv); if (!sc || !sc.models) return false;
  for (const m of sc.models) { m.position.z += dz; m.updateMatrixWorld(true); }
  arShift += dz; return true;
};
const unshift = () => { if (arShift) shiftHouse(-arShift); };
let xrStarted = false;
mv.addEventListener('ar-status', e => {
  if (e.detail.status === 'session-started') xrStarted = true;
  if (e.detail.status === 'not-presenting' || e.detail.status === 'failed') { xrStarted = false; unshift(); }
});

// --- iPhone: the Homeview App Clip (free dragging, nudge buttons, distance readout) ---
const APP_CLIP_READY = true;      // switch on once the App Clip is live; ?clip=1 forces it for testing
const hexOf = h => (h || '').replace('#', '');
function clipLink() {
  const sz = find('size', state.size);
  const roof = find('roofMat', state.roofMat), fm = find('facadeMat', state.facadeMat);
  const p = new URLSearchParams({
    n: `${houseTitle(sz)}`,
    m: house.usdz || new URL(`app/${glbName()}.usdz`, FILES).href,   // house.usdz: the Try a House pipeline's own model
    t: new URL('tex/', ENGINE).href,
    d: String(arDist),
    wall: hexOf(colourOf('facadeColor')), wallTex: fm.tex,
    roof: hexOf(colourOf('roofColor')), roofTex: roof.tex, roofR: String(roof.rough), roofM: String(roof.metal),
    deck: hexOf(colourOf('deck')), deckTex: 'deck',
    frame: hexOf(colourOf('frame')), fascia: hexOf(colourOf('fascia')),
    door: hexOf(state.custom.door ?? find('door', state.door).hex ?? colourOf('facadeColor')),
    garage: hexOf(colourOf('garage')),
  });
  // Apple's own App Clip link: iOS shows the App Clip card straight over the page (no extra page, no install);
  // the clip/app receives this URL with all parameters. Old /ar links still work through the worker.
  return 'https://appclip.apple.com/id?p=ee.secondsun.homeview.Clip&' + p.toString().replace(/\+/g, '%20');   // the app reads + literally
}

// --- Android: our own WebXR AR view (same controls as the iPhone app); Scene Viewer stays as fallback ---
let webar = null;   // the loaded module once WebXR AR is known to work on this device
const webarCheck = (!IS_IOS && navigator.xr) ? import('./webar.js').then(async m => {
  if (await m.webARSupported()) { webar = m; document.body.classList.add('can-ar'); hdrAr.style.display = ''; }
}).catch(() => {}) : Promise.resolve();
let webarOn = false;
async function startWebAR() {
  if (webarOn) return; webarOn = true;
  const sz = find('size', state.size);
  try {
    await webar.startWebAR({
      lang: C.lang || (document.documentElement.lang || 'et').slice(0, 2),
      title: `${houseTitle(sz)}`,
      distance: arDist,
      getModel: async () => {
        try { await applying; await tahLoading; } catch (e) {}
        return TAH ? view.exportGLB() : mv.exportScene({ binary: true });
      },
      onEnd: () => { webarOn = false; },
    });
  } catch (e) { webarOn = false; if (mv.canActivateAR) mv.activateAR(); }
}

async function quickLook() {
  try { await applying; await tahLoading; } catch (e) {}
  const u = await view.exportUSDZ(arDist);
  const a = document.createElement('a'); a.rel = 'ar';
  a.href = URL.createObjectURL(new Blob([u], { type: 'model/vnd.usdz+zip' })) + '#allowsContentScaling=0';
  a.appendChild(document.createElement('img')); a.click();
}
async function startAR() {
  logEv('ar');
  if (IS_IOS && TAH && house.glb && !house.usdz) { quickLook().catch(() => {}); return; }   // no App Clip model for a single pipeline house
  if (IS_IOS && (APP_CLIP_READY || house.usdz || new URLSearchParams(location.search).has('clip'))) {
    location.href = clipLink(); return;
  }
  if (webar) { startWebAR(); return; }
  if (!mv.canActivateAR) { mv.scrollIntoView(); return; }
  unshift();
  shiftHouse(-(arDist - 1));          // the model's front edge sits 1 m from its origin
  try { await mv.activateAR(); }
  finally { if (!xrStarted) unshift(); }   // Quick Look got its own copy; WebXR keeps it until the session ends
}
hdrAr.addEventListener('click', startAR);
const slotBtn = document.querySelector('.ar-btn');
slotBtn.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); startAR(); }, true);
mv.addEventListener('load', e => { const ok = !!e.target.canActivateAR || !!webar; if (!ok) hdrAr.style.display = 'none'; document.body.classList.toggle('can-ar', ok); });
// Try a House view: AR is the App Clip on iPhone and our WebXR view on Android (shown once it is known to work)
if (TAH) { document.body.classList.toggle('can-ar', IS_IOS); if (!IS_IOS && !webar) hdrAr.style.display = 'none'; }
// A QR code or AR button opened on another device (?ar=1): straight into AR (Eva 16.12). iPhone opens the App Clip
// at once; Android needs one tap (WebXR starts only from a tap), and a phone without AR is told so and gets the 3D view.
const AUTO_AR = (() => {
  const q = new URLSearchParams(location.search); if (!q.has('ar')) return false;
  q.delete('ar'); history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
  return matchMedia('(pointer: coarse)').matches;
})();
async function autoAR() {
  try { await applying; await tahLoading; } catch (e) {}
  if (IS_IOS && (APP_CLIP_READY || house.usdz) && !(TAH && house.glb && !house.usdz)) { logEv('ar'); location.href = clipLink(); return; }
  await Promise.race([webarCheck, new Promise(r => setTimeout(r, 10000))]);
  const ok = IS_IOS || !!webar || (!TAH && mv.canActivateAR);
  const el = document.createElement('div'); el.className = 'auto-ar';
  el.innerHTML = `<div><b>${esc(houseTitle(find('size', state.size)))}</b>` + (ok
    ? `<button type="button" class="go">${esc(T.arButton)}</button><button type="button" class="no">${esc(T.view3d || 'View in 3D')}</button>`
    : `<p>${esc(T.arNo || "This phone can't show AR. You can still look at the house in 3D.")}</p><button type="button" class="go no">${esc(T.view3d || 'View in 3D')}</button>`) + '</div>';
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    el.remove(); if (!b.classList.contains('no')) startAR();
  });
  document.body.appendChild(el);
}
if (AUTO_AR) autoAR();
const setHH = () => document.documentElement.style.setProperty('--hh', document.querySelector('header').offsetHeight + 'px');
new ResizeObserver(setHH).observe(document.querySelector('header')); setHH();
addEventListener('scroll', () => document.body.classList.toggle('scrolled', scrollY > 40), { passive:true });
setModel();
render();
