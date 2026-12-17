import {MAPS} from './data/maps.js';
const KEY='gosmasOnline:save';
export const defaultSave=()=>({v:1,muted:false,cls:'mago',look:null,name:'Mago',maps:{},unlocked:['campina'],map:'campina'});
const known=id=>MAPS.some(m=>m.id===id);
function store(){try{return localStorage}catch(e){return null}}
export function loadSave(storage=store()){
  const d=defaultSave();
  try{const raw=storage&&storage.getItem(KEY);if(!raw)return d;const s=JSON.parse(raw);if(!s||typeof s!=='object')return d;
    const out={...d,...s};out.unlocked=['campina',...(Array.isArray(out.unlocked)?out.unlocked:[]).filter(id=>id!=='campina'&&known(id))].filter((id,i,a)=>a.indexOf(id)===i);out.map=out.unlocked.includes(out.map)?out.map:'campina';if(!out.maps||typeof out.maps!=='object')out.maps={};
    // vitória antiga (de quando o mapa seguinte ainda não existia) libera o seguinte
    MAPS.forEach((m,i)=>{const nx=MAPS[i+1],r=out.maps[m.id];if(nx&&r&&r.clears>0&&!out.unlocked.includes(nx.id))out.unlocked.push(nx.id)});
    out.name=String(out.name||'Mago').slice(0,12);out.muted=!!out.muted;return out}
  catch(e){return d}
}
export function writeSave(s,storage=store()){try{storage&&storage.setItem(KEY,JSON.stringify(s))}catch(e){}}
export function recordRun(save,mapId,{lvl,time,won}){
  const s=JSON.parse(JSON.stringify(save)),m=s.maps[mapId]||{bestLvl:0,bestTime:0,clears:0};
  m.bestLvl=Math.max(m.bestLvl,lvl|0);m.bestTime=Math.max(m.bestTime,Math.floor(time));
  if(won){m.clears++;const i=MAPS.findIndex(q=>q.id===mapId),nx=MAPS[i+1];if(nx&&!s.unlocked.includes(nx.id))s.unlocked.push(nx.id)}
  s.maps[mapId]=m;return s;
}
