export const MAPS=[
  {id:'campina',n:'Campina das Gosmas',size:4800,goal:2000,mult:{hp:1,dmg:1,spawn:1},
   // pool/minis/boss usam o progresso da meta (0 a 1), não o tempo
   pool:[['gosma',0,10],['rapida',.03,6],['cusp',.08,3],['bomba',.15,3],['grande',.22,3],['touro',.33,2.5],['cura',.47,1.6]],
   minis:[[.3,'gosmonaGigante'],[.55,'touroGigante']],boss:[.7,'rei'],gold:[50,65],
   ground:{base:'#86c96a',edge:'#2b5e35',dark:'rgba(30,90,30,.09)',light:'rgba(255,255,170,.1)',tree:'#3a8443',tree2:'#4f9e4f'}}
];
export const mapById=id=>MAPS.find(m=>m.id===id)||MAPS[0];
