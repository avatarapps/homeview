// Try a House's own demo (tryahouse.com/demo/): every option group the engine has, in English.
// Models, posters and App Clip files come from the Homeview demo folder; ids and list ORDER match
// engine/options.js, so links from the homepage (#h<state>) open the same house with the same choices.
const S = (id, gross, net) => [{ id, name: `Gross ${gross} m² · net ${net} m²`, short: id, brutto: gross, netto: net }];
const C = {
  id: 'tryahouse',
  name: 'Try a House demo',
  publicUrl: 'https://tryahouse.com/demo/',
  files: 'https://homeview.secondsun.ee/demo/',
  build: '20261120a',
  renderer: 'tah',
  dayNight: true,
  quote: false,
  madeWith: false,
  css: 'demo.css',
  extras: [],
  houses: [
    { id:'sume', poster:'poster/sume.jpg', name:'Sume', extras:[], sizes:S('162', '162.0', '139.5'),
      cam:{ '162':[33,-10.9,-28,44,2.4] },
      defaults:{ size:'162', facadeMat:'boards_v', facadeColor:'puit', roofMat:'valts', roofColor:'must', frame:'must', muntins:'ei', fascia:'tume', door:'must', garage:'fassaad', deck:'lehis' } },
    { id:'kuma', poster:'poster/kuma.jpg', name:'Kuma', extras:[], sizes:S('144', '144.0', '124.0'),
      cam:{ '144':[32,-12.2,-25,43,2.4] },
      defaults:{ size:'144', facadeMat:'boards_v', facadeColor:'sinihall', roofMat:'valts', roofColor:'grafiit', frame:'must', muntins:'ei', fascia:'tume', door:'must', garage:'fassaad', deck:'lehis' } },
    { id:'sade', poster:'poster/sade.jpg', name:'Mist', extras:[], sizes:S('118', '117.6', '101.0'),
      cam:{ '118':[29,-10.4,-30,39,2.8] },
      defaults:{ size:'118', facadeMat:'boards_v', facadeColor:'punamuld', roofMat:'valts', roofColor:'must', frame:'valge', muntins:'ei', fascia:'valge', door:'valge', garage:'fassaad', deck:'lehis' } },
    { id:'hobe', poster:'poster/hobe.jpg', name:'Moon', extras:[], sizes:S('222', '222.5', '191.0'),
      cam:{ '222':[37,-11.4,-28,49,2.6] },
      defaults:{ size:'222', facadeMat:'boards_h', facadeColor:'lumivalge', roofMat:'valts', roofColor:'hobe', frame:'must', muntins:'jah', fascia:'valge', door:'tamm', garage:'fassaad', deck:'kuldne' } },
  ],
  labels: {
    size:'House size', facadeMat:'Facade material', facadeColor:'Facade colour', roofMat:'Roofing', roofColor:'Roof colour',
    frame:'Window frames', muntins:'Window bars', door:'Front door', garage:'Garage door', fascia:'Fascia boards', deck:'Decking',
  },
  options: {
    facadeMat: [
      { id:'boards_v', name:'Vertical boards', tex:'boards_v' },
      { id:'boards_h', name:'Horizontal boards', tex:'boards_h' },
      { id:'plaster',  name:'Plaster', tex:'plaster' },
      { id:'palk',     name:'Log', tex:'logs' },
      { id:'tellis',   name:'Brick', tex:'brick' },
      { id:'kiudtsement', name:'Fibre-cement panels', tex:'fibrecement' },
    ],
    facadeColor: [
      { id:'tormisinine', name:'Storm blue', hex:'#2C3243' },
      { id:'grafiit',  name:'Graphite', hex:'#3A3D42' },
      { id:'sysimust', name:'Coal black', hex:'#1F2023' },
      { id:'metsaroheline', name:'Forest green', hex:'#3D4A3E' },
      { id:'sinihall', name:'Slate', hex:'#5E6B78' },
      { id:'graniit',  name:'Granite grey', hex:'#8C8F8E' },
      { id:'liivakivi', name:'Sandstone', hex:'#CFC6B4' },
      { id:'kriit',    name:'Chalk', hex:'#E4E0D6' },
      { id:'lumivalge', name:'Snow white', hex:'#F2F0EA' },
      { id:'punamuld', name:'Red ochre', hex:'#7A2E22' },
      { id:'ooker',    name:'Ochre', hex:'#B98A3E' },
      { id:'puit',     name:'Natural wood', hex:'#CC9A5E' },
      { id:'meepruun', name:'Honey brown', hex:'#A06A38' },
    ],
    roofMat: [
      { id:'sindel', name:'Asphalt shingle', tex:'shingle', rough:0.85, metal:0 },
      { id:'valts', name:'Standing seam', tex:'seam', rough:0.6, metal:0.12 },
      { id:'profiil', name:'Metal tile', tex:'metaltile', rough:0.55, metal:0.15 },
      { id:'betoon', name:'Concrete tile', tex:'tile', rough:0.85, metal:0 },
      { id:'savi', name:'Clay tile', tex:'claytile', rough:0.75, metal:0 },
      { id:'laast', name:'Wood shingle', tex:'woodshingle', rough:0.9, metal:0 },
      { id:'membraan', name:'Flat-roof membrane', tex:'membrane', rough:0.8, metal:0 },
    ],
    roofColor: [
      { id:'tumesinine', name:'Navy', hex:'#2B313C' },
      { id:'must', name:'Black', hex:'#1C1D1F' },
      { id:'grafiit', name:'Graphite', hex:'#2E3136' },
      { id:'tumehall', name:'Dark grey', hex:'#43474D' },
      { id:'hall', name:'Grey', hex:'#727272' },
      { id:'hobe', name:'Silver', hex:'#A7AAAD' },
      { id:'tumepruun', name:'Dark brown', hex:'#3E2F27' },
      { id:'punane', name:'Red', hex:'#8E3B2A' },
      { id:'telliskivi', name:'Brick', hex:'#A0522D' },
      { id:'roheline', name:'Green', hex:'#2F3D33' },
      { id:'laast', name:'Natural wood', hex:'#9C7B57' },
    ],
    frame: [
      { id:'valge', name:'White', hex:'#F2F0EA' },
      { id:'kreem', name:'Cream', hex:'#E8E0CF' },
      { id:'helehall', name:'Light grey', hex:'#BFC1C0' },
      { id:'tumehall', name:'Dark grey', hex:'#3A3D42' },
      { id:'must', name:'Black', hex:'#1C1D1F' },
      { id:'pruun', name:'Brown', hex:'#5A4232' },
    ],
    muntins: [ { id:'jah', name:'With bars' }, { id:'ei', name:'No bars' } ],
    fascia: [
      { id:'valge', name:'White', hex:'#F2F0EA' },
      { id:'fassaad', name:'Same as facade', hex:null },
      { id:'tume', name:'Dark', hex:'#2A2D31' },
    ],
    door: [
      { id:'tamm', name:'Oak', hex:'#8A6A4C' },
      { id:'pahkel', name:'Walnut', hex:'#5A4232' },
      { id:'must', name:'Black', hex:'#1C1D1F' },
      { id:'grafiit', name:'Graphite', hex:'#3A3D42' },
      { id:'valge', name:'White', hex:'#F2F0EA' },
      { id:'punane', name:'Red', hex:'#7A2E22' },
      { id:'fassaad', name:'Same as facade', hex:null },
    ],
    garage: [
      { id:'fassaad', name:'Same as facade', hex:null },
      { id:'valge', name:'White', hex:'#F2F0EA' },
      { id:'helehall', name:'Light grey', hex:'#BFC1C0' },
      { id:'grafiit', name:'Graphite', hex:'#3A3D42' },
      { id:'must', name:'Black', hex:'#1C1D1F' },
      { id:'tamm', name:'Oak', hex:'#8A6A4C' },
    ],
    deck: [
      { id:'lehis', name:'Larch', hex:'#C79F76' },
      { id:'kuldne', name:'Golden pine', hex:'#C9A36C' },
      { id:'hallpuit', name:'Weathered grey', hex:'#9C978D' },
      { id:'pahkel', name:'Walnut', hex:'#6B4E36' },
      { id:'komposiit', name:'Graphite composite', hex:'#55534F' },
    ],
  },
  texts: {
    tagline: 'try it on your plot',
    arButton: 'See it on your plot',
    planTab: 'Floor plan', floorN: 'Floor {n}', floorGround: 'Ground floor', floorUpper: 'Upper floor', floorBasement: 'Basement',
    arNo: "This phone can't show AR. You can still look at the house in 3D.",
    view3d: 'View in 3D',
    lock: 'True size · 1:1',
    qrTitle: 'Try this house on your plot',
    qrSub: 'Scan with your phone. The house opens with your choices, at true size.',
    arDist: 'Front of the house from you in AR',
    extras: 'Extras',
    addons: "Add-ons",
    onRequest: "price on request",
    vatIncl: "incl. VAT",
    vatExcl: "+ VAT",
    askOne: "+ price on request: 1 item",
    askN: "+ price on request: {n} items",
    priceTotal: "Total",
    priceNote: "Indicative price. {maker} makes the final offer.",
    areaA: 'gross',
    areaB: 'net',
    note: '',
    yourChoice: 'Your choices',
    askQuote: 'Ask for a quote',
    copyLink: 'Copy link with these choices',
    copied: 'Copied ✓',
    modelAlt: '3D model of the house',
    navPrev: 'Previous house',
    navNext: 'Next house',
    customColour: 'Your colour code',
    ownTone: 'own colour',
    houseRow: 'House',
    withGarage: ', with garage',
    none: 'none',
    mood: 'Light',
    moods: ['Day', 'Evening'],
    // the inquiry form (only name and e-mail are required; nothing is chosen in advance)
    choose: 'Choose…',
    fName: 'Name', fEmail: 'E-mail', fPhone: 'Phone (optional)', fPlot: 'Plot location', fPlotPh: 'address or plot number',
    fStage: 'Completion level', fWhen: 'When do you want to build?', fPhotos: 'Photos of the plot', fAddPhotos: '+ Add photos',
    fInfo: 'Anything else', fInfoPh: 'e.g. a sauna, a wider terrace …',
    stages: ['Kit house', 'Weathertight shell', 'Turnkey', 'Not sure yet'],
    timings: ['Within 6 months', 'In 6–12 months', 'In 1–2 years', 'Just exploring'],
    sent: 'Thank you. We’ll get back to you soon.', sending: 'Sending…', sentBtn: 'Sent ✓',
    sendFail: 'Could not send. Please try again.', sendFailNet: 'Could not send. Please check your connection.',
    inqNote: 'Try it — inquiries from this page go to {email}', madeWith: 'Made with Try a House',
    demoInq: 'The inquiry goes to the e-mail you enter.',
  },
};

// /demo/?lang=et …: the demo in the language of the homepage it was opened from (h/i18n.js; Eva 16.12)
if (/^\/demo\//.test(location.pathname)) {
  let L = ''; try { L = String(new URL(location.href).searchParams.get('lang') || '').toLowerCase(); } catch (e) {}
  const P = L && L !== 'en' ? ((await import('/h/i18n.js?v=5')).default[L] || null) : null;
  if (P) {
    document.documentElement.lang = L === 'no' ? 'nb' : L;
    Object.assign(C.labels, P.labels || {}); Object.assign(C.texts, P.texts || {});
    for (const [g, names] of Object.entries(P.options || {})) for (const o of C.options[g] || []) if (names[o.id]) o.name = names[o.id];
    const loc = { et: 'et-EE', fi: 'fi-FI', sv: 'sv-SE', no: 'nb-NO', de: 'de-DE' }[L], nf = (n) => Number(n).toLocaleString(loc, { maximumFractionDigits: 1 });
    for (const h of C.houses) {
      if (P.houses && P.houses[h.id]) h.name = P.houses[h.id];
      for (const z of h.sizes) z.name = `${C.texts.areaA} ${nf(z.brutto)} m² · ${C.texts.areaB} ${nf(z.netto)} m²`;
    }
    C.lang = L; C.publicUrl = 'https://tryahouse.com/demo/?lang=' + L;
  }
  // the inquiry goes to the visitor's own address, as a maker gets it (Eva 16.12)
  C.inquiryApi = '/api/tah/inquiry/demo?l=' + (C.lang || 'en');
  C.inquiryNote = C.texts.demoInq;
}
export default C;
