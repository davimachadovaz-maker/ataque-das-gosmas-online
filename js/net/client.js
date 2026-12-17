// Convidado: manda a entrada, recebe retratos e eventos, mantém o espelho do mundo.
import {mapById} from '../data/maps.js';
import {decodeSnapshot} from './protocol.js';
import {createMirror,applySnapshot,reconcile} from './mirror.js';
import {cleanName} from './host.js';
import {cleanCls} from '../data/classes.js';
const isObj=v=>v&&typeof v==='object'&&!Array.isArray(v);
export function createClient({save,transport:t,onLobby=()=>{},onStart=()=>{},onSnap=()=>{},onEvent=()=>{},onClose=()=>{}}){
  let me=null,mirror=null,ids=[],closed=false,why=null;
  const inBuf=new ArrayBuffer(4),inV=new Int8Array(inBuf);
  const clean=l=>Array.isArray(l)?l.slice(0,4).filter(isObj).map(p=>({id:String(p.id).slice(0,4),name:cleanName(p.name),cls:cleanCls(p.cls),host:!!p.host,look:p.look||null})):[];
  t.onData('r',m=>{
    if(!isObj(m))return;
    switch(m.t){
      case 'welcome':me=String(m.id);break;
      case 'lobby':mirror=null;onLobby(clean(m.players),mapById(m.map).id);break;
      case 'start':{const defs=clean(m.players);ids=defs.map(p=>p.id);me=String(m.you);mirror=createMirror(mapById(m.map),defs);onStart(mirror,me);break}
      case 'ev':if(Array.isArray(m.list))onEvent(m.list.filter(isObj).slice(0,50));break;
      case 'pause':onEvent([{k:'pause',on:!!m.on}]);break;
      case 'full':case 'busy':case 'bye':why=m.t;break;
    }
  });
  t.onData('u',d=>{
    if(!mirror)return;const s=decodeSnapshot(d,ids);if(!s)return;
    applySnapshot(mirror,s,me);const sp=s.players.find(p=>ids[p.idx]===me);if(sp)reconcile(mirror,me,sp.x,sp.y);
    onSnap(s);
  });
  t.onClose(()=>{if(closed)return;closed=true;onClose(why||'lost')});
  t.send('r',{t:'hello',v:1,name:cleanName(save.name),cls:save.cls,look:save.look||null});
  return {
    get me(){return me},get mirror(){return mirror},
    sendInput(inp){if(closed)return;inV[0]=2;inV[1]=Math.round(Math.max(-1,Math.min(1,+inp.mx||0))*100);inV[2]=Math.round(Math.max(-1,Math.min(1,+inp.my||0))*100);inV[3]=inp.special?1:0;t.send('u',inBuf)},
    pick(i){if(!closed)t.send('r',{t:'pick',i})},
    setClass(cls){if(!closed&&!mirror)t.send('r',{t:'cls',cls:cleanCls(cls)})},
    close(){if(closed)return;closed=true;t.close()},
  };
}
