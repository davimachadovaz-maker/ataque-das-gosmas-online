// Ajudantes comuns dos poderes das classes novas.
import {d2} from '../../core/math.js';
import {hit} from '../combat.js';
const near=[];
export const VX=640,VY=380;
export const cool=(p,k,dt)=>(p.cd[k]=(p.cd[k]||0)-dt)<=0;
export function nearest(w,x,y,max,skip){w.grid.query(x,y,max,near);let b=null,bd=max*max;for(const e of near){if(e.dead||e.hide||(skip&&skip.has(e.id)))continue;const q=d2(x,y,e.x,e.y);if(q<bd){bd=q;b=e}}return b}
export function inView(w,p,out){w.grid.query(p.x,p.y,VX,out);let n=0;for(let i=0;i<out.length;i++){const e=out[i];if(!e.dead&&!e.hide&&Math.abs(e.x-p.x)<VX&&Math.abs(e.y-p.y)<VY)out[n++]=e}out.length=n;return out}
// Fere todos os monstros num círculo (chama fn(e) em quem estiver dentro).
export function around(w,x,y,r,fn){w.grid.query(x,y,r+60,near);for(const e of near){if(e.dead||e.hide)continue;const rr=r+e.r;if(d2(e.x,e.y,x,y)<rr*rr)fn(e)}}
// Tiro comum. extra: crit, poison, pdur, ret (espada que volta), etc.
export function shot(w,p,kind,a,spd,o){const s={kind,x:o.x??p.x,y:o.y??p.y-30,px:0,py:0,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,life:o.life,dmg:o.dmg,pierce:o.pierce||0,hit:[],r:o.r||8,owner:p.id,dead:false,...o.extra};s.px=s.x;s.py=s.y;w.shots.push(s);return s}
export {hit};
