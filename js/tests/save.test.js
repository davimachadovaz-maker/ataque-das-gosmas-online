import {test,eq,ok} from './t.js';
import {loadSave,writeSave,recordRun} from '../save.js';
const mem = (init) => { const m = new Map(Object.entries(init||{})); return {getItem:k=>m.has(k)?m.get(k):null, setItem:(k,v)=>m.set(k,String(v))} }
test('save: vazio vira padrão', () => eq(loadSave(mem()).unlocked, ['campina']))
test('save: JSON quebrado vira padrão', () => eq(loadSave(mem({'gosmasOnline:save':'{oops'})).v, 1))
test('save: storage que explode vira padrão', () => eq(loadSave({getItem(){throw 1}}).v, 1))
test('save: escrever e ler de volta', () => { const m = mem(); const s = loadSave(m); s.name = 'Davi'; writeSave(s, m); eq(loadSave(m).name, 'Davi') })
test('save: campos faltando são completados', () => eq(loadSave(mem({'gosmasOnline:save':'{"v":1,"name":"X"}'})).unlocked, ['campina']))
test('save: vitória soma e registra', () => { const s = recordRun(loadSave(mem()), 'campina', {lvl:20, time:560, won:true}); eq(s.maps.campina.clears, 1); eq(s.maps.campina.bestLvl, 20) })
test('save: recorde não piora', () => { let s = recordRun(loadSave(mem()), 'campina', {lvl:20,time:300,won:false}); s = recordRun(s,'campina',{lvl:5,time:100,won:false}); eq(s.maps.campina.bestLvl, 20); eq(s.maps.campina.bestTime, 300) })
test('save: vencer libera o mapa seguinte de cada mapa', () => { let s = loadSave(mem()); s = recordRun(s,'campina',{lvl:9,time:300,won:true}); eq(s.unlocked, ['campina','floresta']); s = recordRun(s,'deserto',{lvl:9,time:300,won:true}); ok(s.unlocked.includes('gelo')); s = recordRun(s,'vulcao',{lvl:9,time:300,won:true}); eq(s.maps.vulcao.clears, 1) })
test('save: mapas desconhecidos somem e mapa escolhido precisa estar liberado', () => { const s = loadSave(mem({'gosmasOnline:save':JSON.stringify({v:1,unlocked:['campina','__proto__','xyz','floresta'],map:'vulcao'})})); eq(s.unlocked, ['campina','floresta']); eq(s.map, 'campina'); const t = loadSave(mem({'gosmasOnline:save':JSON.stringify({v:1,unlocked:['floresta'],map:'floresta'})})); eq(t.unlocked, ['campina','floresta']); eq(t.map, 'floresta') })
test('save: quem já venceu um mapa na versão antiga ganha o seguinte liberado', () => { const s = loadSave(mem({'gosmasOnline:save':JSON.stringify({v:1,maps:{campina:{bestLvl:27,bestTime:322,clears:1},gelo:{bestLvl:3,bestTime:20,clears:0}},unlocked:['campina']})})); eq(s.unlocked, ['campina','floresta']) })
