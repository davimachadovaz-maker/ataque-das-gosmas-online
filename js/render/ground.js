// Chão em blocos de 512×512 desenhados sob demanda e guardados (LRU de 24 blocos).
export const CH=512,MAX_CHUNKS=24;
const hsh=(a,b)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)};
const FLOWER=['#ffffff','#ffd23f','#ff8fc1','#9fd3ff'];
const ell=(c,x,y,a,b)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,7)};
const circ=(c,x,y,r)=>{c.beginPath();c.arc(x,y,r,0,7)};
function decorOf(cx,cy,size){
  const out=[];let s=Math.floor(hsh(cx+.37,cy+.91)*2147483646)+1;const r=()=>(s=s*16807%2147483647)/2147483647;
  for(let i=0;i<30;i++){const x=cx*CH+r()*CH,y=cy*CH+r()*CH,k0=r(),c=FLOWER[Math.floor(r()*4)],sc=.8+r()*.5;
    if(x<30||y<30||x>size-30||y>size-30)continue;out.push({x,y,k:k0<.45?0:k0<.78?1:k0<.9?2:3,c,s:sc})}
  return out;
}
// Decoração dos outros mapas (k 0 a 3, do mais comum ao mais raro).
const glow=(c,x,y,r,col)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;circ(c,x,y,r);c.fill()};
const THEME={
  floresta(c,d){const s=d.s;
    if(d.k===0){c.strokeStyle='#2f5a32';c.lineWidth=2.5;c.lineCap='round';c.beginPath();c.moveTo(d.x-5*s,d.y-8*s);c.lineTo(d.x-1,d.y);c.moveTo(d.x,d.y-11*s);c.lineTo(d.x,d.y);c.moveTo(d.x+5*s,d.y-8*s);c.lineTo(d.x+1,d.y);c.stroke()}
    else if(d.k===1){const col=d.c==='#ffd23f'||d.c==='#ffffff'?'rgba(120,255,230,.55)':'rgba(200,140,255,.55)';glow(c,d.x,d.y-5*s,18*s,col);c.fillStyle='#e8ecf5';c.fillRect(d.x-2*s,d.y-6*s,4*s,6*s);c.fillStyle=col.replace('.55','1');c.beginPath();c.ellipse(d.x,d.y-6*s,7*s,5.5*s,0,Math.PI,0);c.fill()}
    else if(d.k===2){c.fillStyle='rgba(0,0,0,.2)';ell(c,d.x+3,d.y+4,13*s,6*s);c.fill();c.fillStyle='#6b7a78';ell(c,d.x,d.y,12*s,8*s);c.fill();c.fillStyle='#5f9a4a';ell(c,d.x-2*s,d.y-4*s,8*s,3.5*s);c.fill()}
    else{c.fillStyle='#5a3d2a';c.save();c.translate(d.x,d.y);c.rotate(.4);c.fillRect(-16*s,-4*s,32*s,8*s);c.fillStyle='#7a5638';circ(c,16*s,0,4*s);c.fill();c.restore()}},
  deserto(c,d){const s=d.s;
    if(d.k===0){c.fillStyle='#c9a26a';for(let i=0;i<3;i++){circ(c,d.x+i*5*s-5*s,d.y+(i%2)*3*s,2.2*s);c.fill()}}
    else if(d.k===1){c.fillStyle='rgba(120,80,30,.18)';ell(c,d.x+4,d.y+3,10*s,4*s);c.fill();c.fillStyle='#4f9a52';c.strokeStyle='#2f6b3a';c.lineWidth=1.5;const r=(x,y,w,h)=>{c.beginPath();c.roundRect?c.roundRect(x,y,w,h,w/2):c.rect(x,y,w,h);c.fill();c.stroke()};r(d.x-4*s,d.y-26*s,8*s,26*s);r(d.x-12*s,d.y-18*s,6*s,10*s);r(d.x+6*s,d.y-22*s,6*s,12*s)}
    else if(d.k===2){c.fillStyle='rgba(120,80,30,.2)';ell(c,d.x+3,d.y+4,14*s,6*s);c.fill();c.fillStyle='#c49660';ell(c,d.x,d.y,13*s,8*s);c.fill();c.fillStyle='#ddb682';ell(c,d.x-3*s,d.y-3*s,6*s,3.5*s);c.fill()}
    else{c.fillStyle='#f4ecd8';c.strokeStyle='#b8a888';c.lineWidth=1.2;circ(c,d.x,d.y-4*s,6*s);c.fill();c.stroke();c.fillStyle='#5a4a3a';circ(c,d.x-2*s,d.y-5*s,1.4*s);c.fill();circ(c,d.x+2*s,d.y-5*s,1.4*s);c.fill();c.fillStyle='#f4ecd8';c.fillRect(d.x+6*s,d.y-1*s,14*s,3*s);c.strokeRect(d.x+6*s,d.y-1*s,14*s,3*s)}},
  gelo(c,d){const s=d.s;
    if(d.k===0){c.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<4;i++){circ(c,d.x+Math.cos(i*1.7)*7*s,d.y+Math.sin(i*2.3)*4*s,1.8*s);c.fill()}}
    else if(d.k===1){glow(c,d.x,d.y-8*s,16*s,'rgba(160,230,255,.5)');c.fillStyle='#bfeeff';c.strokeStyle='#5aa8d8';c.lineWidth=1.5;for(const [o,h] of [[-5,14],[0,22],[5,12]]){c.beginPath();c.moveTo(d.x+o*s-3*s,d.y);c.lineTo(d.x+o*s,d.y-h*s);c.lineTo(d.x+o*s+3*s,d.y);c.closePath();c.fill();c.stroke()}}
    else if(d.k===2){c.fillStyle='rgba(60,110,170,.15)';ell(c,d.x+3,d.y+4,15*s,6*s);c.fill();c.fillStyle='#ffffff';ell(c,d.x,d.y,14*s,8*s);c.fill();c.fillStyle='#e6f4ff';ell(c,d.x+4*s,d.y+2*s,8*s,4*s);c.fill()}
    else{c.strokeStyle='rgba(80,140,200,.5)';c.lineWidth=1.5;c.beginPath();c.moveTo(d.x-18*s,d.y);c.lineTo(d.x-4*s,d.y-4*s);c.lineTo(d.x+6*s,d.y+3*s);c.lineTo(d.x+18*s,d.y-2*s);c.moveTo(d.x-4*s,d.y-4*s);c.lineTo(d.x-2*s,d.y-14*s);c.stroke()}},
  vulcao(c,d){const s=d.s;
    if(d.k===0){c.fillStyle='rgba(30,20,20,.5)';for(let i=0;i<3;i++){circ(c,d.x+i*6*s-6*s,d.y+(i%2)*3*s,2*s);c.fill()}}
    else if(d.k===1){glow(c,d.x,d.y,22*s,'rgba(255,110,30,.35)');c.strokeStyle='#ff7a1c';c.lineWidth=3*s;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(d.x-16*s,d.y-3*s);c.lineTo(d.x-6*s,d.y+2*s);c.lineTo(d.x+3*s,d.y-4*s);c.lineTo(d.x+15*s,d.y+3*s);c.moveTo(d.x+3*s,d.y-4*s);c.lineTo(d.x+5*s,d.y-13*s);c.stroke();c.strokeStyle='#ffd23f';c.lineWidth=1.2*s;c.stroke()}
    else if(d.k===2){c.fillStyle='rgba(0,0,0,.3)';ell(c,d.x+3,d.y+4,14*s,6*s);c.fill();c.fillStyle='#262022';ell(c,d.x,d.y,13*s,8*s);c.fill();c.fillStyle='#3e3539';ell(c,d.x-3*s,d.y-3*s,6*s,3.5*s);c.fill()}
    else{glow(c,d.x,d.y,26*s,'rgba(255,90,20,.45)');c.fillStyle='#ff6a1f';ell(c,d.x,d.y,12*s,7*s);c.fill();c.fillStyle='#ffd23f';ell(c,d.x-2*s,d.y-1*s,6*s,3*s);c.fill()}}
};
function decor(c,d,deco){if(deco&&THEME[deco])return THEME[deco](c,d);const s=d.s;
  if(d.k===0){c.strokeStyle='#5fa84a';c.lineWidth=2.5;c.lineCap='round';c.beginPath();c.moveTo(d.x-5*s,d.y-7*s);c.lineTo(d.x-1,d.y);c.moveTo(d.x,d.y-10*s);c.lineTo(d.x,d.y);c.moveTo(d.x+5*s,d.y-7*s);c.lineTo(d.x+1,d.y);c.stroke()}
  else if(d.k===1){c.fillStyle=d.c;for(let i=0;i<5;i++){const a=i*1.2566;circ(c,d.x+Math.cos(a)*3.6*s,d.y+Math.sin(a)*3.6*s,3*s);c.fill()}c.fillStyle='#ffb000';circ(c,d.x,d.y,2.2*s);c.fill()}
  else if(d.k===2){c.fillStyle='rgba(0,40,0,.16)';ell(c,d.x+3,d.y+4,13*s,6*s);c.fill();c.fillStyle='#b4bec8';ell(c,d.x,d.y,12*s,8*s);c.fill();c.fillStyle='#dde3e8';ell(c,d.x-3*s,d.y-3*s,6*s,3.5*s);c.fill()}
  else{c.fillStyle='#f4ead8';c.fillRect(d.x-2.5*s,d.y-6*s,5*s,7*s);c.fillStyle='#e8505b';c.beginPath();c.ellipse(d.x,d.y-6*s,8*s,7*s,0,Math.PI,0);c.fill();c.fillStyle='#fff';circ(c,d.x-3*s,d.y-9*s,1.6*s);c.fill();circ(c,d.x+3*s,d.y-10*s,1.3*s);c.fill()}
}
function treesNear(size,x0,y0,x1,y1){
  const out=[];
  for(let i=-3;i<=size/80+3;i++)for(const row of [0,1]){
    const a=i*80+hsh(i,row)*30,o=-48-row*72+hsh(row,i)*20;
    const cand=[[a,o],[a,size-o],[o,a],[size-o,a]];
    for(let j=0;j<4;j++){const [x,y]=cand[j],s=42+hsh(i+j*7,row+3)*24;if(x+s+10>x0&&x-s-10<x1&&y+s+14>y0&&y-s-10<y1)out.push({x,y,s})}
  }
  return out;
}
function tree(c,t,G){c.fillStyle='rgba(0,0,0,.2)';circ(c,t.x+8,t.y+12,t.s);c.fill();c.fillStyle=G.tree;circ(c,t.x,t.y,t.s);c.fill();c.fillStyle=G.tree2;circ(c,t.x-t.s*.25,t.y-t.s*.25,t.s*.62);c.fill();c.fillStyle='rgba(255,255,255,.13)';circ(c,t.x-t.s*.38,t.y-t.s*.42,t.s*.24);c.fill()}
export function createGround(map,res=1){
  const G=map.ground,S=map.size,cache=new Map();
  function paint(cx,cy){
    const cv=document.createElement('canvas');cv.width=cv.height=Math.ceil(CH*res);const c=cv.getContext('2d');c.scale(res,res);c.translate(-cx*CH,-cy*CH);
    const x0=cx*CH,y0=cy*CH,x1=x0+CH,y1=y0+CH;
    c.fillStyle=G.edge;c.fillRect(x0,y0,CH,CH);
    const ix0=Math.max(0,x0),iy0=Math.max(0,y0),ix1=Math.min(S,x1),iy1=Math.min(S,y1);
    if(ix1>ix0&&iy1>iy0){
      c.save();c.beginPath();c.rect(ix0,iy0,ix1-ix0,iy1-iy0);c.clip();
      c.fillStyle=G.base;c.fillRect(ix0,iy0,ix1-ix0,iy1-iy0);
      const T=220;for(let tx=Math.floor((x0-120)/T);tx<=Math.floor((x1+120)/T);tx++)for(let ty=Math.floor((y0-120)/T);ty<=Math.floor((y1+120)/T);ty++)for(let k=0;k<2;k++){
        const a=hsh(tx+k*7,ty),b=hsh(ty+k*3,tx+1.3),cc=hsh(tx*1.7,ty*2.1+k);c.fillStyle=k?G.light:G.dark;ell(c,tx*T+a*T,ty*T+b*T,50+cc*60,30+cc*36);c.fill()}
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const d of decorOf(cx+i,cy+j,S))if(d.x>x0-30&&d.x<x1+30&&d.y>y0-30&&d.y<y1+30)decor(c,d,G.deco);
      c.restore();
    }
    for(const t of treesNear(S,x0,y0,x1,y1))tree(c,t,G);
    return cv;
  }
  function chunk(cx,cy){const k=cx*10000+cy;let cv=cache.get(k);if(cv){cache.delete(k);cache.set(k,cv);return cv}
    cv=paint(cx,cy);cache.set(k,cv);while(cache.size>MAX_CHUNKS)cache.delete(cache.keys().next().value);return cv}
  return {chunk,cached:()=>cache.size,
    draw(c,v){const a=Math.floor(v.x0/CH),b=Math.floor(v.x1/CH),d=Math.floor(v.y0/CH),e=Math.floor(v.y1/CH);
      for(let cx=a;cx<=b;cx++)for(let cy=d;cy<=e;cy++)c.drawImage(chunk(cx,cy),cx*CH,cy*CH,CH+.5,CH+.5)}};
}
