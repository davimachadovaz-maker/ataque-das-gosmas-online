export const MAPS=[
  {id:'campina',n:'Campina das Gosmas',size:4800,len:600,mult:{hp:1,dmg:1,spawn:1},
   pool:[['gosma',0,10],['rapida',20,6],['cusp',50,3],['bomba',90,3],['grande',130,3],['touro',200,2.5],['cura',280,1.6]],
   minis:[[180,'gosmonaGigante'],[360,'touroGigante']],boss:[540,'rei'],gold:[50,65],
   ground:{base:'#86c96a',edge:'#2b5e35',dark:'rgba(30,90,30,.09)',light:'rgba(255,255,170,.1)',tree:'#3a8443',tree2:'#4f9e4f'}}
];
export const mapById=id=>MAPS.find(m=>m.id===id)||MAPS[0];
