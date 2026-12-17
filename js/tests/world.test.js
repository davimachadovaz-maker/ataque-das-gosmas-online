import {test,eq,ok} from './t.js';
import {createWorld,step} from '../sim/world.js';
import {spawnEnemy} from '../sim/spawn.js';
import {kill} from '../sim/combat.js';
import {mk,pl,idle} from './fixtures.js';
const S=1/30;
test('mundo: cria jogador no centro com vida da classe', () => { const w = createWorld({mapId:'campina', players:[pl('p1')]}); eq(w.players.length,1); eq(w.players[0].max, 90); eq(w.players[0].x, 2400) })
test('mundo: jogador anda com a entrada', () => { const w = mk(); const p = w.players[0]; step(w,{p1:{mx:1,my:0}},S); ok(p.x > 2400) })
test('mundo: monstro anda para o jogador mais perto', () => { const w = mk(); const p = w.players[0]; const e = spawnEnemy(w,'gosma',p.x+300,p.y); const d0 = e.x - p.x; step(w, idle(w), S); ok(e.x - p.x < d0) })
test('combate: contato fere e dá invulnerável', () => { const w = mk(); const p = w.players[0]; spawnEnemy(w,'gosma',p.x,p.y-18); step(w,idle(w),S); ok(p.hp < p.max); const hp = p.hp; step(w,idle(w),S); eq(p.hp, hp) })
test('combate: morte dupla conta uma vez', () => { const w = mk(); const e = spawnEnemy(w,'gosma',100,100); kill(w,e); kill(w,e); eq(w.kills, 1); eq(w.gems.length, 1) })
test('combate: bomba explode depois do pavio', () => { const w = mk(); const p = w.players[0]; p.inv = 99; spawnEnemy(w,'bomba',p.x+60,p.y-18); for (let i=0;i<40;i++) step(w,idle(w),S); ok(w.enemies.every(e=>e.type!=='bomba')) })
test('combate: gosmona divide em duas', () => { const w = mk(); const e = spawnEnemy(w,'grande',100,100); kill(w,e); step(w,idle(w),S); eq(w.enemies.filter(q=>q.type==='mini').length, 2) })
test('coleta: cristal perto dá XP', () => { const w = mk(); const p = w.players[0]; w.gems.push({x:p.x+5,y:p.y-14,v:3,dead:false}); step(w,idle(w),S); eq(w.xp, 3) })
test('fim: solo com vida 0 perde', () => { const w = mk(); w.players[0].hp = 1; spawnEnemy(w,'gosma',w.players[0].x,w.players[0].y-18); step(w,idle(w),S); eq(w.mode,'lost') })
test('fim: matar o rei com a meta batida vence', () => { const w = mk(); w.kills = 2000; const r = spawnEnemy(w,'rei',100,100); kill(w,r); step(w,idle(w),S); eq(w.mode,'won') })
test('fim: rei morto antes da meta não vence ainda', () => { const w = mk(); w.kills = 1500; const r = spawnEnemy(w,'rei',100,100); kill(w,r); step(w,idle(w),S); eq(w.mode,'play'); w.kills = 2000; step(w,idle(w),S); eq(w.mode,'won') })
test('fim: meta batida sem rei não vence', () => { const w = mk(); w.kills = 5000; step(w,idle(w),S); eq(w.mode,'play') })
test('combate: gosma dourada não conta como morte', () => { const w = mk(); const g = spawnEnemy(w,'ouro',100,100); kill(w,g); eq(w.kills, 0) })
test('chefe: rei muda de fase abaixo de 50%', () => { const w = mk(); const r = spawnEnemy(w,'rei',w.players[0].x+400,w.players[0].y); r.hp = r.max*0.49; step(w,idle(w),S); eq(r.phase, 2) })
test('chefe: gosmona gigante solta 4 gosmonas', () => { const w = mk(); const e = spawnEnemy(w,'gosmonaGigante',100,100); kill(w,e); eq(w.enemies.filter(q=>q.type==='grande').length, 4) })
test('mundo: nível pausa a simulação', () => { const w = mk(); w.mode='level'; w.levelTimer=12; w.picked={p1:false}; w.choices={p1:['botas']}; const e = spawnEnemy(w,'gosma',w.players[0].x+300,w.players[0].y); const x=e.x; step(w,idle(w),S); eq(e.x, x) })
test('coleta: itens no chão têm limite de 30', () => { const w = mk(); for (let i=0;i<5000;i++){ const e = spawnEnemy(w,'gosma',100,100); kill(w,e); w.enemies.length = 0 } ok(w.items.length <= 30, 'itens: '+w.items.length) })
