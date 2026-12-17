import {MAPS} from '../data/maps.js';
export const fakePlayer=(cls='mago',id='p1')=>({id,cls,name:id,powers:{raio:1},hp:90,max:90,down:false,connected:true,x:2400,y:2400,px:2400,py:2400,inv:0,cd:{},specialCd:0,shield:0});
export function fakeWorld(n=1){
  const players=[];for(let i=1;i<=n;i++)players.push(fakePlayer('mago','p'+i));
  return {map:MAPS[0],t:0,mode:'play',players,enemies:[],shots:[],ebullets:[],gems:[],items:[],zones:[],xp:0,lvl:1,next:5,pending:0,choices:{},picked:{},levelTimer:0,spawnAcc:0,nextGold:50,marks:{},kills:0,bossKills:0,events:[],nextId:1,seen:{}};
}
