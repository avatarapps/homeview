// tryahouse.com/h/<id>: one maker's house from the Try a House pipeline, in the full configurator (Eva 11.12).
// index.html has already fetched the house (window.__H); texts and option names come from the Try a House demo.
import demo from '/demo/client.js';
const H = window.__H;
const LIVE = H.status === 'live';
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
  hidden: ['size', 'muntins', 'garage'],
  extras: [],
  onEvent: (ev) => { const hv = window.hvEngine; if (['open', 'ar', 'inquiry'].includes(ev) && window.tahEv) tahEv('h-' + ev, (hv && hv.house && hv.house.jobId) || H.id || ''); },
  inquiryApi: (house) => `/api/tah/inquiry/${house.jobId}`,
  inquiryNote: !LIVE && H.email ? `Try it — inquiries from this page go to ${H.email}` : '',
  houses: (H.list || [{ id: H.id, slug: 'house', house: H.house, model: H.model, area: H.area, usdz: H.usdz }]).map(h => ({
    id: h.slug, jobId: h.id, name: h.house, glb: h.model, usdz: h.usdz, extras: [],
    sizes: [{ id: '1', name: '', short: h.area ? String(Math.round(h.area)) : '' }],
    cam: { '1': [0, 0, -28] },
    defaults: { size: '1', facadeMat: 'boards_v', facadeColor: 'puit', roofMat: 'valts', roofColor: 'must', frame: 'must', muntins: 'ei', fascia: 'tume', door: 'must', garage: 'fassaad', deck: 'lehis' },
  })),
};
