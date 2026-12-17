// Espelho do mundo no convidado: mesmo formato que o drawWorld lê, montado a partir dos retratos.
import {cleanCls} from '../data/classes.js';
import {clamp} from '../core/math.js';
export function createMirror(map,defs){
  return {map,t:0,mode:'play',lvl:1,xp:0,next:5,kills:0,goal:map.goal,bossKills:0,events:[],enemies:[],shots:[],pets:[],ebullets:[],gems:[],items:[],zones:[],
    players:defs.map(d=>({id:d.id,name:String(d.name||'').slice(0,12),cls:cleanCls(d.cls),look:d.look||null,x:0,y:0,px:0,py:0,hp:1,max:1,inv:0,face:1,moving:false,walk:0,down:false,connected:true,powers:{},specialCd:0,shield:0,orbA:0,revive:0,spd:210,_seen:false})),
    _byId:new Map(),_pets:new Map(),snapAt:0,lastT:0};
}
export function applySnapshot(m,s,me){
  const dt=Math.max(0,Math.min(.25,s.t-m.lastT));m.lastT=s.t;
  m.t=s.t;m.mode=s.mode;m.lvl=s.lvl;m.xp=s.xp;m.next=s.next;m.kills=s.kills;m.goal=s.goal;m.bossKills=s.bossKills;
  for(const sp of s.players){const p=m.players[sp.idx];if(!p)continue;
    const mine=p.id===me;
    if(!mine||!p._seen){p.px=p._seen?p.x:sp.x;p.py=p._seen?p.y:sp.y;p.x=sp.x;p.y=sp.y}
    p._seen=true;p.sx=sp.x;p.sy=sp.y;p.hp=sp.hp;p.max=sp.max;p.down=sp.down;p.connected=sp.connected;p.shield=sp.shield;p.inv=sp.inv;p.specialCd=sp.specialCd;p.orbA=sp.orbA;p.revive=sp.revive;p.spd=sp.spd;
    p.powers.aura=sp.aura;p.powers.estrelas=sp.estrelas;p.buff=sp.buff?1:0;p.spin=sp.spin?1:0;
    if(!mine){p.moving=sp.moving;p.face=sp.face;if(p.moving)p.walk+=dt*11}}
  const seen=m._byId,keep=new Set();
  for(const se of s.enemies){let e=seen.get(se.id);
    if(!e){e={...se,px:se.x,py:se.y,ph:Math.random()*6.28};seen.set(se.id,e);m.enemies.push(e)}
    else{e.px=e.x;e.py=e.y;Object.assign(e,se)}
    keep.add(se.id)}
  if(keep.size!==m.enemies.length||seen.size!==keep.size){let j=0;for(const e of m.enemies)if(keep.has(e.id))m.enemies[j++]=e;m.enemies.length=j;for(const id of [...seen.keys()])if(!keep.has(id))seen.delete(id)}
  m.shots=s.shots.map(q=>({...q,px:q.x-q.vx*.05,py:q.y-q.vy*.05,r:q.kind==='ice'?10:q.kind==='beast'?26:6}));
  m.ebullets=s.ebullets.map(b=>({...b,px:b.x,py:b.y}));
  const old=m._pets,np=new Map();m.pets=(s.pets||[]).map(q=>{const o=old.get(q.id),n={...q,px:o?o.x:q.x,py:o?o.y:q.y};np.set(q.id,n);return n});m._pets=np;
  m.gems=s.gems;m.items=s.items;
}
export function predict(m,pid,inp,dt){
  const p=m.players.find(q=>q.id===pid);if(!p||p.down||!p.connected)return;
  let mx=+inp.mx||0,my=+inp.my||0;const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}
  const S=m.map.size;p.x=clamp(p.x+mx*p.spd*dt,40,S-40);p.y=clamp(p.y+my*p.spd*dt,40,S-40);p.px=p.x;p.py=p.y;
  p.moving=Math.abs(mx)+Math.abs(my)>.1;if(p.moving)p.walk+=dt*11;if(Math.abs(mx)>.05)p.face=mx>0?1:-1;
}
// Corrige a previsão aos poucos; pula se estiver muito longe (ou se o jogador caiu).
export function reconcile(m,pid,sx,sy){
  const p=m.players.find(q=>q.id===pid);if(!p)return;
  const dx=sx-p.x,dy=sy-p.y,d=Math.hypot(dx,dy);
  if(d>80||p.down){p.x=sx;p.y=sy}else if(d>24){p.x+=dx*.2;p.y+=dy*.2}
  p.px=p.x;p.py=p.y;
}
