import {ENEMIES} from '../data/enemies.js';
import {CLASSES} from '../data/classes.js';
import {clamp} from '../core/math.js';
import {goalOf} from '../sim/spawn.js';
const $=id=>document.getElementById(id);
export function createHud(){
  const cache={};
  const T=(id,v)=>{if(cache[id]!==v){cache[id]=v;$(id).textContent=v}};
  const Wd=(id,v)=>{v=Math.round(clamp(v,0,1)*1000)/10;if(cache[id]!==v){cache[id]=v;$(id).style.width=v+'%'}};
  return {update(w,meId){
    const p=w.players.find(q=>q.id===meId)||w.players[0];
    Wd('hpf',p.hp/p.max);T('hpt',Math.ceil(p.hp)+'/'+p.max);Wd('xpf',w.xp/w.next);T('lv','Nv '+w.lvl);
    const g=w.goal||goalOf(w);T('time',Math.min(w.kills,g)+' / '+g);Wd('goalf',w.kills/g);T('kills',w.kills>=g?'Meta batida!':w.kills>=g*.7?'O chefão chegou!':'mortes · chefão em 70%');
    let b=null;for(const e of w.enemies){const E=ENEMIES[e.type];if(!e.dead&&(E.boss||E.mini)){if(!b||E.boss)b=e}}
    const bh=!b;if(cache.boss!==bh){cache.boss=bh;$('boss').hidden=bh}
    if(b){Wd('bossf',b.hp/b.max);T('bossn',ENEMIES[b.type].n+(ENEMIES[b.type].boss?' · fase '+b.phase:''))}
    const C=CLASSES[p.cls],cd=p.specialCd>0?p.specialCd/C.special.cd:0,v=Math.round(cd*100);
    if(cache.sp!==v){cache.sp=v;$('bSpecial').style.setProperty('--cd',v+'%');$('bSpecial').classList.toggle('ready',v===0)}
  }};
}
