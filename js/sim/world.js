import {mapById} from '../data/maps.js';
import {Grid} from '../core/grid.js';
import {removeDead} from '../core/pool.js';
import {d2} from '../core/math.js';
import {makePlayer,updatePlayers,updateRevive} from './players.js';
import {spawning,goalOf} from './spawn.js';
import {updateEnemies} from './enemies.js';
import {updatePowers} from './powers/index.js';
import {hit,hurtPlayer,boom} from './combat.js';
import {need,addXp,tickLevel,heal} from './levelup.js';
import {mods} from './powers/general.js';
import {ENEMIES} from '../data/enemies.js';
export function createWorld({mapId,players}){
  const map=mapById(mapId);
  const w={map,t:0,mode:'play',players:players.map((d,i)=>makePlayer(d,i,map.size)),enemies:[],shots:[],ebullets:[],gems:[],items:[],zones:[],
    xp:0,lvl:1,next:need(1,players.length),pending:0,choices:{},picked:{},levelTimer:0,spawnAcc:0,nextGold:map.gold[0],marks:{},kills:0,bossKills:0,
    events:[],grid:new Grid(64),nextId:1,seen:{},bossDown:false,noSpawn:false,pets:[]};
  return w;
}
function shots(w,dt){
  const G=w.grid,near=w._near||(w._near=[]);
  for(const s of w.shots){
    s.life-=dt;if(s.life<=0){s.dead=true;continue}
    s.px=s.x;s.py=s.y;
    if(s.ret&&s.life<s.ret){if(!s.back){s.back=1;s.hit.length=0}const o=w.players.find(p=>p.id===s.owner);
      if(!o){s.dead=true;continue}const dx=o.x-s.x,dy=o.y-30-s.y,d=Math.hypot(dx,dy)||1;if(d<30){s.dead=true;continue}const v=Math.hypot(s.vx,s.vy);s.vx=dx/d*v;s.vy=dy/d*v;s.life=Math.max(s.life,.05)}
    for(let k=0;k<2&&!s.dead;k++){s.x+=s.vx*dt/2;s.y+=s.vy*dt/2;
      G.query(s.x,s.y,s.r+40,near);
      for(const e of near){if(e.dead||e.hide||s.hit.includes(e.id))continue;const rr=e.r+s.r;if(d2(s.x,s.y,e.x,e.y)<rr*rr){if(s.kind==='ice'){s.dead=true;s.onHit&&s.onHit(w,s);break}hit(w,e,s.dmg,s.vx*.012,s.vy*.012,false,s.crit?1:0);if(s.poison&&!e.dead){e.poison=Math.max(e.poison||0,s.pdur);e.pdps=Math.max(e.pdps||0,s.poison)}s.hit.push(e.id);if(s.pierce<=0){s.dead=true;break}s.pierce--}}}
  }
  for(const b of w.ebullets){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(b.life<=0){b.dead=true;continue}const rr=(b.r||9)+17;
    for(const p of w.players){if(p.down||p.inv>0||!p.connected)continue;if(d2(b.x,b.y,p.x,p.y-20)<rr*rr){b.dead=true;if(b.chill)p.chill=2;hurtPlayer(w,p,b.dmg);break}}}
}
const near2=[];
function zones(w,dt){
  for(const z of w.zones){z.t-=dt;
    if(z.k==='gas'||z.k==='fire'){for(const p of w.players)if(!p.down&&p.connected&&d2(z.x,z.y,p.x,p.y-18)<(z.r+10)*(z.r+10))hurtPlayer(w,p,z.dmg);if(z.t<=0)z.dead=true;continue}
    if(z.k==='cloud'){w.grid.query(z.x,z.y,z.r+40,near2);for(const e of near2){if(e.dead||ENEMIES[e.type].boss)continue;if(d2(e.x,e.y,z.x,z.y)<z.r*z.r){e.slow=Math.max(e.slow,.3);e.lost=Math.max(e.lost||0,.3);if(z.dps)hit(w,e,z.dps*dt,0,0,true)}}if(z.t<=0)z.dead=true;continue}
    if(z.t>0)continue;z.dead=true;
    if(z.k==='slam'){w.events.push(z.chill?{k:'boom',x:z.x,y:z.y,r:z.r,col:'#9fe8ff',ice:1}:{k:'boom',x:z.x,y:z.y,r:z.r,col:'#ff9f1c'});for(const p of w.players)if(!p.down&&d2(z.x,z.y,p.x,p.y-18)<z.r*z.r){if(z.chill)p.chill=2.5;hurtPlayer(w,p,z.dmg)}}
    else if(z.k==='meteor'){boom(w,z.x,z.y,z.r,0,z.dmg,'#ff7a3d')}
    else if(z.fn)z.fn(w,z);
  }
}
function pickups(w,dt){
  for(const g of w.gems){
    let best=null,bd=Infinity;for(const p of w.players){if(p.down||!p.connected)continue;const q=d2(g.x,g.y,p.x,p.y-14);if(q<bd){bd=q;best=p}}
    if(!best)continue;const d=Math.sqrt(bd)||1,mr=mods(best).magnet;g.a+=dt;
    if(g.pull||d<mr||g.a>6){g.pull=1;g.sp=Math.min(950,(g.sp||120)+950*dt);const m=Math.min(d,g.sp*dt);g.x+=(best.x-g.x)/d*m;g.y+=(best.y-14-g.y)/d*m}
    if(d<20){g.dead=true;w.events.push({k:'gem',id:best.id,v:g.v});addXp(w,g.v)}
  }
  for(const it of w.items){for(const p of w.players){if(p.down||!p.connected)continue;if(d2(it.x,it.y,p.x,p.y-14)<36*36){it.dead=true;if(it.k==='heart')heal(w,p,25);else{for(const g of w.gems)g.pull=1;w.events.push({k:'toast',t:'Ímã!'})}w.events.push({k:'sfx',s:'lvl'});break}}}
}
export function step(w,inputs,dt){
  w.events.length=0;
  if(w.mode==='level'){tickLevel(w,dt);return}
  if(w.mode!=='play')return;
  w.t+=dt;
  for(const p of w.players){p.px=p.x;p.py=p.y}
  for(const e of w.enemies){e.px=e.x;e.py=e.y}
  for(const b of w.ebullets){b.px=b.x;b.py=b.y}
  for(const q of w.pets){q.px=q.x;q.py=q.y}
  updatePlayers(w,inputs,dt);updateRevive(w,dt);
  if(!w.noSpawn)spawning(w,dt);
  const G=w.grid;G.clear();for(const e of w.enemies)if(!e.dead)G.insert(e);
  for(const p of w.players)if(!p.down&&p.connected)updatePowers(w,p,dt);
  updateEnemies(w,dt);
  shots(w,dt);zones(w,dt);
  if(w.mode==='play'||w.mode==='level')pickups(w,dt);
  removeDead(w.enemies);removeDead(w.shots);removeDead(w.ebullets);removeDead(w.gems);removeDead(w.items);removeDead(w.zones);
  if(w.pets.length){let j=0;for(const q of w.pets){const o=w.players.find(p=>p.id===q.owner);if(o&&o.connected&&!q.dead)w.pets[j++]=q}w.pets.length=j}
  if(w.bossDown&&w.kills>=goalOf(w)){w.mode='won';w.events.push({k:'won'})}
  else if(w.players.filter(p=>p.connected).every(p=>p.down)){w.mode='lost';w.events.push({k:'lost'})}
}
