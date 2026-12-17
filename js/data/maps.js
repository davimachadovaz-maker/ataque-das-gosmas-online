// Mapas. pool/minis/boss usam o progresso da meta (0 a 1), não o tempo. ground.deco escolhe a decoração do chão.
export const MAPS=[
  {id:'campina',n:'Campina das Gosmas',size:4800,goal:2000,mult:{hp:1,dmg:1,spawn:1},
   pool:[['gosma',0,10],['rapida',.03,6],['cusp',.08,3],['bomba',.15,3],['grande',.22,3],['touro',.33,2.5],['cura',.47,1.6]],
   minis:[[.3,'gosmonaGigante'],[.55,'touroGigante']],boss:[.7,'rei'],gold:[50,65],
   ground:{deco:'campina',base:'#86c96a',edge:'#2b5e35',dark:'rgba(30,90,30,.09)',light:'rgba(255,255,170,.1)',tree:'#3a8443',tree2:'#4f9e4f'}},
  {id:'floresta',n:'Floresta Sombria',size:4800,goal:2000,mult:{hp:1.35,dmg:1.15,spawn:1.05},
   pool:[['gosma',0,7],['morcego',0,6],['rapida',.03,3],['fantasma',.08,4],['cusp',.15,2],['cogumelo',.2,3],['grande',.3,2],['bomba',.4,2],['cura',.5,1.5]],
   minis:[[.3,'morcegao'],[.55,'cogumeloGigante']],boss:[.7,'rainha'],gold:[50,65],
   ground:{deco:'floresta',base:'#4c7448',edge:'#122219',dark:'rgba(0,20,10,.2)',light:'rgba(170,255,210,.06)',tree:'#1d3a28',tree2:'#2a5036'}},
  {id:'deserto',n:'Deserto das Dunas',size:4800,goal:2000,mult:{hp:1.8,dmg:1.3,spawn:1.1},
   pool:[['gosma',0,6],['escorpiao',0,5],['rapida',.03,3],['mumia',.08,4],['cusp',.15,2],['verme',.22,3],['touro',.32,2],['bomba',.4,2],['cura',.5,1.5]],
   minis:[[.3,'escorpiaoGigante'],[.55,'mumiaGigante']],boss:[.7,'farao'],gold:[50,65],
   ground:{deco:'deserto',base:'#e6c487',edge:'#9c6a36',dark:'rgba(150,90,30,.12)',light:'rgba(255,250,220,.2)',tree:'#b98c52',tree2:'#d2a86c'}},
  {id:'gelo',n:'Caverna de Gelo',size:4800,goal:2000,mult:{hp:2.4,dmg:1.45,spawn:1.15},
   pool:[['gosma',0,6],['gelada',0,5],['pinguim',.05,4],['rapida',.08,3],['yeti',.2,3],['cusp',.3,2],['grande',.35,2],['cura',.5,1.5]],
   minis:[[.3,'pinguimGigante'],[.55,'yetiGigante']],boss:[.7,'dragao'],gold:[50,65],
   ground:{deco:'gelo',base:'#d4ebf7',edge:'#34587e',dark:'rgba(60,110,170,.1)',light:'rgba(255,255,255,.4)',tree:'#78aedb',tree2:'#a6d2ef'}},
  {id:'vulcao',n:'Vulcão',size:4800,goal:2000,mult:{hp:3.1,dmg:1.6,spawn:1.2},
   pool:[['gosma',0,5],['diabinho',0,5],['lava',.06,4],['rapida',.1,3],['golem',.2,2.5],['bomba',.3,3],['touro',.38,2],['cura',.5,1.5]],
   minis:[[.3,'lavaGigante'],[.55,'golemGigante']],boss:[.7,'reiVulcao'],gold:[50,65],
   ground:{deco:'vulcao',base:'#4b3b3b',edge:'#170d0d',dark:'rgba(0,0,0,.22)',light:'rgba(255,120,40,.08)',tree:'#2a2226',tree2:'#3b3137'}}
];
export const mapById=id=>MAPS.find(m=>m.id===id)||MAPS[0];
