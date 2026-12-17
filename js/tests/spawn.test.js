import {test,eq,ok,near} from './t.js';
import {scale,spawnEnemy,spawning} from '../sim/spawn.js';
import {fakeWorld} from './fixtures.js';
test('spawn: escala com jogadores', () => { const w = fakeWorld(4); w.t = 0; const s = scale(w); near(s.hp, 1 + 0.6*3); near(s.spawn, 1 + 0.35*3); near(s.boss, 1 + 0.75*3) })
test('spawn: vida cresce com o tempo', () => { const w = fakeWorld(1); w.t = 150; near(scale(w).hp, 2) })
test('spawn: teto de 500 vira elite', () => { const w = fakeWorld(1); for (let i=0;i<500;i++) spawnEnemy(w,'gosma',100+i,100); eq(spawnEnemy(w,'gosma',100,100), null); eq(w.enemies.length, 500); ok(w.enemies.some(e=>e.elite)) })
test('spawn: elite não vira elite de novo', () => { const w = fakeWorld(1); for (let i=0;i<500;i++) spawnEnemy(w,'gosma',100,100); for (let i=0;i<600;i++) spawnEnemy(w,'gosma',100,100); ok(w.enemies.every(e=>!e.elite || e.r < 16*1.3+0.01)) })
test('spawn: chefão sai uma vez aos 540', () => { const w = fakeWorld(1); w.t = 539.9; spawning(w, 0.2); w.t = 540.1; spawning(w, 0.2); w.t = 540.3; spawning(w, 0.2); eq(w.enemies.filter(e=>e.type==='rei').length, 1); ok(w.events.some(e=>e.k==='boss'&&e.type==='rei')) })
test('spawn: mini-chefes aos 180 e 360', () => { const w = fakeWorld(1); w.t = 180.05; spawning(w, 0.01); ok(w.enemies.some(e=>e.type==='gosmonaGigante')); w.t = 360.05; spawning(w, 0.01); ok(w.enemies.some(e=>e.type==='touroGigante')) })
test('spawn: chefe ignora o teto', () => { const w = fakeWorld(1); for (let i=0;i<500;i++) spawnEnemy(w,'gosma',100,100); ok(spawnEnemy(w,'rei',200,200)) })
test('spawn: nasce dentro do mapa', () => { const w = fakeWorld(1); w.players[0].x = 10; w.players[0].y = 10; for (let i=0;i<50;i++){ const e = spawnEnemy(w,'gosma'); ok(e.x>=0&&e.y>=0&&e.x<=4800&&e.y<=4800) } })
test('spawn: no máximo 20 comuns por passo', () => { const w = fakeWorld(1); w.marks.start = 1; w.t = 400; spawning(w, 5); ok(w.enemies.filter(e=>!['gosmonaGigante','touroGigante','ouro'].includes(e.type)).length <= 20) })
test('spawn: primeira leva de 6 gosmas perto no começo', () => { const w = fakeWorld(1); spawning(w, 0.01); ok(w.enemies.filter(e=>e.type==='gosma').length >= 6) })
