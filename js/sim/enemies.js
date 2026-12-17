import {ENEMIES} from '../data/enemies.js';
import {clamp,rand,d2} from '../core/math.js';
import {hurtPlayer,boom,hit,puddle} from './combat.js';
import {spawnEnemy} from './spawn.js';
import {king,splitBoss,phased} from './bosses.js';
const near=[];
function target(w,x,y){let b=null,bd=Infinity;for(const p of w.players){if(p.down||!p.connected)continue;const q=d2(x,y,p.x,p.y-18);if(q<bd){bd=q;b=p}}return b}
export function updateEnemies(w,dt){
  const S=w.map.size,G=w.grid;let bears=null;
  for(const q of w.pets)if(q.kind==='urso')(bears||(bears=[])).push(q);
  for(const e of w.enemies){
    if(e.dead)continue;const T=ENEMIES[e.type],K=T.k;
    e.flash=Math.max(0,e.flash-dt);e.ot=Math.max(0,e.ot-dt);e.slow=Math.max(0,e.slow-dt);e.t+=dt;
    if(e.poison>0){e.poison-=dt;hit(w,e,e.pdps*dt,0,0,true);e.pt=(e.pt||0)+dt;if(e.pt>.5&&!e.dead){e.pt=0;w.events.push({k:'hit',x:e.x,y:e.y-e.r,n:Math.round(e.pdps*.5),col:1})}if(e.dead)continue}
    if(e.rise>0){e.rise-=dt;if(e.rise<=0)e.hide=0;continue}
    if(T.summon&&!T.boss){e.cd2-=dt;if(e.cd2<=0){const [ty,n,c]=T.summon;e.cd2=c;for(let i=0;i<n;i++){const a=i*6.283/n+Math.random();spawnEnemy(w,ty,e.x+Math.cos(a)*(e.r+50),e.y+Math.sin(a)*(e.r+50))}}}
    const p=target(w,e.x,e.y);
    let tx=p?p.x:S/2,ty=p?p.y-18:S/2;
    if(bears&&!T.boss){let bd=Infinity;const pd=p?d2(e.x,e.y,tx,ty):Infinity;for(const b of bears){const q=d2(e.x,e.y,b.x,b.y);if(q<b.taunt*b.taunt&&q<bd&&q<pd){bd=q;tx=b.x;ty=b.y}}}
    if(e.lost>0){e.lost-=dt;tx=e.x+Math.cos(e.ph+e.t*1.3)*100;ty=e.y+Math.sin(e.ph+e.t*1.3)*100}
    const dx=tx-e.x,dy=ty-e.y,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l;
    if(e.frozen>0){e.frozen-=dt;continue}
    const sp=e.spd*(e.slow>0?.5:1);
    let vx=ux*sp,vy=uy*sp,cdmg=e.dmg;
    if(K==='spit'||K==='heal'){
      const want=K==='spit'?220:280,f=l>want+40?1:l<want-40?-.8:0;
      vx=ux*sp*f-uy*sp*.4*e.side;vy=uy*sp*f+ux*sp*.4*e.side;e.cd-=dt;
      if(K==='spit'){
        if(e.ch>0){e.ch-=dt;vx*=.15;vy*=.15;if(e.ch<=0){e.cd=rand(2.4,3.2);w.ebullets.push({x:e.x,y:e.y-e.r*.4,vx:ux*230,vy:uy*230,life:3,r:8,dmg:8*w.map.mult.dmg,col:T.bcol||'#8ff5dc',dead:false});w.events.push({k:'sfx',s:'spit'})}}
        else if(e.cd<=0&&l<460)e.ch=.45;
      }else if(e.cd<=0){
        e.cd=3.2;w.events.push({k:'ring',x:e.x,y:e.y,r:170,col:'#4ee08a'});
        for(const o of w.enemies){const O=ENEMIES[o.type];if(o.dead||O.boss||O.mini||o.hp>=o.max||d2(o.x,o.y,e.x,e.y)>170*170)continue;const h=Math.min(o.max-o.hp,o.max*.35);o.hp+=h}
        w.events.push({k:'sfx',s:'heal'});
      }
    }
    else if(K==='bomb'){
      if(e.fuse>0){vx=vy=0;e.fuse-=dt;if(e.fuse<=0){e.dead=true;boom(w,e.x,e.y,105,16*w.map.mult.dmg,26,T.boomCol||'#ff7a3d');if(T.chill)for(const q of w.players)if(!q.down&&d2(e.x,e.y,q.x,q.y-18)<117*117)q.chill=2.5;continue}}
      else if(l<80){e.fuse=.85;w.events.push({k:'sfx',s:'fuse'})}
    }
    else if(K==='charge'){
      const dash=T.dash||560;
      if(e.st===1){if(e.tm>.25){e.dx=ux;e.dy=uy}vx=vy=0;e.tm-=dt;if(e.tm<=0){e.st=2;e.tm=T.mini?.75:.55;w.events.push({k:'sfx',s:'charge'})}}
      else if(e.st===2){vx=e.dx*dash;vy=e.dy*dash;cdmg=e.dmg*1.35;e.tm-=dt;if(e.tm<=0){e.st=3;e.tm=.7}}
      else if(e.st===3){vx*=.15;vy*=.15;e.tm-=dt;if(e.tm<=0){e.st=0;e.cd=T.mini?rand(1,1.6):rand(1.2,2)}}
      else{e.cd-=dt;if(e.cd<=0&&l<(T.mini?420:330)){e.st=1;e.tm=.75;e.dx=ux;e.dy=uy}}
    }
    else if(K==='gold'){
      e.life-=dt;if(e.life<=0){e.dead=true;w.events.push({k:'flee',x:e.x,y:e.y});continue}
      if(l<560){const j=Math.sin(e.t*3+e.ph)*.6;vx=(-ux-uy*j)*sp;vy=(-uy+ux*j)*sp}else{vx=Math.cos(e.ph+e.t*.7)*sp*.35;vy=Math.sin(e.ph+e.t*.7)*sp*.35}
    }
    else if(K==='bat'){const s=Math.sin(e.t*5+e.ph)*1.1;vx=(ux-uy*s)*sp;vy=(uy+ux*s)*sp}
    else if(K==='ghost'){e.cd-=dt;if(e.hide){e.ht-=dt;vx*=1.3;vy*=1.3;if(e.ht<=0){e.hide=0;e.cd=rand(3,4.5)}}else if(e.cd<=0){e.hide=1;e.ht=1.2}}
    else if(K==='shroom'){e.cd-=dt;if(e.cd<=0&&l<170){e.cd=4.5;puddle(w,e.x,e.y,T.gasR||100,3.5,e.dmg,'gas');w.events.push({k:'sfx',s:'spit'})}}
    else if(K==='worm'){
      e.cd-=dt;
      if(e.st===0){e.hide=1;vx*=1.15;vy*=1.15;if(e.cd<=0&&l<70){e.st=1;e.tm=.8;w.events.push({k:'warn',x:e.x,y:e.y,r:90,t:.8})}}
      else if(e.st===1){vx=vy=0;e.tm-=dt;if(e.tm<=0){e.st=2;e.tm=2.5;e.hide=0;boom(w,e.x,e.y,90,e.dmg*1.3,0,'#ffb347')}}
      else{vx*=.35;vy*=.35;e.tm-=dt;if(e.tm<=0){e.st=0;e.cd=1.5}}
    }
    else if(K==='throw'){
      e.cd-=dt;
      if(e.ch>0){e.ch-=dt;vx*=.1;vy*=.1;if(e.ch<=0){e.cd=rand(2.6,3.4);const n=T.mini?3:1,a0=Math.atan2(uy,ux);for(let i=0;i<n;i++){const a=a0+(i-(n-1)/2)*.28;w.ebullets.push({x:e.x,y:e.y-e.r,vx:Math.cos(a)*180,vy:Math.sin(a)*180,life:3.5,r:T.mini?20:15,dmg:e.dmg,col:'#f4f8ff',dead:false})}w.events.push({k:'sfx',s:'spit'})}}
      else if(e.cd<=0&&l<520)e.ch=.6;
    }
    else if(K==='lava'){e.cd-=dt;if(e.cd<=0){e.cd=1.6;puddle(w,e.x,e.y,T.puddleR||50,4,e.dmg*.8,'fire')}}
    else if(K==='slam'){
      const R=T.slamR||120;
      if(e.st===1){vx=vy=0;e.tm-=dt;if(e.tm<=0){e.st=2;e.tm=.6;boom(w,e.x,e.y,R,e.dmg*1.5,0,'#ffb347')}}
      else if(e.st===2){vx=vy=0;e.tm-=dt;if(e.tm<=0){e.st=0;e.cd=rand(2,3)}}
      else{e.cd-=dt;if(e.cd<=0&&l<R*.9){e.st=1;e.tm=.9;w.events.push({k:'warn',x:e.x,y:e.y,r:R,t:.9})}}
    }
    else if(K==='king'){[vx,vy]=king(w,e,dt,p,ux,uy,sp)}
    else if(K==='phased'){[vx,vy]=phased(w,e,dt,p,ux,uy,sp)}
    else if(K==='splitBoss'){[vx,vy]=splitBoss(w,e,dt,ux,uy,sp)}
    e.x+=vx*dt;e.y+=vy*dt;
    if(!T.boss){G.query(e.x,e.y,e.r+30,near);for(let i=0;i<near.length;i++){const o=near[i];if(o===e||o.dead)continue;const ox=e.x-o.x,oy=e.y-o.y,q=ox*ox+oy*oy,m=(e.r+o.r)*.85;if(q<m*m&&q>.01){const d=Math.sqrt(q),f=(m-d)/d*.25;e.x+=ox*f;e.y+=oy*f}}}
    e.x=clamp(e.x,10,S-10);e.y=clamp(e.y,10,S-10);
    if(cdmg>0&&!e.hide)for(const q of w.players){if(q.down||q.inv>0||!q.connected)continue;const rr=e.r+14;if(d2(e.x,e.y,q.x,q.y-18)<rr*rr){if(K==='chill')q.chill=2;hurtPlayer(w,q,cdmg)}}
  }
}
