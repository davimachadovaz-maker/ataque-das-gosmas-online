import {test,eq,ok,near} from './t.js';
import {makeCode,normCode,ALPHA} from '../net/codes.js';
import {encodeSnapshot,decodeSnapshot} from '../net/protocol.js';
import {spawnEnemy} from '../sim/spawn.js';
import {mk} from './fixtures.js';
test('codes: makeCode usa o alfabeto', () => { for (let i=0;i<50;i++){ const c = makeCode(); eq(c.length,5); ok([...c].every(ch=>ALPHA.includes(ch)), c) } })
test('codes: normaliza', () => { eq(normCode(' kramb '), 'KRAMB'); eq(normCode('KRAMO'), null); eq(normCode('ABC'), null); eq(normCode(null), null); eq(normCode('kr am b'), 'KRAMB') })
function sample(){
  const w = mk(2); const p = w.players[0];
  const a = spawnEnemy(w,'gosma',p.x+50,p.y+20), b = spawnEnemy(w,'grande',p.x-120,p.y), far = spawnEnemy(w,'gosma',p.x+3000,p.y);
  b.elite = true; b.r = 27*1.3; b.frozen = 0.5; a.hp = a.max/2;
  w.shots.push({kind:'bolt',x:p.x+10,y:p.y-30,vx:500,vy:-20,dead:false});
  w.ebullets.push({x:p.x+30,y:p.y,vx:0,vy:0,r:9,col:'#ffb347',dmg:5});
  w.gems.push({x:p.x+5,y:p.y+5,v:3}); w.items.push({x:p.x-40,y:p.y,k:'heart'});
  w.lvl = 4; w.xp = 2.5; w.next = 17; w.kills = 33; w.t = 61.25;
  return {w,p,a,b,far};
}
test('protocol: ida e volta', () => {
  const {w,p,a,b} = sample();
  const ev = [{k:'hit',x:p.x,y:p.y,n:15},{k:'kill',x:a.x,y:a.y,type:'gosma',r:16},{k:'sfx',s:'zap'},{k:'chain',pts:[1,2,3,4]}];
  const s = decodeSnapshot(encodeSnapshot(w,'p1',ev));
  ok(s, 'decodificou'); near(s.t, 61.25, 1e-3); eq(s.lvl, 4); eq(s.kills, 33); eq(s.players.length, 2);
  near(s.players[0].x, p.x, .11); near(s.players[0].hp, p.hp, .5);
  eq(s.enemies.length, 2, 'só os perto');
  const eb = s.enemies.find(e=>e.type==='grande'); ok(eb.elite && eb.frozen > 0, 'elite e congelado'); near(eb.r, 27*1.3, .6);
  const ea = s.enemies.find(e=>e.type==='gosma'); near(ea.hp, 0.5, 0.01); near(ea.x, a.x, .11);
  eq(s.shots.length, 1); eq(s.ebullets.length, 1); eq(s.gems.length, 1); eq(s.items[0].k, 'heart');
  eq(s.events.map(e=>e.k), ['hit','kill','sfx','chain']); eq(s.events[1].type, 'gosma'); eq(s.events[2].s, 'zap'); eq(s.events[3].pts, [1,2,3,4]);
})
test('protocol: monstro longe não vai', () => { const {w,far} = sample(); const s = decodeSnapshot(encodeSnapshot(w,'p1',[])); ok(!s.enemies.some(e=>Math.abs(e.x-far.x)<1)) })
test('protocol: pacote quebrado', () => { eq(decodeSnapshot(new ArrayBuffer(0)), null); const b = encodeSnapshot(sample().w,'p1',[]); eq(decodeSnapshot(b.slice(0, 20)), null); eq(decodeSnapshot('lixo'), null) })
import {step} from '../sim/world.js';
import {createMirror,applySnapshot,predict,reconcile} from '../net/mirror.js';
function downed(dist){ const w = mk(2); const [a,b] = w.players; a.down = true; a.hp = 0; a.x = 1000; a.y = 1000; b.x = 1000 + dist; b.y = 1000; for (let i=0;i<93;i++) step(w,{},1/30); return a }
test('reviver: colega perto revive em 3 s com metade da vida', () => { const a = downed(40); ok(!a.down, 'levantou'); eq(a.hp, a.max/2) })
test('reviver: colega longe não revive', () => { ok(downed(200).down) })
test('protocol: leva nível da aura, das estrelas e a velocidade', () => { const {w,p} = sample(); p.powers.aura = 2; p.powers.estrelas = 3; const s = decodeSnapshot(encodeSnapshot(w,'p1',[])); eq(s.players[0].aura, 2); eq(s.players[0].estrelas, 3); ok(s.players[0].spd > 100) })
const map = {size:4800}, defs = [{id:'p1',name:'A',cls:'mago'},{id:'p2',name:'B',cls:'mago'}];
const snapWith = (enemies, t=1) => ({t, mode:'play', lvl:1, xp:0, next:5, kills:0, bossKills:0, players:[{idx:0,x:100,y:100,hp:90,max:90,connected:true,aura:0,estrelas:0,spd:210},{idx:1,x:300,y:100,hp:90,max:90,connected:true,aura:0,estrelas:0,spd:210}], enemies, shots:[], ebullets:[], gems:[], items:[], events:[]});
test('espelho: cria, move e remove monstros', () => {
  const m = createMirror(map, defs);
  applySnapshot(m, snapWith([{id:7,type:'gosma',x:10,y:10,hp:1,max:1,r:16}]), 'p1'); eq(m.enemies.length, 1); eq(m.enemies[0].px, 10);
  applySnapshot(m, snapWith([{id:7,type:'gosma',x:20,y:10,hp:.5,max:1,r:16}], 1.05), 'p1'); eq(m.enemies[0].px, 10); eq(m.enemies[0].x, 20); eq(m.enemies[0].hp, .5);
  applySnapshot(m, snapWith([], 1.1), 'p1'); eq(m.enemies.length, 0);
  eq(m.players[1].name, 'B'); eq(m.players[1].x, 300);
})
test('espelho: previsão anda o próprio jogador', () => { const m = createMirror(map, defs); applySnapshot(m, snapWith([]), 'p1'); predict(m, 'p1', {mx:1,my:0}, 0.5); near(m.players[0].x, 205, .01) })
test('espelho: erro grande pula para a posição certa', () => { const m = createMirror(map, defs); applySnapshot(m, snapWith([]), 'p1'); m.players[0].x = 900; reconcile(m, 'p1', 100, 100); eq(m.players[0].x, 100) })
