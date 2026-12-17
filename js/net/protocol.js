// Retrato binário do mundo para um convidado: só o que está perto dele + efeitos.
import {ENEMIES} from '../data/enemies.js';
import {CLASSES} from '../data/classes.js';
import {mods} from '../sim/powers/general.js';
import {goalOf} from '../sim/spawn.js';
const TYPES=Object.keys(ENEMIES);
export const COLORS=['#ff7a3d','#ff9f1c','#9fe8ff','#4ee08a','#ffb347','#8ff5dc','#c9a6ff','#c39bff','#ff4d5e','#f4f8ff','#ffd23f'];
export const SOUNDS=['shoot','hit','pop','gem','hurt','lvl','zap','boss','over','boom','spit','fuse','heal','charge','gold','meteor','freeze','shield','chain','win'];
const MODES=['play','level','won','lost'];
const EV={hit:1,kill:2,boom:3,warn:4,zap:5,ring:6,heal:7,hurt:8,shield:9,flee:10,sfx:11,chain:12,slash:13,whip:14,smoke:15,puddle:16};
export const SHOTS=['bolt','ice','shuriken','kunai','sword','wave','beast'];
const PETS=['lobo','urso','falcao'];
const VER=3;
const UA=v=>{const a=v/10000;return a>Math.PI?a-6.2832:a};
const ANG=a=>Math.round(((a%6.2832)+6.2832)%6.2832*10000)%62832;
const EVN=Object.fromEntries(Object.entries(EV).map(([k,v])=>[v,k]));
const ci=c=>Math.max(0,COLORS.indexOf(c));
const P=v=>Math.max(0,Math.min(65535,Math.round(v*10)));
const S16=v=>Math.max(-32768,Math.min(32767,Math.round(v)));
const U8=v=>Math.max(0,Math.min(255,Math.round(v)));
const U16=v=>Math.max(0,Math.min(65535,Math.round(v)));
class W{constructor(n=4096){this.b=new ArrayBuffer(n);this.v=new DataView(this.b);this.o=0}
  need(n){if(this.o+n<=this.b.byteLength)return;let m=this.b.byteLength*2;while(m<this.o+n)m*=2;const nb=new ArrayBuffer(m);new Uint8Array(nb).set(new Uint8Array(this.b));this.b=nb;this.v=new DataView(nb)}
  u8(x){this.need(1);this.v.setUint8(this.o,x);this.o+=1}u16(x){this.need(2);this.v.setUint16(this.o,x,true);this.o+=2}i16(x){this.need(2);this.v.setInt16(this.o,x,true);this.o+=2}
  i8(x){this.need(1);this.v.setInt8(this.o,Math.max(-128,Math.min(127,Math.round(x))));this.o+=1}u32(x){this.need(4);this.v.setUint32(this.o,x>>>0,true);this.o+=4}f32(x){this.need(4);this.v.setFloat32(this.o,x,true);this.o+=4}
  p(x,y){this.u16(P(x));this.u16(P(y))}done(){return this.b.slice(0,this.o)}}
class R{constructor(b){this.v=new DataView(b);this.o=0;this.n=b.byteLength}
  c(k){if(this.o+k>this.n)throw new Error('curto')}
  u8(){this.c(1);const x=this.v.getUint8(this.o);this.o+=1;return x}u16(){this.c(2);const x=this.v.getUint16(this.o,true);this.o+=2;return x}i16(){this.c(2);const x=this.v.getInt16(this.o,true);this.o+=2;return x}
  i8(){this.c(1);const x=this.v.getInt8(this.o);this.o+=1;return x}u32(){this.c(4);const x=this.v.getUint32(this.o,true);this.o+=4;return x}f32(){this.c(4);const x=this.v.getFloat32(this.o,true);this.o+=4;return x}
  p(){return [this.u16()/10,this.u16()/10]}}
export function encodeSnapshot(w,pid,events,view={rx:900,ry:620}){
  const me=w.players.find(p=>p.id===pid)||w.players[0],cx=me.x,cy=me.y,near=(x,y,m=0)=>Math.abs(x-cx)<view.rx+m&&Math.abs(y-cy)<view.ry+m;
  const b=new W();b.u8(VER);b.f32(w.t);b.u8(Math.max(0,MODES.indexOf(w.mode)));b.u16(w.lvl);b.f32(w.xp);b.u16(w.next);b.u32(w.kills);b.u32(goalOf(w));b.u8(U8(w.bossKills||0));
  b.u8(w.players.length);
  for(const p of w.players){b.p(p.x,p.y);b.u16(U16(p.hp));b.u16(U16(p.max));
    b.u8((p.down?1:0)|(p.moving?2:0)|(p.face>0?4:0)|(p.shield?8:0)|(p.inv>0?16:0)|(p.connected?32:0)|(p.buff>0?64:0)|(p.spin>0?128:0));b.u8(U8(p.specialCd*10));b.u16(U16(((p.orbA||0)%6.2832)*1000));b.u8(U8((p.revive||0)*80));b.u8(p.powers.aura||0);b.u8(p.powers.estrelas||0);b.u16(U16((CLASSES[p.cls]||CLASSES.mago).spd*mods(p).spd))}
  const ens=w.enemies.filter(e=>!e.dead&&(ENEMIES[e.type].boss||ENEMIES[e.type].mini||near(e.x,e.y,e.r)));
  b.u16(ens.length);
  for(const e of ens){const T=ENEMIES[e.type];b.u16(e.id&65535);b.u8(TYPES.indexOf(e.type));b.p(e.x,e.y);b.u8(U8(Math.max(0,e.hp)/e.max*255));
    const aim=(T.k==='charge'||T.k==='phased')&&e.st===1,f=(e.flash>0?1:0)|(e.frozen>0?2:0)|(e.elite?4:0)|(e.fuse>0?8:0)|(aim?16:0)|(e.hide?32:0)|(e.ch>0?64:0)|(T.boss?128:0);b.u8(f);
    if(e.elite)b.u8(U8(e.r));if(e.fuse>0)b.u8(U8(e.fuse*100));if(aim){b.i8(e.dx*100);b.i8(e.dy*100)}if(e.ch>0)b.u8(U8(e.ch*100));if(T.boss)b.u8(e.phase||1)}
  const sh=w.shots.filter(s=>!s.dead&&near(s.x,s.y));b.u16(sh.length);for(const s of sh){b.u8(Math.max(0,SHOTS.indexOf(s.kind)));b.p(s.x,s.y);b.i16(S16(s.vx));b.i16(S16(s.vy))}
  const pt=(w.pets||[]).filter(q=>!q.dead&&near(q.x,q.y,60)).slice(0,255);b.u8(pt.length);for(const q of pt){b.u16(q.id&65535);b.u8(Math.max(0,PETS.indexOf(q.kind)));b.p(q.x,q.y);b.u8(q.face<0?1:0)}
  const eb=w.ebullets.filter(s=>!s.dead&&near(s.x,s.y));b.u16(eb.length);for(const s of eb){b.p(s.x,s.y);b.u8(U8(s.r||9));b.u8(ci(s.col))}
  const gm=w.gems.filter(g=>!g.dead&&near(g.x,g.y));b.u16(gm.length);for(const g of gm){b.p(g.x,g.y);b.u8(U8(g.v))}
  const it=w.items.filter(i=>!i.dead&&near(i.x,i.y));b.u8(Math.min(255,it.length));for(const i of it.slice(0,255)){b.p(i.x,i.y);b.u8(i.k==='heart'?0:1)}
  const pidx=id=>Math.max(0,w.players.findIndex(p=>p.id===id));
  const ev=events.filter(e=>EV[e.k]&&(e.x==null||near(e.x,e.y,250))).slice(0,400);
  b.u16(ev.length);
  for(const e of ev){b.u8(EV[e.k]);switch(e.k){
    case 'hit':b.p(e.x,e.y);b.u16(U16(e.n));b.u8(e.col?1:0);break;
    case 'kill':b.p(e.x,e.y);b.u8(TYPES.indexOf(e.type));b.u8(U8(e.r));break;
    case 'boom':b.p(e.x,e.y);b.u16(U16(e.r));b.u8(ci(e.col));b.u8(e.ice?1:0);break;
    case 'warn':b.p(e.x,e.y);b.u16(U16(e.r));b.u8(U8(e.t*50));b.u8(e.meteor?1:0);break;
    case 'zap':case 'shield':case 'flee':b.p(e.x,e.y);break;
    case 'ring':b.p(e.x,e.y);b.u16(U16(e.r));b.u8(ci(e.col));break;
    case 'heal':case 'hurt':b.p(e.x,e.y);b.u16(U16(e.n));b.u8(pidx(e.id));break;
    case 'sfx':b.u8(Math.max(0,SOUNDS.indexOf(e.s)));break;
    case 'chain':{const pts=e.pts.slice(0,20);b.u8(pts.length/2);for(let i=0;i<pts.length;i+=2)b.p(pts[i],pts[i+1]);break}
    case 'slash':b.p(e.x,e.y);b.u16(ANG(e.a));b.u16(U16(e.r));break;
    case 'whip':b.p(e.x,e.y);b.u16(ANG(e.a));b.u16(U16(e.len));break;
    case 'smoke':b.p(e.x,e.y);b.u16(U16(e.r));b.u8(U8(e.t*20));break;
    case 'puddle':b.p(e.x,e.y);b.u16(U16(e.r));b.u8(U8(e.t*20));b.u8(e.c?1:0);break;
  }}
  return b.done();
}
export function decodeSnapshot(buf,ids=[]){
  try{
    if(!(buf instanceof ArrayBuffer)){if(buf&&buf.buffer instanceof ArrayBuffer)buf=buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength);else return null}
    const r=new R(buf);if(r.u8()!==VER)return null;
    const s={t:r.f32(),mode:MODES[r.u8()]||'play',lvl:r.u16(),xp:r.f32(),next:r.u16(),kills:r.u32(),goal:r.u32(),bossKills:r.u8(),players:[],enemies:[],shots:[],pets:[],ebullets:[],gems:[],items:[],events:[]};
    const np=r.u8();for(let i=0;i<np;i++){const [x,y]=r.p(),hp=r.u16(),max=r.u16(),f=r.u8(),sc=r.u8()/10,orbA=r.u16()/1000,rv=r.u8()/80,aura=r.u8(),estrelas=r.u8(),spd=r.u16();
      s.players.push({idx:i,id:ids[i],x,y,hp,max,down:!!(f&1),moving:!!(f&2),face:f&4?1:-1,shield:f&8?1:0,inv:f&16?.1:0,connected:!!(f&32),buff:!!(f&64),spin:!!(f&128),specialCd:sc,orbA,revive:rv,aura,estrelas,spd})}
    const ne=r.u16();for(let i=0;i<ne;i++){const id=r.u16(),type=TYPES[r.u8()],[x,y]=r.p(),hp=r.u8()/255,f=r.u8();if(!type)return null;const T=ENEMIES[type];
      const e={id,type,x,y,hp,max:1,r:T.r,flash:f&1?.1:0,frozen:f&2?.5:0,elite:!!(f&4),fuse:0,st:0,dx:0,dy:0,hide:f&32?1:0,ch:0,phase:1};
      if(f&4)e.r=r.u8();if(f&8)e.fuse=r.u8()/100;if(f&16){e.st=1;e.dx=r.i8()/100;e.dy=r.i8()/100}if(f&64)e.ch=r.u8()/100;if(f&128)e.phase=r.u8();s.enemies.push(e)}
    const ns=r.u16();for(let i=0;i<ns;i++){const kind=SHOTS[r.u8()]||'bolt',[x,y]=r.p();s.shots.push({kind,x,y,vx:r.i16(),vy:r.i16()})}
    const nq=r.u8();for(let i=0;i<nq;i++){const id=r.u16(),kind=PETS[r.u8()]||'lobo',[x,y]=r.p();s.pets.push({id,kind,x,y,face:r.u8()?-1:1})}
    const nb=r.u16();for(let i=0;i<nb;i++){const [x,y]=r.p();s.ebullets.push({x,y,r:r.u8(),col:COLORS[r.u8()]||COLORS[0]})}
    const ng=r.u16();for(let i=0;i<ng;i++){const [x,y]=r.p();s.gems.push({x,y,v:r.u8()})}
    const ni=r.u8();for(let i=0;i<ni;i++){const [x,y]=r.p();s.items.push({x,y,k:r.u8()?'magnet':'heart'})}
    const nv=r.u16();for(let i=0;i<nv;i++){const k=EVN[r.u8()];let e;switch(k){
      case 'hit':{const [x,y]=r.p();e={k,x,y,n:r.u16()};if(r.u8())e.col=1;break}
      case 'kill':{const [x,y]=r.p();e={k,x,y,type:TYPES[r.u8()],r:r.u8()};break}
      case 'boom':{const [x,y]=r.p();e={k,x,y,r:r.u16(),col:COLORS[r.u8()]};if(r.u8())e.ice=1;break}
      case 'warn':{const [x,y]=r.p();e={k,x,y,r:r.u16(),t:r.u8()/50};if(r.u8())e.meteor=1;break}
      case 'zap':case 'shield':case 'flee':{const [x,y]=r.p();e={k,x,y};break}
      case 'ring':{const [x,y]=r.p();e={k,x,y,r:r.u16(),col:COLORS[r.u8()]};break}
      case 'heal':case 'hurt':{const [x,y]=r.p();e={k,x,y,n:r.u16()};e.id=ids[r.u8()];break}
      case 'sfx':e={k,s:SOUNDS[r.u8()]};break;
      case 'chain':{const n=r.u8(),pts=[];for(let j=0;j<n;j++){const [x,y]=r.p();pts.push(x,y)}e={k,pts};break}
      case 'slash':{const [x,y]=r.p();e={k,x,y,a:UA(r.u16()),r:r.u16()};break}
      case 'whip':{const [x,y]=r.p();e={k,x,y,a:UA(r.u16()),len:r.u16()};break}
      case 'smoke':{const [x,y]=r.p();e={k,x,y,r:r.u16(),t:r.u8()/20};break}
      case 'puddle':{const [x,y]=r.p();e={k,x,y,r:r.u16(),t:r.u8()/20,c:r.u8()};break}
      default:return null}
      s.events.push(e)}
    return s;
  }catch(e){return null}
}
