import {test,eq,ok} from './t.js';
import {clamp,d2,fmtTime,shuffle} from '../core/math.js';
test('math: clamp', () => { eq(clamp(5,0,3),3); eq(clamp(-1,0,3),0); eq(clamp(2,0,3),2) })
test('math: d2', () => eq(d2(0,0,3,4),25))
test('math: fmtTime', () => { eq(fmtTime(0),'0:00'); eq(fmtTime(65.9),'1:05'); eq(fmtTime(600),'10:00') })
test('math: shuffle mantém itens', () => eq(shuffle([1,2,3,4]).sort(),[1,2,3,4]))
