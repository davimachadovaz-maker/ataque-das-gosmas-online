// Efeitos visuais com piscinas fixas (sem lixo por quadro): partículas, números, explosões,
// avisos de chão, raios e manchas. Recebe os events da simulação.
import {ENEMIES} from '../data/enemies.js';
const reduce=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function ring(n,make){const a=[];for(let i=0;i<n;i++)a.push(make());let i=0;return {a,next(){const o=a[i];i=(i+1)%n;o.on=true;return o}}}
const circ=(c,x,y,r)=>{c.beginPath();c.arc(x,y,r,0,7)};
const ell2=(c,x,y,a,b)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,7)};
export function createFx(){
  const P=ring(300,()=>({on:false,x:0,y:0,vx:0,vy:0,t:0,life:1,col:'',r:3}));
  const N=ring(60,()=>({on:false,x:0,y:0,t:0,txt:'',col:'white'}));
  const B=ring(30,()=>({on:false,x:0,y:0,r:0,t:0,col:'',ring:false}));
  const W=ring(30,()=>({on:false,x:0,y:0,r:0,t:0,dur:1,meteor:false}));
  const Z=ring(20,()=>({on:false,x:0,y:0,t:0,seed:0}));
  const C=ring(16,()=>({on:false,pts:null,t:0}));
  const S=ring(90,()=>({on:false,x:0,y:0,r:0,t:0,col:''}));
  const SL=ring(30,()=>({on:false,x:0,y:0,a:0,r:0,t:0,len:0,whip:false}));
  const SM=ring(12,()=>({on:false,x:0,y:0,r:0,t:0,dur:1}));
  const PD=ring(160,()=>({on:false,x:0,y:0,r:0,t:0,dur:1,c:0}));
  let shake=0;
  function burst(x,y,col,n){if(reduce)n=Math.ceil(n/3);for(let i=0;i<n;i++){const q=P.next(),a=Math.random()*6.283,v=60+Math.random()*200;q.x=x;q.y=y;q.vx=Math.cos(a)*v;q.vy=Math.sin(a)*v;q.t=0;q.life=.35+Math.random()*.35;q.col=col;q.r=3+Math.random()*4}}
  function num(x,y,n,col){const q=N.next();q.x=x+(Math.random()*12-6);q.y=y;q.t=0;q.txt=String(n);q.col=col}
  const me={
    consume(evs,world,meId){
      for(const e of evs){switch(e.k){
        case 'hit':if(e.n>0)num(e.x,e.y-8,e.n,e.col?'orange':'white');break;
        case 'kill':{const T=ENEMIES[e.type]||{col:'#fff'};burst(e.x,e.y,T.col,T.boss?40:T.mini?24:8);const s=S.next();s.x=e.x;s.y=e.y+e.r*.5;s.r=e.r;s.t=0;s.col=T.col;break}
        case 'boom':{const b=B.next();b.x=e.x;b.y=e.y;b.r=e.r;b.t=0;b.col=e.col;b.ring=false;burst(e.x,e.y,e.col,12);if(!e.ice)burst(e.x,e.y,'#ffd23f',6);shake=Math.max(shake,e.ice?.08:.22);break}
        case 'ring':{const b=B.next();b.x=e.x;b.y=e.y;b.r=e.r;b.t=0;b.col=e.col;b.ring=true;break}
        case 'warn':{const q=W.next();q.x=e.x;q.y=e.y;q.r=e.r;q.t=e.t;q.dur=e.t;q.meteor=!!e.meteor;break}
        case 'zap':{const z=Z.next();z.x=e.x;z.y=e.y;z.t=.22;z.seed=Math.random()*100;break}
        case 'chain':{const c=C.next();c.pts=e.pts;c.t=.2;break}
        case 'slash':{const q=SL.next();q.x=e.x;q.y=e.y;q.a=e.a;q.r=e.r;q.t=.18;q.whip=false;break}
        case 'whip':{const q=SL.next();q.x=e.x;q.y=e.y;q.a=e.a;q.len=e.len;q.t=.2;q.whip=true;break}
        case 'puddle':{const q=PD.next();q.x=e.x;q.y=e.y;q.r=e.r;q.t=e.t;q.dur=e.t;q.c=e.c?1:0;break}
        case 'smoke':{const q=SM.next();q.x=e.x;q.y=e.y;q.r=e.r;q.t=e.t;q.dur=e.t;break}
        case 'hurt':num(e.x,e.y-70,'-'+e.n,'red');if(!meId||e.id===meId)shake=Math.max(shake,.3);break;
        case 'heal':num(e.x,e.y-64,'+'+e.n,'green');break;
        case 'flee':burst(e.x,e.y,'#ffd23f',16);break;
        case 'shield':burst(e.x,e.y-30,'#9fe8ff',14);break;
      }}
    },
    update(dt){
      for(const q of P.a)if(q.on){q.t+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=.92;q.vy*=.92;if(q.t>=q.life)q.on=false}
      for(const q of N.a)if(q.on){q.t+=dt;q.y-=42*dt;if(q.t>.7)q.on=false}
      for(const q of B.a)if(q.on){q.t+=dt;if(q.t>.45)q.on=false}
      for(const q of W.a)if(q.on){q.t-=dt;if(q.t<=0)q.on=false}
      for(const q of Z.a)if(q.on){q.t-=dt;if(q.t<=0)q.on=false}
      for(const q of C.a)if(q.on){q.t-=dt;if(q.t<=0)q.on=false}
      for(const q of SL.a)if(q.on){q.t-=dt;if(q.t<=0)q.on=false}
      for(const q of SM.a)if(q.on){q.t-=dt;if(q.t<=0)q.on=false}
      for(const q of PD.a)if(q.on){q.t-=dt;if(q.t<=0)q.on=false}
      for(const q of S.a)if(q.on){q.t+=dt;if(q.t>6)q.on=false}
      shake=Math.max(0,shake-dt);
    },
    shake:()=>reduce?0:shake,
    drawUnder(c,inV,time=0){
      for(const q of PD.a)if(q.on&&inV(q.x,q.y,q.r)){const a=Math.min(1,q.t/.4,(q.dur-q.t)/.25+.3);c.globalAlpha=a;
        if(q.c){const f=reduce?1:.9+.1*Math.sin(time*9+q.x);c.fillStyle='rgba(255,90,20,.35)';ell2(c,q.x,q.y,q.r*1.05*f,q.r*.6*f);c.fill();c.fillStyle='rgba(255,170,40,.55)';ell2(c,q.x,q.y,q.r*.7*f,q.r*.38*f);c.fill();c.fillStyle='rgba(255,240,150,.6)';ell2(c,q.x,q.y,q.r*.3,q.r*.16);c.fill()}
        else{c.fillStyle='rgba(170,90,220,.28)';for(let i=0;i<5;i++){const b=i*1.257+(reduce?0:time*.6),d=q.r*.4;circ(c,q.x+Math.cos(b)*d,q.y+Math.sin(b)*d*.55,q.r*.55);c.fill()}c.fillStyle='rgba(200,140,255,.3)';circ(c,q.x,q.y,q.r*.5);c.fill()}}
      c.globalAlpha=1;
      for(const s of S.a)if(s.on&&inV(s.x,s.y,40)){c.globalAlpha=.35*(1-s.t/6);c.fillStyle=s.col;c.beginPath();c.ellipse(s.x,s.y,s.r*1.3,s.r*.5,0,0,7);c.fill()}c.globalAlpha=1;
      for(const q of W.a)if(q.on&&inV(q.x,q.y,q.r)){const k=1-q.t/q.dur;c.fillStyle=q.meteor?'rgba(255,120,40,.22)':'rgba(255,77,94,.22)';circ(c,q.x,q.y,q.r);c.fill();c.fillStyle=q.meteor?'rgba(255,120,40,.35)':'rgba(255,77,94,.35)';circ(c,q.x,q.y,q.r*k);c.fill();c.strokeStyle='rgba(255,77,94,.9)';c.lineWidth=3;c.setLineDash([12,8]);circ(c,q.x,q.y,q.r);c.stroke();c.setLineDash([])}
    },
    drawOver(c,inV,bank,k){
      c.lineCap='round';
      for(const z of Z.a)if(z.on&&inV(z.x,z.y,60)){const a=z.t/.22;c.globalAlpha=a;c.beginPath();let x=z.x,y=z.y-420,i=0;c.moveTo(x,y);while(y<z.y-40){y+=40;i++;x=z.x+(Math.sin(z.seed+i*12.9)*22)*((z.y-y)/420+.1);c.lineTo(x,y)}c.lineTo(z.x,z.y);c.strokeStyle='#fff7b0';c.lineWidth=7;c.stroke();c.strokeStyle='#ffd23f';c.lineWidth=3;c.stroke();c.fillStyle='rgba(255,247,176,.55)';circ(c,z.x,z.y,26*a+8);c.fill();c.globalAlpha=1}
      for(const ch of C.a)if(ch.on){const p=ch.pts;c.globalAlpha=ch.t/.2;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.strokeStyle='#c9f6ff';c.lineWidth=6;c.stroke();c.strokeStyle='#33d6ff';c.lineWidth=2.5;c.stroke();c.globalAlpha=1}
      for(const q of SM.a)if(q.on&&inV(q.x,q.y,q.r)){c.globalAlpha=Math.min(1,q.t/.5,(q.dur-q.t)/.15+.2)*.5;c.fillStyle='#c3c8d6';for(let i=0;i<5;i++){const a=i*1.257+q.x*.01,d=q.r*.45;circ(c,q.x+Math.cos(a)*d,q.y+Math.sin(a)*d*.6,q.r*.55);c.fill()}c.fillStyle='#e8ecf5';circ(c,q.x,q.y,q.r*.5);c.fill()}c.globalAlpha=1;
      for(const q of SL.a)if(q.on&&inV(q.x,q.y,q.r||q.len)){if(q.whip){const a=q.t/.2,ux=Math.cos(q.a),uy=Math.sin(q.a);c.globalAlpha=a;c.strokeStyle='#a8642f';c.lineWidth=6;c.beginPath();c.moveTo(q.x,q.y);for(let i=1;i<=8;i++){const d=q.len*i/8,wv=Math.sin(i*1.4+a*6)*10*(1-i/9);c.lineTo(q.x+ux*d-uy*wv,q.y+uy*d+ux*wv)}c.stroke();c.strokeStyle='#fff3c4';c.lineWidth=2;c.stroke()}
        else{const a=q.t/.18;c.globalAlpha=a;c.strokeStyle='#fff';c.lineWidth=12*a+3;c.beginPath();c.arc(q.x,q.y,q.r*.75,q.a-.95,q.a+.95);c.stroke();c.strokeStyle='rgba(160,210,255,.9)';c.lineWidth=3;c.beginPath();c.arc(q.x,q.y,q.r*.95,q.a-.8,q.a+.8);c.stroke()}}c.globalAlpha=1;
      for(const q of P.a)if(q.on&&inV(q.x,q.y,10)){c.globalAlpha=Math.max(0,1-q.t/q.life);c.fillStyle=q.col;circ(c,q.x,q.y,q.r*(1-q.t/q.life*.5));c.fill()}c.globalAlpha=1;
      for(const b of B.a)if(b.on&&inV(b.x,b.y,b.r)){const a=b.t/.45;c.globalAlpha=Math.max(0,1-a);if(b.ring){c.strokeStyle=b.col;c.lineWidth=6;circ(c,b.x,b.y,b.r*(.25+.75*a));c.stroke()}else{c.fillStyle='#fff3c4';circ(c,b.x,b.y,b.r*(.35+.4*a));c.fill();c.strokeStyle=b.col;c.lineWidth=10*(1-a)+2;circ(c,b.x,b.y,b.r*(.45+.55*Math.sqrt(a)));c.stroke()}}c.globalAlpha=1;
      if(bank&&bank.digits)for(const n of N.a)if(n.on&&inV(n.x,n.y,30)){const set=bank.digits[n.col]||bank.digits.white;c.globalAlpha=Math.max(0,1-n.t/.7);let tw=0;for(const ch of n.txt){const g=set[ch];if(g)tw+=g.w}let x=n.x-tw/2;for(const ch of n.txt){const g=set[ch];if(!g)continue;c.drawImage(g.img,x-2,n.y-g.h/2,g.full,g.h);x+=g.w}c.globalAlpha=1}
    },
    counts(){let parts=0,nums=0,puddles=0;for(const q of P.a)if(q.on)parts++;for(const q of N.a)if(q.on)nums++;for(const q of PD.a)if(q.on)puddles++;return {parts,nums,puddles}}
  };
  return me;
}
