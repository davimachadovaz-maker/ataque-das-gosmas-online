import {ENEMIES} from '../data/enemies.js';
import {spawnEnemy} from './spawn.js';
import {rand,d2} from '../core/math.js';
import {mods} from './powers/general.js';
export function gem(w,x,y,v){if(w.gems.length>400){w.gems[Math.floor(Math.random()*w.gems.length)].v+=v;return}w.gems.push({x,y,v,pull:0,sp:0,a:0,dead:false})}
export function hit(w,e,dmg,kx=0,ky=0,silent=false,col=0){
  if(e.dead||e.hide)return;e.hp-=dmg;const T=ENEMIES[e.type];
  if(!T.boss&&!T.heavy&&!T.mini){e.x+=kx;e.y+=ky}
  if(!silent){e.flash=.1;const ev={k:'hit',x:e.x,y:e.y-e.r,n:Math.round(dmg)};if(col)ev.col=col;w.events.push(ev)}
  if(e.hp<=0)kill(w,e);
}
export function kill(w,e){
  if(e.dead)return;const T=ENEMIES[e.type],K=T.k;
  if(K==='mummy'&&!e.risen){e.risen=1;e.hp=e.max*.5;e.rise=1;e.hide=1;w.events.push({k:'ring',x:e.x,y:e.y,r:e.r*2,col:'#c9a6ff'});return}
  e.dead=true;if(K!=='gold')w.kills++;
  const luck=Math.max(0,...w.players.map(p=>p.powers.sorte||0));
  w.events.push({k:'kill',x:e.x,y:e.y,type:e.type,elite:e.elite,r:e.r});
  if(T.split)for(let i=0;i<2;i++)spawnEnemy(w,'mini',e.x+rand(-14,14),e.y+rand(-14,14));
  if(K==='splitBoss')for(let i=0;i<4;i++){const a=i*1.571;spawnEnemy(w,'grande',e.x+Math.cos(a)*40,e.y+Math.sin(a)*40)}
  if(K==='bomb')boom(w,e.x,e.y,100,0,34,T.boomCol||'#ff7a3d');
  if(T.boss){w.bossKills++;w.bossDown=true;gem(w,e.x,e.y,e.xp);for(let i=0;i<12;i++)gem(w,e.x+rand(-70,70),e.y+rand(-70,70),3)}
  else if(T.mini){w.bossKills++;gem(w,e.x,e.y,e.xp);for(let i=0;i<10;i++)gem(w,e.x+rand(-60,60),e.y+rand(-60,60),3);w.items.push({x:e.x+40,y:e.y,k:'heart',dead:false})}
  else if(K==='gold'){for(let i=0;i<14;i++)gem(w,e.x+rand(-50,50),e.y+rand(-50,50),3);w.items.push({x:e.x,y:e.y,k:Math.random()<.5?'heart':'magnet',dead:false});w.events.push({k:'toast',t:'Tesouro!',sub:'A Gosma Dourada soltou um monte de cristais.'})}
  else{gem(w,e.x,e.y,e.xp);const r=w.items.length>=30?1:Math.random(),f=1+.25*luck;if(r<.012*f)w.items.push({x:e.x,y:e.y,k:'heart',dead:false});else if(r<.017*f)w.items.push({x:e.x,y:e.y,k:'magnet',dead:false})}
}
export function hurtPlayer(w,p,dmg){
  if(p.down||p.inv>0||dmg<=0)return;
  if(p.shield>0){p.shield=0;p.inv=.3;w.events.push({k:'shield',id:p.id,x:p.x,y:p.y});return}
  const d=Math.max(1,Math.round(dmg*mods(p).armor));p.hp-=d;p.inv=.75;
  w.events.push({k:'hurt',id:p.id,x:p.x,y:p.y,n:d});
  if(p.hp<=0){p.hp=0;p.down=true;w.events.push({k:'down',id:p.id})}
}
// Poça que fica no chão e fere quem pisa (nuvem de esporos ou fogo). Tem limite.
export function puddle(w,x,y,r,t,dmg,kind){
  if(w.zones.length>=150)return null;
  const z={k:kind,x,y,r,t,dmg,dead:false};w.zones.push(z);w.events.push({k:'puddle',x,y,r,t,c:kind==='fire'?1:0});return z;
}
export function boom(w,x,y,r,pd,ed,col){
  w.events.push({k:'boom',x,y,r,col});
  if(pd)for(const p of w.players)if(!p.down&&d2(x,y,p.x,p.y-18)<(r+12)*(r+12))hurtPlayer(w,p,pd);
  if(ed)for(const o of w.enemies){if(o.dead||d2(x,y,o.x,o.y)>(r+o.r)*(r+o.r))continue;const a=Math.atan2(o.y-y,o.x-x);hit(w,o,ed,Math.cos(a)*18,Math.sin(a)*18)}
}
