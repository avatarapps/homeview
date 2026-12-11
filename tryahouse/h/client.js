// tryahouse.com/h/<id>: one maker's house from the Try a House pipeline, in the full configurator (Eva 11.12).
// index.html has already fetched the house (window.__H); texts and option names come from the Try a House demo.
// H.opts: what the maker lets buyers choose (dashboard → Options): off = {group: [ids]}, hide = [groups],
// noCustom = [groups] without the colour-code field, own = {group: [{hex, name}]} their own colours (after the library).
// ?draft=1: the dashboard's "Preview as a buyer" (unpublished choices from this browser).
import demo from '/demo/client.js';
const H = window.__H;
const LIVE = H.status === 'live';
let O = H.opts || {};
if (/[?&]draft=1/.test(location.search)) { try { O = JSON.parse(localStorage.getItem('tah-draft-opts')) || O; } catch (e) {} }
const options = {};
for (const [g, list] of Object.entries(demo.options)) {
  const own = ((O.own || {})[g] || []).map(c => ({ id: 'own-' + c.hex.slice(1).toLowerCase(), name: c.name, hex: c.hex }));
  options[g] = own.length ? [...list, ...own] : list;
}
const off = O.off || {};
const isOff = (g, id) => (off[g] || []).includes(id);
const hidden = new Set(['size', 'garage', ...(O.hide || [])]);
for (const [g, list] of Object.entries(options)) if (list.every(o => isOff(g, o.id))) hidden.add(g);
// a house opens with its usual look, unless the maker switched that option off: then the first one they offer
const DEF = { size: '1', facadeMat: 'boards_v', facadeColor: 'puit', roofMat: 'valts', roofColor: 'must', frame: 'must', muntins: 'ei', fascia: 'tume', door: 'must', garage: 'fassaad', deck: 'lehis' };
const defaults = { ...DEF };
for (const g of Object.keys(defaults)) if (options[g] && isOff(g, defaults[g])) { const o = options[g].find(x => !isOff(g, x.id)); if (o) defaults[g] = o.id; }
export default {
  ...demo,
  id: 'h-' + (H.id || 'm'),
  name: H.maker,
  publicUrl: location.origin + location.pathname,
  files: '/h/',
  build: 'h',
  dayNight: true,
  quote: true,
  madeWith: true,
  css: '/h/house.css',
  options,
  off,
  noCustom: O.noCustom || [],
  hidden: [...hidden],
  extras: [],
  // h-open per house (switching houses on the maker's page counts too), h-design = the first option a buyer changes
  onEvent: (ev) => {
    const hv = window.hvEngine, s = ev === 'house' ? 'open' : ev;
    if (['open', 'design', 'ar', 'inquiry'].includes(s) && window.tahEv) tahEv('h-' + s, (hv && hv.house && hv.house.jobId) || H.id || '');
  },
  inquiryApi: (house) => `/api/tah/inquiry/${house.jobId}`,
  inquiryNote: !LIVE && H.email ? `Try it — inquiries from this page go to ${H.email}` : '',
  houses: (H.list || [{ id: H.id, slug: 'house', house: H.house, model: H.model, area: H.area, usdz: H.usdz }]).map(h => ({
    id: h.slug, jobId: h.id, name: h.house, glb: h.model, usdz: h.usdz, extras: [],
    sizes: [{ id: '1', name: '', short: h.area ? String(Math.round(h.area)) : '' }],
    cam: { '1': [0, 0, -28] },
    defaults,
  })),
};
