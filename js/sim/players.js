import {CLASSES,cleanCls} from '../data/classes.js';
import {clamp} from '../core/math.js';
import {mods} from './powers/general.js';
import {useSpecial} from './powers/index.js';
export function makePlayer(def,i,size){
  const cls=cleanCls(def.cls),C=CLASSES[cls],a=i*1.571;
  const x=size/2+(i?Math.cos(a)*60:0),y=size/2+(i?Math.sin(a)*60:0);
  return {id:def.id,name:def.name||C.n,cls,look:def.look||null,x,y,px:x,py:y,hp:C.hp,max:C.hp,inv:0,face:1,moving:false,walk:0,down:false,connected:true,
    powers:{[C.auto]:1},cd:{},specialCd:0,shield:0,orbA:0,spin:0,buff:0,buffM:1,dx:1,dy:0};
}
export function updatePlayers(w,inputs,dt){
  const S=w.map.size;
  for(const p of w.players){
    if(!p.connected)continue;
    p.inv=Math.max(0,p.inv-dt);p.specialCd=Math.max(0,p.specialCd-dt);p.buff=Math.max(0,(p.buff||0)-dt);p.chill=Math.max(0,(p.chill||0)-dt);
    if(p.down){p.moving=false;p.spin=0;continue}
    const inp=inputs[p.id]||{mx:0,my:0};
    let mx=+inp.mx||0,my=+inp.my||0;const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}
    const sp=CLASSES[p.cls].spd*mods(p).spd;
    p.x=clamp(p.x+mx*sp*dt,40,S-40);p.y=clamp(p.y+my*sp*dt,40,S-40);
    p.moving=Math.abs(mx)+Math.abs(my)>.1;if(p.moving){p.walk+=dt*11;const m=Math.hypot(mx,my);p.dx=mx/m;p.dy=my/m}if(Math.abs(mx)>.05)p.face=mx>0?1:-1;
    if(inp.special)useSpecial(w,p);
  }
}
// Reviver: um colega de pé fica perto do caído por 3 s; ele volta com metade da vida.
export const REVIVE_R=60,REVIVE_T=3;
export function updateRevive(w,dt){
  for(const p of w.players){
    if(!p.down||!p.connected){p.revive=0;continue}
    let helper=false;for(const q of w.players){if(q===p||q.down||!q.connected)continue;const dx=q.x-p.x,dy=q.y-p.y;if(dx*dx+dy*dy<=REVIVE_R*REVIVE_R){helper=true;break}}
    p.revive=helper?(p.revive||0)+dt:Math.max(0,(p.revive||0)-dt*2);
    if(p.revive>=REVIVE_T){p.down=false;p.hp=p.max/2;p.inv=1.5;p.revive=0;w.events.push({k:'heal',x:p.x,y:p.y,n:Math.round(p.max/2),id:p.id},{k:'revived',id:p.id,name:p.name},{k:'sfx',s:'heal'})}
  }
}
