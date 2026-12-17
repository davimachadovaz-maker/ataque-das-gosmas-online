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
  if(K==='charge'){c.fillStyle='#fff4d6';c.lineWidth=Math.max(2,r*.1);for(const k of [-1,1]){c.beginPath();c.moveTo(k*r*.25,-r*.95);c.quadraticCurveTo(k*r*1.05,-r*1.05,k*r,-r*1.75);c.quadraticCurveTo(k*r*.72,-r*1.25,k*r*.7,-r*.75);c.closePath();c.fill();c.stroke()}}
  const body=()=>{c.beginPath();c.moveTo(-r*1.05,0);c.bezierCurveTo(-r*1.15,-r*1.55,r*1.15,-r*1.55,r*1.05,0);c.quadraticCurveTo(0,r*.22,-r*1.05,0);c.closePath()};
  body();c.fillStyle=flash?'#ffffff':T.col;c.fill();
  c.save();c.clip();c.fillStyle='rgba(0,0,40,.17)';ell(c,r*.55,-r*.1,r*.95,r*.6);c.fill();c.fillStyle='rgba(255,255,255,.5)';ell(c,-r*.45,-r*.85,r*.28,r*.16,-.5);c.fill();c.restore();
  body();c.lineWidth=Math.max(2.2,r*.11);c.stroke();
  for(const k of [-1,1]){c.fillStyle='#fff';ell(c,k*r*.33,-r*.6,r*.2,r*.25);c.fill();c.fillStyle=INK;ell(c,k*r*.33,-r*.56,r*.1,r*.13);c.fill()}
  c.lineWidth=Math.max(1.6,r*.08);
  if(K==='spit'){c.fillStyle=INK;circ(c,0,-r*.27,r*.12);c.fill()}
  else if(K==='charge'||T.mini){c.beginPath();c.arc(0,-r*.12,r*.14,Math.PI+.3,-.3);c.stroke()}
  else{c.beginPath();c.arc(0,-r*.3,r*.14,.3,Math.PI-.3);c.stroke()}
  if(K==='king'||K==='charge'||T.mini){c.lineWidth=K==='king'?4:Math.max(2.5,r*.13);c.beginPath();c.moveTo(-r*.55,-r*.98);c.lineTo(-r*.15,-r*.82);c.moveTo(r*.55,-r*.98);c.lineTo(r*.15,-r*.82);c.stroke()}
  if(K==='king'||K==='splitBoss'){
    const s=K==='king'?1:.8;c.beginPath();const pts=[[-.45,-1.08],[-.55,-1.55],[-.25,-1.3],[0,-1.68],[.25,-1.3],[.55,-1.55],[.45,-1.08]];pts.forEach(([a,b],i)=>{const y=-1.08+(b+1.08)*s;i?c.lineTo(a*r,y*r):c.moveTo(a*r,y*r)});c.closePath();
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
function enemySprite(type){
  const T=ENEMIES[type],r=T.r,w=r*3.6+12,top=r*2.2+8,h=top+r*.55+6;
  const mk=fl=>{const [cv,c]=canvas(w,h);c.translate(w/2,top);slime(c,r,T,fl);return cv};
  return {img:mk(false),flash:mk(true),ax:w/2,ay:top,w,h,r};
}

// Mago (portado do jogo anterior), virado para a direita, origem nos pés.
export const DEFAULT_LOOK={skin:'#ffd9b0',main:'#3d6bff',second:'#6c4bd8',hat:0};
export function buildPlayerSprite(cls,look){
  const L={...DEFAULT_LOOK,...(look||{})},w=70,top=96,h=top+10,[cv,c]=canvas(w,h);c.translate(w/2,top);const f=1;
  c.lineWidth=2.5;c.strokeStyle=INK;c.lineJoin='round';c.lineCap='round';
  c.fillStyle='rgba(20,50,20,.28)';ell(c,0,0,20,6);c.fill();
  c.fillStyle=INK;ell(c,-6,-2,5,3);c.fill();ell(c,6,-2,5,3);c.fill();
  c.beginPath();c.moveTo(-10,-34);c.lineTo(10,-34);c.quadraticCurveTo(16,-14,17,-3);c.quadraticCurveTo(0,1,-17,-3);c.quadraticCurveTo(-16,-14,-10,-34);c.closePath();
  c.fillStyle=L.main;c.fill();c.save();c.clip();c.fillStyle='rgba(0,0,40,.22)';c.fillRect(-20,-36,14,40);c.fillStyle='#ffd23f';c.fillRect(-20,-9,40,4);c.restore();c.stroke();
  c.fillStyle=L.skin;circ(c,0,-43,11);c.fill();c.stroke();
  c.fillStyle=INK;circ(c,f*3-4,-46,1.9);c.fill();circ(c,f*3+4,-46,1.9);c.fill();
  c.fillStyle='#fff';c.beginPath();c.moveTo(-9,-40);c.quadraticCurveTo(0,-36,9,-40);c.quadraticCurveTo(7,-27,f*2,-21);c.quadraticCurveTo(-7,-27,-9,-40);c.closePath();c.fill();c.stroke();
  c.fillStyle='#ffb48a';circ(c,f*4,-41,2.8);c.fill();
  c.fillStyle=L.second;ell(c,0,-52,19,5);c.fill();c.stroke();
  c.beginPath();c.moveTo(-12,-53);c.quadraticCurveTo(-5,-72,-f*15,-86);c.quadraticCurveTo(5,-72,12,-53);c.closePath();c.fill();c.stroke();
  starP(c,f,-63,5,2.2,0);c.fillStyle='#ffd23f';c.fill();
  const sx=f*17;c.strokeStyle='#8d5626';c.lineWidth=4;c.beginPath();c.moveTo(sx,-6);c.lineTo(sx+f*2,-52);c.stroke();
  c.fillStyle='rgba(127,240,255,.35)';circ(c,sx+f*2,-56,10.5);c.fill();c.fillStyle='#bff8ff';circ(c,sx+f*2,-56,5.5);c.fill();c.strokeStyle=INK;c.lineWidth=2;c.stroke();
  c.fillStyle=L.skin;circ(c,sx,-26,4);c.fill();c.stroke();
  return {img:cv,ax:w/2,ay:top,w,h};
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
    star:starSprite(),bolt:orbSprite('#e6fdff','#1aa6d6','rgba(127,240,255,.35)',6.5),ice:orbSprite('#dff7ff','#4aa8d8','rgba(160,230,255,.45)',9),
    ball(col,r){const k=col+r;let b=balls.get(k);if(!b){b=ballSprite(col,r);balls.set(k,b)}return b},
    digits:buildDigits()};
}
