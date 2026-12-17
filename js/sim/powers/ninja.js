import {shurikenS,kunaiS,fumacaS,venenoS,marcaS} from '../../data/powers.js';
import {CLASSES} from '../../data/classes.js';
import {clamp} from '../../core/math.js';
import {cool,nearest,shot,hit} from './util.js';
// crítico e veneno valem para todos os ataques do ninja
function extra(p,M,dmg){const q=p.powers,o={};let d=dmg;if(q.marca){const m=marcaS(q.marca);if(Math.random()<m.ch){d*=m.mult;o.crit=1}}if(q.veneno){const v=venenoS(q.veneno,M.dmg);o.poison=v.dps;o.pdur=v.dur}return [d,o]}
export function shuriken(w,p,dt,M,L){
  if(!cool(p,'shuriken',dt))return;const s=shurikenS(L,M.dmg,M.cd),oy=p.y-30,t=nearest(w,p.x,oy,560);if(!t){p.cd.shuriken=.1;return}p.cd.shuriken=s.cd;
  const a0=Math.atan2(t.y-oy,t.x-p.x);for(let i=0;i<s.n;i++){const [d,o]=extra(p,M,s.dmg);shot(w,p,'shuriken',a0+(i-(s.n-1)/2)*.14,720,{life:.8,dmg:d,pierce:s.pierce,r:7,extra:o})}
  w.events.push({k:'sfx',s:'shoot'});
}
export function kunai(w,p,dt,M,L){
  if(!cool(p,'kunai',dt))return;const s=kunaiS(L,M.dmg,M.cd),oy=p.y-30,t=nearest(w,p.x,oy,520);if(!t){p.cd.kunai=.2;return}p.cd.kunai=s.cd;
  const a0=Math.atan2(t.y-oy,t.x-p.x);for(let i=0;i<s.n;i++){const [d,o]=extra(p,M,s.dmg);shot(w,p,'kunai',a0+(i-(s.n-1)/2)*(1.3/(s.n-1)),640,{life:.6,dmg:d,r:6,extra:o})}
  w.events.push({k:'sfx',s:'shoot'});
}
export function fumaca(w,p,dt,M,L){
  if(!cool(p,'fumaca',dt))return;const s=fumacaS(L,M.cd,M.dmg);p.cd.fumaca=s.cd;
  w.zones.push({k:'cloud',x:p.x,y:p.y-10,r:s.r,t:s.dur,dps:s.dps,dead:false});w.events.push({k:'smoke',x:p.x,y:p.y-10,r:s.r,t:s.dur},{k:'sfx',s:'freeze'});
}
export function veneno(){} // passivo: entra nos tiros pelo extra()
export function marca(){}  // passivo: entra nos tiros pelo extra()
// especial: avanço com invulnerabilidade, ferindo quem estiver no caminho
export function sombras(w,p,M){
  const S=CLASSES.ninja.special,dx=p.dx||p.face||1,dy=p.dy||0,x0=p.x,y0=p.y,Z=w.map.size;
  p.x=clamp(p.x+dx*S.dash,40,Z-40);p.y=clamp(p.y+dy*S.dash,40,Z-40);p.inv=Math.max(p.inv,S.inv);
  const hitSet=new Set();for(let k=0;k<=8;k++){const x=x0+(p.x-x0)*k/8,y=y0+(p.y-y0)*k/8-20;w.grid.query(x,y,90,tmp);for(const e of tmp){if(e.dead||e.hide||hitSet.has(e)||(e.x-x)**2+(e.y-y)**2>(50+e.r)**2)continue;hitSet.add(e);const [d,o]=extra(p,M,S.dmg*M.dmg);hit(w,e,d,0,0,false,o.crit?1:0);if(o.poison&&!e.dead){e.poison=Math.max(e.poison||0,o.pdur);e.pdps=Math.max(e.pdps||0,o.poison)}}}
  w.events.push({k:'smoke',x:x0,y:y0-10,r:60,t:.6},{k:'ring',x:p.x,y:p.y-20,r:70,col:'#c9a6ff'},{k:'sfx',s:'charge'});
}
const tmp=[];
