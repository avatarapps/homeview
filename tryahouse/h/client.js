// tryahouse.com/h/<id>: one maker's house from the Try a House pipeline, in the full configurator (Eva 11.12).
// index.html has already fetched the house (window.__H); texts and option names come from the Try a House demo.
// ?draft=1: the dashboard's "Preview as a buyer" (unpublished choices from this browser).
import demo from '/demo/client.js';
import packs from '/h/i18n.js?v=7';   // the buyer's texts in the maker's languages (English = demo/client.js)
const H = window.__H;
const L = H.lang || 'en', P = (L !== 'en' && packs[L]) || {};
const LIVE = H.status === 'live';
// what buyers can choose, per house: { off: {group: [ids]}, hide: [groups], noCustom: [groups] }; own colours: one palette per maker
let OWN = (H.opts && H.opts.own) || {}, draft = null;
if (/[?&]draft=1/.test(location.search)) { try { draft = JSON.parse(localStorage.getItem('tah-draft-opts')); if (draft && draft.own) OWN = draft.own; } catch (e) {} }
const options = {};
for (const [g, list] of Object.entries(demo.options)) {
  const own = (OWN[g] || []).map(c => ({ id: 'own-' + c.hex.slice(1).toLowerCase(), name: c.name, hex: c.hex }));
  const names = (P.options && P.options[g]) || {};
  const tr = list.map(o => names[o.id] ? { ...o, name: names[o.id] } : o);
  options[g] = own.length ? [...tr, ...own] : tr;
}
const DEF = { size: '1', facadeMat: 'boards_v', facadeColor: 'puit', roofMat: 'valts', roofColor: 'must', frame: 'must', muntins: 'ei', fascia: 'tume', door: 'must', garage: 'fassaad', deck: 'lehis' };
// a house opens with its usual look, unless the maker switched that option off: then the first one they offer
function defaultsFor(c) {
  const d = { ...DEF }, off = (c && c.off) || {};
  for (const g of Object.keys(d)) if (options[g] && (off[g] || []).includes(d[g])) { const o = options[g].find(x => !(off[g] || []).includes(x.id)); if (o) d[g] = o.id; }
  return d;
}
const list = H.list || [{ id: H.id, slug: 'house', house: H.house, model: H.model, area: H.area, usdz: H.usdz, opts: H.opts, prices: H.prices, plans: H.plans }];
export default {
  ...demo,
  id: 'h-' + (H.id || 'm'),
  name: H.maker,
  maker: (H.brand && H.brand.name) || H.maker,
  publicUrl: location.origin + location.pathname,
  files: '/h/',
  build: 'h',
  dayNight: true,
  quote: LIVE,   // inquiries start with the 7 free days (card first)
  madeWith: true,
  css: '/h/house.css',
  lang: L,
  labels: { ...demo.labels, ...(P.labels || {}) },
  texts: { ...demo.texts, ...(P.texts || {}) },
  options,
  hidden: ['size', 'garage'],
  extras: [],
  // h-open per house (switching houses on the maker's page counts too), h-design = the first option a buyer changes
  onEvent: (ev, x = {}) => {
    const hv = window.hvEngine, s = ev === 'house' ? 'open' : ev;
    if (['open', 'design', 'ar', 'inquiry'].includes(s) && window.tahEv && !H.noEv) tahEv('h-' + s, (hv && hv.house && hv.house.jobId) || H.id || '');
    // on the maker's own website (the code snippet): the page's Google Tag Manager and Meta Pixel get these (embed script, Eva 17.12)
    const name = { open: 'tah_configurator_open', ar: 'tah_ar_open', inquiry: 'tah_inquiry_sent' }[s];
    if (name && !H.noEv && window.parent !== window) {
      const house = (hv && hv.house && hv.house.name) || H.house || '', k = name + '|' + house;
      if (name === 'tah_configurator_open' && (window.tahSent ||= new Set()).has(k)) return;
      if (name === 'tah_configurator_open') window.tahSent.add(k);
      try { window.parent.postMessage({ type: 'tah-ev', event: name, house, ...(x.value ? { value: x.value, currency: x.currency } : {}) }, '*'); } catch (e) {}
    }
  },
  inquiryApi: (house) => `/api/tah/inquiry/${house.jobId}`,
  inquiryNote: !LIVE && H.email ? ((P.texts && P.texts.inqNote) || demo.texts.inqNote).replace('{email}', H.email) : '',
  houses: list.map(h => { const c = draft && h.id === H.id ? draft : (h.opts || {}); return {
    id: h.slug, jobId: h.id, name: h.house, glb: h.model, usdz: h.usdz, extras: [], plans: h.plans || [],
    sizes: [{ id: '1', name: '', short: h.area ? String(Math.round(h.area)) : '' }],
    cam: { '1': [0, 0, -28] },
    choices: { off: c.off || {}, hide: c.hide || [], noCustom: c.noCustom || [] },
    prices: draft && h.id === H.id && draft.prices ? { ...draft.prices, ...(draft.pricing || {}), opt: draft.prices.on ? draft.prices.opt : {} } : h.prices,
    defaults: defaultsFor(c),
  }; }),
};
