import {test,eq,ok} from './t.js';
import {ENEMIES} from '../data/enemies.js';
import {POWERS,raioS,auraS,geloS} from '../data/powers.js';
import {CLASSES} from '../data/classes.js';
import {MAPS} from '../data/maps.js';
test('data: todo poder tem descrição por nível', () => { for (const [id,p] of Object.entries(POWERS)) { ok(p.max >= 3, id); if (Array.isArray(p.d)) eq(p.d.length, p.max + 1, id) } })
test('data: mago tem 8 poderes (auto + 7) e gerais são 7', () => { eq(Object.values(POWERS).filter(p=>p.cls==='mago').length, 8); eq(Object.values(POWERS).filter(p=>!p.cls).length, 7) })
test('data: pool do mapa só usa monstros existentes e está em ordem', () => { const m = MAPS[0]; for (const [t] of m.pool) ok(ENEMIES[t], t); ok(m.pool.every((q,i,a)=>!i||a[i-1][1]<=q[1])); ok(ENEMIES[m.boss[1]]); for (const [,t] of m.minis) ok(ENEMIES[t], t); eq(m.goal, 2000); eq(m.boss[0], .7); ok(m.pool.every(q=>q[1]>=0&&q[1]<1)) })
test('data: atributos crescem com nível', () => { ok(raioS(6,1,1).n > raioS(1,1,1).n); ok(auraS(5,1).dps > auraS(1,1).dps); ok(geloS(3,1,1).freeze > 0 && !geloS(2,1,1).freeze) })
test('data: especial do mago', () => { eq(CLASSES.mago.special.cd, 20) })
