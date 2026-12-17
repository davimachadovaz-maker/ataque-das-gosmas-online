import {test,eq,ok} from './t.js';
import {buildSprites,buildPlayerSprite,enemySpriteFor} from '../render/sprites.js';
import {createFx} from '../render/fx.js';
import {createGround} from '../render/ground.js';
import {ENEMIES} from '../data/enemies.js';
import {MAPS} from '../data/maps.js';
test('render: banco tem sprite de todo monstro', () => { const b = buildSprites(); for (const t of Object.keys(ENEMIES)) ok(b.enemy[t] && b.enemy[t].img.width > 0 && b.enemy[t].flash.width > 0, t) })
test('render: banco tem cristais, itens e dígitos', () => { const b = buildSprites(); ok(b.gem.length === 3); ok(b.item.heart && b.item.magnet); eq(Object.keys(b.digits.white).length, 12) })
test('render: sprite do mago', () => { const s = buildPlayerSprite('mago', null); ok(s.img.width > 0) })
test('render: fx respeita limites', () => { const f = createFx(); const ev = []; for (let i=0;i<1000;i++) ev.push({k:'hit',x:0,y:0,n:5},{k:'kill',x:0,y:0,type:'gosma',r:16}); f.consume(ev, {}); ok(f.counts().parts <= 300 && f.counts().nums <= 60) })
test('render: chão guarda no máximo o limite de blocos', () => { const g = createGround(MAPS[0], 1); for (let i=0;i<60;i++) g.chunk(i,0); ok(g.cached() <= 24) })
import {CLASSES} from '../data/classes.js';
import {POWERS} from '../data/powers.js';
import {ICON} from '../ui/icons.js';
import {drawWorld} from '../render/draw.js';
import {createWorld} from '../sim/world.js';
test('render: sprite de cada classe é diferente', () => { const urls = new Set(); for (const c of Object.keys(CLASSES)) { const s = buildPlayerSprite(c, null); ok(s.img.width > 0, c); urls.add(s.img.toDataURL()) } eq(urls.size, 4) })
test('render: todo poder e especial tem ícone', () => { for (const id of Object.keys(POWERS)) ok(ICON[id], id); for (const c of Object.values(CLASSES)) ok(ICON[c.special.id], c.special.id) })
test('render: banco tem bichos e tiros novos', () => { const b = buildSprites(); for (const k of ['lobo','urso','falcao']) ok(b.pet[k] && b.pet[k].img.width > 0, k); for (const k of ['shuriken','kunai','sword','wave','beast']) ok(b.shot[k] && b.shot[k].img.width > 0, k) })
test('render: desenha bichos, tiros e efeitos novos sem erro', () => {
  const w = createWorld({mapId:'campina', players:[{id:'p1',cls:'domador',name:'a'},{id:'p2',cls:'espadachim',name:'b'}]}); const p = w.players[0]; w.players[1].spin = 1; w.players[1].buff = 2;
  w.pets.push({id:1,kind:'lobo',owner:'p1',x:p.x+40,y:p.y,px:p.x,py:p.y,face:1},{id:2,kind:'urso',owner:'p1',x:p.x-40,y:p.y,px:p.x,py:p.y,face:-1},{id:3,kind:'falcao',owner:'p1',x:p.x,y:p.y-60,px:p.x,py:p.y,face:1});
  for (const k of ['shuriken','kunai','sword','wave','beast','bolt','ice']) w.shots.push({kind:k,x:p.x+20,y:p.y,px:p.x,py:p.y,vx:300,vy:100,r:10});
  const f = createFx(); f.consume([{k:'slash',x:p.x,y:p.y,a:1,r:100},{k:'whip',x:p.x,y:p.y,a:-1,len:200},{k:'smoke',x:p.x,y:p.y,r:120,t:3}], w); f.update(.05);
  const cv = document.createElement('canvas'); cv.width = 400; cv.height = 300; const b = buildSprites(); const spr = {p1:buildPlayerSprite('domador'), p2:buildPlayerSprite('espadachim')};
  drawWorld(cv.getContext('2d'), w, {x:p.x,y:p.y,z:1,W:400,H:300,dpr:1,time:1}, .5, b, createGround(MAPS[0],1), f, spr, 'p1'); ok(true)
})
test('render: chão de cada mapa tem decoração própria', () => { for (const m of MAPS.slice(1)) { const a = createGround(m, .25).chunk(4,4).toDataURL(), c = createGround({...m, ground:{...m.ground, deco:'campina'}}, .25).chunk(4,4).toDataURL(); ok(a !== c, m.id) } })
test('render: cada visual de monstro novo tem enfeite próprio', () => { const looks = {}; for (const [t,T] of Object.entries(ENEMIES)) if (T.look && !looks[T.look]) looks[T.look] = t; eq(Object.keys(looks).length, 12); for (const t of Object.values(looks)) { const T = ENEMIES[t]; ok(enemySpriteFor(T).img.toDataURL() !== enemySpriteFor({...T, look:undefined}).img.toDataURL(), t) } })
test('render: chefões novos têm coroa', () => { const b = buildSprites(); for (const t of ['rainha','farao','dragao','reiVulcao']) { const T = ENEMIES[t]; ok(T.crown, t); ok(b.enemy[t].img.width > 0, t) } })
test('render: desenha poças, escondidos e mergulho sem erro', () => {
  const w = createWorld({mapId:'vulcao', players:[{id:'p1',cls:'mago',name:'a'}]}); const p = w.players[0]; p.chill = 1;
  const add = (type,o) => { const T = ENEMIES[type]; w.enemies.push({id:w.nextId++,type,x:p.x+60,y:p.y,px:p.x,py:p.y,r:T.r,hp:10,max:10,flash:0,frozen:0,elite:false,fuse:0,st:0,dx:1,dy:0,hide:0,ch:0,phase:1,ph:0,...o}) };
  add('fantasma',{hide:1}); add('verme',{hide:1}); add('mumia',{hide:1}); add('golem',{st:1}); add('rainha',{st:1}); add('dragao',{phase:3});
  const f = createFx(); f.consume([{k:'puddle',x:p.x,y:p.y,r:60,t:3,c:0},{k:'puddle',x:p.x+50,y:p.y,r:60,t:3,c:1},{k:'boom',x:p.x,y:p.y,r:100,col:'#9fe8ff',ice:1}], w); f.update(.05);
  ok(f.counts().puddles === 2);
  const cv = document.createElement('canvas'); cv.width = 400; cv.height = 300;
  drawWorld(cv.getContext('2d'), w, {x:p.x,y:p.y,z:1,W:400,H:300,dpr:1,time:1}, .5, buildSprites(), createGround(MAPS[4],1), f, {p1:buildPlayerSprite('mago')}, 'p1'); ok(true)
})
