// Ligação real entre navegadores (PeerJS/WebRTC). Só carrega quando alguém cria ou entra numa sala.
import {makeCode,peerId} from './codes.js';
const CDN='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';
const SRI='sha384-x0YgkOr/3UOZP2CRDxGW9e0Q+2Qjyr3uJrm4xU32Y7ZCNAo7Cc7bjhrZMi/dwczu';
const OPTS={debug:0,config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'},{urls:'stun:global.stun.twilio.com:3478'}]}};
const MSG={
  'peer-unavailable':'Sala não encontrada. Confira o código e se o anfitrião ainda está com a sala aberta.',
  network:'Não deu para falar com o servidor das salas. Confira a internet e tente de novo.',
  'server-error':'O servidor das salas não respondeu. Tente de novo em alguns segundos.',
  'socket-error':'O servidor das salas não respondeu. Tente de novo em alguns segundos.',
  'socket-closed':'A ligação com o servidor das salas caiu. Tente de novo.',
  'browser-incompatible':'Este navegador não consegue jogar online. Use Chrome, Edge ou Firefox atualizados.',
  'webrtc':'A conexão direta falhou. Às vezes o Wi-Fi da escola ou do trabalho bloqueia. Tente outra rede.',
};
export const errText=e=>MSG[e&&e.type]||(e&&e.message)||'Algo deu errado na conexão. Tente de novo.';
let loading=null;
export function loadPeer(){
  if(window.Peer)return Promise.resolve(window.Peer);
  if(!loading)loading=new Promise((res,rej)=>{const s=document.createElement('script');s.src=CDN;s.integrity=SRI;s.crossOrigin='anonymous';
    s.onload=()=>window.Peer?res(window.Peer):rej(new Error('Não deu para carregar a parte online.'));
    s.onerror=()=>{loading=null;s.remove();rej(new Error('Não deu para carregar a parte online. Confira a internet.'))};document.head.append(s)});
  return loading;
}
// Junta os dois canais (r: confiável/JSON, u: rápido/binário) num transporte só, com batimento.
function makeTransport(r,u){
  const h={r:[],u:[]},closers=[];let closed=false,lastIn=performance.now();
  const fire=()=>{if(closed)return;closed=true;clearInterval(beat);try{r.close()}catch{}try{u.close()}catch{}for(const f of closers)f()};
  r.on('data',d=>{lastIn=performance.now();if(d&&d.t==='ping')return;for(const f of h.r)f(d)});
  u.on('data',d=>{lastIn=performance.now();for(const f of h.u)f(d)});
  for(const c of [r,u]){c.on('close',fire);c.on('error',fire);c.on('iceStateChanged',s=>{if(s==='failed'||s==='closed')fire()})}
  const beat=setInterval(()=>{if(performance.now()-lastIn>10000){fire();return}try{r.send({t:'ping'})}catch{}},2000);
  return {onOpen(fn){fn()},onData(ch,fn){h[ch].push(fn)},onClose(fn){closers.push(fn)},
    send(ch,d){if(closed)return;const c=ch==='r'?r:u;if(!c.open)return;try{c.send(d)}catch{}},close:fire};
}
const whenOpen=c=>new Promise((res,rej)=>{if(c.open)return res();c.on('open',res);c.on('error',rej)});
function newPeer(id){return new Promise((res,rej)=>{const p=new window.Peer(id,OPTS);p.on('open',()=>res(p));p.on('error',e=>{p.destroy();rej(e)})})}
// Cria a sala. onConn(transport) é chamado a cada amigo que termina de entrar.
export async function hostPeer(onConn){
  await loadPeer();let peer=null,code=null;
  for(let i=0;i<4&&!peer;i++){code=makeCode();try{peer=await newPeer(peerId(code))}catch(e){if(e.type!=='unavailable-id')throw new Error(errText(e))}}
  if(!peer)throw new Error('Não deu para criar a sala. Tente de novo.');
  const half=new Map();
  peer.on('connection',c=>{
    const k=c.peer,g=half.get(k)||{};g[c.label]=c;half.set(k,g);
    if(g.r&&g.u){half.delete(k);Promise.all([whenOpen(g.r),whenOpen(g.u)]).then(()=>onConn(makeTransport(g.r,g.u))).catch(()=>{try{g.r.close();g.u.close()}catch{}})}
    setTimeout(()=>{const q=half.get(k);if(q){half.delete(k);for(const x of Object.values(q))try{x.close()}catch{}}},15000);
  });
  peer.on('disconnected',()=>{try{peer.reconnect()}catch{}});
  return {peer,code};
}
// Entra numa sala pelo código. Resolve com {peer, transport}.
export async function joinPeer(code){
  await loadPeer();
  let peer;try{peer=await newPeer()}catch(e){throw new Error(errText(e))}
  const target=peerId(code);
  try{
    const t=await new Promise((res,rej)=>{
      const timer=setTimeout(()=>rej({message:'A conexão não completou. Confira o código ou tente outra rede (Wi-Fi de escola às vezes bloqueia).'}),12000);
      peer.on('error',e=>{clearTimeout(timer);rej(e)});
      const r=peer.connect(target,{label:'r',reliable:true,serialization:'json'}),u=peer.connect(target,{label:'u',reliable:false,serialization:'raw'});
      Promise.all([whenOpen(r),whenOpen(u)]).then(()=>{clearTimeout(timer);res(makeTransport(r,u))},e=>{clearTimeout(timer);rej(e)});
    });
    return {peer,transport:t};
  }catch(e){peer.destroy();throw new Error(errText(e))}
}
