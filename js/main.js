import {createWorld,step} from './sim/world.js';
import {spawnEnemy} from './sim/spawn.js';
import {choosePower} from './sim/levelup.js';
import {POWERS,POTION} from './data/powers.js';
import {ENEMIES,INTRO} from './data/enemies.js';
import {CLASSES} from './data/classes.js';
import {mapById} from './data/maps.js';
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

const $=id=>document.getElementById(id);
const cv=$('cv'),cx=cv.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let W=0,H=0,DPR=1,Z=1,RES=1,save=loadSave(),bank=buildSprites(),ground=null,fx=createFx(),hud=createHud(),input=createInput(cv,$('bSpecial'));
let world=null,mode='menu',me='p1',acc=0,last=performance.now(),lvlAt=0,sprites={},overTimer=0;
const cam={x:2400,y:2400};
document.fonts&&document.fonts.ready.then(()=>{bank.digits=buildDigits()});
setMuted(save.muted);

function setMode(m){mode=m;document.body.dataset.mode=m;for(const id of ['menu','lvlup','pause','over'])$(id).hidden=!(m===id||(m==='level'&&id==='lvlup'))}
function sndIcon(){$('bSound').innerHTML=save.muted?SND_OFF:SND_ON;$('bSound').setAttribute('aria-label',save.muted?'Ligar som':'Desligar som');$('mSound').textContent=save.muted?'Som desligado':'Som ligado'}
function toast(t,sub){const e=$('toast');e.textContent=t;if(sub){const s=document.createElement('small');s.textContent=sub;e.append(s)}e.classList.remove('show');void e.offsetWidth;e.classList.add('show')}
function ensureGround(){const r=Z*DPR>1.3?1.5:1;if(!ground||r!==RES||ground.map!==world.map){RES=r;ground=createGround(world.map,r);ground.map=world.map}}
function newWorld(demo){
  const w=createWorld({mapId:'campina',players:[{id:'p1',name:save.name||'Mago',cls:save.cls||'mago',look:save.look}]});
  w.demo=demo;if(demo){w.noSpawn=true;w.players[0].inv=1e9}
  sprites={};for(const p of w.players)sprites[p.id]=buildPlayerSprite(p.cls,p.look);
  world=w;ensureGround();fx=createFx();acc=0;return w;
}
function toMenu(){
  newWorld(true);for(let i=0;i<10;i++)spawnEnemy(world,pick(['gosma','gosma','rapida','grande','cusp','touro','cura']));
  const m=save.maps.campina;$('mBest').textContent=m?`Seu recorde na Campina: nível ${m.bestLvl}, ${fmtTime(m.bestTime)} de pé${m.clears?`, venceu ${m.clears}×`:''}.`:'Ainda sem recorde. Bora estrear?';
  setMode('menu');$('bPlay').focus();
}
function start(){initAudio();newWorld(false);$('spIcon').innerHTML=ICON[CLASSES[world.players[0].cls].special.id];setMode('play');last=performance.now()}
function togglePause(){if(mode==='play'){setMode('pause');input.reset();$('bResume').focus()}else if(mode==='pause'){setMode('play');last=performance.now()}}

function openLevelUI(){
  lvlAt=performance.now();input.reset();
  const ch=world.choices[me]||[],p=world.players.find(q=>q.id===me);
  $('lvTitle').textContent='Nível '+world.lvl+'!';$('lvSub').textContent=world.pending>1?`Escolha um poder (mais ${world.pending-1} depois)`:'Escolha um poder';
  $('cards').innerHTML=ch.map((k,i)=>{const pot=k==='pocao',u=pot?POTION:POWERS[k],L=pot?0:(p.powers[k]||0),desc=typeof u.d==='string'?u.d:u.d[L+1],tag=pot?'Cura':L?'Nível '+(L+1):'Novo!',cls=pot||L?'':u.cls?'new':'new gen';
    return `<button class="pick" data-i="${i}"><span class="ico">${ICON[pot?'pocao':k]||''}</span><span class="tx"><b>${u.n}</b><em class="${cls}">${tag}</em><span class="d">${desc}</span></span><kbd>${i+1}</kbd></button>`}).join('');
  setMode('level');sfx('lvl');
}
function choose(i){
  if(mode!=='level'||performance.now()-lvlAt<350)return;
  if(!choosePower(world,me,i))return;
  if(world.mode==='level')openLevelUI();else{setMode('play');last=performance.now()}
}
function gameOver(won){
  const p=world.players[0],prev=save.maps.campina,sec=Math.floor(world.t);
  const rec=!prev||world.lvl>prev.bestLvl||(won&&!prev.clears);
  save=recordRun(save,'campina',{lvl:world.lvl,time:sec,won});writeSave(save);
  $('oTitle').textContent=won?'Vitória!':rec?'Novo recorde no mapa!':'Fim de jogo!';
  $('oTime').textContent=fmtTime(sec);$('oKills').textContent=world.kills;$('oLvl').textContent=world.lvl;$('oBest').textContent='Nv '+save.maps.campina.bestLvl;
  $('oMsg').textContent=won?'Você derrotou o Rei Gosma e venceu a Campina! O próximo mapa chega na próxima versão.':
    world.t>=540?'Você chegou ao Rei Gosma! Na próxima ele cai.':world.bossKills?`Você derrotou ${world.bossKills} mini-chefe${world.bossKills>1?'s':''}! O Rei Gosma chega aos 9 minutos.`:world.t>=120?'Mandou bem! O primeiro mini-chefe chega aos 3 minutos.':'As gosmas ganharam essa. Bora de novo?';
  const ul=$('oPow');ul.textContent='';for(const k of Object.keys(POWERS)){if(!p.powers[k])continue;const li=document.createElement('li');li.textContent=POWERS[k].n+' '+p.powers[k];ul.append(li)}
  sfx(won?'win':'over');overTimer=.9;setMode('overWait');
}

function handle(evs){
  for(const e of evs){switch(e.k){
    case 'level':if(stress&&!world.demo){while(world.mode==='level')choosePower(world,me,0);break}if(!world.demo)openLevelUI();break;
    case 'intro':{const T=ENEMIES[e.type];if(!world.demo&&INTRO[e.type]&&!T.boss&&!T.mini)toast(...INTRO[e.type]);break}
    case 'boss':if(!world.demo){toast(...(INTRO[e.type]||[ENEMIES[e.type].n]));sfx('boss')}break;
    case 'phase':if(!world.demo){toast('O Rei Gosma ficou furioso!','Cuidado com o pulo: saia do círculo vermelho.');sfx('boss')}break;
    case 'toast':if(!world.demo){toast(e.t,e.sub);sfx('gold')}break;
    case 'kill':sfx('pop');break;
    case 'hit':sfx('hit');break;
    case 'gem':sfx('gem');break;
    case 'hurt':sfx('hurt');break;
    case 'boom':sfx('boom');break;
    case 'shield':sfx('shield');break;
    case 'sfx':sfx(e.s);break;
    case 'won':if(!world.demo)gameOver(true);break;
    case 'lost':if(!world.demo)gameOver(false);break;
  }}
  fx.consume(evs,world,me);
}
function demoInput(){const p=world.players[0],a=world.t*.4,tx=2400+Math.cos(a)*120,ty=2400+Math.sin(a*2)*60;let mx=tx-p.x,my=ty-p.y;const l=Math.hypot(mx,my);if(l<3)return {mx:0,my:0};return {mx:mx/l*.45,my:my/l*.45}}

// ---------- quadro ----------
const perf={on:false,step:0,draw:0,fps:60,acc:0,frames:0,t0:performance.now()};
function frame(now){
  const dt=(now-last)/1000;last=now;
  if(W>0&&world){
    const t0=performance.now();
    if(mode==='play'||mode==='menu'){
      const r=advance(acc,dt);acc=r.acc;
      for(let i=0;i<r.steps;i++){
        if(world.demo){if(world.enemies.length<14)spawnEnemy(world,pick(['gosma','gosma','rapida','grande','cusp','touro','cura']));for(const e of world.enemies)e.spd=Math.min(e.spd,50);if(world.mode==='level'){choosePower(world,'p1',0)}}
        const inp=world.demo?demoInput():input.read();
        step(world,{[me]:inp},STEP);handle(world.events);
        if(mode!=='play'&&mode!=='menu')break;
      }
      if(stress)stressTick();
      perf.alpha=r.alpha;
    }else if(mode==='overWait'){overTimer-=dt;if(overTimer<=0){setMode('over');$('bAgain').focus()}}
    const t1=performance.now();
    fx.update(Math.min(dt,.05));draw(mode==='play'||mode==='menu'?perf.alpha??1:1);
    const t2=performance.now();
    perf.step=perf.step*.95+(t1-t0)*.05;perf.draw=perf.draw*.95+(t2-t1)*.05;perf.frames++;
    if(now-perf.t0>1000){perf.fps=perf.frames*1000/(now-perf.t0);perf.frames=0;perf.t0=now;window.__perf={fps:Math.round(perf.fps),stepMs:+perf.step.toFixed(2),drawMs:+perf.draw.toFixed(2),enemies:world.enemies.length,parts:fx.counts().parts};if(perf.on)$('perf').textContent=`FPS ${window.__perf.fps}\nsimulação ${window.__perf.stepMs} ms\ndesenho ${window.__perf.drawMs} ms\nmonstros ${window.__perf.enemies}\npartículas ${window.__perf.parts}`}
  }
  requestAnimationFrame(frame);
}
function draw(alpha){
  const p=world.players.find(q=>q.id===me)||world.players[0];
  let tx=p.px+(p.x-p.px)*alpha,ty=p.py+(p.y-p.py)*alpha-30;
  if(mode==='menu'){if(W>=820)tx-=W/Z*.2;else ty+=H/Z*.33}
  cam.x=tx;cam.y=ty;
  cx.setTransform(1,0,0,1,0,0);cx.fillStyle=world.map.ground.edge;cx.fillRect(0,0,cv.width,cv.height);
  drawWorld(cx,world,{x:cam.x,y:cam.y,z:Z,W,H,dpr:DPR,time:world.t},alpha,bank,ground,fx,sprites,me);
  if(mode!=='menu'){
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
const stress=new URLSearchParams(location.search).has('stress');
function stressTick(){
  if(world.demo)return;const p=world.players[0];p.inv=1e9;p.hp=p.max;
  if(!world._stress){world._stress=1;for(const k of ['estrelas','trovao','aura','gelo','meteoro','escudo','cadeia'])p.powers[k]=3;p.powers.raio=3}
  if(p.specialCd>2)p.specialCd=2;
  let n=0;while(world.enemies.length<500&&n<40){spawnEnemy(world,pick(['gosma','rapida','grande','cusp','touro','bomba','cura']));n++}
}

// ---------- entrada ----------
$('bPlay').addEventListener('click',start);$('bAgain').addEventListener('click',start);$('bRestart').addEventListener('click',start);
$('bResume').addEventListener('click',togglePause);$('bPause').addEventListener('click',togglePause);
$('bQuit').addEventListener('click',toMenu);$('bMenu').addEventListener('click',toMenu);
const flip=()=>{save.muted=!save.muted;writeSave(save);setMuted(save.muted);sndIcon();if(!save.muted)sfx('pop')};
$('bSound').addEventListener('click',flip);$('mSound').addEventListener('click',flip);
$('cards').addEventListener('click',e=>{const b=e.target.closest('.pick');if(b)choose(+b.dataset.i)});
addEventListener('keydown',e=>{
  if(mode==='level'){const m=/^(Digit|Numpad)([1-3])$/.exec(e.code);if(m)choose(+m[2]-1);return}
  if(e.code==='KeyP'||e.code==='Escape'){if(mode==='play'||mode==='pause')togglePause()}
  if(e.code==='F3'){e.preventDefault();perf.on=!perf.on;$('perf').hidden=!perf.on}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')togglePause()});

resize();sndIcon();toMenu();if(stress){start()}
last=performance.now();requestAnimationFrame(frame);
