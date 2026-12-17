import {createWorld,step} from './sim/world.js';
import {spawnEnemy} from './sim/spawn.js';
import {choosePower} from './sim/levelup.js';
import {POWERS,POTION} from './data/powers.js';
import {ENEMIES,INTRO,PHASE} from './data/enemies.js';
import {MAPS,mapById} from './data/maps.js';
import {CLASSES,CLASS_IDS,cleanCls} from './data/classes.js';
import {goalOf} from './sim/spawn.js';
import {buildSprites,buildPlayerSprite,buildDigits,INK} from './render/sprites.js';
import {createGround} from './render/ground.js';
import {createFx} from './render/fx.js';
import {drawWorld} from './render/draw.js';
import {createHud} from './render/hud.js';
import {createInput} from './input.js';
import {loadSave,writeSave,recordRun} from './save.js';
import {initAudio,setMuted,sfx} from './audio.js';
import {advance,STEP} from './loop.js';
import {clamp,fmtTime,pick} from './core/math.js';
import {ICON,SND_ON,SND_OFF} from './ui/icons.js';
import {createHost,cleanName} from './net/host.js';
import {createClient} from './net/client.js';
import {predict} from './net/mirror.js';
import {normCode} from './net/codes.js';

const $=id=>document.getElementById(id);
const cv=$('cv'),cx=cv.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let W=0,H=0,DPR=1,Z=1,RES=1,save=loadSave();save.cls=cleanCls(save.cls);let lobbyMap='campina';let bank=buildSprites(),ground=null,fx=createFx(),hud=createHud(),input=createInput(cv,$('bSpecial'));
let world=null,mode='menu',me='p1',acc=0,last=performance.now(),lvlAt=0,sprites={},overTimer=0;
// net: null (sozinho) | {kind:'host',sess,peer,code} | {kind:'guest',cl,peer,code}
let net=null,lastSnapAt=0,specialHold=0,levelInfo=null,myPowers={},picked=false;
const cam={x:2400,y:2400};
document.fonts&&document.fonts.ready.then(()=>{bank.digits=buildDigits()});
setMuted(save.muted);

const OVERLAY={menu:'menu',lobby:'lobby',join:'join',level:'lvlup',pause:'pause',over:'over'};
function setMode(m){mode=m;document.body.dataset.mode=m;for(const id of ['menu','lobby','join','lvlup','pause','over'])$(id).hidden=OVERLAY[m]!==id;if(m!=='play'&&m!=='level')$('downMsg').hidden=true}
function sndIcon(){$('bSound').innerHTML=save.muted?SND_OFF:SND_ON;$('bSound').setAttribute('aria-label',save.muted?'Ligar som':'Desligar som');$('mSound').textContent=save.muted?'Som desligado':'Som ligado'}
function toast(t,sub){const e=$('toast');e.textContent=t;if(sub){const s=document.createElement('small');s.textContent=sub;e.append(s)}e.classList.remove('show');void e.offsetWidth;e.classList.add('show')}
function ensureGround(){const r=Z*DPR>1.3?1.5:1;if(!ground||r!==RES||ground.map!==world.map){RES=r;ground=createGround(world.map,r);ground.map=world.map}}
function adopt(w){
  world=w;sprites={};for(const p of w.players)sprites[p.id]=buildPlayerSprite(p.cls,p.look);
  ensureGround();fx=createFx();acc=0;picked=false;levelInfo=null;
  const mp=w.players.find(p=>p.id===me)||w.players[0];myPowers={[CLASSES[mp.cls].auto]:1};
  $('spIcon').innerHTML=ICON[CLASSES[mp.cls].special.id];
}
function newWorld(demo){
  const w=createWorld({mapId:stressMap||save.map||'campina',players:[{id:'p1',name:save.name||'Mago',cls:save.cls||'mago',look:save.look}]});
  w.demo=demo;if(demo){w.noSpawn=true;w.players[0].inv=1e9}
  me='p1';adopt(w);return w;
}
function bestLine(){const M=mapById(save.map),m=save.maps[M.id];$('mBest').textContent=m?`Seu recorde em ${M.n}: nível ${m.bestLvl}, ${fmtTime(m.bestTime)} de pé${m.clears?`, venceu ${m.clears}×`:''}.`:`Ainda sem recorde em ${M.n}. Bora estrear?`}
let roomSeq=0;
function toMenu(msg){
  roomSeq++;leaveNet();$('bResume').hidden=false;$('bRestart').hidden=false;$('bQuit').textContent='Menu';$('pMsg').textContent='Os monstros estão congelados esperando você.';newWorld(true);demoFill();renderClsPick($('mCls'),save.cls,pickClass);renderMapPick($('mMap'),save.map,pickMap);
  bestLine();setMode('menu');$('bPlay').focus();if(typeof msg==='string')toast(msg);
}
function start(){initAudio();if(net&&net.kind==='host')return hostToLobby();newWorld(false);setMode('play');last=performance.now()}
function togglePause(){
  if(net){if(net.kind!=='host')return;const on=!net.sess.paused;net.sess.setPause(on);showPause(on);return}
  if(mode==='play'){setMode('pause');input.reset();$('bResume').focus()}else if(mode==='pause'){setMode('play');last=performance.now()}
}
function showPause(on){
  const host=net&&net.kind==='host',guest=net&&net.kind==='guest';
  $('pMsg').textContent=guest?'O anfitrião pausou o jogo. Espere ele continuar.':net?'O jogo está pausado para todo mundo.':'Os monstros estão congelados esperando você.';
  $('bResume').hidden=guest;$('bRestart').hidden=!!net;$('bQuit').textContent=net?'Sair da sala':'Menu';
  if(on){if(mode==='play'||mode==='level'){pausedFrom=mode;setMode('pause');input.reset();if(!guest)$('bResume').focus()}}
  else if(mode==='pause'){setMode(pausedFrom==='level'&&world.mode==='level'?'level':'play');last=performance.now()}
}
let pausedFrom='play';

// ---------- escolha de classe ----------
const CLS_TIP={mago:'magia de longe',espadachim:'forte de perto',ninja:'rápido',domador:'luta com bichos'};
function renderClsPick(el,current,onPick){
  el.textContent='';
  for(const id of CLASS_IDS){const b=document.createElement('button'),ic=document.createElement('span'),n=document.createElement('b'),s=document.createElement('small');
    b.type='button';b.setAttribute('aria-pressed',String(id===current));ic.innerHTML=ICON[CLASSES[id].auto]||'';n.textContent=CLASSES[id].n;s.textContent=CLS_TIP[id];b.append(ic,n,s);
    b.addEventListener('click',()=>onPick(id));el.append(b)}
}
function pickClass(id){
  id=cleanCls(id);if(id!==save.cls){if(Object.values(CLASSES).some(c=>c.n===save.name)){save.name=CLASSES[id].n;$('mName').value=save.name}save.cls=id;writeSave(save)}
  if(net&&mode==='lobby'){if(net.kind==='host')net.sess.setClass(id);else net.cl.setClass(id)}
  renderClsPick($('mCls'),save.cls,pickClass);renderClsPick($('lCls'),save.cls,pickClass);
  if(mode==='menu'){newWorld(true);demoFill()}
}
// monstros comuns do mapa (para a tela do menu e o teste de estresse)
const poolOf=w=>w.map.pool.map(q=>q[0]);
function demoFill(){const P=poolOf(world);for(let i=0;i<10;i++)spawnEnemy(world,pick(P))}

// ---------- escolha de mapa ----------
function renderMapPick(el,current,onPick,readOnly=false){
  el.textContent='';el.classList.toggle('ro',readOnly);
  MAPS.forEach((m,i)=>{const open=save.unlocked.includes(m.id),b=document.createElement('button'),sw=document.createElement('i'),n=document.createElement('b'),s=document.createElement('small');
    b.type='button';b.setAttribute('aria-pressed',String(m.id===current));sw.style.background=m.ground.base;n.textContent=(i+1)+'. '+m.n.split(' ')[0];
    s.textContent=readOnly?(m.id===current?'escolhido':''):open?(save.maps[m.id]&&save.maps[m.id].clears?'vencido':'liberado'):'trancado';
    b.title=m.n+(open||readOnly?'':' — vença o mapa anterior para liberar');b.setAttribute('aria-label',b.title);
    if(readOnly)b.disabled=m.id!==current;else if(!open)b.disabled=true;else b.addEventListener('click',()=>onPick(m.id));
    b.append(sw,n,s);el.append(b)});
}
function pickMap(id){
  if(!save.unlocked.includes(id))return;
  if(net&&mode==='lobby'){if(net.kind!=='host'||!net.sess.setMap(id))return}
  if(id!==save.map){save.map=id;writeSave(save)}
  renderMapPick($('mMap'),save.map,pickMap);
  if(mode==='menu'){newWorld(true);demoFill();bestLine()}
}

// ---------- subir de nível ----------
function openLevelUI(ch,lvls,lvl,pending){
  lvlAt=performance.now();input.reset();picked=false;
  $('lvTitle').textContent='Nível '+lvl+'!';levelSub(pending);$('lvWait').hidden=true;
  $('cards').innerHTML=ch.map((k,i)=>{const pot=k==='pocao',u=pot?POTION:POWERS[k];if(!u)return '';const L=pot?0:Math.max(0,Math.min(9,lvls[i]|0)),desc=typeof u.d==='string'?u.d:u.d[L+1],tag=pot?'Cura':L?'Nível '+(L+1):'Novo!',cls=pot||L?'':u.cls?'new':'new gen';
    return `<button class="pick" data-i="${i}"><span class="ico">${ICON[pot?'pocao':k]||''}</span><span class="tx"><b>${u.n}</b><em class="${cls}">${tag}</em><span class="d">${desc}</span></span><kbd>${i+1}</kbd></button>`}).join('');
  if(mode!=='pause')setMode('level');sfx('lvl');
}
function levelSub(pending){
  let s=pending>1?`Escolha um poder (mais ${pending-1} depois)`:'Escolha um poder';
  if(net&&levelInfo){const left=Math.max(0,Math.ceil(levelInfo.timer-(performance.now()-levelInfo.at)/1000));s+=` · ${left} s`}
  $('lvSub').textContent=s;
}
function openLevelLocal(){const p=world.players.find(q=>q.id===me),ch=world.choices[me]||[];openLevelUI(ch,ch.map(k=>p.powers[k]||0),world.lvl,world.pending)}
function choose(i){
  if(mode!=='level'||picked||performance.now()-lvlAt<350)return;
  if(!net){if(!choosePower(world,me,i))return;const id=(world.events.find(e=>e.k==='picked'&&e.id===me)||{}).power;if(id)myPowers[id]=(myPowers[id]||0)+1;world.events.length=0;
    if(world.mode==='level')openLevelLocal();else{setMode('play');last=performance.now()}return}
  if(net.kind==='host'){if(!net.sess.pick(i))return}else net.cl.pick(i);
  picked=true;for(const b of $('cards').querySelectorAll('.pick'))b.disabled=true;$('lvWait').hidden=false;
}

function gameOver(won){
  const M=world.map,mid=M.id,prev=save.maps[mid],sec=Math.floor(world.t),boss=ENEMIES[M.boss[1]].n,idx=MAPS.indexOf(mapById(mid)),nx=MAPS[idx+1];
  const rec=!prev||world.lvl>prev.bestLvl||(won&&!prev.clears),wasOpen=nx&&save.unlocked.includes(nx.id);
  save=recordRun(save,mid,{lvl:world.lvl,time:sec,won});if(won&&nx&&!net)save.map=nx.id;writeSave(save);
  const team=net&&world.players.length>1;
  $('oTitle').textContent=won?'Vitória!':rec?'Novo recorde no mapa!':'Fim de jogo!';
  $('oTime').textContent=fmtTime(sec);$('oKills').textContent=world.kills;$('oLvl').textContent=world.lvl;$('oBest').textContent='Nv '+save.maps[mid].bestLvl;
  const g=world.goal||goalOf(world),left=Math.max(0,g-world.kills);
  const after=!nx?(team?' Vocês zeraram o jogo! Que time!':' Você zerou o jogo!'):wasOpen?'':` ${nx.n} foi liberado!`;
  $('oMsg').textContent=won?(team?`Vocês bateram a meta, derrotaram o ${boss} e venceram ${M.n} juntos!`:`Você bateu a meta, derrotou o ${boss} e venceu ${M.n}!`)+after:
    world.kills>=g*.7?(left?`Chegaram ao ${boss}! Faltavam ${left} monstros para a meta.`:`Bateram a meta! Agora é só derrotar o ${boss}.`):`Faltaram ${left} monstros para a meta de ${g}. O ${boss} aparece com 70%.`;
  const ul=$('oPow');ul.textContent='';for(const k of Object.keys(POWERS)){if(!myPowers[k])continue;const li=document.createElement('li');li.textContent=POWERS[k].n+' '+myPowers[k];ul.append(li)}
  const guest=net&&net.kind==='guest';
  $('bAgain').textContent=net?'Voltar para a sala':'Jogar de novo';$('bAgain').hidden=guest;$('bMenu').textContent=net?'Sair da sala':'Menu';
  if(guest)$('oMsg').textContent+=' Espere o anfitrião voltar para a sala.';
  if(net&&net.kind==='host')ticker.postMessage(0);
  sfx(won?'win':'over');overTimer=.9;setMode('overWait');
}

const nameOf=id=>{const p=world&&world.players.find(q=>q.id===id);return p?p.name:'Alguém'};
function handle(evs){
  const live=!world.demo;
  for(const e of evs){switch(e.k){
    case 'level':
      if(stress&&!net&&live){while(world.mode==='level')choosePower(world,me,0);break}
      if(!live)break;
      if(net&&net.kind==='guest'){levelInfo={at:performance.now(),timer:+e.timer||12,t:+e.t||0};openLevelUI(Array.isArray(e.choices)?e.choices.slice(0,3):[],Array.isArray(e.lv)?e.lv:[],e.lvl|0,e.pending|0)}
      else{if(net)levelInfo={at:performance.now(),timer:world.levelTimer,t:world.t};openLevelLocal()}
      break;
    case 'picked':if(e.id===me&&POWERS[e.power])myPowers[e.power]=(myPowers[e.power]||0)+1;if(e.id===me&&mode==='level'&&!picked){picked=true;$('lvWait').hidden=false;for(const b of $('cards').querySelectorAll('.pick'))b.disabled=true}break;
    case 'intro':{const T=ENEMIES[e.type];if(live&&T&&INTRO[e.type]&&!T.boss&&!T.mini)toast(...INTRO[e.type]);break}
    case 'boss':if(live&&ENEMIES[e.type]){toast(...(INTRO[e.type]||[ENEMIES[e.type].n]));sfx('boss')}break;
    case 'phase':if(live){const t=(Object.hasOwn(PHASE,e.type)&&PHASE[e.type][e.n])||[(ENEMIES[e.type]||{n:'O chefão'}).n+' ficou mais forte!'];toast(...t);sfx('boss')}break;
    case 'toast':if(live){toast(String(e.t||''),e.sub?String(e.sub):undefined);sfx('gold')}break;
    case 'down':if(net&&live){if(e.id===me)toast('Você caiu!','Um amigo pode te reviver ficando do seu lado.');else toast(nameOf(e.id)+' caiu!','Fique do lado dele por 3 segundos para reviver.')}break;
    case 'revived':if(net&&live)toast((e.id===me?'Você':nameOf(e.id))+' voltou!');break;
    case 'left':if(net&&live)toast(cleanName(e.name,'Alguém')+' saiu da sala');break;
    case 'pause':showPause(!!e.on);break;
    case 'kill':sfx('pop');break;
    case 'hit':sfx('hit');break;
    case 'gem':sfx('gem');break;
    case 'hurt':sfx('hurt');break;
    case 'boom':sfx('boom');break;
    case 'shield':sfx('shield');break;
    case 'sfx':sfx(e.s);break;
    case 'won':if(live)gameOver(true);break;
    case 'lost':if(live)gameOver(false);break;
  }}
  fx.consume(evs,world,me);
}
function demoInput(){const p=world.players[0],a=world.t*.4,tx=2400+Math.cos(a)*120,ty=2400+Math.sin(a*2)*60;let mx=tx-p.x,my=ty-p.y;const l=Math.hypot(mx,my);if(l<3)return {mx:0,my:0};return {mx:mx/l*.45,my:my/l*.45}}

// ---------- salas (jogar com amigos) ----------
const ticker=new Worker(new URL('./net/ticker-worker.js',import.meta.url));
let hostAcc=0,hostLast=0;
ticker.onmessage=()=>{
  if(!net||net.kind!=='host'||!net.sess.world)return;
  const now=performance.now(),dt=(now-hostLast)/1000;hostLast=now;
  if(net.sess.paused||(world.mode!=='play'&&world.mode!=='level'))return;
  const t0=performance.now(),r=advance(hostAcc,dt);hostAcc=r.acc;
  for(let i=0;i<r.steps;i++)net.sess.tick(STEP,mode==='play'?input.read():{mx:0,my:0});
  perf.alpha=r.alpha;perf.simMs=performance.now()-t0;
};
let peerMod=null;const loadNet=()=>peerMod||(peerMod=import('./net/peer.js'));
function leaveNet(){
  if(!net)return;const n=net;net=null;ticker.postMessage(0);
  try{n.kind==='host'?n.sess.close():n.cl.close()}catch{}
  setTimeout(()=>{try{n.peer&&n.peer.destroy()}catch{}},300);
}
const roomLink=code=>location.origin+location.pathname+'?sala='+code;
function renderLobby(list,map){
  const ul=$('lList');ul.textContent='';
  for(const p of list){const li=document.createElement('li'),b=document.createElement('span'),s=document.createElement('small'),cl=document.createElement('span');b.textContent=p.name;s.textContent=(p.host?'anfitrião':'')+(p.id===me?(p.host?' · ':'')+'você':'');cl.className='cl';cl.textContent=CLASSES[cleanCls(p.cls)].n;li.append(b,s,cl);ul.append(li)}
  renderClsPick($('lCls'),save.cls,pickClass);
  const host=net&&net.kind==='host';
  if(map)lobbyMap=map;renderMapPick($('lMap'),lobbyMap,pickMap,!host);$('lMapL').textContent=host?'Mapa (você escolhe)':'Mapa (o anfitrião escolhe)';
  if(mode==='lobby'&&world&&world.demo&&world.map.id!==lobbyMap){const keepMe=me,old=save.map;save.map=lobbyMap;newWorld(true);demoFill();save.map=old;me=keepMe}
  $('lStart').hidden=!host;$('lStart').textContent=list.length>1?`Começar com ${list.length} jogadores`:'Começar (sozinho por enquanto)';
  if(!host){$('lMsg').className='msg ok';$('lMsg').textContent='Esperando o anfitrião começar…'}
  else{$('lMsg').className='msg ok';$('lMsg').textContent=list.length>1?'':'Esperando os amigos entrarem…'}
}
function showLobby(code){$('lCode').textContent=code||'· · · · ·';$('lCopy').disabled=!code;setMode('lobby')}
async function createRoom(){
  const my=++roomSeq;initAudio();saveName();me='p1';showLobby(null);$('lStart').hidden=true;$('lList').textContent='';$('lMsg').className='msg ok';$('lMsg').textContent='Criando a sala…';
  try{
    const {hostPeer}=await loadNet();
    const sess=createHost({me:'p1',save,unlocked:()=>save.unlocked,onLobby:renderLobby,onEvent:evs=>{if(world)handle(evs)}});
    const {peer,code}=await hostPeer(t=>{if(net&&net.sess===sess)sess.addConn(t);else t.close()});
    if(my!==roomSeq||mode!=='lobby'){peer.destroy();return}
    net={kind:'host',sess,peer,code};showLobby(code);renderLobby(sess.lobby(),sess.map);
    peer.on('error',e=>{if(e.type==='network'||e.type==='server-error')toast('A ligação com o servidor das salas falhou','Quem já entrou continua jogando.')});
  }catch(e){if(my!==roomSeq)return;$('lMsg').className='msg';$('lMsg').textContent=e.message||String(e);$('lStart').hidden=true}
}
function hostBegin(){
  if(!net||net.kind!=='host')return;initAudio();
  const w=net.sess.start();me='p1';adopt(w);setMode('play');
  hostAcc=0;hostLast=performance.now();ticker.postMessage(16);last=performance.now();
}
function hostToLobby(){if(!net||net.kind!=='host')return;ticker.postMessage(0);net.sess.backToLobby();showLobby(net.code);renderLobby(net.sess.lobby(),net.sess.map);toMenuWorldBehind()}
function toMenuWorldBehind(){const keep=net,keepMe=me;net=null;newWorld(true);net=keep;me=keepMe}
function openJoin(code){initAudio();saveName();$('jCode').value=code||'';$('jMsg').className='msg';$('jMsg').textContent='';$('jGo').disabled=false;setMode('join');$(code?'jGo':'jCode').focus()}
async function joinRoom(){
  const code=normCode($('jCode').value);
  if(!code){$('jMsg').className='msg';$('jMsg').textContent='O código tem 5 letras (sem I e sem O). Confira e tente de novo.';return}
  const my=++roomSeq;$('jGo').disabled=true;$('jMsg').className='msg ok';$('jMsg').textContent='Entrando na sala '+code+'…';
  try{
    const {joinPeer}=await loadNet();const {peer,transport}=await joinPeer(code);
    if(my!==roomSeq||mode!=='join'){transport.close();peer.destroy();return}
    const cl=createClient({save,transport,
      onLobby:(l,map)=>{if(!net||net.cl!==cl)return;me=cl.me||me;if(net.started){net.started=false;toMenuWorldBehind()}if(mode!=='lobby')showLobby(code);renderLobby(l,map)},
      onStart:(m,you)=>{me=you;net.started=true;adopt(m);setMode('play');lastSnapAt=performance.now();last=performance.now()},
      onSnap:s=>{lastSnapAt=performance.now();if(world&&world===cl.mirror)handle(s.events)},
      onEvent:l=>{if(world)handle(l)},
      onClose:why=>{if(!net||net.cl!==cl)return;const msg=why==='full'?'A sala está cheia (máximo 4 jogadores).':why==='busy'?'A partida dessa sala já começou. Espere acabar e entre de novo.':'O anfitrião saiu da sala.';
        if(mode==='join'){$('jMsg').className='msg';$('jMsg').textContent=msg;$('jGo').disabled=false;leaveNet()}else toMenu(msg)}});
    net={kind:'guest',cl,peer,code,started:false};
    if(mode==='join')showLobby(code);
  }catch(e){if(my!==roomSeq)return;$('jMsg').className='msg';$('jMsg').textContent=e.message||String(e);$('jGo').disabled=false}
}
function saveName(){const v=cleanName($('mName').value,save.name||'Mago');if(v!==save.name){save.name=v;writeSave(save)}$('mName').value=v}
async function copyLink(){
  if(!net)return;const link=roomLink(net.code);
  try{await navigator.clipboard.writeText(link);$('lMsg').className='msg ok';$('lMsg').textContent='Link copiado! Cole na conversa com seus amigos.'}
  catch{$('lMsg').className='msg ok';$('lMsg').textContent=link}
}

// ---------- quadro ----------
const perf={on:false,step:0,draw:0,fps:60,acc:0,frames:0,t0:performance.now(),simMs:0};
function frame(now){
  const dt=(now-last)/1000;last=now;
  if(W>0&&world){
    const t0=performance.now();let alpha=1;
    if(world.demo?(mode==='menu'||mode==='lobby'||mode==='join'):(!net&&mode==='play')){
      const r=advance(acc,dt);acc=r.acc;
      for(let i=0;i<r.steps;i++){
        if(world.demo){if(world.enemies.length<14)spawnEnemy(world,pick(poolOf(world)));for(const e of world.enemies)e.spd=Math.min(e.spd,50);if(world.mode==='level'){choosePower(world,'p1',0)}}
        const inp=world.demo?demoInput():input.read();
        step(world,{[me]:inp},STEP);handle(world.events);
        if(!world.demo&&mode!=='play')break;
      }
      if(stress)stressTick();
      alpha=r.alpha;
    }else if(net&&net.kind==='host'&&world===net.sess.world){alpha=perf.alpha??1;
      if(mode==='level'&&world.mode==='play'){setMode('play')}
      if(mode==='level'&&levelInfo){levelInfo.timer=world.levelTimer;levelInfo.at=now;levelSub(world.pending)}}
    else if(net&&net.kind==='guest'&&world===net.cl.mirror){
      if(mode==='play'||mode==='level'||mode==='pause'){
        const r=advance(acc,dt);acc=r.acc;
        for(let i=0;i<r.steps;i++){const inp=mode==='play'?input.read():{mx:0,my:0};if(inp.special)specialHold=4;net.cl.sendInput({mx:inp.mx,my:inp.my,special:specialHold>0});if(specialHold>0)specialHold--;if(world.mode==='play')predict(world,me,inp,STEP)}
      }
      alpha=clamp((now-lastSnapAt)/50,0,1);
      if(mode==='level'&&levelInfo){if(world.mode==='play'&&world.t>levelInfo.t+.01)setMode('play');else levelSub(0)}
    }
    if(mode==='overWait'){overTimer-=dt;if(overTimer<=0){setMode('over');($('bAgain').hidden?$('bMenu'):$('bAgain')).focus()}}
    if(net&&(mode==='play'||mode==='level')){const mp=world.players.find(p=>p.id===me);$('downMsg').hidden=!(mp&&mp.down)}
    const t1=performance.now();
    fx.update(Math.min(dt,.05));draw(alpha);
    const t2=performance.now();
    perf.step=perf.step*.95+((net&&net.kind==='host'?perf.simMs:t1-t0))*.05;perf.draw=perf.draw*.95+(t2-t1)*.05;perf.frames++;
    if(now-perf.t0>1000){perf.fps=perf.frames*1000/(now-perf.t0);perf.frames=0;perf.t0=now;window.__perf={fps:Math.round(perf.fps),stepMs:+perf.step.toFixed(2),drawMs:+perf.draw.toFixed(2),enemies:world.enemies.length,parts:fx.counts().parts,net:net?net.kind:'solo'};if(perf.on)$('perf').textContent=`FPS ${window.__perf.fps}\nsimulação ${window.__perf.stepMs} ms\ndesenho ${window.__perf.drawMs} ms\nmonstros ${window.__perf.enemies}\npartículas ${window.__perf.parts}`}
  }
  requestAnimationFrame(frame);
}
function draw(alpha){
  const p=world.players.find(q=>q.id===me)||world.players[0];
  let tx=p.px+(p.x-p.px)*alpha,ty=p.py+(p.y-p.py)*alpha-30;
  const menuish=mode==='menu'||mode==='lobby'||mode==='join';
  if(menuish){if(W>=820)tx-=W/Z*.2;else ty+=H/Z*.33}
  cam.x=tx;cam.y=ty;
  cx.setTransform(1,0,0,1,0,0);cx.fillStyle=world.map.ground.edge;cx.fillRect(0,0,cv.width,cv.height);
  drawWorld(cx,world,{x:cam.x,y:cam.y,z:Z,W,H,dpr:DPR,time:world.t},alpha,bank,ground,fx,sprites,me);
  if(!menuish){
    hud.update(world,me);
    const g=world.enemies.find(e=>!e.dead&&ENEMIES[e.type].k==='gold');
    if(g){const gx=(g.x-cam.x)*Z+W/2,gy=(g.y-cam.y)*Z+H/2,m=34,tp=96;
      if(gx<m||gx>W-m||gy<tp||gy>H-m){const ax=clamp(gx,m,W-m),ay=clamp(gy,tp,H-m),a=Math.atan2(gy-H/2,gx-W/2),s=reduce?1:1+Math.sin(world.t*8)*.12;
        cx.save();cx.translate(ax,ay);cx.rotate(a);cx.scale(s,s);cx.beginPath();cx.moveTo(20,0);cx.lineTo(-10,-14);cx.lineTo(-3,0);cx.lineTo(-10,14);cx.closePath();cx.fillStyle='#ffd23f';cx.fill();cx.lineWidth=3;cx.lineJoin='round';cx.strokeStyle=INK;cx.stroke();cx.restore()}}
    const j=input.joy;if(j.on&&mode==='play'){const dx=j.x-j.ox,dy=j.y-j.oy,l=Math.hypot(dx,dy),m=Math.min(l,46)/(l||1);
      cx.fillStyle='rgba(255,255,255,.18)';cx.beginPath();cx.arc(j.ox,j.oy,48,0,7);cx.fill();cx.strokeStyle='rgba(27,31,59,.5)';cx.lineWidth=3;cx.stroke();
      cx.fillStyle='rgba(255,255,255,.75)';cx.beginPath();cx.arc(j.ox+dx*m,j.oy+dy*m,22,0,7);cx.fill();cx.stroke()}
  }
}
function resize(){const r=$('stage').getBoundingClientRect();W=r.width;H=r.height;DPR=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);Z=clamp(Math.min(W,H)/620,.6,1.15);if(world)ensureGround()}
new ResizeObserver(resize).observe($('stage'));

// ---------- teste de estresse (?stress) ----------
const params=new URLSearchParams(location.search),stress=params.has('stress'),stressMap=stress&&MAPS.some(m=>m.id===params.get('mapa'))?params.get('mapa'):null;
function stressTick(){
  if(world.demo)return;const p=world.players[0];p.inv=1e9;p.hp=p.max;
  if(!world._stress){world._stress=1;for(const k of ['estrelas','trovao','aura','gelo','meteoro','escudo','cadeia'])p.powers[k]=3;p.powers.raio=3}
  if(p.specialCd>2)p.specialCd=2;
  const P=poolOf(world);let n=0;while(world.enemies.length<500&&n<40){spawnEnemy(world,pick(P));n++}
}

// ---------- entrada ----------
$('bPlay').addEventListener('click',()=>{saveName();start()});$('bAgain').addEventListener('click',start);$('bRestart').addEventListener('click',start);
$('bHost').addEventListener('click',createRoom);$('bJoin').addEventListener('click',()=>openJoin(''));
$('lStart').addEventListener('click',hostBegin);$('lLeave').addEventListener('click',()=>toMenu());$('lCopy').addEventListener('click',copyLink);
$('jGo').addEventListener('click',joinRoom);$('jBack').addEventListener('click',()=>toMenu());
$('jCode').addEventListener('keydown',e=>{if(e.key==='Enter')joinRoom()});
$('mName').addEventListener('change',saveName);
$('bResume').addEventListener('click',togglePause);$('bPause').addEventListener('click',togglePause);
$('bQuit').addEventListener('click',()=>toMenu());$('bMenu').addEventListener('click',()=>toMenu());
const flip=()=>{save.muted=!save.muted;writeSave(save);setMuted(save.muted);sndIcon();if(!save.muted)sfx('pop')};
$('bSound').addEventListener('click',flip);$('mSound').addEventListener('click',flip);
$('cards').addEventListener('click',e=>{const b=e.target.closest('.pick');if(b&&!b.disabled)choose(+b.dataset.i)});
addEventListener('keydown',e=>{
  if(e.target&&e.target.tagName==='INPUT')return;
  if(mode==='level'){const m=/^(Digit|Numpad)([1-3])$/.exec(e.code);if(m)choose(+m[2]-1);if(e.code!=='KeyP'&&e.code!=='Escape')return}
  if(e.code==='KeyP'||e.code==='Escape'){if(mode==='play'||mode==='pause'||(net&&mode==='level'))togglePause()}
  if(e.code==='F3'){e.preventDefault();perf.on=!perf.on;$('perf').hidden=!perf.on}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play'&&!net)togglePause()});
addEventListener('pagehide',()=>leaveNet());

$('mName').value=save.name||'Mago';
resize();sndIcon();toMenu();
if(stress)start();else{const c=normCode(params.get('sala')||'');if(c)openJoin(c)}
last=performance.now();requestAnimationFrame(frame);
