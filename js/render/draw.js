// Desenha o mundo: só drawImage de sprites prontos, só o que está na tela, ordenado por Y em baldes.
import {ENEMIES} from '../data/enemies.js';
import {auraS,estrelasS} from '../data/powers.js';
import {CLASSES} from '../data/classes.js';
const reduce=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const INK='#1b1f3b',BUCKET=24,buckets=[],ents=[];
const circ=(c,x,y,r)=>{c.beginPath();c.arc(x,y,r,0,7)};
const lerp=(a,b,t)=>a+(b-a)*t;
export function drawWorld(c,world,view,alpha,bank,ground,fx,players,meId){
  const {x:cx,y:cy,z,W,H,dpr,time}=view,k=z*dpr,sh=fx.shake()*14;
  const ox=W*dpr/2-cx*k+(sh?(Math.random()*2-1)*sh*dpr:0),oy=H*dpr/2-cy*k+(sh?(Math.random()*2-1)*sh*dpr:0);
  const hw=W/z/2+80,hh=H/z/2+120,v={x0:cx-hw,y0:cy-hh,x1:cx+hw,y1:cy+hh};
  const inV=(x,y,m=0)=>x>v.x0-m&&x<v.x1+m&&y>v.y0-m&&y<v.y1+m;
  c.setTransform(k,0,0,k,ox,oy);
  ground.draw(c,v);
  fx.drawUnder(c,inV,time);
  // avisos que vêm do estado dos monstros
  for(const e of world.enemies){const T=ENEMIES[e.type];
    if(T.k==='bomb'&&e.fuse>0&&inV(e.x,e.y,110)){const a=reduce?.35:.3+.2*Math.sin(time*30);c.fillStyle=`rgba(255,77,94,${a.toFixed(3)})`;circ(c,e.x,e.y,105);c.fill();c.strokeStyle='rgba(255,77,94,.9)';c.lineWidth=3;c.setLineDash([12,8]);c.stroke();c.setLineDash([])}
    else if((T.k==='charge'||T.k==='phased')&&e.st===1&&inV(e.x,e.y,520)){const L=(T.dash||560)*(T.mini?.75:.55),x2=e.x+e.dx*L,y2=e.y+e.dy*L;c.lineCap='round';c.strokeStyle='rgba(255,77,94,.25)';c.lineWidth=e.r*1.8;c.beginPath();c.moveTo(e.x,e.y);c.lineTo(x2,y2);c.stroke();c.strokeStyle='rgba(255,77,94,.9)';c.lineWidth=3;c.setLineDash([14,10]);c.stroke();c.setLineDash([])}}
  for(const p of world.players){if(p.down||!p.powers.aura)continue;const s=auraS(p.powers.aura),x=lerp(p.px,p.x,alpha),ay=lerp(p.py,p.y,alpha)-18;if(!inV(x,ay,s.r))continue;
    const g=c.createRadialGradient(x,ay,s.r*.3,x,ay,s.r);g.addColorStop(0,'rgba(255,150,60,0)');g.addColorStop(1,'rgba(255,110,40,.3)');c.fillStyle=g;circ(c,x,ay,s.r);c.fill();
    c.setLineDash([10,10]);c.lineDashOffset=reduce?0:-time*30;c.strokeStyle='rgba(255,110,40,.7)';c.lineWidth=3;c.stroke();c.setLineDash([])}
  for(const p of world.players){if(p.down||!(p.chill>0)||!p.connected)continue;const x=lerp(p.px,p.x,alpha),y=lerp(p.py,p.y,alpha);if(!inV(x,y,60))continue;
    c.fillStyle='rgba(160,230,255,.45)';c.beginPath();c.ellipse(x,y,30,10,0,0,7);c.fill();c.strokeStyle='rgba(90,170,230,.9)';c.lineWidth=2;c.stroke()}
  for(const p of world.players){if(p.down||!p.buff||!p.connected)continue;const x=lerp(p.px,p.x,alpha),y=lerp(p.py,p.y,alpha);if(!inV(x,y,60))continue;
    c.fillStyle=`rgba(255,77,94,${(reduce?.3:.25+.12*Math.sin(time*8)).toFixed(3)})`;c.beginPath();c.ellipse(x,y,34,11,0,0,7);c.fill();c.strokeStyle='rgba(255,77,94,.8)';c.lineWidth=2.5;c.stroke()}
  for(const g of world.gems){if(!inV(g.x,g.y))continue;const s=bank.gem[g.v>=10?2:g.v>=3?1:0],y=g.y+(reduce?0:Math.sin(time*4+g.x)*2);c.drawImage(s.img,g.x-s.ax,y-s.ay,s.w,s.h)}
  for(const it of world.items){if(!inV(it.x,it.y))continue;const s=bank.item[it.k],y=it.y+(reduce?0:Math.sin(time*5)*3);c.drawImage(s.img,it.x-s.ax,y-s.ay,s.w,s.h)}
  // monstros e jogadores ordenados por Y (baldes reaproveitados, sem sort)
  ents.length=0;
  for(const e of world.enemies){if(e.dead)continue;const x=lerp(e.px,e.x,alpha),y=lerp(e.py,e.y,alpha);if(!inV(x,y,e.r*2))continue;e._x=x;e._y=y+e.r*.6;ents.push(e)}
  for(const p of world.players){if(!p.connected)continue;p._x=lerp(p.px,p.x,alpha);p._y=lerp(p.py,p.y,alpha);p._pl=1;ents.push(p)}
  const pets=world.pets||[];for(const q of pets){if(q.kind==='falcao')continue;const x=lerp(q.px??q.x,q.x,alpha),y=lerp(q.py??q.y,q.y,alpha);if(!inV(x,y,60))continue;q._x=x;q._y=y;q._pt=1;ents.push(q)}
  const nb=Math.ceil((v.y1-v.y0)/BUCKET)+8;for(let i=0;i<nb;i++){if(!buckets[i])buckets[i]=[];buckets[i].length=0}
  for(const e of ents){const i=Math.max(0,Math.min(nb-1,Math.floor((e._y-v.y0)/BUCKET)+4));buckets[i].push(e)}
  for(let i=0;i<nb;i++){const b=buckets[i];for(let j=0;j<b.length;j++){const e=b[j];if(e._pl)drawPlayer(c,e,players[e.id],time,k,ox,oy);else if(e._pt)drawPet(c,e,bank,time,k,ox,oy);else drawEnemy(c,e,bank,time,k,ox,oy)}}
  c.setTransform(k,0,0,k,ox,oy);
  for(const p of world.players){if(p.down||!p.powers.estrelas)continue;const s=estrelasS(p.powers.estrelas),x=lerp(p.px,p.x,alpha),y=lerp(p.py,p.y,alpha)-18,st=bank.star;
    for(let i=0;i<s.n;i++){const a=(p.orbA||0)+i*6.283/s.n;c.drawImage(st.img,x+Math.cos(a)*s.r-st.ax,y+Math.sin(a)*s.r-st.ay,st.w,st.h)}}
  // furacão de lâminas
  for(const p of world.players){if(!p.spin||p.down||!p.connected)continue;const x=p._x,y=p._y-20,R=CLASSES.espadachim.special.r,sw=bank.shot.sword;if(!inV(x,y,R))continue;
    c.strokeStyle='rgba(232,236,245,.55)';c.lineWidth=5;c.setLineDash([16,12]);c.lineDashOffset=reduce?0:-time*120;c.beginPath();c.arc(x,y,R*.8,0,7);c.stroke();c.setLineDash([]);
    for(let i=0;i<3;i++){const a=(reduce?0:time*9)+i*2.094;c.save();c.translate(x+Math.cos(a)*R*.8,y+Math.sin(a)*R*.8);c.rotate(a+1.57);c.drawImage(sw.img,-sw.ax,-sw.ay,sw.w,sw.h);c.restore()}}
  c.lineCap='round';
  for(const s of world.shots){if(!inV(s.x,s.y))continue;const sx=lerp(s.px??s.x,s.x,alpha),sy=lerp(s.py??s.y,s.y,alpha),K=s.kind;
    if(K==='bolt'){c.strokeStyle='rgba(127,240,255,.55)';c.lineWidth=7;c.beginPath();c.moveTo(sx,sy);c.lineTo(sx-s.vx*.035,sy-s.vy*.035);c.stroke()}
    const sp=bank.shot&&bank.shot[K]||(K==='ice'?bank.ice:bank.bolt);
    if(K==='bolt'||K==='ice'){c.drawImage(sp.img,sx-sp.ax,sy-sp.ay,sp.w,sp.h);continue}
    const rot=K==='shuriken'||K==='sword'?(reduce?0:time*18):K==='beast'?0:Math.atan2(s.vy,s.vx),sc=K==='wave'?Math.max(1,(s.r||20)/20):1;
    c.save();c.translate(sx,sy);c.rotate(rot);if(K==='beast'&&s.vx<0)c.scale(-1,1);if(sc!==1)c.scale(sc,sc);c.drawImage(sp.img,-sp.ax,-sp.ay,sp.w,sp.h);c.restore()}
  for(const q of pets){if(q.kind!=='falcao')continue;const x=lerp(q.px??q.x,q.x,alpha),y=lerp(q.py??q.y,q.y,alpha);if(!inV(x,y,40))continue;const sp=bank.pet.falcao,f=reduce?1:.75+.25*Math.abs(Math.sin(time*10));
    c.save();c.translate(x,y);c.scale(q.face<0?-1:1,f);c.drawImage(sp.img,-sp.ax,-sp.ay,sp.w,sp.h);c.restore()}
  for(const b of world.ebullets){const x=lerp(b.px??b.x,b.x,alpha),y=lerp(b.py??b.y,b.y,alpha);if(!inV(x,y))continue;const s=bank.ball(b.col||'#ffb347',b.r||9);c.drawImage(s.img,x-s.ax,y-s.ay,s.w,s.h)}
  fx.drawOver(c,inV,bank,k);
  // nomes (só com amigos)
  if(world.players.length>1){c.font='800 13px Nunito,system-ui,sans-serif';c.textAlign='center';c.lineJoin='round';
    for(const p of world.players){if(!p.connected)continue;const x=p._x,y=p._y-98;c.lineWidth=4;c.strokeStyle=INK;c.strokeText(p.name,x,y);c.fillStyle=p.id===meId?'#ffd23f':'#fff';c.fillText(p.name,x,y)}}
  c.setTransform(dpr,0,0,dpr,0,0);
  return v;
}
function drawEnemy(c,e,bank,time,k,ox,oy){
  const T=ENEMIES[e.type],sp=bank.enemy[e.type],s=e.r/sp.r,K=T.k;
  let w=reduce?0:Math.sin(time*7+e.ph)*.07,sx=(1+w)*s,sy=(1-w)*s,jx=0;
  if(K==='bomb'&&e.fuse>0){const g=1+(.85-e.fuse)/.85*.3;sx*=g;sy*=g}
  if(K==='spit'&&e.ch>0){const g=1-e.ch/.45;sx*=1+g*.22;sy*=1-g*.1}
  if(K==='charge'&&e.st===1&&!reduce)jx=Math.random()*5-2.5;
  if(e.hide){const L=T.look;
    if(L==='worm'){c.setTransform(k,0,0,k,ox,oy);c.fillStyle='#a8743e';c.beginPath();c.ellipse(e._x,e._y-4,e.r*1.1,e.r*.45,0,Math.PI,0);c.fill();c.fillStyle='#c98a4b';for(let i=-1;i<=1;i++){c.beginPath();c.arc(e._x+i*e.r*.6,e._y-6-(reduce?0:Math.abs(Math.sin(time*8+i+e.ph))*4),e.r*.22,0,7);c.fill()}return}
    if(L==='mummy')sy*=.45;else c.globalAlpha=.22}
  if(T.k==='slam'&&e.st===1&&!reduce)jx=Math.random()*4-2;
  const X=(e._x+jx)*k+ox,Y=e._y*k+oy;
  if(e.elite){c.setTransform(k,0,0,k,ox,oy);c.strokeStyle='#ffd23f';c.lineWidth=4;c.beginPath();c.ellipse(e._x,e._y,e.r*1.15,e.r*.38,0,0,7);c.stroke()}
  if(e.frozen>0){c.setTransform(k,0,0,k,ox,oy);c.fillStyle='rgba(160,230,255,.55)';c.beginPath();c.ellipse(e._x,e._y-e.r*.6,e.r*1.25,e.r*1.1,0,0,7);c.fill()}
  c.setTransform(k*sx,0,0,k*sy,X,Y);
  const blink=K==='bomb'&&e.fuse>0&&Math.floor(e.fuse*14)%2===0;
  c.drawImage(e.flash>0||blink?sp.flash:sp.img,-sp.ax,-sp.ay,sp.w,sp.h);c.globalAlpha=1;
  if(T.bar&&e.hp<e.max&&!T.boss){c.setTransform(k,0,0,k,ox,oy);const bw=Math.max(32,e.r*1.6),by=e._y-e.r*2.1-6;c.fillStyle=INK;c.fillRect(e._x-bw/2-1,by,bw+2,6);c.fillStyle='#ff4d5e';c.fillRect(e._x-bw/2,by+1,bw*Math.max(0,e.hp/e.max),4)}
}
function drawPet(c,q,bank,time,k,ox,oy){
  const sp=bank.pet[q.kind];if(!sp)return;const moving=Math.abs(q.x-(q.px??q.x))+Math.abs(q.y-(q.py??q.y))>.3,bob=moving&&!reduce?Math.abs(Math.sin(time*14+q.id))*3:0;
  c.setTransform(k*(q.face<0?-1:1),0,0,k,q._x*k+ox,(q._y-bob)*k+oy);c.drawImage(sp.img,-sp.ax,-sp.ay,sp.w,sp.h);
}
function drawPlayer(c,p,sp,time,k,ox,oy){
  if(!sp)return;const bob=p.moving&&!reduce?Math.abs(Math.sin(p.walk))*3:Math.sin(time*3);
  c.setTransform(k,0,0,k,ox,oy);
  if(p.shield){c.fillStyle='rgba(120,220,255,.18)';c.strokeStyle='rgba(120,220,255,.85)';c.lineWidth=3;circ(c,p._x,p._y-40,46);c.fill();c.stroke()}
  if(p.down){c.globalAlpha=.55;c.strokeStyle='#ff4d5e';c.lineWidth=3;c.setLineDash([8,8]);circ(c,p._x,p._y-20,60);c.stroke();c.setLineDash([]);if(p.revive>0){c.globalAlpha=1;c.strokeStyle='#4ee08a';c.lineWidth=6;c.beginPath();c.arc(p._x,p._y-20,60,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,p.revive/3));c.stroke()}}
  else if(p.inv>0&&Math.floor(p.inv*16)%2===0)c.globalAlpha=.45;
  c.setTransform(k*p.face,0,0,k,p._x*k+ox,(p._y-bob)*k+oy);
  c.drawImage(sp.img,-sp.ax,-sp.ay,sp.w,sp.h);
  c.globalAlpha=1;
}
