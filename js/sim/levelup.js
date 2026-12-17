import {POWERS} from '../data/powers.js';
import {shuffle,pick} from '../core/math.js';
// XP do time: uma barra para todos; ao subir, todos escolhem ao mesmo tempo (12 s).
export const need=(l,n=1)=>Math.floor(Math.floor(3+l*2.6+l*l*.3)*(1+.25*(n-1)));
const active=w=>w.players.filter(p=>p.connected!==false);
export function heal(w,p,n){const h=Math.max(0,Math.min(n,p.max-p.hp));p.hp+=h;if(h>0)w.events.push({k:'heal',id:p.id,x:p.x,y:p.y,n:Math.round(h)})}
export function addXp(w,v){
  w.xp+=v;const before=w.pending,n=active(w).length;
  while(w.xp>=w.next){w.xp-=w.next;w.lvl++;w.pending++;w.next=need(w.lvl,n)}
  if(before===0&&w.pending>0&&w.mode==='play')openLevel(w);
}
export function rollChoices(p,cls){
  const av=Object.keys(POWERS).filter(id=>{const q=POWERS[id];return (!q.cls||q.cls===cls)&&(p.powers[id]||0)<q.max});
  return av.length?shuffle(av).slice(0,3):['pocao'];
}
export function openLevel(w){
  w.mode='level';w.levelTimer=12;w.choices={};w.picked={};
  for(const p of active(w)){w.choices[p.id]=rollChoices(p,p.cls);w.picked[p.id]=false}
  w.events.push({k:'level',lvl:w.lvl});
}
function apply(w,p,id){
  if(id==='pocao'){heal(w,p,60);return}
  p.powers[id]=(p.powers[id]||0)+1;
  if(id==='coracao'){p.max+=20;heal(w,p,40)}
}
export function choosePower(w,pid,i){
  if(w.mode!=='level'||w.picked[pid]!==false)return false;
  const c=w.choices[pid],id=c&&c[i];if(id==null)return false;
  const p=w.players.find(q=>q.id===pid);if(!p)return false;
  apply(w,p,id);w.picked[pid]=true;w.events.push({k:'picked',id:pid,power:id});
  if(Object.values(w.picked).every(Boolean)){
    w.pending--;
    if(w.pending>0)openLevel(w);else{w.mode='play';w.choices={};w.picked={}}
  }
  return true;
}
export function tickLevel(w,dt){
  w.levelTimer-=dt;if(w.levelTimer>0)return;
  for(const pid of Object.keys(w.picked))if(!w.picked[pid]){const c=w.choices[pid];choosePower(w,pid,Math.floor(Math.random()*c.length));if(w.mode!=='level'||w.levelTimer>0)break}
}
