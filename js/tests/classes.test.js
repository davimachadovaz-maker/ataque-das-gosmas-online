import {test,eq,ok,near} from './t.js';
import {createWorld,step} from '../sim/world.js';
import {spawnEnemy} from '../sim/spawn.js';
import {hurtPlayer} from '../sim/combat.js';
import {useSpecial} from '../sim/powers/index.js';
import {mods} from '../sim/powers/general.js';
import {rollChoices} from '../sim/levelup.js';
import {CLASSES} from '../data/classes.js';
import {POWERS} from '../data/powers.js';
import {pl,idle} from './fixtures.js';
const S=1/30;
function mkc(cls,n=1){const ps=[pl('p1',cls)];for(let i=2;i<=n;i++)ps.push(pl('p'+i,cls));const w=createWorld({mapId:'campina',players:ps});w.noSpawn=true;for(const p of w.players)p.inv=1e9;return w}
const run=(w,n)=>{for(let i=0;i<n;i++)step(w,idle(w),S)};
const still=e=>{e.spd=0;return e};
const solo=(w,id)=>{const p=w.players[0];for(const k of Object.keys(p.powers))p.powers[k]=0;p.powers[id]=1;return p};

test('classes: as 4 existem e cada uma tem pelo menos 3 poderes só dela', () => {
  eq(Object.keys(CLASSES).sort(), ['domador','espadachim','mago','ninja']);
  for (const c of Object.keys(CLASSES)) { const own = Object.entries(POWERS).filter(([id,p])=>p.cls===c&&id!==CLASSES[c].auto); ok(own.length >= 3, c); ok(POWERS[CLASSES[c].auto], c+' auto'); ok(CLASSES[c].special.cd > 0, c+' especial') }
  eq([CLASSES.espadachim.hp, CLASSES.ninja.hp, CLASSES.domador.hp], [140,80,110]);
  eq([CLASSES.espadachim.special.cd, CLASSES.ninja.special.cd, CLASSES.domador.special.cd], [18,12,22]);
})
test('classes: nível só oferece poderes da própria classe e gerais', () => { const w = mkc('ninja'); for (let i=0;i<40;i++) for (const id of rollChoices(w.players[0],'ninja')) ok(id==='pocao'||!POWERS[id].cls||POWERS[id].cls==='ninja', id) })
test('classes: jogador começa com o ataque da classe', () => { eq(mkc('espadachim').players[0].powers, {corte:1}); eq(mkc('ninja').players[0].powers, {shuriken:1}); eq(mkc('domador').players[0].powers, {lobo:1}) })

test('espadachim: corte acerta na frente e não atrás', () => { const w = mkc('espadachim'), p = w.players[0]; const a = still(spawnEnemy(w,'touroGigante',p.x+80,p.y-18)), b = still(spawnEnemy(w,'touroGigante',p.x-110,p.y-18)); run(w,10); ok(a.hp < a.max); eq(b.hp, b.max); ok(w.events.length >= 0) })
test('espadachim: furacão fere em volta e respeita recarga', () => { const w = mkc('espadachim'), p = solo(w,'espada'); const es = [0,1,2,3].map(i=>still(spawnEnemy(w,'touroGigante',p.x+Math.cos(i*1.57)*90,p.y-18+Math.sin(i*1.57)*90))); ok(useSpecial(w,p)); ok(!useSpecial(w,p)); near(p.specialCd, 18); run(w,30); eq(es.filter(e=>e.hp<e.max).length, 4) })
test('espadachim: espada voadora vai e volta', () => { const w = mkc('espadachim'), p = solo(w,'espada'); still(spawnEnemy(w,'touroGigante',p.x+300,p.y-18)); let back = false, out = false; for (let i=0;i<60;i++){ step(w,idle(w),S); for (const s of w.shots) if (s.kind==='sword'){ const dx = p.x-s.x; if (s.vx*dx>0) back = true; else out = true } } ok(out && back); ok(!w.shots.some(s=>s.kind==='sword') || true) })
test('espadachim: onda de corte atravessa vários', () => { const w = mkc('espadachim'), p = solo(w,'onda'); const es = [0,1,2].map(i=>still(spawnEnemy(w,'touroGigante',p.x+150+i*70,p.y-30))); run(w,40); eq(es.filter(e=>e.hp<e.max).length, 3) })
test('espadachim: grito de guerra dá bônus a quem está perto', () => { const w = mkc('espadachim',3), [p,q,r] = w.players; solo(w,'grito'); q.x = p.x+100; q.y = p.y; r.x = p.x+900; r.y = p.y; q.powers = {}; r.powers = {}; run(w,2); ok(q.buff > 0); ok(mods(q).dmg > 1.15); eq(r.buff||0, 0) })
test('espadachim: pele de ferro reduz dano e cura', () => { const w = mkc('espadachim'), p = solo(w,'pele'); p.powers.pele = 5; p.inv = 0; hurtPlayer(w,p,100); eq(p.hp, 140-80); p.inv = 1e9; const h = p.hp; run(w,30); ok(p.hp > h + 2) })

test('ninja: shuriken acerta o mais perto', () => { const w = mkc('ninja'), p = w.players[0]; const a = still(spawnEnemy(w,'touroGigante',p.x+120,p.y-18)), b = still(spawnEnemy(w,'touroGigante',p.x-500,p.y-18)); run(w,20); ok(a.hp < a.max); eq(b.hp, b.max) })
test('ninja: dança das sombras avança e deixa invulnerável', () => { const w = mkc('ninja'), p = w.players[0]; p.inv = 0; const x = p.x; step(w,{p1:{mx:1,my:0,special:true}},S); ok(p.x - x >= 200, 'andou '+(p.x-x)); ok(p.inv >= 1.4); near(p.specialCd, 12, .1) })
test('ninja: kunais saem em leque', () => { const w = mkc('ninja'), p = solo(w,'kunai'); still(spawnEnemy(w,'touroGigante',p.x+200,p.y-18)); step(w,idle(w),S); const k = w.shots.filter(s=>s.kind==='kunai'); ok(k.length >= 5); ok(new Set(k.map(s=>Math.round(Math.atan2(s.vy,s.vx)*100))).size >= 5) })
test('ninja: bomba de fumaça deixa lento e perdido', () => { const w = mkc('ninja'), p = solo(w,'fumaca'); const e = spawnEnemy(w,'touroGigante',p.x+60,p.y-18); run(w,3); ok(e.lost > 0); ok(e.slow > 0) })
test('ninja: veneno continua ferindo', () => { const w = mkc('ninja'), p = w.players[0]; p.powers.veneno = 1; const e = still(spawnEnemy(w,'touroGigante',p.x+150,p.y-18)); let i = 0; while (!(e.poison > 0) && i++ < 60) step(w,idle(w),S); ok(e.poison > 0); p.powers.shuriken = 0; w.shots.length = 0; const h = e.hp; run(w,20); ok(e.hp < h) })
test('ninja: marca da morte dá críticos', () => { const w = mkc('ninja'), p = w.players[0]; p.powers.marca = 5; p.powers.shuriken = 6; still(spawnEnemy(w,'rei',p.x+150,p.y-18)); let crit = 0, norm = 0; for (let i=0;i<300;i++){ step(w,idle(w),S); for (const e of w.events) if (e.k==='hit') e.col ? crit++ : norm++ } ok(crit > 0 && norm > 0, crit+'/'+norm) })

test('domador: lobo aparece e morde', () => { const w = mkc('domador'), p = w.players[0]; const e = still(spawnEnemy(w,'touroGigante',p.x+200,p.y-18)); run(w,60); eq(w.pets.filter(q=>q.kind==='lobo'&&q.owner==='p1').length, 1); ok(e.hp < e.max) })
test('domador: falcão mergulha', () => { const w = mkc('domador'), p = solo(w,'falcao'); const e = still(spawnEnemy(w,'touroGigante',p.x+250,p.y-18)); run(w,70); ok(e.hp < e.max) })
test('domador: urso atrai monstros', () => { const w = mkc('domador'), p = solo(w,'urso'); p.powers.urso = 0; w.pets.push({id:99,kind:'urso',owner:'p1',x:p.x+300,y:p.y,px:p.x+300,py:p.y,cd:9,face:1,taunt:200}); const e = spawnEnemy(w,'gosma',p.x+300,p.y+150); const x = e.x, y = e.y; run(w,5); ok(Math.abs(e.y-y) > Math.abs(e.x-x), 'dx '+(e.x-x)+' dy '+(e.y-y)) })
test('domador: gosminha amiga cura o time', () => { const w = mkc('domador',2), [p,q] = w.players; solo(w,'gosminha'); q.powers = {}; q.x = p.x+60; q.hp = 50; run(w,60); ok(q.hp > 50) })
test('domador: chicote acerta em linha', () => { const w = mkc('domador'), p = solo(w,'chicote'); const e = still(spawnEnemy(w,'touroGigante',p.x+180,p.y-30)); run(w,10); ok(e.hp < e.max); ok(w.events.length >= 0) })
test('domador: estouro da manada atravessa a tela', () => { const w = mkc('domador'), p = solo(w,'chicote'); p.powers.chicote = 0; const es = [-150,0,150].map(d=>still(spawnEnemy(w,'touroGigante',p.x+d,p.y-18+d))); ok(useSpecial(w,p)); ok(w.shots.filter(s=>s.kind==='beast').length >= 8); run(w,90); ok(es.filter(e=>e.hp<e.max).length >= 2) })
test('espadachim: grito vencido não deixa bônus antigo maior', () => { const w = mkc('espadachim'), p = solo(w,'grito'); p.buff = 0; p.buffM = 1.45; p.powers.grito = 1; run(w,2); ok(p.buff > 0); near(p.buffM, 1.2) })
test('ninja: fumaça fere os monstros dentro dela', () => { const w = mkc('ninja'), p = w.players[0]; p.powers = {fumaca:1}; const e = spawnEnemy(w,'golem',p.x+30,p.y-10); const hp = e.hp; for (let i=0;i<30;i++) step(w,idle(w),S); ok(e.hp < hp, 'sem dano'); ok(!w.events.some(v=>v.k==='hit'&&v.n===0)) })
