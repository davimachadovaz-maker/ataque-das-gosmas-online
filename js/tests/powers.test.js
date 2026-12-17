import {test,eq,ok,near} from './t.js';
import {step} from '../sim/world.js';
import {spawnEnemy} from '../sim/spawn.js';
import {hurtPlayer} from '../sim/combat.js';
import {useSpecial} from '../sim/powers/index.js';
import {mods} from '../sim/powers/general.js';
import {rand} from '../core/math.js';
import {mk,idle} from './fixtures.js';
const S=1/30;
test('mago: raio acerta o mais perto', () => { const w = mk(); const p = w.players[0]; p.inv=99; const a = spawnEnemy(w,'grande',p.x+100,p.y-18), b = spawnEnemy(w,'grande',p.x+400,p.y-18); a.spd=b.spd=0; for (let i=0;i<20;i++) step(w,idle(w),S); ok(a.hp < a.max || a.dead); eq(b.hp, b.max) })
test('mago: especial respeita recarga', () => { const w = mk(); const p = w.players[0]; ok(useSpecial(w,p)); ok(!useSpecial(w,p)); near(p.specialCd, 20) })
test('mago: especial pela entrada', () => { const w = mk(); const p = w.players[0]; step(w,{p1:{mx:0,my:0,special:true}},S); ok(p.specialCd > 19) })
test('mago: chuva de meteoros causa dano na área', () => { const w = mk(); const p = w.players[0]; p.inv=99; p.powers.raio=0; for (let i=0;i<30;i++) spawnEnemy(w,'grande',p.x+rand(-200,200),p.y+rand(-200,200)); w.enemies.forEach(e=>e.spd=0); useSpecial(w,p); for (let i=0;i<90;i++) step(w,idle(w),S); ok(w.enemies.filter(e=>e.hp<e.max).length + w.kills >= 5) })
test('mago: gelo nível 3 congela', () => { const w = mk(); const p = w.players[0]; p.inv=99; p.powers.raio = 0; p.powers.gelo = 3; const e = spawnEnemy(w,'touroGigante',p.x+150,p.y-18); e.spd=0; for (let i=0;i<120;i++) step(w,idle(w),S); ok(e.wasFrozen) })
test('mago: escudo bloqueia um golpe', () => { const w = mk(); const p = w.players[0]; p.shield = 1; hurtPlayer(w,p,20); eq(p.hp, p.max); eq(p.shield, 0) })
test('mago: escudo arcano recarrega', () => { const w = mk(); const p = w.players[0]; p.powers.escudo = 1; for (let i=0;i<10;i++) step(w,idle(w),S); eq(p.shield, 1) })
test('mago: estrelas acertam quem encosta', () => { const w = mk(); const p = w.players[0]; p.inv=99; p.powers.raio=0; p.powers.estrelas=1; const e = spawnEnemy(w,'touroGigante',p.x+74,p.y-18); e.spd=0; for (let i=0;i<60;i++) step(w,idle(w),S); ok(e.hp < e.max) })
test('mago: aura queima perto', () => { const w = mk(); const p = w.players[0]; p.inv=99; p.powers.raio=0; p.powers.aura=1; const e = spawnEnemy(w,'touroGigante',p.x+40,p.y-18); e.spd=0; for (let i=0;i<30;i++) step(w,idle(w),S); ok(e.hp < e.max) })
test('mago: cadeia pula entre inimigos', () => { const w = mk(); const p = w.players[0]; p.inv=99; p.powers.raio=0; p.powers.cadeia=1; const es=[0,1,2].map(i=>spawnEnemy(w,'touroGigante',p.x+120+i*100,p.y-18)); es.forEach(e=>e.spd=0); for (let i=0;i<60;i++) step(w,idle(w),S); eq(es.filter(e=>e.hp<e.max).length, 3) })
test('mago: trovão e meteoro causam dano', () => { const w = mk(); const p = w.players[0]; p.inv=99; p.powers.raio=0; p.powers.trovao=1; p.powers.meteoro=1; const e = spawnEnemy(w,'touroGigante',p.x+200,p.y-18); e.spd=0; for (let i=0;i<180;i++) step(w,idle(w),S); ok(e.hp < e.max - 60) })
test('gerais: poder aumenta dano e recarga diminui', () => { const p = mk().players[0]; p.powers.poder = 2; p.powers.recarga = 2; near(mods(p).dmg, 1.3); near(mods(p).cd, 1 - 0.16) })
