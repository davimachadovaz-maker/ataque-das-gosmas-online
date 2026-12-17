import {test,eq,ok} from './t.js';
import {createHost} from '../net/host.js';
import {createClient} from '../net/client.js';
import {memoryPair} from '../net/memory.js';
import {spawnEnemy} from '../sim/spawn.js';
const save = n => ({name:n, cls:'mago', look:null});
function room(nGuests=1, names, unlocked){
  const host = createHost({me:'p1', save:{...save('Davi'), unlocked}, onLobby(){}, onEvent(){}});
  const guests = [];
  for (let i=0;i<nGuests;i++){
    const [a,b] = memoryPair(); host.addConn(a);
    const g = {lobby:null, start:null, events:[], closed:null, snaps:0};
    g.c = createClient({save:save(names?names[i]:'Amigo'+i), transport:b, onLobby:(l,m)=>{g.lobby=l;g.map=m}, onStart:(m,you)=>g.start={m,you}, onSnap:()=>g.snaps++, onEvent:l=>g.events.push(...l), onClose:r=>g.closed=r});
    g.t = b; g.hostSide = a; guests.push(g);
  }
  return {host, guests};
}
const ticks = (host, n, inp={mx:0,my:0}) => { for (let i=0;i<n;i++) host.tick(1/30, inp) };
test('sessão: convidado entra e aparece no saguão', () => { const {host,guests} = room(1); eq(host.lobby().length, 2); eq(guests[0].lobby.length, 2); eq(guests[0].lobby[1].name, 'Amigo0') })
test('sessão: o 5º jogador recebe sala cheia', () => { const {host,guests} = room(4); eq(host.lobby().length, 4); eq(guests[3].closed, 'full'); eq(guests[2].closed, null) })
test('sessão: começar cria mundo com os 2 jogadores', () => { const {host,guests} = room(1); const w = host.start('campina'); eq(w.players.length, 2); eq(guests[0].start.you, 'p2'); eq(guests[0].start.m.players.length, 2) })
test('sessão: entrada do convidado move o jogador dele', () => { const {host,guests} = room(1); const w = host.start('campina'); w.noSpawn = true; const x0 = w.players[1].x; guests[0].c.sendInput({mx:1,my:0}); ticks(host, 10); ok(w.players[1].x > x0 + 50, 'andou'); near0(w.players[0].x - 2400) })
function near0(v){ ok(Math.abs(v) < 1, 'anfitrião parado') }
test('sessão: espelho do convidado recebe o monstro do anfitrião', () => { const {host,guests} = room(1); const w = host.start('campina'); w.noSpawn = true; const p = w.players[1]; spawnEnemy(w,'gosma',p.x+200,p.y); ticks(host, 3); ok(guests[0].snaps > 0, 'chegou retrato'); ok(guests[0].start.m.enemies.length >= 1, 'tem monstro') })
test('sessão: entrada inválida é ignorada', () => {
  const {host,guests} = room(1, ['X'.repeat(50)]); eq(host.lobby()[1].name.length, 12);
  const w = host.start('campina'); w.noSpawn = true; const s = guests[0].t;
  for (const m of [null, 'lixo', 42, {t:'pick',i:'a'}, {t:'pick',i:9}, {t:'hello',name:{}}, {t:'???'}]) s.send('r', m);
  s.send('u', new Int8Array([2,127,-128,0]).buffer); s.send('u', new ArrayBuffer(1)); s.send('u', 'texto');
  ticks(host, 3); ok(w.players[1].x <= 2400 + 3*210/30 + 1 + 60, 'velocidade limitada'); eq(w.players.length, 2);
})
test('sessão: convidado sai e o jogador dele desconecta', () => { const {host,guests} = room(1); const w = host.start('campina'); guests[0].t.close(); eq(w.players[1].connected, false) })
test('sessão: anfitrião fecha e o convidado é avisado', () => { const {host,guests} = room(1); host.start('campina'); host.close(); ok(guests[0].closed, 'avisado') })
test('sessão: escolha de poder do convidado vale', () => {
  const {host,guests} = room(1); const w = host.start('campina'); w.noSpawn = true; const p = w.players[0];
  w.gems.push({x:p.x, y:p.y-14, v:9, a:0}); ticks(host, 1);
  eq(w.mode, 'level'); const ev = guests[0].events.find(e=>e.k==='level'); ok(ev && ev.choices.length >= 1, 'recebeu as opções');
  guests[0].c.pick(0); eq(w.picked.p2, true);
})
test('sessão: voltar para a sala deixa entrar de novo e avisa os convidados', () => {
  const {host,guests} = room(1); host.start('campina'); guests[0].lobby = null; host.backToLobby();
  eq(host.world, null); ok(guests[0].lobby && guests[0].lobby.length === 2, 'convidado viu o saguão');
  const [a,b] = memoryPair(); host.addConn(a); let l = null; createClient({save:save('Novo'), transport:b, onLobby:x=>l=x}); eq(l.length, 3);
})
test('sessão: aviso de nível leva os níveis atuais dos poderes', () => {
  const {host,guests} = room(1); const w = host.start('campina'); w.noSpawn = true; const p = w.players[0];
  w.gems.push({x:p.x, y:p.y-14, v:9, a:0}); ticks(host, 1);
  const ev = guests[0].events.find(e=>e.k==='level'); eq(ev.lv.length, ev.choices.length); eq(typeof ev.t, 'number');
})
test('sessão: convidado troca de classe no saguão', () => { const {host,guests} = room(1); guests[0].c.setClass('ninja'); eq(host.lobby()[1].cls, 'ninja'); eq(guests[0].lobby[1].cls, 'ninja') })
test('sessão: anfitrião troca de classe no saguão', () => { const {host,guests} = room(1); host.setClass('domador'); eq(host.lobby()[0].cls, 'domador'); eq(guests[0].lobby[0].cls, 'domador'); host.start('campina'); eq(host.world.players[0].cls, 'domador') })
test('sessão: classe inválida vira mago', () => { const {host,guests} = room(1); for (const c of ['__proto__','constructor',42,'x'.repeat(5000),null]) { guests[0].t.send('r',{t:'cls',cls:c}); eq(host.lobby()[1].cls, 'mago', String(c).slice(0,12)) } })
test('sessão: troca de classe depois de começar é ignorada', () => { const {host,guests} = room(1); guests[0].c.setClass('ninja'); host.start('campina'); guests[0].c.setClass('domador'); eq(host.lobby()[1].cls, 'ninja'); eq(host.world.players[1].cls, 'ninja') })
test('sessão: partida usa a classe escolhida de cada um', () => { const {host,guests} = room(1); guests[0].c.setClass('espadachim'); host.start('campina'); eq(guests[0].start.m.players[1].cls, 'espadachim'); eq(host.world.players[1].powers, {corte:1}) })
test('sessão: depois de voltar para a sala o convidado troca de classe de novo', () => { const {host,guests} = room(1); guests[0].c.setClass('ninja'); host.start('campina'); host.backToLobby(); guests[0].c.setClass('domador'); eq(host.lobby()[1].cls, 'domador') })
test('sessão: anfitrião escolhe mapa liberado e o convidado vê', () => { const {host,guests} = room(1, null, ['campina','floresta','deserto']); eq(guests[0].map, 'campina'); ok(host.setMap('deserto')); eq(host.map, 'deserto'); eq(guests[0].map, 'deserto'); const w = host.start(); eq(w.map.id, 'deserto'); eq(guests[0].start.m.map.id, 'deserto') })
test('sessão: mapa trancado ou inventado é ignorado', () => { const {host,guests} = room(1, null, ['campina','floresta']); ok(!host.setMap('vulcao')); ok(!host.setMap('__proto__')); eq(host.map, 'campina'); eq(guests[0].map, 'campina'); eq(host.start('vulcao').map.id, 'campina') })
test('sessão: não troca de mapa com a partida rolando', () => { const {host} = room(1, null, ['campina','floresta']); host.start(); ok(!host.setMap('floresta')); host.backToLobby(); ok(host.setMap('floresta')) })
test('sessão: convidado não consegue mandar trocar o mapa', () => { const {host,guests} = room(1, null, ['campina','floresta']); guests[0].t.send('r', {t:'map', id:'floresta'}); eq(host.map, 'campina') })
