import {test,eq,ok,near} from './t.js';
import {advance} from '../loop.js';
test('loop: passos fixos', () => { const r = advance(0, 0.1); eq(r.steps, 3); near(r.acc, 0.1 - 3/30) })
test('loop: acumulador limita a 4 passos', () => { const r = advance(0, 5); eq(r.steps, 4); ok(r.acc < 1/30 + 1e-9) })
test('loop: alpha entre 0 e 1', () => { const r = advance(0, 0.05); ok(r.alpha >= 0 && r.alpha <= 1) })
test('loop: dt negativo não anda', () => { const r = advance(0, -1); eq(r.steps, 0) })
