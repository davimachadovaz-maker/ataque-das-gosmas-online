import {test,eq,ok} from './t.js';
import {createWorld,step} from '../sim/world.js';
import {spawnEnemy} from '../sim/spawn.js';
import {hit,kill} from '../sim/combat.js';
import {mods} from '../sim/powers/general.js';
import {ENEMIES} from '../data/enemies.js';
import {MAPS,mapById} from '../data/maps.js';
import {pl,idle} from './fixtures.js';
const S=1/30;
function mkm(mapId,n=1){const ps=[];for(let i=1;i<=n;i++)ps.push(pl('p'+i));const w=createWorld({mapId,players:ps});w.noSpawn=true;return w}
const run=(w,s)=>{for(let i=0;i<Math.round(s/S);i++)step(w,idle(w),S)};
const IDS=['campina','floresta','deserto','gelo','vulcao'];

test('mapas: são 5, em ordem, e cada um mais difícil', () => { eq(MAPS.map(m=>m.id), IDS); for (let i=1;i<5;i++){ const a=MAPS[i-1].mult,b=MAPS[i].mult; ok(b.hp>a.hp&&b.dmg>a.dmg&&b.spawn>=a.spawn, MAPS[i].id) } })
test('mapas: pool, minis e chefão existem, meta 2000 e chefão aos 70%', () => { for (const m of MAPS) { for (const [t] of m.pool) ok(ENEMIES[t], m.id+' '+t); ok(m.pool.every((q,i,a)=>!i||a[i-1][1]<=q[1]), m.id); eq(m.minis.map(q=>q[0]), [.3,.55], m.id); for (const [,t] of m.minis) ok(ENEMIES[t]&&ENEMIES[t].mini, m.id+' '+t); ok(ENEMIES[m.boss[1]].boss, m.id); eq(m.goal, 2000); eq(m.boss[0], .7); eq(m.size, 4800); ok(m.ground&&m.ground.deco, m.id) } })
test('mapas: cada mapa novo tem 3 monstros que só aparecem nele', () => { const seen={}; for (const m of MAPS) for (const [t] of m.pool) (seen[t]=seen[t]||new Set()).add(m.id); for (const m of MAPS.slice(1)) eq(m.pool.filter(([t])=>seen[t].size===1).length, 3, m.id) })
test('mapas: id desconhecido vira campina', () => { eq(mapById('xyz').id, 'campina'); eq(mapById('__proto__').id, 'campina') })

test('floresta: morcego anda em zigue-zague', () => { const w = mkm('floresta'); const p = w.players[0]; p.inv = 1e9; const e = spawnEnemy(w,'morcego',p.x+500,p.y-18); const ys=[]; for (let i=0;i<30;i++){ step(w,idle(w),S); ys.push(e.y) } ok(Math.max(...ys)-Math.min(...ys) > 20) })
test('floresta: fantasma some, não leva dano escondido e volta', () => { const w = mkm('floresta'); const p = w.players[0]; p.inv = 1e9; p.powers = {}; const e = spawnEnemy(w,'fantasma',p.x+600,p.y); let hid=false; for (let i=0;i<180&&!hid;i++){ step(w,idle(w),S); hid=!!e.hide } ok(hid,'nunca sumiu'); const hp=e.hp; hit(w,e,5); eq(e.hp, hp); let back=false; for (let i=0;i<90&&!back;i++){ step(w,idle(w),S); back=!e.hide } ok(back,'ficou escondido') })
test('floresta: fantasma escondido não fere', () => { const w = mkm('floresta'); const p = w.players[0]; const e = spawnEnemy(w,'fantasma',p.x,p.y-18); e.hide=1; e.ht=5; step(w,idle(w),S); eq(p.hp, p.max) })
test('floresta: cogumelo solta esporos que ferem', () => { const w = mkm('floresta'); const p = w.players[0]; spawnEnemy(w,'cogumelo',p.x+100,p.y-18).cd=0; step(w,idle(w),S); const g = w.zones.find(z=>z.k==='gas'); ok(g,'sem nuvem'); ok(w.events.some(e=>e.k==='puddle')); p.inv=0; const hp=p.hp; w.enemies.length=0; g.x=p.x; g.y=p.y-18; step(w,idle(w),S); ok(p.hp < hp) })
test('deserto: múmia levanta uma vez e conta uma morte só', () => { const w = mkm('deserto'); const e = spawnEnemy(w,'mumia',100,100); kill(w,e); ok(!e.dead,'morreu de vez'); eq(w.kills, 0); eq(w.gems.length, 0); ok(e.hp > 0); e.rise=0; e.hide=0; kill(w,e); ok(e.dead); eq(w.kills, 1) })
test('deserto: múmia caída não leva dano até levantar', () => { const w = mkm('deserto'); const p = w.players[0]; p.inv=1e9; const e = spawnEnemy(w,'mumia',p.x+300,p.y); kill(w,e); const hp=e.hp; hit(w,e,5); eq(e.hp, hp); run(w,1.5); hit(w,e,5); ok(e.hp < hp) })
test('deserto: verme anda escondido, avisa e sai do chão ferindo', () => { const w = mkm('deserto'); const p = w.players[0]; const e = spawnEnemy(w,'verme',p.x+150,p.y-18); step(w,idle(w),S); ok(e.hide,'não se escondeu'); let warned=false,hurt=false; for (let i=0;i<120;i++){ step(w,idle(w),S); if (w.events.some(v=>v.k==='warn')) warned=true; if (p.hp<p.max){ hurt=true; break } } ok(warned,'sem aviso'); ok(hurt,'não feriu') })
test('gelo: pinguim-bomba explode azul', () => { const w = mkm('gelo'); const p = w.players[0]; p.inv=99; spawnEnemy(w,'pinguim',p.x+60,p.y-18); let col=null; for (let i=0;i<40;i++){ step(w,idle(w),S); const b=w.events.find(v=>v.k==='boom'); if (b) col=b.col } eq(col, '#9fe8ff') })
test('gelo: yeti joga bola de neve grande', () => { const w = mkm('gelo'); const p = w.players[0]; p.inv=1e9; const e = spawnEnemy(w,'yeti',p.x+300,p.y); e.cd=0; run(w,1); const b = w.ebullets[0]; ok(b,'sem bola'); ok(b.r >= 14) })
test('gelo: gosma de gelo deixa o jogador lento', () => { const w = mkm('gelo'); const p = w.players[0]; const v0 = mods(p).spd; spawnEnemy(w,'gelada',p.x,p.y-18); step(w,idle(w),S); ok(p.chill > 0); ok(mods(p).spd < v0); w.enemies.length=0; run(w,3); eq(p.chill, 0) })
test('vulcão: gosma de lava deixa poça de fogo que fere', () => { const w = mkm('vulcao'); const p = w.players[0]; p.inv=1e9; const e = spawnEnemy(w,'lava',p.x+400,p.y); e.cd=0; step(w,idle(w),S); const f = w.zones.find(z=>z.k==='fire'); ok(f,'sem fogo'); p.inv=0; e.dead=true; f.x=p.x; f.y=p.y-18; f.t=2; step(w,idle(w),S); ok(p.hp < p.max) })
test('vulcão: golem avisa antes da pancada', () => { const w = mkm('vulcao'); const p = w.players[0]; p.inv=1e9; const e = spawnEnemy(w,'golem',p.x+80,p.y-18); e.cd=0; step(w,idle(w),S); ok(w.events.some(v=>v.k==='warn'),'sem aviso'); p.inv=0; let hurt=false; for (let i=0;i<40;i++){ step(w,idle(w),S); if (w.events.some(v=>v.k==='boom')){ hurt=p.hp<p.max; break } } ok(hurt,'pancada não feriu') })
test('mini: múmia gigante chama múmias', () => { const w = mkm('deserto'); const p = w.players[0]; p.inv=1e9; spawnEnemy(w,'mumiaGigante',p.x+400,p.y); run(w,8); ok(w.enemies.some(e=>e.type==='mumia')) })
test('zonas: poças têm limite', () => { const w = mkm('vulcao'); const p = w.players[0]; p.inv=1e9; for (let i=0;i<300;i++){ const e=spawnEnemy(w,'lava',p.x+400+i,p.y); if(e) e.cd=0 } run(w,2); ok(w.zones.length <= 160, 'zonas '+w.zones.length) })
const BOSS={rainha:['floresta',2],farao:['deserto',3],dragao:['gelo',3],reiVulcao:['vulcao',4]};
function bossW(type,fr=1){ const w = mkm(BOSS[type][0]); const p = w.players[0]; p.inv=1e9; p.powers={}; const e = spawnEnemy(w,type,p.x+350,p.y); e.hp = e.max*fr; return [w,e,p] }
test('chefões: número de fases e última fase mais rápida', () => { for (const [t,[,n]] of Object.entries(BOSS)) { const P = ENEMIES[t].phases; eq(P.length, n, t); eq(P[0].hp, 1, t); ok(P.every((q,i)=>!i||q.hp<P[i-1].hp), t); ok(P[n-1].spd > P[0].spd, t) } })
test('chefões: muda de fase no limite e avisa', () => { const [w,e] = bossW('farao',.6); step(w,idle(w),S); eq(e.phase, 2); ok(w.events.some(v=>v.k==='phase'&&v.type==='farao'&&v.n===2)) })
test('chefões: dano grande pula direto para a fase certa', () => { const [w,e] = bossW('reiVulcao'); step(w,idle(w),S); eq(e.phase, 1); e.hp = e.max*.2; step(w,idle(w),S); eq(e.phase, 4); run(w,2); ok(!e.dead); eq(e.phase, 4) })
test('chefões: todos chamam ajudantes em até 10 s', () => { for (const t of Object.keys(BOSS)) { const [w] = bossW(t); run(w,10); ok(w.enemies.length > 1, t) } })
test('chefões: pancada no chão avisa antes de ferir', () => { const [w,e,p] = bossW('farao',.6); let warn=-1,hurt=-1; for (let i=0;i<240&&hurt<0;i++){ step(w,idle(w),S); if (warn<0&&w.events.some(v=>v.k==='warn')) { warn=i; p.inv=0; p.x=w.zones.find(z=>z.k==='slam').x; p.y=w.zones.find(z=>z.k==='slam').y+18; e.x=p.x+900 } if (warn>=0&&p.hp<p.max) hurt=i } ok(warn>=0,'sem aviso'); ok(hurt>warn,'sem dano depois do aviso') })
test('chefões: rainha mergulha na fase 2', () => { const [w,e] = bossW('rainha',.4); let dove=false; for (let i=0;i<150&&!dove;i++){ step(w,idle(w),S); dove = e.st===2 } ok(dove) })
test('chefões: gelo do dragão deixa lento', () => { const [w,e,p] = bossW('dragao'); p.inv=0; p.hp=1e6; p.max=1e6; let slow=false; for (let i=0;i<150&&!slow;i++){ step(w,idle(w),S); slow = p.chill>0 } ok(slow) })
test('chefões: rei gosma continua com 2 fases', () => { const w = mkm('campina'); const r = spawnEnemy(w,'rei',w.players[0].x+400,w.players[0].y); r.hp = r.max*.49; step(w,idle(w),S); eq(r.phase, 2) })
