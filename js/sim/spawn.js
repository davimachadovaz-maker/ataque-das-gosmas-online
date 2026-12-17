import {ENEMIES} from '../data/enemies.js';
import {clamp,rand,d2} from '../core/math.js';
export const MAX_ENEMIES=500,RING=680;
const alive=w=>w.players.filter(p=>p.connected!==false&&!p.down);
const count=w=>Math.max(1,w.players.filter(p=>p.connected!==false).length);
// Meta de mortes: 2000 por jogador conectado. O progresso (0 a 1) comanda tudo que nasce.
export const goalOf=w=>w.map.goal*count(w);
export const progress=w=>Math.min(1,w.kills/goalOf(w));
export function scale(w){
  const n=count(w),m=w.map.mult;
  return {hp:m.hp*(1+POP.hp*progress(w))*(1+POP.hpPer*(n-1)),spawn:m.spawn*(1+.35*(n-1)),boss:m.hp*(1+.75*(n-1))};
}
// população alvo de monstros comuns vivos (ajuste de ritmo)
export const POP={base:30,slope:130,per:1,hp:3,hpPer:.15};
export const targetPop=w=>Math.min(MAX_ENEMIES,Math.round((POP.base+POP.slope*progress(w))*(1+POP.per*(count(w)-1))*w.map.mult.spawn));
const common=T=>!T.boss&&!T.mini&&T.k!=='gold';
function makeElite(w,x,y){
  let best=null,bd=Infinity;
  for(const e of w.enemies){if(e.dead||e.elite)continue;const T=ENEMIES[e.type];if(T.boss||T.mini||T.k==='gold')continue;const q=d2(x,y,e.x,e.y);if(q<bd){bd=q;best=e}}
  if(best){best.elite=true;best.r*=1.3;best.max*=3;best.hp*=3;best.xp*=3}
}
export function spawnEnemy(w,type,x,y){
  const T=ENEMIES[type],S=w.map.size,K=T.k;
  if(x==null){const ps=alive(w),p=ps.length?ps[Math.floor(Math.random()*ps.length)]:w.players[0],a=Math.random()*6.283;x=p.x+Math.cos(a)*RING;y=p.y+Math.sin(a)*RING}
  x=clamp(x,30,S-30);y=clamp(y,30,S-30);
  const live=w.enemies.length;
  if(live>=MAX_ENEMIES&&!T.boss&&!T.mini&&K!=='gold'){makeElite(w,x,y);return null}
  const sc=scale(w),hm=T.boss||T.mini?sc.boss:sc.hp,hp=T.hp*hm;
  const e={id:w.nextId++,type,x,y,px:x,py:y,r:T.r,hp,max:hp,spd:T.spd*rand(.9,1.1),dmg:T.dmg*w.map.mult.dmg,xp:T.xp,flash:0,ph:Math.random()*6.28,ot:0,slow:0,frozen:0,at:0,
    cd:K==='spit'?rand(1,2.5):K==='charge'?rand(.5,1.5):K==='heal'?2:K==='worm'?rand(.3,.8):K==='lava'||K==='slam'?rand(.5,1.5):2.5,cd2:4,cd3:7,t:rand(0,2),st:0,tm:0,ch:0,fuse:0,side:Math.random()<.5?-1:1,life:15,dx:0,dy:0,hide:0,elite:false,phase:1,dead:false};
  w.enemies.push(e);
  if(!w.seen)w.seen={};
  if(!w.seen[type]){w.seen[type]=1;w.events.push({k:'intro',type})}
  return e;
}
function typeAt(w){const t=progress(w);let tot=0;for(const q of w.map.pool)if(t>=q[1])tot+=q[2];let r=Math.random()*tot;for(const q of w.map.pool)if(t>=q[1]){r-=q[2];if(r<=0)return q[0]}return w.map.pool[0][0]}
export function spawning(w,dt){
  if(!w.marks.start){w.marks.start=1;for(const p of alive(w))for(let i=0;i<6;i++){const a=i*1.047+Math.random()*.5;spawnEnemy(w,'gosma',p.x+Math.cos(a)*430,p.y+Math.sin(a)*430)}}
  // reposição: quando monstros morrem, nascem outros até a população alvo
  let live=0;for(const e of w.enemies)if(!e.dead&&common(ENEMIES[e.type]))live++;
  const want=Math.min(20,targetPop(w)-live,MAX_ENEMIES-w.enemies.length);
  for(let i=0;i<want;i++)spawnEnemy(w,typeAt(w));
  const pr=progress(w);
  for(const [at,type] of w.map.minis){const k='m'+at;if(pr>=at&&!w.marks[k]){w.marks[k]=1;spawnEnemy(w,type);w.events.push({k:'boss',type})}}
  const [bt,btype]=w.map.boss;
  if(pr>=bt&&!w.marks.boss){w.marks.boss=1;spawnEnemy(w,btype);w.events.push({k:'boss',type:btype})}
  if(pr>=1&&!w.marks.goal){w.marks.goal=1;w.events.push({k:'toast',t:'Meta batida!',sub:w.bossDown?'Vitória!':'Agora derrotem o Rei Gosma!'})}
  if(w.t>=w.nextGold){
    const luck=Math.max(0,...w.players.map(p=>p.powers.sorte||0));
    w.nextGold=w.t+rand(w.map.gold[0],w.map.gold[1])*(1-.15*luck);
    const ps=alive(w);if(ps.length){const p=ps[0],a=Math.random()*6.283;spawnEnemy(w,'ouro',p.x+Math.cos(a)*300,p.y+Math.sin(a)*300)}
  }
}
