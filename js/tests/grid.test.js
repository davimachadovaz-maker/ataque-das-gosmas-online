import {test,eq,ok} from './t.js';
import {Grid} from '../core/grid.js';
import {removeDead} from '../core/pool.js';
test('grid: acha vizinho e ignora longe', () => {
  const g = new Grid(64), a = {x:10,y:10}, b = {x:70,y:20}, c = {x:900,y:900}
  g.insert(a); g.insert(b); g.insert(c)
  const out = g.query(30, 15, 50, [])
  ok(out.includes(a) && out.includes(b), 'a e b'); ok(!out.includes(c), 'sem c')
})
test('grid: clear esvazia', () => { const g = new Grid(); g.insert({x:1,y:1}); g.clear(); eq(g.query(1,1,10,[]).length, 0) })
test('grid: coordenadas negativas e borda do mapa', () => { const g = new Grid(64), e = {x:-5,y:4799}; g.insert(e); ok(g.query(0,4790,20,[]).includes(e)) })
test('pool: removeDead', () => { const a = [{d:1,dead:1},{d:2},{d:3,dead:1},{d:4}]; eq(removeDead(a), 2); eq(a.map(o=>o.d).sort(), [2,4]) })
