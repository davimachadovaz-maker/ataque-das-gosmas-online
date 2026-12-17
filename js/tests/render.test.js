import {test,eq,ok} from './t.js';
import {buildSprites,buildPlayerSprite} from '../render/sprites.js';
import {createFx} from '../render/fx.js';
import {createGround} from '../render/ground.js';
import {ENEMIES} from '../data/enemies.js';
import {MAPS} from '../data/maps.js';
test('render: banco tem sprite de todo monstro', () => { const b = buildSprites(); for (const t of Object.keys(ENEMIES)) ok(b.enemy[t] && b.enemy[t].img.width > 0 && b.enemy[t].flash.width > 0, t) })
test('render: banco tem cristais, itens e dígitos', () => { const b = buildSprites(); ok(b.gem.length === 3); ok(b.item.heart && b.item.magnet); eq(Object.keys(b.digits.white).length, 12) })
test('render: sprite do mago', () => { const s = buildPlayerSprite('mago', null); ok(s.img.width > 0) })
test('render: fx respeita limites', () => { const f = createFx(); const ev = []; for (let i=0;i<1000;i++) ev.push({k:'hit',x:0,y:0,n:5},{k:'kill',x:0,y:0,type:'gosma',r:16}); f.consume(ev, {}); ok(f.counts().parts <= 300 && f.counts().nums <= 60) })
test('render: chão guarda no máximo o limite de blocos', () => { const g = createGround(MAPS[0], 1); for (let i=0;i<60;i++) g.chunk(i,0); ok(g.cached() <= 24) })
