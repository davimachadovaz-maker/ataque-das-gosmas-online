// Sprites pré-desenhados: cada monstro, jogador, cristal e dígito é desenhado UMA vez
// num canvas fora da tela. Na partida é só drawImage (era isso que travava o jogo antigo).
import {ENEMIES} from '../data/enemies.js';
export const INK='#1b1f3b',SC=2;
function canvas(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w*SC));c.height=Math.max(1,Math.ceil(h*SC));const x=c.getContext('2d');x.scale(SC,SC);return [c,x]}
const ell=(c,x,y,a,b,rot=0)=>{c.beginPath();c.ellipse(x,y,a,b,rot,0,7)};
const circ=(c,x,y,r)=>{c.beginPath();c.arc(x,y,r,0,7)};
export function starP(c,x,y,ro,ri,rot=0){c.beginPath();for(let i=0;i<10;i++){const a=rot-Math.PI/2+i*Math.PI/5,r=i%2?ri:ro;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.closePath()}
function heartP(c,x,y,s){c.beginPath();c.moveTo(x,y+s*.45);c.bezierCurveTo(x-s*.9,y-s*.05,x-s*.45,y-s*.75,x,y-s*.25);c.bezierCurveTo(x+s*.45,y-s*.75,x+s*.9,y-s*.05,x,y+s*.45);c.closePath()}

// Gosma desenhada com origem na base (pé). Portado do jogo anterior.
function slime(c,r,T,flash){
  const K=T.k;c.lineJoin='round';c.lineCap='round';c.strokeStyle=INK;
  c.fillStyle='rgba(20,50,20,.25)';ell(c,0,1,r*1.05,r*.32);c.fill();
  if(K==='gold'){c.fillStyle='rgba(255,236,120,.35)';circ(c,0,-r*.6,r*1.7);c.fill()}
  if(T.wings)LOOK_BACK.bat(c,r,T.wings);
  if(T.look)LOOK_BACK[T.look]&&LOOK_BACK[T.look](c,r,T);
  if(K==='charge'&&!T.look){c.fillStyle='#fff4d6';c.lineWidth=Math.max(2,r*.1);for(const k of [-1,1]){c.beginPath();c.moveTo(k*r*.25,-r*.95);c.quadraticCurveTo(k*r*1.05,-r*1.05,k*r,-r*1.75);c.quadraticCurveTo(k*r*.72,-r*1.25,k*r*.7,-r*.75);c.closePath();c.fill();c.stroke()}}
  const body=()=>{c.beginPath();c.moveTo(-r*1.05,0);c.bezierCurveTo(-r*1.15,-r*1.55,r*1.15,-r*1.55,r*1.05,0);c.quadraticCurveTo(0,r*.22,-r*1.05,0);c.closePath()};
  body();c.fillStyle=flash?'#ffffff':T.col;c.fill();
  c.save();c.clip();if(T.look&&LOOK_IN[T.look])LOOK_IN[T.look](c,r,T);c.fillStyle='rgba(0,0,40,.17)';ell(c,r*.55,-r*.1,r*.95,r*.6);c.fill();c.fillStyle='rgba(255,255,255,.5)';ell(c,-r*.45,-r*.85,r*.28,r*.16,-.5);c.fill();c.restore();
  body();c.lineWidth=Math.max(2.2,r*.11);c.stroke();
  for(const k of [-1,1]){c.fillStyle='#fff';ell(c,k*r*.33,-r*.6,r*.2,r*.25);c.fill();c.fillStyle=INK;ell(c,k*r*.33,-r*.56,r*.1,r*.13);c.fill()}
  c.lineWidth=Math.max(1.6,r*.08);
  if(K==='spit'){c.fillStyle=INK;circ(c,0,-r*.27,r*.12);c.fill()}
  else if(K==='charge'||T.mini){c.beginPath();c.arc(0,-r*.12,r*.14,Math.PI+.3,-.3);c.stroke()}
  else{c.beginPath();c.arc(0,-r*.3,r*.14,.3,Math.PI-.3);c.stroke()}
  if(T.look&&LOOK_FRONT[T.look])LOOK_FRONT[T.look](c,r,T,flash);
  if(K==='king'||K==='charge'||T.mini||T.crown){c.lineWidth=K==='king'||T.crown?4:Math.max(2.5,r*.13);c.beginPath();c.moveTo(-r*.55,-r*.98);c.lineTo(-r*.15,-r*.82);c.moveTo(r*.55,-r*.98);c.lineTo(r*.15,-r*.82);c.stroke()}
  if(K==='king'||K==='splitBoss'||T.crown){
    const s=K==='king'||T.crown?1:.8;c.beginPath();const pts=[[-.45,-1.08],[-.55,-1.55],[-.25,-1.3],[0,-1.68],[.25,-1.3],[.55,-1.55],[.45,-1.08]];pts.forEach(([a,b],i)=>{const y=-1.08+(b+1.08)*s;i?c.lineTo(a*r,y*r):c.moveTo(a*r,y*r)});c.closePath();
    c.fillStyle='#ffd23f';c.fill();c.lineWidth=3;c.stroke();c.fillStyle='#ff4d5e';circ(c,0,-r*(1.08+.22*s),r*.08);c.fill();
  }
  if(K==='bomb'){
    c.lineWidth=Math.max(2.4,r*.14);c.beginPath();c.moveTo(0,-r*1.12);c.quadraticCurveTo(r*.05,-r*1.6,r*.45,-r*1.72);c.stroke();
    c.fillStyle='#3a3f5c';c.fillRect(-r*.2,-r*1.26,r*.4,r*.2);c.lineWidth=2;c.strokeRect(-r*.2,-r*1.26,r*.4,r*.2);
    starP(c,r*.45,-r*1.75,r*.32,r*.14,0);c.fillStyle=flash?'#ff4d5e':'#ffd23f';c.fill();c.lineWidth=1.5;c.stroke();
  }
  if(K==='heal'){
    c.fillStyle='#fff';c.lineWidth=Math.max(2,r*.11);c.beginPath();c.moveTo(-r*.5,-r*1.02);c.lineTo(-r*.38,-r*1.48);c.lineTo(r*.38,-r*1.48);c.lineTo(r*.5,-r*1.02);c.closePath();c.fill();c.stroke();
    c.strokeStyle='#ff4d5e';c.lineWidth=r*.11;c.beginPath();c.moveTo(0,-r*1.38);c.lineTo(0,-r*1.12);c.moveTo(-r*.13,-r*1.25);c.lineTo(r*.13,-r*1.25);c.stroke();
    c.fillStyle='rgba(255,140,170,.7)';ell(c,-r*.6,-r*.36,r*.13,r*.09);c.fill();ell(c,r*.6,-r*.36,r*.13,r*.09);c.fill();
  }
  if(K==='gold'){
    c.strokeStyle=INK;c.lineWidth=1.4;c.fillStyle='#fff';
    for(let i=0;i<3;i++){const a=i*2.094-.5,s=r*.2,x=Math.cos(a)*r*1.25,y=-r*.6+Math.sin(a)*r*.85;
      c.beginPath();c.moveTo(x,y-s*1.6);c.lineTo(x+s*.45,y-s*.45);c.lineTo(x+s*1.6,y);c.lineTo(x+s*.45,y+s*.45);c.lineTo(x,y+s*1.6);c.lineTo(x-s*.45,y+s*.45);c.lineTo(x-s*1.6,y);c.lineTo(x-s*.45,y-s*.45);c.closePath();c.fill();c.stroke()}
  }
}
export function enemySpriteFor(T){
  const r=T.r,wing=T.look==='bat'||T.wings?1.4:T.look==='scorp'||T.look==='devil'?.5:0,w=r*(3.6+wing*2)+12,top=r*2.2+8,h=top+r*.55+6;
  const mk=fl=>{const [cv,c]=canvas(w,h);c.translate(w/2,top);slime(c,r,T,fl);return cv};
  return {img:mk(false),flash:mk(true),ax:w/2,ay:top,w,h,r};
}
const enemySprite=type=>enemySpriteFor(ENEMIES[type]);
// Enfeites dos monstros dos mapas 2 a 5: atrás do corpo, dentro do corpo (recortado) e na frente.
const tri=(c,a,b,d)=>{c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1]);c.closePath()};
const LOOK_BACK={
  bat(c,r,col){c.fillStyle=typeof col==='string'?col:'#3e2f6b';c.lineWidth=Math.max(2,r*.1);for(const k of [-1,1]){c.beginPath();c.moveTo(k*r*.7,-r*.95);c.lineTo(k*r*2.3,-r*1.45);c.lineTo(k*r*2.05,-r*.75);c.lineTo(k*r*1.7,-r*.95);c.lineTo(k*r*1.45,-r*.4);c.lineTo(k*r*1.1,-r*.65);c.lineTo(k*r*.8,-r*.25);c.closePath();c.fill();c.stroke()}},
  scorp(c,r,T){c.strokeStyle=INK;c.lineWidth=Math.max(2,r*.1);c.fillStyle=T.col;for(let i=0;i<4;i++){circ(c,r*(.9+i*.18),-r*(.5+i*.32),r*(.26-i*.02));c.fill();c.stroke()}tri(c,[r*1.45,-r*1.55],[r*1.2,-r*1.95],[r*1.05,-r*1.5]);c.fillStyle='#3a2a20';c.fill();c.stroke()},
  devil(c,r){c.strokeStyle=INK;c.lineWidth=Math.max(2,r*.12);c.beginPath();c.moveTo(r*.8,-r*.2);c.quadraticCurveTo(r*1.6,-r*.1,r*1.5,-r*.9);c.stroke();tri(c,[r*1.5,-r*1.25],[r*1.3,-r*.8],[r*1.75,-r*.85]);c.fillStyle='#e8343c';c.fill();c.stroke()},
  yeti(c,r,T){c.fillStyle=T.col;c.strokeStyle=INK;c.lineWidth=Math.max(2,r*.08);c.beginPath();for(let i=0;i<=14;i++){const a=Math.PI+i/14*Math.PI,R=r*(i%2?1.28:1.12);c.lineTo(Math.cos(a)*R,-r*.6+Math.sin(a)*R*.95)}c.closePath();c.fill();c.stroke()}
};
const LOOK_IN={
  ghost(c,r){c.fillStyle='rgba(150,160,255,.25)';ell(c,0,0,r*1.2,r*.35);c.fill()},
  mummy(c,r){c.strokeStyle='#fff6dc';c.lineWidth=r*.16;for(let i=0;i<5;i++){c.beginPath();c.moveTo(-r*1.2,-r*(.15+i*.3));c.lineTo(r*1.2,-r*(.35+i*.3)+(i%2?r*.12:0));c.stroke()}c.strokeStyle='rgba(120,100,60,.45)';c.lineWidth=1.5;for(let i=0;i<5;i++){c.beginPath();c.moveTo(-r*1.2,-r*(.07+i*.3));c.lineTo(r*1.2,-r*(.27+i*.3)+(i%2?r*.12:0));c.stroke()}},
  worm(c,r){c.strokeStyle='rgba(90,50,20,.35)';c.lineWidth=r*.12;for(let i=0;i<4;i++){c.beginPath();c.ellipse(0,-r*(.1+i*.32),r*1.2,r*.22,0,0,Math.PI);c.stroke()}},
  peng(c,r){c.fillStyle='#f4f6ff';ell(c,0,-r*.35,r*.62,r*.6);c.fill()},
  ice(c,r){c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=r*.08;c.beginPath();c.moveTo(-r*.8,-r*.2);c.lineTo(-r*.4,-r*.7);c.moveTo(r*.3,-r*.1);c.lineTo(r*.7,-r*.5);c.stroke()},
  lava(c,r){c.strokeStyle='#ffd23f';c.lineWidth=r*.1;c.lineJoin='round';c.beginPath();c.moveTo(-r*.9,-r*.15);c.lineTo(-r*.45,-r*.35);c.lineTo(-r*.55,-r*.7);c.moveTo(-r*.45,-r*.35);c.lineTo(0,-r*.2);c.lineTo(r*.4,-r*.45);c.lineTo(r*.85,-r*.3);c.moveTo(r*.4,-r*.45);c.lineTo(r*.3,-r*.9);c.stroke();c.strokeStyle='rgba(255,90,20,.6)';c.lineWidth=r*.22;c.stroke()},
  golem(c,r){c.strokeStyle='rgba(30,25,40,.45)';c.lineWidth=r*.07;c.beginPath();c.moveTo(-r*1.1,-r*.45);c.lineTo(-r*.3,-r*.3);c.lineTo(r*.2,-r*.55);c.lineTo(r*1.1,-r*.4);c.moveTo(-r*.3,-r*.3);c.lineTo(-r*.4,r*.2);c.moveTo(r*.2,-r*.55);c.lineTo(r*.35,-r*1.3);c.moveTo(-r*.6,-r*.9);c.lineTo(-r*.3,-r*.3);c.stroke();c.fillStyle='rgba(120,200,90,.55)';ell(c,-r*.2,-r*1.25,r*.5,r*.18);c.fill()}
};
const LOOK_FRONT={
  bat(c,r){c.fillStyle='#3e2f6b';c.lineWidth=Math.max(1.6,r*.09);for(const k of [-1,1]){tri(c,[k*r*.25,-r*1.05],[k*r*.55,-r*1.6],[k*r*.7,-r*.95]);c.fill();c.stroke()}c.fillStyle='#fff';for(const k of [-1,1]){tri(c,[k*r*.08-r*.06,-r*.3],[k*r*.08+r*.06,-r*.3],[k*r*.08,-r*.12]);c.fill()}},
  ghost(c,r,T){c.fillStyle=T.col;c.lineWidth=Math.max(1.6,r*.08);for(let i=-1;i<=1;i++){circ(c,i*r*.6,r*.02,r*.26);c.fill();c.stroke()}c.fillStyle=INK;ell(c,0,-r*.28,r*.11,r*.15);c.fill();c.fillStyle='rgba(150,160,255,.55)';ell(c,-r*.62,-r*.4,r*.14,r*.09);c.fill();ell(c,r*.62,-r*.4,r*.14,r*.09);c.fill()},
  shroom(c,r,T){c.fillStyle=T.cap||'#d23a62';c.lineWidth=Math.max(2,r*.11);c.beginPath();c.moveTo(-r*1.35,-r*.95);c.bezierCurveTo(-r*1.3,-r*2.1,r*1.3,-r*2.1,r*1.35,-r*.95);c.quadraticCurveTo(0,-r*1.2,-r*1.35,-r*.95);c.closePath();c.fill();c.stroke();c.fillStyle='#fff';for(const [x,y,s] of [[-.6,-1.35,.2],[.15,-1.6,.24],[.75,-1.25,.17],[-.1,-1.2,.12]]){circ(c,x*r,y*r,s*r);c.fill()}},
  scorp(c,r,T){c.fillStyle=T.col;c.lineWidth=Math.max(1.8,r*.09);for(const k of [-1,1]){c.beginPath();c.arc(k*r*1.2,-r*.45,r*.32,k>0?-2.4:-.75,k>0?2.4:3.9,k<0);c.lineTo(k*r*1.2,-r*.45);c.closePath();c.fill();c.stroke()}},
  mummy(c,r){c.fillStyle='#fff6dc';c.lineWidth=1.5;tri(c,[r*.5,-r*1.1],[r*.95,-r*1.0],[r*.75,-r*1.35]);c.fill();c.stroke()},
  worm(c,r){c.fillStyle='#5a2a1a';c.lineWidth=Math.max(1.8,r*.09);ell(c,0,-r*1.08,r*.48,r*.2);c.fill();c.stroke();c.fillStyle='#fff';for(let i=-2;i<=2;i++){tri(c,[i*r*.17-r*.06,-r*1.18],[i*r*.17+r*.06,-r*1.18],[i*r*.17,-r*1.04]);c.fill()}},
  peng(c,r){c.fillStyle='#ffb000';c.lineWidth=Math.max(1.6,r*.08);tri(c,[-r*.18,-r*.42],[r*.18,-r*.42],[0,-r*.18]);c.fill();c.stroke();c.fillStyle='#2d3550';for(const k of [-1,1]){ell(c,k*r*1.0,-r*.45,r*.18,r*.38);c.fill();c.stroke()}},
  yeti(c,r){c.fillStyle='#b8c4d8';c.lineWidth=Math.max(2,r*.09);for(const k of [-1,1]){c.beginPath();c.moveTo(k*r*.4,-r*1.02);c.quadraticCurveTo(k*r*.95,-r*1.3,k*r*.85,-r*1.65);c.quadraticCurveTo(k*r*.7,-r*1.3,k*r*.2,-r*1.12);c.closePath();c.fill();c.stroke()}c.fillStyle='#9fd3ff';ell(c,0,-r*.5,r*.55,r*.4);c.globalAlpha=.4;c.fill();c.globalAlpha=1},
  ice(c,r){c.fillStyle='#c9f2ff';c.lineWidth=Math.max(1.6,r*.08);for(const [x,h,wd] of [[-.45,.55,.16],[0,.8,.2],[.45,.5,.15]]){c.beginPath();c.moveTo(x*r-wd*r,-r*1.0);c.lineTo(x*r,-r*(1.0+h));c.lineTo(x*r+wd*r,-r*1.0);c.closePath();c.fill();c.stroke()}},
  devil(c,r){c.fillStyle='#fff0e0';c.lineWidth=Math.max(1.6,r*.09);for(const k of [-1,1]){c.beginPath();c.moveTo(k*r*.3,-r*1.05);c.quadraticCurveTo(k*r*.75,-r*1.2,k*r*.7,-r*1.7);c.quadraticCurveTo(k*r*.55,-r*1.3,k*r*.1,-r*1.15);c.closePath();c.fill();c.stroke()}},
  lava(c,r){c.fillStyle='#ffd23f';c.lineWidth=Math.max(1.6,r*.08);c.beginPath();c.moveTo(-r*.3,-r*1.08);c.quadraticCurveTo(-r*.35,-r*1.5,0,-r*1.75);c.quadraticCurveTo(r*.05,-r*1.45,r*.3,-r*1.4);c.quadraticCurveTo(r*.4,-r*1.2,r*.3,-r*1.08);c.closePath();c.fill();c.stroke();c.fillStyle='#ff7a3d';ell(c,0,-r*1.2,r*.13,r*.17);c.fill()},
  golem(c,r){c.lineWidth=Math.max(2.5,r*.12);c.strokeStyle=INK;c.beginPath();c.moveTo(-r*.6,-r*.92);c.lineTo(-r*.1,-r*.82);c.moveTo(r*.6,-r*.92);c.lineTo(r*.1,-r*.82);c.stroke();c.fillStyle='#ffb347';for(const k of [-1,1]){circ(c,k*r*.33,-r*.58,r*.07);c.fill()}}
};

// Heróis virados para a direita, origem nos pés. Cada classe tem cores e chapéu próprios.
export const DEFAULT_LOOK={skin:'#ffd9b0',main:'#3d6bff',second:'#6c4bd8',hat:0};
export const CLASS_LOOK={mago:{main:'#3d6bff',second:'#6c4bd8'},espadachim:{main:'#e0483e',second:'#ffd23f'},ninja:{main:'#3a3f66',second:'#ff4d5e'},domador:{main:'#4f9e4f',second:'#a8642f'}};
function body(c,L,belt){
  c.fillStyle='rgba(20,50,20,.28)';ell(c,0,0,20,6);c.fill();
  c.fillStyle=INK;ell(c,-6,-2,5,3);c.fill();ell(c,6,-2,5,3);c.fill();
  c.beginPath();c.moveTo(-10,-34);c.lineTo(10,-34);c.quadraticCurveTo(16,-14,17,-3);c.quadraticCurveTo(0,1,-17,-3);c.quadraticCurveTo(-16,-14,-10,-34);c.closePath();
  c.fillStyle=L.main;c.fill();c.save();c.clip();c.fillStyle='rgba(0,0,40,.22)';c.fillRect(-20,-36,14,40);c.fillStyle=belt;c.fillRect(-20,-9,40,4);c.restore();c.stroke();
}
function head(c,L){c.fillStyle=L.skin;circ(c,0,-43,11);c.fill();c.stroke();c.fillStyle=INK;circ(c,-1,-46,1.9);c.fill();circ(c,7,-46,1.9);c.fill()}
function hand(c,L,x,y){c.fillStyle=L.skin;c.strokeStyle=INK;c.lineWidth=2.5;circ(c,x,y,4);c.fill();c.stroke()}
function drawMago(c,L){
  body(c,L,'#ffd23f');head(c,L);
  c.fillStyle='#fff';c.beginPath();c.moveTo(-9,-40);c.quadraticCurveTo(0,-36,9,-40);c.quadraticCurveTo(7,-27,2,-21);c.quadraticCurveTo(-7,-27,-9,-40);c.closePath();c.fill();c.stroke();
  c.fillStyle='#ffb48a';circ(c,4,-41,2.8);c.fill();
  c.fillStyle=L.second;ell(c,0,-52,19,5);c.fill();c.stroke();
  c.beginPath();c.moveTo(-12,-53);c.quadraticCurveTo(-5,-72,-15,-86);c.quadraticCurveTo(5,-72,12,-53);c.closePath();c.fill();c.stroke();
  starP(c,1,-63,5,2.2,0);c.fillStyle='#ffd23f';c.fill();
  c.strokeStyle='#8d5626';c.lineWidth=4;c.beginPath();c.moveTo(17,-6);c.lineTo(19,-52);c.stroke();
  c.fillStyle='rgba(127,240,255,.35)';circ(c,19,-56,10.5);c.fill();c.fillStyle='#bff8ff';circ(c,19,-56,5.5);c.fill();c.strokeStyle=INK;c.lineWidth=2;c.stroke();
  hand(c,L,17,-26);
}
function drawEspadachim(c,L){
  // espada atrás do braço
  c.lineWidth=2.5;c.strokeStyle=INK;c.fillStyle='#e8ecf5';c.beginPath();c.moveTo(16,-30);c.lineTo(20,-30);c.lineTo(24,-74);c.lineTo(21,-80);c.lineTo(18,-74);c.closePath();c.fill();c.stroke();
  c.fillStyle='#ffd23f';c.fillRect(11,-33,15,5);c.strokeRect(11,-33,15,5);
  body(c,L,'#8d5626');
  c.fillStyle='#b4bec8';ell(c,0,-31,14,5);c.fill();c.stroke();
  head(c,L);
  // elmo com pluma
  c.fillStyle='#c9d1dc';c.beginPath();c.moveTo(-12,-44);c.quadraticCurveTo(-12,-58,0,-58);c.quadraticCurveTo(12,-58,12,-44);c.lineTo(12,-47);c.lineTo(-12,-47);c.closePath();c.fill();c.stroke();
  c.fillStyle='#e8ecf5';c.fillRect(-12,-48,24,4);c.strokeRect(-12,-48,24,4);
  c.fillStyle=L.second;c.beginPath();c.moveTo(-2,-58);c.quadraticCurveTo(-6,-72,-18,-70);c.quadraticCurveTo(-10,-64,-6,-57);c.closePath();c.fill();c.stroke();
  hand(c,L,17,-30);
}
function drawNinja(c,L){
  body(c,L,L.second);head(c,L);
  // máscara e faixa
  c.fillStyle=L.main;c.beginPath();c.moveTo(-11,-42);c.quadraticCurveTo(0,-39,11,-42);c.quadraticCurveTo(10,-32,0,-31);c.quadraticCurveTo(-10,-32,-11,-42);c.closePath();c.fill();c.stroke();
  c.fillStyle=L.main;c.beginPath();c.arc(0,-45,11.5,Math.PI*1.02,Math.PI*1.98);c.closePath();c.fill();c.stroke();
  c.fillStyle=L.second;c.fillRect(-12,-51,24,4);c.strokeRect(-12,-51,24,4);
  c.beginPath();c.moveTo(-11,-50);c.quadraticCurveTo(-20,-52,-26,-46);c.lineTo(-22,-44);c.quadraticCurveTo(-18,-48,-11,-47);c.closePath();c.fill();c.stroke();
  c.fillStyle='#fff';ell(c,-1,-46,2.6,2);c.fill();ell(c,7,-46,2.6,2);c.fill();c.fillStyle=INK;circ(c,0,-46,1.3);c.fill();circ(c,8,-46,1.3);c.fill();
  // shuriken na mão
  starP(c,19,-27,7,3,0);c.fillStyle='#b4bec8';c.fill();c.lineWidth=2;c.stroke();
  hand(c,L,15,-24);
}
function drawDomador(c,L){
  // chicote enrolado
  c.strokeStyle='#6b3f1d';c.lineWidth=3;c.beginPath();c.ellipse(19,-14,6,8,0,0,7);c.stroke();c.beginPath();c.moveTo(19,-22);c.quadraticCurveTo(24,-30,18,-30);c.stroke();
  c.strokeStyle=INK;c.lineWidth=2.5;
  body(c,L,'#6b3f1d');
  c.fillStyle='#e7c88a';c.beginPath();c.moveTo(-6,-34);c.lineTo(6,-34);c.lineTo(3,-18);c.lineTo(-3,-18);c.closePath();c.fill();c.stroke();
  head(c,L);c.fillStyle='#ffb48a';circ(c,4,-40,2.8);c.fill();
  // chapéu de explorador
  c.fillStyle=L.second;ell(c,0,-51,20,5);c.fill();c.stroke();
  c.beginPath();c.moveTo(-11,-52);c.quadraticCurveTo(-11,-66,0,-66);c.quadraticCurveTo(11,-66,11,-52);c.closePath();c.fill();c.stroke();
  c.fillStyle='#3a2a14';c.fillRect(-11,-56,22,4);
  hand(c,L,17,-24);
}
const DRAW={mago:drawMago,espadachim:drawEspadachim,ninja:drawNinja,domador:drawDomador};
export function buildPlayerSprite(cls,look){
  const k=DRAW[cls]?cls:'mago',L={...DEFAULT_LOOK,...CLASS_LOOK[k],...(look||{})},w=70,top=96,h=top+10,[cv,c]=canvas(w,h);c.translate(w/2,top);
  c.lineWidth=2.5;c.strokeStyle=INK;c.lineJoin='round';c.lineCap='round';DRAW[k](c,L);
  return {img:cv,ax:w/2,ay:top,w,h};
}
// Bichos do Domador (virados para a direita, origem nos pés; o falcão tem origem no centro).
function petSprite(kind){
  if(kind==='falcao'){const w=60,h=40,[cv,c]=canvas(w,h);c.translate(30,20);c.lineWidth=2.2;c.strokeStyle=INK;c.lineJoin='round';
    c.fillStyle='#8d5626';c.beginPath();c.moveTo(-4,0);c.quadraticCurveTo(-16,-16,-28,-10);c.quadraticCurveTo(-16,-4,-6,4);c.closePath();c.fill();c.stroke();
    c.beginPath();c.moveTo(4,0);c.quadraticCurveTo(16,-16,28,-10);c.quadraticCurveTo(16,-4,6,4);c.closePath();c.fill();c.stroke();
    c.fillStyle='#c98b4a';ell(c,0,2,7,9);c.fill();c.stroke();c.fillStyle='#fff';circ(c,0,-8,5);c.fill();c.stroke();c.fillStyle='#ffd23f';c.beginPath();c.moveTo(3,-8);c.lineTo(9,-6);c.lineTo(3,-5);c.closePath();c.fill();c.stroke();c.fillStyle=INK;circ(c,1.5,-9,1.2);c.fill();
    return {img:cv,ax:30,ay:20,w,h}}
  const big=kind==='urso',s=big?1.5:1,w=64*s,h=46*s,[cv,c]=canvas(w,h);c.translate(w/2,h-4);c.scale(s,s);c.lineWidth=2.4/s*1.2;c.strokeStyle=INK;c.lineJoin='round';c.lineCap='round';
  const col=big?'#8d5626':'#9aa3b5',light=big?'#c98b4a':'#dfe4ee';
  c.fillStyle='rgba(20,50,20,.25)';ell(c,0,0,22,5);c.fill();
  c.fillStyle=col;for(const x of [-12,-5,7,13]){c.fillRect(x-2.5,-10,5,10);c.strokeRect(x-2.5,-10,5,10)}
  if(!big){c.beginPath();c.moveTo(-16,-16);c.quadraticCurveTo(-28,-22,-30,-30);c.quadraticCurveTo(-22,-20,-14,-12);c.closePath();c.fill();c.stroke()}
  ell(c,0,-15,18,9);c.fill();c.stroke();
  c.fillStyle=col;circ(c,17,-24,big?10:8);c.fill();c.stroke();
  if(big){circ(c,12,-33,4);c.fill();c.stroke();circ(c,22,-33,4);c.fill();c.stroke()}
  else{c.beginPath();c.moveTo(12,-29);c.lineTo(13,-38);c.lineTo(18,-31);c.closePath();c.fill();c.stroke();c.beginPath();c.moveTo(18,-30);c.lineTo(22,-38);c.lineTo(24,-29);c.closePath();c.fill();c.stroke()}
  c.fillStyle=light;ell(c,24,-21,6,4);c.fill();c.stroke();c.fillStyle=INK;circ(c,29,-22,1.8);c.fill();circ(c,19,-26,1.6);c.fill();
  return {img:cv,ax:w/2,ay:h-4,w,h};
}
// Tiros novos, virados para a direita (o desenho gira conforme a direção).
function shotSprite(kind){
  const w=kind==='beast'?70:48,h=kind==='beast'?50:48,[cv,c]=canvas(w,h);c.translate(w/2,h/2);c.lineWidth=2.2;c.strokeStyle=INK;c.lineJoin='round';
  if(kind==='shuriken'){starP(c,0,0,11,4,0);c.fillStyle='#c9d1dc';c.fill();c.stroke();c.fillStyle=INK;circ(c,0,0,2.2);c.fill()}
  else if(kind==='kunai'){c.fillStyle='#c9d1dc';c.beginPath();c.moveTo(14,0);c.lineTo(2,-4);c.lineTo(2,4);c.closePath();c.fill();c.stroke();c.fillStyle='#3a3f66';c.fillRect(-10,-2,12,4);c.strokeRect(-10,-2,12,4);c.strokeStyle='#ff4d5e';c.beginPath();c.arc(-13,0,3,0,7);c.stroke()}
  else if(kind==='sword'){c.fillStyle='#e8ecf5';c.beginPath();c.moveTo(18,0);c.lineTo(12,-3.5);c.lineTo(-6,-3.5);c.lineTo(-6,3.5);c.lineTo(12,3.5);c.closePath();c.fill();c.stroke();c.fillStyle='#ffd23f';c.fillRect(-9,-8,4,16);c.strokeRect(-9,-8,4,16);c.fillStyle='#8d5626';c.fillRect(-17,-2.5,8,5);c.strokeRect(-17,-2.5,8,5)}
  else if(kind==='wave'){c.fillStyle='rgba(220,245,255,.9)';c.beginPath();c.arc(-8,0,20,-1.25,1.25);c.arc(-16,0,16,1.1,-1.1,true);c.closePath();c.fill();c.strokeStyle='#33d6ff';c.lineWidth=3;c.stroke()}
  else if(kind==='beast'){c.scale(1.1,1.1);const p=petSprite('lobo');c.drawImage(p.img,-p.ax*.9,-p.ay*.6,p.w*.9,p.h*.9)}
  return {img:cv,ax:w/2,ay:h/2,w,h};
}
function gemSprite(s,col){const w=s*2+6,h=s*2.6+6,[cv,c]=canvas(w,h);c.translate(w/2,h/2);c.beginPath();c.moveTo(0,-s*1.3);c.lineTo(s,0);c.lineTo(0,s*1.3);c.lineTo(-s,0);c.closePath();c.fillStyle=col;c.fill();c.lineWidth=2;c.strokeStyle=INK;c.lineJoin='round';c.stroke();c.fillStyle='rgba(255,255,255,.65)';c.beginPath();c.moveTo(0,-s*1.3);c.lineTo(-s,0);c.lineTo(0,-s*.2);c.closePath();c.fill();return {img:cv,ax:w/2,ay:h/2,w,h}}
function itemSprite(k){const w=46,h=46,[cv,c]=canvas(w,h);c.translate(23,23);c.fillStyle='rgba(255,255,255,.35)';circ(c,0,0,20);c.fill();c.lineWidth=2.5;c.strokeStyle=INK;c.lineJoin='round';
  if(k==='heart'){heartP(c,0,2,26);c.fillStyle='#ff4d5e';c.fill();c.stroke()}
  else{c.lineWidth=9;c.beginPath();c.arc(0,0,8,0,Math.PI);c.moveTo(-8,0);c.lineTo(-8,-9);c.moveTo(8,0);c.lineTo(8,-9);c.stroke();c.lineWidth=5;c.strokeStyle='#ff4d5e';c.stroke();c.fillStyle='#e8ecf5';c.fillRect(-10.5,-11,5,4);c.fillRect(5.5,-11,5,4)}
  return {img:cv,ax:23,ay:23,w,h}}
function starSprite(){const w=40,[cv,c]=canvas(w,w);c.translate(20,20);c.fillStyle='rgba(255,235,120,.35)';circ(c,0,0,16);c.fill();starP(c,0,0,12,5.5,0);c.fillStyle='#ffd23f';c.fill();c.lineWidth=2.2;c.strokeStyle=INK;c.lineJoin='round';c.stroke();return {img:cv,ax:20,ay:20,w,h:w}}
function orbSprite(fill,line,glow,r){const w=r*4+8,[cv,c]=canvas(w,w);c.translate(w/2,w/2);c.fillStyle=glow;circ(c,0,0,r*1.9);c.fill();c.fillStyle=fill;circ(c,0,0,r);c.fill();c.lineWidth=2.2;c.strokeStyle=line;c.stroke();return {img:cv,ax:w/2,ay:w/2,w,h:w}}
function ballSprite(col,r){const w=r*2+6,[cv,c]=canvas(w,w);c.translate(w/2,w/2);c.fillStyle=col;circ(c,0,0,r);c.fill();c.lineWidth=2.5;c.strokeStyle=INK;c.stroke();c.fillStyle='rgba(255,255,255,.6)';circ(c,-r*.33,-r*.33,r*.33);c.fill();return {img:cv,ax:w/2,ay:w/2,w,h:w}}

export const NUM_COLORS={white:'#ffffff',red:'#ff4d5e',green:'#5dff8f',orange:'#ffb347'};
const CHARS='0123456789+-';
function digitSet(col){const o={};for(const ch of CHARS){const font='20px "Lilita One",system-ui,sans-serif';const m=document.createElement('canvas').getContext('2d');m.font=font;const tw=Math.ceil(m.measureText(ch).width)+6,h=26;
  const [cv,c]=canvas(tw,h);c.font=font;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=4;c.strokeStyle=INK;c.strokeText(ch,tw/2,h/2);c.fillStyle=col;c.fillText(ch,tw/2,h/2);o[ch]={img:cv,w:tw-4,h,full:tw}}return o}
export function buildDigits(){const d={};for(const [k,c] of Object.entries(NUM_COLORS))d[k]=digitSet(c);return d}

export function buildSprites(){
  const enemy={};for(const t of Object.keys(ENEMIES))enemy[t]=enemySprite(t);
  const balls=new Map();
  return {enemy,
    gem:[gemSprite(6,'#33d6ff'),gemSprite(8,'#4ee08a'),gemSprite(11,'#ff4d5e')],
    item:{heart:itemSprite('heart'),magnet:itemSprite('magnet')},
    pet:{lobo:petSprite('lobo'),urso:petSprite('urso'),falcao:petSprite('falcao')},
    shot:Object.fromEntries(['shuriken','kunai','sword','wave','beast'].map(k=>[k,shotSprite(k)])),
    star:starSprite(),bolt:orbSprite('#e6fdff','#1aa6d6','rgba(127,240,255,.35)',6.5),ice:orbSprite('#dff7ff','#4aa8d8','rgba(160,230,255,.45)',9),
    ball(col,r){const k=col+r;let b=balls.get(k);if(!b){b=ballSprite(col,r);balls.set(k,b)}return b},
    digits:buildDigits()};
}
