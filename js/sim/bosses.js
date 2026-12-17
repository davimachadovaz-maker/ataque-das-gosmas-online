import {spawnEnemy} from './spawn.js';
// Chefões. Devolvem a velocidade [vx,vy] do passo.
function ring(w,e,n,spd,dmg,col,off=Math.random()*6.283){for(let i=0;i<n;i++){const a=off+i*6.283/n;w.ebullets.push({x:e.x,y:e.y,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,life:4,r:9,dmg,col,dead:false})}}
export function king(w,e,dt,t,ux,uy,sp){
  if(e.phase===1&&e.hp<e.max*.5){e.phase=2;e.cd=1;e.cd3=2.5;w.events.push({k:'phase',type:e.type,n:2})}
  e.cd-=dt;e.cd2-=dt;
  if(e.phase===1){
    if(e.cd<=0){e.cd=2.6;ring(w,e,10,170,12*w.map.mult.dmg,'#ffb347');w.events.push({k:'sfx',s:'boss'})}
    if(e.cd2<=0){e.cd2=8;for(let i=0;i<4;i++){const a=i*1.571+Math.random();spawnEnemy(w,'gosma',e.x+Math.cos(a)*90,e.y+Math.sin(a)*90)}}
    return [ux*sp,uy*sp];
  }
  e.cd3-=dt;
  if(e.cd<=0){e.cd=1.8;ring(w,e,16,190,12*w.map.mult.dmg,'#ff7a3d');w.events.push({k:'sfx',s:'boss'})}
  if(e.cd2<=0){e.cd2=8;for(let i=0;i<5;i++){const a=i*1.257+Math.random();spawnEnemy(w,'rapida',e.x+Math.cos(a)*90,e.y+Math.sin(a)*90)}}
  if(e.cd3<=0&&t){e.cd3=7;w.zones.push({k:'slam',x:t.x,y:t.y-18,r:160,t:1,dmg:25*w.map.mult.dmg,dead:false});w.events.push({k:'warn',x:t.x,y:t.y-18,r:160,t:1})}
  return [ux*sp*1.4,uy*sp*1.4];
}
export function splitBoss(w,e,dt,ux,uy,sp){
  e.cd-=dt;if(e.cd<=0){e.cd=5;ring(w,e,8,130,10*w.map.mult.dmg,'#c39bff');w.events.push({k:'sfx',s:'spit'})}
  return [ux*sp,uy*sp];
}
