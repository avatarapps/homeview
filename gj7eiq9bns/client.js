// Palmatin – private demo. Models built from the maker's public floor plans and renders (approximate).
// Lists not given here come from engine/options.js. Append-only once live (see options.js).
// facadeColor = the shared library list + three colours from Palmatin's renders (appended at the end).
export default {
  id: 'palmatin',
  name: 'Palmatin',
  publicUrl: 'https://homeview.secondsun.ee/gj7eiq9bns/',
  build: '20261208a',
  renderer: 'tah',                 // Try a House 3D look (engine/tah-render.js)
  extras: [],
  hidden: ['garage'],
  texts: { areaA: 'üldpind', areaB: 'eluruumide pind' },
  options: {
    facadeColor: [
      { id:'tormisinine', name:'Tormisinine', hex:'#2C3243' },
      { id:'grafiit',  name:'Grafiit', hex:'#3A3D42' },
      { id:'sysimust', name:'Süsimust', hex:'#1F2023' },
      { id:'metsaroheline', name:'Metsaroheline', hex:'#3D4A3E' },
      { id:'sinihall', name:'Sinakashall', hex:'#5E6B78' },
      { id:'graniit',  name:'Graniithall', hex:'#8C8F8E' },
      { id:'liivakivi', name:'Liivakivi', hex:'#CFC6B4' },
      { id:'kriit',    name:'Kriit', hex:'#E4E0D6' },
      { id:'lumivalge', name:'Lumivalge', hex:'#F2F0EA' },
      { id:'punamuld', name:'Punamuld', hex:'#7A2E22' },
      { id:'ooker',    name:'Ooker', hex:'#B98A3E' },
      { id:'puit',     name:'Naturaalne puit', hex:'#CC9A5E' },
      { id:'meepruun', name:'Meepruun', hex:'#A06A38' },
      { id:'kohvipruun', name:'Kohvipruun', hex:'#6E5642' },
      { id:'savipruun', name:'Savipruun', hex:'#A39079' },
      { id:'helepalk', name:'Hele palk', hex:'#E2CCA6' },
    ],
  },
  houses: [
    { id:'est1', poster:'poster/est1.jpg', name:'Estonia#1', extras:[],
      sizes:[ { id:'98', name:'Üldpind 98,4 m² · eluruumid 76,5 m²', short:'98,4', brutto:'98,4', netto:'76,5' } ],
      cam:{ '98':[32,-8,-30,54,2.5] },
      defaults:{ size:'98', facadeMat:'boards_h', facadeColor:'kohvipruun', roofMat:'sindel', roofColor:'hall', frame:'must', muntins:'ei', fascia:'valge', door:'must', garage:'fassaad', deck:'hallpuit' } },
    { id:'ger4', poster:'poster/ger4.jpg', name:'Germany#4', extras:[],
      sizes:[ { id:'184', name:'Üldpind 183,7 m² · eluruumid 129,9 m²', short:'183,7', brutto:'183,7', netto:'129,9' } ],
      cam:{ '184':[34,-8,-30,46,3.5] },
      defaults:{ size:'184', facadeMat:'boards_h', facadeColor:'savipruun', roofMat:'sindel', roofColor:'grafiit', frame:'must', muntins:'ei', fascia:'tume', door:'must', garage:'fassaad', deck:'hallpuit' } },
    { id:'rebeka', poster:'poster/rebeka.jpg', name:'Rebeka', extras:[],
      sizes:[ { id:'169', name:'Üldpind 168,7 m² · eluruumid 153,4 m²', short:'168,7', brutto:'168,7', netto:'153,4' } ],
      cam:{ '169':[34,-8,-35,42,3] },
      defaults:{ size:'169', facadeMat:'palk', facadeColor:'helepalk', roofMat:'betoon', roofColor:'must', frame:'valge', muntins:'ei', fascia:'valge', door:'grafiit', garage:'fassaad', deck:'pahkel' } },
  ],
};
