import {raioS,estrelasS,trovaoS,auraS,geloS,meteoroS,escudoS,cadeiaS} from '../../data/powers.js';
import {CLASSES} from '../../data/classes.js';
import {d2,rand} from '../../core/math.js';
import {hit} from '../combat.js';
const near=[],VX=640,VY=380;
const cool=(p,k,dt)=>(p.cd[k]=(p.cd[k]||0)-dt)<=0;
function nearest(w,x,y,max,skip){w.grid.query(x,y,max,near);let b=null,bd=max*max;for(const e of near){if(e.dead||e.hide||(skip&&skip.has(e.id)))continue;const q=d2(x,y,e.x,e.y);if(q<bd){bd=q;b=e}}return b}
function inView(w,p,out){w.grid.query(p.x,p.y,VX,out);let n=0;for(let i=0;i<out.length;i++){const e=out[i];if(!e.dead&&!e.hide&&Math.abs(e.x-p.x)<VX&&Math.abs(e.y-p.y)<VY)out[n++]=e}out.length=n;return out}
export function raio(w,p,dt,M,L){
  if(!cool(p,'raio',dt))return;const s=raioS(L,M.dmg,M.cd),ox=p.x+p.face*10,oy=p.y-30,t=nearest(w,ox,oy,560);
  if(!t){p.cd.raio=.1;return}p.cd.raio=s.cd;const a0=Math.atan2(t.y-oy,t.x-ox);
  for(let i=0;i<s.n;i++){const a=a0+(i-(s.n-1)/2)*.17;w.shots.push({kind:'bolt',x:ox,y:oy,px:ox,py:oy,vx:Math.cos(a)*560,vy:Math.sin(a)*560,life:1.1,dmg:s.dmg,pierce:s.pierce,hit:[],r:8,owner:p.id,dead:false})}
  w.events.push({k:'sfx',s:'shoot'});
}
export function estrelas(w,p,dt,M,L){
  const s=estrelasS(L,M.dmg);p.orbA=(p.orbA||0)+s.spd*dt;
  for(let i=0;i<s.n;i++){const a=p.orbA+i*6.283/s.n,ox=p.x+Math.cos(a)*s.r,oy=p.y-18+Math.sin(a)*s.r;
    w.grid.query(ox,oy,60,near);for(const e of near){if(e.dead||e.ot>0||e.hide)continue;const rr=e.r+13;if(d2(e.x,e.y,ox,oy)<rr*rr){hit(w,e,s.dmg,Math.cos(a)*10,Math.sin(a)*10);e.ot=.4}}}
}
const vis=[];
export function trovao(w,p,dt,M,L){
  if(!cool(p,'trovao',dt))return;const s=trovaoS(L,M.dmg,M.cd);p.cd.trovao=s.cd;inView(w,p,vis);
  for(let i=0;i<s.n&&vis.length;i++){const j=Math.floor(Math.random()*vis.length),e=vis[j];vis[j]=vis[vis.length-1];vis.length--;w.events.push({k:'zap',x:e.x,y:e.y});hit(w,e,s.dmg)}
  w.events.push({k:'sfx',s:'zap'});
}
export function aura(w,p,dt,M,L){
  const s=auraS(L,M.dmg),ay=p.y-18;w.grid.query(p.x,ay,s.r+60,near);
  for(const e of near){if(e.dead||e.hide)continue;const rr=s.r+e.r;if(d2(e.x,e.y,p.x,ay)<rr*rr){e.slow=Math.max(e.slow,.2);e.at+=dt;hit(w,e,s.dps*dt,0,0,true);if(e.at>.5&&!e.dead){e.at=0;w.events.push({k:'hit',x:e.x,y:e.y-e.r,n:Math.round(s.dps*.5),col:'#ffb347'})}}}
}
function iceHit(w,s){
  w.events.push({k:'boom',x:s.x,y:s.y,r:s.area,col:'#9fe8ff',ice:1});w.events.push({k:'sfx',s:'freeze'});
  w.grid.query(s.x,s.y,s.area+60,near);
  for(const e of near){if(e.dead)continue;const rr=s.area+e.r;if(d2(e.x,e.y,s.x,s.y)>rr*rr)continue;e.slow=Math.max(e.slow,s.slow);if(s.freeze){e.frozen=Math.max(e.frozen,s.freeze);e.wasFrozen=true}hit(w,e,s.dmg)}
}
export function gelo(w,p,dt,M,L){
  if(!cool(p,'gelo',dt))return;const s=geloS(L,M.dmg,M.cd),oy=p.y-30,t=nearest(w,p.x,oy,500);
  if(!t){p.cd.gelo=.2;return}p.cd.gelo=s.cd;const a=Math.atan2(t.y-oy,t.x-p.x);
  w.shots.push({kind:'ice',x:p.x,y:oy,px:p.x,py:oy,vx:Math.cos(a)*420,vy:Math.sin(a)*420,life:1.4,dmg:0,pierce:0,hit:[],r:10,area:s.r,slow:s.slow,freeze:s.freeze,owner:p.id,onHit:(w2,sh)=>{sh.dmg=0;iceHit(w2,{...sh,dmg:s.dmg})},dead:false});
}
const cand=[];
export function meteoro(w,p,dt,M,L){
  if(!cool(p,'meteoro',dt))return;const s=meteoroS(L,M.dmg,M.cd);p.cd.meteoro=s.cd;inView(w,p,cand);if(!cand.length){p.cd.meteoro=.5;return}
  for(let k=0;k<s.n;k++){let best=cand[Math.floor(Math.random()*cand.length)],bn=-1;
    for(let i=0;i<Math.min(20,cand.length);i++){const e=cand[Math.floor(Math.random()*cand.length)];w.grid.query(e.x,e.y,90,near);let n=0;for(const o of near)if(!o.dead&&d2(o.x,o.y,e.x,e.y)<8100)n++;if(n>bn){bn=n;best=e}}
    const x=best.x+rand(-20,20),y=best.y+rand(-20,20);w.zones.push({k:'meteor',x,y,r:s.r,t:s.warn+k*.25,dmg:s.dmg,dead:false});w.events.push({k:'warn',x,y,r:s.r,t:s.warn+k*.25,meteor:1})}
}
export function escudo(w,p,dt,M,L){
  if(!cool(p,'escudo',dt))return;const s=escudoS(L,M.cd);p.cd.escudo=s.cd;
  for(const q of w.players){if(q.down||!q.connected)continue;if(q===p||(s.allies&&d2(q.x,q.y,p.x,p.y)<200*200)){if(!q.shield){q.shield=1;w.events.push({k:'shieldUp',id:q.id})}}}
}
export function cadeia(w,p,dt,M,L){
  if(!cool(p,'cadeia',dt))return;const s=cadeiaS(L,M.dmg,M.cd);let e=nearest(w,p.x,p.y-18,320);if(!e){p.cd.cadeia=.2;return}p.cd.cadeia=s.cd;
  const done=new Set(),pts=[p.x,p.y-40];
  for(let j=0;j<=s.jumps&&e;j++){done.add(e.id);pts.push(e.x,e.y);hit(w,e,s.dmg);e=nearest(w,pts[pts.length-2],pts[pts.length-1],s.range,done)}
  w.events.push({k:'chain',pts});w.events.push({k:'sfx',s:'chain'});
}
export function meteoros(w,p,M){
  const S=CLASSES.mago.special;
  for(let i=0;i<S.count;i++){const a=Math.random()*6.283,d=Math.sqrt(Math.random())*S.r,x=p.x+Math.cos(a)*d,y=p.y-18+Math.sin(a)*d,t=.5+i*S.dur/S.count;
    w.zones.push({k:'meteor',x,y,r:90,t,dmg:S.dmg*M.dmg,dead:false});w.events.push({k:'warn',x,y,r:90,t,meteor:1})}
  w.events.push({k:'sfx',s:'meteor'});
}
