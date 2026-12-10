// Kodumo – private demo. Models built from the maker's public catalogue plans, sections and renders (approximate).
// Lists not given here come from engine/options.js. Append-only once live (see options.js).
// Kodumo facades mix plaster/boards (customer's choice) with fixed wood accents and louvre columns;
// the louvres and roof trims follow the "fascia" choice, so its list gets a wood tone at the end.
export default {
  id: 'kodumo',
  name: 'Kodumo',
  publicUrl: 'https://homeview.secondsun.ee/5mb2z862vf/',
  build: '20261208a',
  renderer: 'tah',                 // Try a House 3D look (engine/tah-render.js)
  extras: [],
  hidden: ['garage', 'muntins'],
  labels: { size: 'Variant', fascia: 'Liistud ja otsalauad' },
  texts: { areaA: 'ehitisealune pind', areaB: 'kasulik pind' },
  options: {
    facadeMat: [
      { id:'plaster',  name:'Krohv', tex:'plaster' },
      { id:'boards_v', name:'Laudis, vertikaalne', tex:'boards_v' },
      { id:'boards_h', name:'Laudis, horisontaalne', tex:'boards_h' },
    ],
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
      { id:'poletatud', name:'Põletatud puit', hex:'#4E3B2E' },
    ],
    fascia: [
      { id:'valge', name:'Valge', hex:'#F2F0EA' },
      { id:'fassaad', name:'Fassaadiga sama', hex:null },
      { id:'tume', name:'Tume', hex:'#2A2D31' },
      { id:'puit', name:'Tume puit', hex:'#7B5236' },
    ],
  },
  houses: [
    { id:'stella', poster:'poster/stella.jpg', name:'Stella', extras:[],
      sizes:[ { id:'112', name:'Eritasandiline kaldkatus · 112,0 m²', short:'112,0', brutto:'112,0', netto:'92,2' },
              { id:'112g', name:'Viilkatus · 112,0 m²', short:'112,0', brutto:'112,0', netto:'92,2' } ],
      cam:{ '112':[30,-8,-30,38,2.4], '112g':[30,-8,-30,38,2.4] },
      defaults:{ size:'112', facadeMat:'plaster', facadeColor:'lumivalge', roofMat:'valts', roofColor:'must', frame:'must', muntins:'ei', fascia:'puit', door:'grafiit', garage:'fassaad', deck:'pahkel' } },
    { id:'renata', poster:'poster/renata.jpg', name:'Renata', extras:[],
      sizes:[ { id:'4', name:'Ridamaja, 4 kodu', short:'4 × 92,9', brutto:'4 × 63,0', netto:'4 × 92,9' },
              { id:'2', name:'Paarismaja, 2 kodu', short:'2 × 92,9', brutto:'2 × 63,0', netto:'2 × 92,9' } ],
      cam:{ '4':[44,-9,-30,54,3.5], '2':[34,-9,-30,42,3.5] },
      defaults:{ size:'4', facadeMat:'plaster', facadeColor:'lumivalge', roofMat:'valts', roofColor:'tumehall', frame:'tumehall', muntins:'ei', fascia:'tume', door:'grafiit', garage:'fassaad', deck:'pahkel' } },
    { id:'ruhnu', poster:'poster/ruhnu.jpg', name:'Ruhnu', extras:[],
      sizes:[ { id:'20', name:'Ehitisealune pind 19,8 m² · kasulik pind 23,2 m²', short:'19,8', brutto:'19,8', netto:'23,2' } ],
      cam:{ '20':[17,-6,-28,24,2.4] },
      defaults:{ size:'20', facadeMat:'boards_v', facadeColor:'poletatud', roofMat:'valts', roofColor:'grafiit', frame:'tumehall', muntins:'ei', fascia:'tume', door:'grafiit', garage:'fassaad', deck:'lehis' } },
  ],
};
