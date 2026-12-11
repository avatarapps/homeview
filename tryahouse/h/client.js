// tryahouse.com/h/<id>: one manufacturer's house from the Try a House pipeline, in the shared configurator.
// index.html has already fetched the house (window.__H); texts and option names come from the Try a House demo.
import demo from '/demo/client.js';
const H = window.__H;
const OWNER = !!H.owner;
export default {
  ...demo,
  id: 'h-' + H.id,
  name: H.maker,
  publicUrl: location.origin + '/h/' + H.id,
  files: '/h/',
  build: 'h',
  dayNight: true,
  quote: true,
  madeWith: true,
  css: '/h/house.css',
  hidden: ['size', 'muntins', 'garage'],
  extras: [],
  onEvent: ev => { if (!H.owner && ['open', 'ar', 'inquiry'].includes(ev) && window.tahEv) tahEv('h-' + ev, H.id); },   // the maker's own visits don't count
  inquiryApi: `/api/tah/inquiry/${H.id}`,
  inquiryNote: OWNER && H.email ? `Try it — inquiries from this page go to ${H.email}` : '',
  houses: [{
    id: 'house', name: H.house, glb: H.model, extras: [],
    sizes: [{ id: '1', name: '', short: H.area ? String(Math.round(H.area)) : '' }],
    cam: { '1': [0, 0, -28] },
    defaults: { size: '1', facadeMat: 'boards_v', facadeColor: 'puit', roofMat: 'valts', roofColor: 'must', frame: 'must', muntins: 'ei', fascia: 'tume', door: 'must', garage: 'fassaad', deck: 'lehis' },
  }],
  texts: { ...demo.texts, askQuote: 'Send with my choices', sent: 'Thank you! The seller will get back to you.',
    fName: 'Name', fEmail: 'E-mail', fPhone: 'Phone (optional)', fPlot: 'Plot location', fPlotPh: 'address or plot number',
    fStage: 'How far along are you?', fWhen: 'When do you want to build?', fPhotos: 'Photos of the plot', fAddPhotos: '+ Add photos',
    fInfo: 'Anything else', fInfoPh: 'e.g. a sauna, a wider terrace …',
    stages: ['Kit house', 'Weathertight shell', 'Turnkey', 'Not sure yet'],
    timings: ['Within 6 months', 'In 6–12 months', 'In 1–2 years', 'Just looking'],
    sending: 'Sending…', sentBtn: 'Sent ✓', sendFail: 'Could not send. Please try again.', sendFailNet: 'Could not send – check your connection and try again.' },
};
