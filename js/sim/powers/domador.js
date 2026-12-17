import {loboS,falcaoS,ursoS,gosminhaS,chicoteS} from '../../data/powers.js';
import {CLASSES} from '../../data/classes.js';
import {d2,rand} from '../../core/math.js';
import {boom} from '../combat.js';
import {heal} from '../levelup.js';
import {cool,nearest,inView,around,shot,hit} from './util.js';
let petId=1;
const mine=(w,p,kind)=>{const out=[];for(const q of w.pets)if(q.owner===p.id&&q.kind===kind)out.push(q);return out};
function addPet(w,p,kind,extra){const a=Math.random()*6.283,q={id:(petId++)&65535,kind,owner:p.id,x:p.x+Math.cos(a)*50,y:p.y+Math.sin(a)*50,px:0,py:0,cd:0,face:1,dead:false,...extra};q.px=q.x;q.py=q.y;w.pets.push(q);return q}
function moveTo(q,x,y,spd,dt){const dx=x-q.x,dy=y-q.y,d=Math.hypot(dx,dy);if(d<2)return d;const m=Math.min(d,spd*dt);q.x+=dx/d*m;q.y+=dy/d*m;if(Math.abs(dx)>3)q.face=dx>0?1:-1;return d}
export function lobo(w,p,dt,M,L){
  const s=loboS(L,M.dmg,M.cd),ws=mine(w,p,'lobo');for(let i=ws.length;i<s.n;i++)ws.push(addPet(w,p,'lobo'));
  ws.forEach((q,i)=>{q.cd-=dt;if(d2(q.x,q.y,p.x,p.y)>700*700){q.x=p.x;q.y=p.y}
    const t=nearest(w,q.x,q.y,380);
    if(t&&d2(t.x,t.y,p.x,p.y)<520*520){const d=moveTo(q,t.x,t.y,s.spd,dt);if(d<t.r+22&&q.cd<=0){q.cd=s.cd;hit(w,t,s.dmg,0,0)}}
    else moveTo(q,p.x+(i%2?-46:46),p.y+10,s.spd*.8,dt)});
}
export function falcao(w,p,dt,M,L){
  let q=mine(w,p,'falcao')[0];if(!q)q=addPet(w,p,'falcao');
  q.ang=(q.ang||0)+dt*2.2;moveTo(q,p.x+Math.cos(q.ang)*70,p.y-70+Math.sin(q.ang)*24,700,dt);
  if(!cool(p,'falcao',dt))return;const s=falcaoS(L,M.dmg,M.cd);inView(w,p,vis);if(!vis.length){p.cd.falcao=.3;return}p.cd.falcao=s.cd;
  for(let i=0;i<s.n&&vis.length;i++){const j=Math.floor(Math.random()*vis.length),e=vis[j];vis[j]=vis[vis.length-1];vis.length--;hit(w,e,s.dmg);w.events.push({k:'slash',x:e.x,y:e.y-e.r,a:-1.2,r:34});if(!i){q.x=e.x;q.y=e.y-e.r}}
  w.events.push({k:'sfx',s:'shoot'});
}
const vis=[];
export function urso(w,p,dt,M,L){
  const s=ursoS(L,M.dmg,M.cd);let q=mine(w,p,'urso')[0];if(!q)q=addPet(w,p,'urso');q.taunt=s.taunt;
  if(d2(q.x,q.y,p.x,p.y)>700*700){q.x=p.x;q.y=p.y}
  const t=nearest(w,q.x,q.y,s.r+80);
  if(t&&d2(t.x,t.y,p.x,p.y)<300*300)moveTo(q,t.x,t.y,150,dt);else moveTo(q,p.x-q.face*60,p.y+20,190,dt);
  q.cd-=dt;if(q.cd<=0&&t){q.cd=s.cd;around(w,q.x,q.y-20,s.r,e=>hit(w,e,s.dmg,(e.x-q.x)*.15,(e.y-q.y)*.15));w.events.push({k:'slash',x:q.x,y:q.y-24,a:q.face>0?0:Math.PI,r:s.r},{k:'sfx',s:'hit'})}
}
export function gosminha(w,p,dt,M,L){
  if(!cool(p,'gosminha',dt))return;const s=gosminhaS(L,M.dmg,M.cd);p.cd.gosminha=s.cd;const x=p.x+rand(-40,40),y=p.y+rand(-10,30);
  w.zones.push({k:'friend',x,y,t:.6,dead:false,fn:(w2,z)=>{for(const q of w2.players)if(!q.down&&q.connected&&d2(q.x,q.y,z.x,z.y)<(s.r+40)**2)heal(w2,q,s.heal);boom(w2,z.x,z.y,s.r*.75,0,s.dmg,'#4ee08a');w2.events.push({k:'sfx',s:'heal'})}});
  w.events.push({k:'ring',x,y,r:s.r,col:'#4ee08a'});
}
export function chicote(w,p,dt,M,L){
  if(!cool(p,'chicote',dt))return;const s=chicoteS(L,M.dmg,M.cd),oy=p.y-30,t=nearest(w,p.x,oy,s.len);if(!t){p.cd.chicote=.15;return}p.cd.chicote=s.cd;
  const a=Math.atan2(t.y-oy,t.x-p.x),ux=Math.cos(a),uy=Math.sin(a);
  around(w,p.x+ux*s.len/2,oy+uy*s.len/2,s.len/2+10,e=>{const rx=e.x-p.x,ry=e.y-oy,along=rx*ux+ry*uy,side=Math.abs(-rx*uy+ry*ux);if(along>-10&&along<s.len+e.r&&side<26+e.r)hit(w,e,s.dmg,ux*10,uy*10)});
  w.events.push({k:'whip',x:p.x,y:oy,a,len:s.len},{k:'sfx',s:'hit'});
}
// especial: uma onda de bichos atravessa a tela
export function manada(w,p,M){
  const S=CLASSES.domador.special,dir=Math.random()<.5?1:-1;
  for(let i=0;i<S.count;i++){const y=p.y-30+(i/(S.count-1)-.5)*620,x=p.x-dir*(760+rand(0,160));shot(w,p,'beast',dir>0?0:Math.PI,560,{x,y,life:3.2,dmg:S.dmg*M.dmg,pierce:999,r:26})}
  w.events.push({k:'sfx',s:'charge'});
}
