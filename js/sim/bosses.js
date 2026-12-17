import {spawnEnemy} from './spawn.js';
import {puddle} from './combat.js';
import {ENEMIES} from '../data/enemies.js';
// Chefões. Devolvem a velocidade [vx,vy] do passo.
function ring(w,e,n,spd,dmg,col,off=Math.random()*6.283,chill=0){for(let i=0;i<n;i++){const a=off+i*6.283/n;w.ebullets.push({x:e.x,y:e.y,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,life:4,r:9,dmg,col,chill,dead:false})}}
export function king(w,e,dt,t,ux,uy,sp){
  if(e.phase===1&&e.hp<e.max*.5){e.phase=2;e.cd=1;e.cd3=2.5;w.events.push({k:'phase',type:e.type,n:2})}
  e.cd-=dt;e.cd2-=dt;
  if(e.phase===1){
    if(e.cd<=0){e.cd=2.6;ring(w,e,10,170,12*w.map.mult.dmg,'#ffb347');w.events.push({k:'sfx',s:'boss'})}
    if(e.cd2<=0){e.cd2=8;for(let i=0;i<4;i++){const a=i*1.571+Math.random();spawnEnemy(w,'gosma',e.x+Math.cos(a)*90,e.y+Math.sin(a)*90)}}
    return [ux*sp,uy*sp];
  }
  e.cd3-=dt;
  if(e.cd<=0){e.cd=1.8;ring(w,e,16,190,12*w.map.mult.dmg,'#ff7a3d');w.events.push({k:'sfx',s:'boss'})}
  if(e.cd2<=0){e.cd2=8;for(let i=0;i<5;i++){const a=i*1.257+Math.random();spawnEnemy(w,'rapida',e.x+Math.cos(a)*90,e.y+Math.sin(a)*90)}}
  if(e.cd3<=0&&t){e.cd3=7;w.zones.push({k:'slam',x:t.x,y:t.y-18,r:160,t:1,dmg:25*w.map.mult.dmg,dead:false});w.events.push({k:'warn',x:t.x,y:t.y-18,r:160,t:1})}
  return [ux*sp*1.4,uy*sp*1.4];
}
export function splitBoss(w,e,dt,ux,uy,sp){
  e.cd-=dt;if(e.cd<=0){e.cd=5;ring(w,e,8,130,10*w.map.mult.dmg,'#c39bff');w.events.push({k:'sfx',s:'spit'})}
  return [ux*sp,uy*sp];
}

// Chefões com fases: T.phases=[{hp,spd,atk:[[tipo,recarga,opções]]}]. A fase é a última cujo hp >= vida atual.
const bd=w=>12*w.map.mult.dmg;
const near=(w,t)=>w.players.filter(p=>!p.down&&p.connected);
const ATK={
  ring(w,e,o){ring(w,e,o.n,o.spd,bd(w),o.col,undefined,o.chill?1:0)},
  spiral(w,e,o){e.sa=(e.sa||0)+.37;ring(w,e,o.n,o.spd,bd(w),o.col,e.sa)},
  cone(w,e,o,t,ux,uy){const a0=Math.atan2(uy,ux);for(let i=0;i<o.n;i++){const a=a0+(o.n>1?i/(o.n-1)-.5:0)*o.spread*2;w.ebullets.push({x:e.x,y:e.y-e.r*.4,vx:Math.cos(a)*o.spd,vy:Math.sin(a)*o.spd,life:4,r:10,dmg:bd(w),col:o.col,chill:o.chill?1:0,dead:false})}},
  summon(w,e,o){for(let i=0;i<o.n;i++){const a=i*6.283/o.n+Math.random();spawnEnemy(w,o.type,e.x+Math.cos(a)*(e.r+60),e.y+Math.sin(a)*(e.r+60))}},
  slam(w,e,o,t){if(!t)return;w.zones.push({k:'slam',x:t.x,y:t.y-18,r:o.r,t:o.t,dmg:25*w.map.mult.dmg,dead:false});w.events.push({k:'warn',x:t.x,y:t.y-18,r:o.r,t:o.t})},
  meteors(w,e,o){const ps=near(w);if(!ps.length)return;for(let i=0;i<o.n;i++){const p=ps[i%ps.length],a=Math.random()*6.283,d=Math.random()*240,x=p.x+Math.cos(a)*d,y=p.y-18+Math.sin(a)*d;
    w.zones.push({k:'slam',x,y,r:o.r,t:o.t,dmg:20*w.map.mult.dmg,chill:o.chill?1:0,dead:false});w.events.push({k:'warn',x,y,r:o.r,t:o.t,meteor:1})}},
  trail(w,e,o){puddle(w,e.x,e.y,o.r,o.t,8*w.map.mult.dmg,'fire')},
  dive(w,e,o,t,ux,uy){e.st=1;e.tm=.75;e.dx=ux;e.dy=uy}
};
const QUIET=new Set(['summon','trail','spiral','dive']);
export function phased(w,e,dt,t,ux,uy,sp){
  const T=ENEMIES[e.type],P=T.phases,fr=e.hp/e.max;
  let n=1;for(let i=0;i<P.length;i++)if(fr<=P[i].hp)n=i+1;
  if(n>e.phase){e.phase=n;e.cds=null;e.st=0;w.events.push({k:'phase',type:e.type,n})}
  const ph=P[e.phase-1];
  if(!e.cds)e.cds=ph.atk.map((a,i)=>a[0]==='summon'?2+i*.5:.8+i*.7);
  if(e.st===1){e.tm-=dt;if(e.tm>.25){e.dx=ux;e.dy=uy}if(e.tm<=0){e.st=2;e.tm=.55;w.events.push({k:'sfx',s:'charge'})}return [0,0]}
  if(e.st===2){e.tm-=dt;if(e.tm<=0){e.st=3;e.tm=.5}return [e.dx*(T.dash||800),e.dy*(T.dash||800)]}
  if(e.st===3){e.tm-=dt;if(e.tm<=0)e.st=0;return [ux*sp*.2,uy*sp*.2]}
  for(let i=0;i<ph.atk.length;i++){e.cds[i]-=dt;if(e.cds[i]>0)continue;const [k,cd,o]=ph.atk[i];e.cds[i]=cd;ATK[k](w,e,o,t,ux,uy);if(!QUIET.has(k))w.events.push({k:'sfx',s:'boss'});if(e.st)break}
  return [ux*sp*ph.spd,uy*sp*ph.spd];
}
