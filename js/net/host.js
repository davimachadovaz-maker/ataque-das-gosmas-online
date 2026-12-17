// Anfitrião: dono da simulação. Recebe entradas, roda o step e manda retratos (20/s) e eventos raros.
import {createWorld,step} from '../sim/world.js';
import {choosePower} from '../sim/levelup.js';
import {cleanCls} from '../data/classes.js';
import {encodeSnapshot} from './protocol.js';
import {MAPS} from '../data/maps.js';
export const MAX_PLAYERS=4,SNAP_DT=.05;
const RARE=new Set(['level','intro','boss','phase','toast','won','lost','picked','revived','down','left']);
const isObj=v=>v&&typeof v==='object'&&!Array.isArray(v);
export function cleanName(n,fb='Amigo'){const s=typeof n==='string'?n.replace(/[\u0000-\u001f\u007f<>]/g,'').trim().slice(0,12):'';return s||fb}
export function cleanLook(l){if(!isObj(l))return null;const o={};let k=0;for(const [a,b] of Object.entries(l)){if(k>=8)break;if(typeof a==='string'&&a.length<=12&&typeof b==='string'&&/^#[0-9a-f]{6}$/i.test(b)){o[a]=b;k++}}return k?o:null}
export function createHost({me='p1',save,unlocked=()=>save.unlocked,onLobby=()=>{},onEvent=()=>{}}){
  const conns=[];let world=null,snapAcc=0,paused=false,nextN=2,map='campina';
  // só mapas que existem e que o anfitrião já liberou
  const can=id=>typeof id==='string'&&MAPS.some(m=>m.id===id)&&(id==='campina'||(Array.isArray(unlocked())&&unlocked().includes(id)));
  if(can(save.map))map=save.map;
  const self={id:me,name:cleanName(save.name,'Anfitrião'),cls:cleanCls(save.cls),look:cleanLook(save.look)};
  const lobby=()=>[{id:self.id,name:self.name,cls:self.cls,host:true},...conns.filter(c=>c.id).map(c=>({id:c.id,name:c.name,cls:c.cls}))];
  const sendAll=msg=>{for(const c of conns)if(c.id)c.t.send('r',msg)};
  const pushLobby=()=>{const l=lobby();sendAll({t:'lobby',players:l,map});onLobby(l,map)};
  function route(evs){
    if(!evs.length)return;
    for(const c of conns){if(!c.id||!c.started)continue;
      const rare=[];for(const e of evs){if(!RARE.has(e.k)){if(c.buf.length<600)c.buf.push(e);continue}
        if(e.k==='level'){const ch=world.choices[c.id]||[],pl=world.players.find(q=>q.id===c.id);rare.push({k:'level',lvl:world.lvl,pending:world.pending,timer:world.levelTimer,t:world.t,choices:ch,lv:ch.map(k=>(pl&&pl.powers[k])||0)})}else rare.push(e)}
      if(rare.length)c.t.send('r',{t:'ev',list:rare})}
    onEvent(evs);
  }
  function onR(c,m){
    if(!isObj(m)||typeof m.t!=='string')return;
    if(m.t==='hello'&&!c.id){
      if(world){c.t.send('r',{t:'busy'});c.t.close();return}
      if(conns.filter(x=>x.id).length>=MAX_PLAYERS-1){c.t.send('r',{t:'full'});c.t.close();return}
      c.id='p'+(nextN++);c.name=cleanName(m.name);c.cls=cleanCls(m.cls);c.look=cleanLook(m.look);
      c.t.send('r',{t:'welcome',id:c.id});pushLobby();return}
    if(m.t==='cls'&&c.id&&!world){c.cls=cleanCls(m.cls);pushLobby();return}
    if(!c.id||!world)return;
    if(m.t==='pick'){const i=m.i;if(!Number.isInteger(i)||i<0||i>2)return;const n=world.events.length;
      if(choosePower(world,c.id,i))route(world.events.slice(n))}
  }
  function onU(c,d){
    if(ArrayBuffer.isView(d))d=d.buffer.slice(d.byteOffset,d.byteOffset+d.byteLength);
    if(!(d instanceof ArrayBuffer)||d.byteLength<4||!c.id)return;
    const v=new Int8Array(d,0,4);if(v[0]!==2)return;
    c.input.mx=Math.max(-1,Math.min(1,v[1]/100));c.input.my=Math.max(-1,Math.min(1,v[2]/100));if(v[3]&1)c.special=true;
  }
  function onClose(c){
    const i=conns.indexOf(c);if(i<0)return;conns.splice(i,1);if(!c.id)return;
    if(world){const p=world.players.find(q=>q.id===c.id);if(p){p.connected=false;p.down=false;
      const n=world.events.length;if(world.mode==='level'&&world.picked[c.id]===false)choosePower(world,c.id,0);
      route([...world.events.slice(n),{k:'left',id:c.id,name:c.name}])}}
    else pushLobby();
  }
  return {
    addConn(t){const c={t,id:null,name:'',cls:'mago',look:null,input:{mx:0,my:0},special:false,buf:[],started:false};conns.push(c);
      t.onData('r',m=>onR(c,m));t.onData('u',d=>onU(c,d));t.onClose(()=>onClose(c));return c},
    lobby,
    get world(){return world},
    get paused(){return paused},
    get map(){return map},
    setMap(id){if(world||!can(id))return false;map=id;pushLobby();return true},
    start(mapId){mapId=mapId!=null&&can(mapId)?mapId:map;
      const defs=[{id:self.id,name:self.name,cls:self.cls,look:self.look},...conns.filter(c=>c.id).map(c=>({id:c.id,name:c.name,cls:c.cls,look:c.look}))];
      world=createWorld({mapId,players:defs});snapAcc=0;
      for(const c of conns)if(c.id){c.started=true;c.t.send('r',{t:'start',map:mapId,players:defs,you:c.id})}
      return world;
    },
    tick(dt,myInput){
      if(!world||paused)return;
      const inputs={[self.id]:myInput||{mx:0,my:0}};
      for(const c of conns)if(c.id){inputs[c.id]={mx:c.input.mx,my:c.input.my,special:c.special};c.special=false}
      step(world,inputs,dt);route(world.events);
      snapAcc+=dt;if(snapAcc>=SNAP_DT){snapAcc=0;for(const c of conns)if(c.id&&c.started){c.t.send('u',encodeSnapshot(world,c.id,c.buf));c.buf.length=0}}
    },
    pick(i){if(!world)return false;const n=world.events.length;const ok=choosePower(world,self.id,i);if(ok)route(world.events.slice(n));return ok},
    backToLobby(){world=null;paused=false;for(const c of conns){c.started=false;c.buf.length=0;c.input.mx=c.input.my=0}pushLobby()},
    setClass(cls){if(world)return false;self.cls=cleanCls(cls);pushLobby();return true},
    setPause(b){paused=!!b;sendAll({t:'pause',on:paused})},
    count(){return 1+conns.filter(c=>c.id).length},
    close(){sendAll({t:'bye'});for(const c of [...conns])c.t.close();conns.length=0},
  };
}
