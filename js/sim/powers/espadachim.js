import {corteS,espadaS,ondaS,gritoS,peleS} from '../../data/powers.js';
import {CLASSES} from '../../data/classes.js';
import {cool,nearest,around,shot,hit} from './util.js';
const angDiff=(a,b)=>{let d=a-b;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;return Math.abs(d)};
export function corte(w,p,dt,M,L){
  if(!cool(p,'corte',dt))return;const s=corteS(L,M.dmg,M.cd),oy=p.y-24,t=nearest(w,p.x,oy,s.r+30);
  if(!t){p.cd.corte=.1;return}p.cd.corte=s.cd;const a0=Math.atan2(t.y-oy,t.x-p.x),dirs=s.both?[a0,a0+Math.PI]:[a0];
  for(const a of dirs){around(w,p.x,oy,s.r,e=>{if(angDiff(Math.atan2(e.y-oy,e.x-p.x),a)<s.arc/2)hit(w,e,s.dmg,Math.cos(a)*14,Math.sin(a)*14)});w.events.push({k:'slash',x:p.x,y:oy,a,r:s.r})}
  w.events.push({k:'sfx',s:'hit'});
}
export function espada(w,p,dt,M,L){
  if(!cool(p,'espada',dt))return;const s=espadaS(L,M.dmg,M.cd),t=nearest(w,p.x,p.y-30,520);if(!t){p.cd.espada=.2;return}p.cd.espada=s.cd;
  const a0=Math.atan2(t.y-p.y+30,t.x-p.x);for(let i=0;i<s.n;i++)shot(w,p,'sword',a0+(i-(s.n-1)/2)*.35,s.spd,{life:1.6,dmg:s.dmg,pierce:999,r:14,extra:{ret:.8}});
  w.events.push({k:'sfx',s:'shoot'});
}
export function onda(w,p,dt,M,L){
  if(!cool(p,'onda',dt))return;const s=ondaS(L,M.dmg,M.cd),t=nearest(w,p.x,p.y-30,600);if(!t){p.cd.onda=.2;return}p.cd.onda=s.cd;
  shot(w,p,'wave',Math.atan2(t.y-p.y+30,t.x-p.x),430,{life:1,dmg:s.dmg,pierce:999,r:s.r});w.events.push({k:'sfx',s:'charge'});
}
export function grito(w,p,dt,M,L){
  if(!cool(p,'grito',dt))return;const s=gritoS(L,M.cd);p.cd.grito=s.cd;
  for(const q of w.players){if(q.down||!q.connected)continue;const dx=q.x-p.x,dy=q.y-p.y;if(dx*dx+dy*dy>s.r*s.r)continue;const had=q.buff>0;q.buff=Math.max(q.buff||0,s.dur);q.buffM=Math.max(had&&q.buffM||1,s.mult)}
  w.events.push({k:'ring',x:p.x,y:p.y-20,r:s.r,col:'#ff4d5e'},{k:'sfx',s:'boss'});
}
export function pele(w,p,dt,M,L){const s=peleS(L);p.hp=Math.min(p.max,p.hp+s.regen*dt)}
// especial: gira por 3 s ferindo quem estiver em volta
export function furacao(w,p,M){p.spin=CLASSES.espadachim.special.dur;w.events.push({k:'sfx',s:'charge'})}
export function girar(w,p,dt,M){
  const S=CLASSES.espadachim.special;p.spin=Math.max(0,p.spin-dt);p.spinT=(p.spinT||0)+dt;const show=p.spinT>.4;if(show)p.spinT=0;
  around(w,p.x,p.y-20,S.r,e=>{hit(w,e,S.dps*M.dmg*dt,0,0,true);if(show)w.events.push({k:'hit',x:e.x,y:e.y-e.r,n:Math.round(S.dps*M.dmg*.4)})});
}
