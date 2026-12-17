import {test,eq,ok} from './t.js';
import {need,addXp,rollChoices,choosePower,tickLevel} from '../sim/levelup.js';
import {POWERS} from '../data/powers.js';
import {fakeWorld,fakePlayer} from './fixtures.js';
test('levelup: need cresce', () => { eq(need(1), 5); ok(need(10) > need(5)); ok(need(3,4) > need(3,1)) })
test('levelup: duas subidas abrem dois menus', () => { const w = fakeWorld(1); addXp(w, need(1) + need(2)); eq(w.pending, 2); eq(w.mode, 'level'); choosePower(w, 'p1', 0); eq(w.mode, 'level'); choosePower(w, 'p1', 0); eq(w.mode, 'play') })
test('levelup: escolhas sem repetir e sem maxados', () => { const p = fakePlayer('mago'); p.powers.raio = 6; for (let i=0;i<50;i++){ const c = rollChoices(p, 'mago'); eq(new Set(c).size, c.length); ok(!c.includes('raio')); eq(c.length,3) } })
test('levelup: tudo no máximo oferece poção', () => { const p = fakePlayer('mago'); for (const [id,q] of Object.entries(POWERS)) if (!q.cls || q.cls==='mago') p.powers[id] = q.max; eq(rollChoices(p,'mago'), ['pocao']) })
test('levelup: tempo esgotado escolhe sozinho', () => { const w = fakeWorld(1); addXp(w, need(1)); tickLevel(w, 12.1); eq(w.mode, 'play') })
test('levelup: índice inválido é recusado', () => { const w = fakeWorld(1); addXp(w, need(1)); eq(choosePower(w,'p1',7), false); eq(choosePower(w,'zz',0), false) })
test('levelup: dois jogadores, só avança quando os dois escolhem', () => { const w = fakeWorld(2); addXp(w, need(1,2)); choosePower(w,'p1',0); eq(w.mode,'level'); eq(choosePower(w,'p1',0), false); choosePower(w,'p2',1); eq(w.mode,'play') })
test('levelup: coração aumenta vida máxima', () => { const w = fakeWorld(1); addXp(w, need(1)); w.choices.p1=['coracao']; const m=w.players[0].max; choosePower(w,'p1',0); eq(w.players[0].max, m+20) })
