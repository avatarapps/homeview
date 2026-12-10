// Timbeco – private demo. Models built from the maker's public floor plans and sections (approximate).
// Lists not given here come from engine/options.js. Append-only once live (see options.js).
export default {
  id: 'timbeco',
  name: 'Timbeco',
  publicUrl: 'https://homeview.secondsun.ee/05rtgwxie2/',
  build: '20261125a',
  renderer: 'tah',                 // Try a House 3D look (engine/tah-render.js)
  extras: [],
  hidden: ['garage'],
  texts: { areaA: 'elamispind', areaB: 'terrass' },
  houses: [
    { id:'tb139', poster:'poster/tb139.jpg', name:'Timbeco 139', extras:[],
      sizes:[ { id:'139', name:'Elamispind 139,3 m² · terrass 40,9 m²', short:'139,3', brutto:'139,3', netto:'40,9' } ],
      cam:{ '139':[37,-9.5,12,54,3] },
      defaults:{ size:'139', facadeMat:'boards_h', facadeColor:'sysimust', roofMat:'sindel', roofColor:'must', frame:'must', muntins:'ei', fascia:'tume', door:'must', garage:'fassaad', deck:'hallpuit' } },
    { id:'tb177', poster:'poster/tb177.jpg', name:'Timbeco 177', extras:[],
      sizes:[ { id:'177', name:'Elamispind 177 m² · varikatusega trepp 5,1 m²', short:'177', brutto:'177,0', netto:'5,1' } ],
      cam:{ '177':[34,-8,-30,46,3] },
      defaults:{ size:'177', facadeMat:'palk', facadeColor:'meepruun', roofMat:'profiil', roofColor:'must', frame:'valge', muntins:'jah', fascia:'valge', door:'pahkel', garage:'fassaad', deck:'lehis' } },
    { id:'tb95', poster:'poster/tb95.jpg', name:'Timbeco 95', extras:[],
      sizes:[ { id:'95', name:'Elamispind 95,4 m² · terrass 44,5 m²', short:'95,4', brutto:'95,4', netto:'44,5' } ],
      cam:{ '95':[30,-8,30,48,2.5] },
      defaults:{ size:'95', facadeMat:'boards_h', facadeColor:'puit', roofMat:'sindel', roofColor:'must', frame:'valge', muntins:'jah', fascia:'valge', door:'valge', garage:'fassaad', deck:'lehis' } },
  ],
};
