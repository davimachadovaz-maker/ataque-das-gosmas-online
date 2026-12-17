# Ataque das Gosmas Online — Etapa 1: motor otimizado + Mago + Mapa 1 (solo)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Objetivo:** uma versão solo jogável no navegador. Tem o Mago completo (ataque automático, 7 poderes
e o especial), os 7 poderes gerais e o Mapa 1 (Campina) com 10 minutos, 2 mini-chefes e o Rei Gosma
em 2 fases. A meta é rodar liso com 500 monstros.

**Arquitetura:**
- A simulação é **separada do desenho**:
  - `step(world, inputs, dt)` roda a 30 passos fixos por segundo sobre dados simples e gera uma lista
    de `events`.
  - O renderizador só lê o `world` e consome os `events`.
- Isso prepara a Etapa 2: o anfitrião roda `step`, e os convidados desenham estados recebidos com o
  mesmo renderizador.
- O `world` já tem uma lista de jogadores desde agora. No solo ela tem 1 jogador.
- O desenho usa sprites pré-renderizados, o chão em blocos de 512 em cache e uma grade espacial
  para todas as colisões.

**Tecnologia:**
- HTML, CSS e JavaScript em módulos ES, sem build e sem dependências nesta etapa.
- Servidor local: `python -m http.server 8080`.
- Os testes rodam num executor próprio dentro do navegador.

**Spec:** `docs/superpowers/specs/2026-12-17-gosmas-online-design.md`

**Etapas seguintes:** a Etapa 2 (multijogador) e as outras ganham planos próprios, escritos quando
esta etapa estiver pronta, em cima do código real.

## Restrições gerais

- Sem etapa de build. Só módulos ES carregados direto pelo `index.html`.
- Mapa de **4800 × 4800** unidades.
- A simulação roda em passo fixo de **1/30 s**, com no máximo 4 passos por quadro de desenho.
- No máximo **500 monstros vivos**. Acima disso, os novos viram **elite**: raio ×1,3, vida ×3, XP ×3
  e contorno dourado.
- Partida de **600 s**:
  - mini-chefes em **180 s** e **360 s**;
  - chefão final em **540 s**.
  - Vitória: o chefão final morre.
  - Derrota: todos os jogadores com `down`.
- Escala com o número de jogadores (n):
  - vida dos monstros × (1 + 0,6·(n−1));
  - monstros por segundo × (1 + 0,35·(n−1));
  - vida dos chefões × (1 + 0,75·(n−1)).
- Limites de efeitos: 300 partículas e 60 números de dano.
- Especial do Mago: **Chuva de Meteoros**, com recarga de 20 s.
- Estilo visual do jogo anterior:
  - contorno `#1b1f3b`;
  - fontes Lilita One (títulos e números) e Nunito (texto);
  - amarelo `#ffd23f` e coral `#ff4d5e` na interface;
  - grama `#86c96a`.
- Textos da interface em português do Brasil.
- `localStorage` com o prefixo `gosmasOnline:`. Nunca pode quebrar se o `localStorage` faltar ou
  estiver corrompido.
- Respeitar `prefers-reduced-motion`: sem tremor de tela e com 1/3 das partículas.
- Referência de comportamento e desenho: o jogo anterior (artefato
  `d2633d8a-6851-4b09-8dcf-42fc2124d909`, lido com `read_artifact`). Os inimigos, poderes, sons e o
  desenho do mago são portados de lá.

## Foco de revisão

1. **Aba escondida ou janela sem foco no meio da partida:**
   - ao voltar, o jogo não pode "pular" vários segundos;
   - as teclas não podem ficar presas;
   - no solo, o jogo pausa sozinho.

   O teste `loop: acumulador limita a 4 passos` vai na Tarefa 10.
2. **`localStorage` corrompido ou ausente:** o jogo abre com os padrões.

   O teste `save: JSON quebrado vira padrão` vai na Tarefa 9.
3. **Vários níveis de uma vez com todos os poderes no máximo:** aparece a Poção, e o menu reabre para
   cada nível pendente.

   O teste `levelup: tudo no máximo oferece poção` vai na Tarefa 4.
4. **Tela pequena (painel de 720 px, celular 375 px):**
   - HUD, cartas de poder e menus sem estourar a largura;
   - joystick de toque funcionando;
   - botão de especial com área de toque de 44 px ou mais.

   A verificação manual com `resize_window` vai na Tarefa 10.
5. **Monstro morto no mesmo passo por duas fontes** (por exemplo aura + explosão): a morte só é
   contada uma vez e o XP só cai uma vez.

   O teste `combate: morte dupla conta uma vez` vai na Tarefa 6.

---

### Tarefa 1: base do projeto, servidor e executor de testes

**Arquivos:**
- Criar: `index.html` (esqueleto: canvas `#cv` em `#stage` e um `<script type="module" src="js/main.js">`)
- Criar: `css/style.css` (vazio por enquanto)
- Criar: `js/main.js` (só `console.log('ok')`)
- Criar: `js/core/math.js`
- Criar: `tests.html`, `js/tests/t.js`, `js/tests/math.test.js`
- Criar: `.claude/launch.json`, `.gitignore`

**Interfaces:**
- Produz `js/core/math.js`:
  - `clamp(v,a,b)`;
  - `d2(ax,ay,bx,by)`, a distância ao quadrado;
  - `rand(a,b)`;
  - `pick(arr)`;
  - `shuffle(arr)`, que embaralha no lugar e devolve `arr`;
  - `fmtTime(sec)`, que devolve `"m:ss"`.
- Produz `js/tests/t.js`:
  - `test(name, fn)`;
  - `eq(a, b, msg)`, que compara com `JSON.stringify`;
  - `ok(cond, msg)`;
  - `near(a, b, eps=1e-6, msg)`;
  - `run()`: executa tudo, escreve em `#out` e define `window.__testResults = {pass, fail, failures:[{name, error}]}`.
- `tests.html` importa cada `js/tests/*.test.js`, uma linha por arquivo, e depois chama `run()`.

- [ ] **Passo 1:** iniciar o git. Rodar `git init -b main` na pasta, criar o `.gitignore` (com
  `.DS_Store`) e o `.claude/launch.json`:
  ```json
  {"version":"0.0.1","configurations":[{"name":"gosmas","runtimeExecutable":"python","runtimeArgs":["-m","http.server","8080"],"port":8080}]}
  ```
- [ ] **Passo 2:** escrever o teste que falha, `js/tests/math.test.js`:
  ```js
  test('math: clamp', () => { eq(clamp(5,0,3),3); eq(clamp(-1,0,3),0); eq(clamp(2,0,3),2) })
  test('math: d2', () => eq(d2(0,0,3,4),25))
  test('math: fmtTime', () => { eq(fmtTime(0),'0:00'); eq(fmtTime(65.9),'1:05'); eq(fmtTime(600),'10:00') })
  test('math: shuffle mantém itens', () => eq(shuffle([1,2,3,4]).sort(),[1,2,3,4]))
  ```
- [ ] **Passo 3:** rodar e ver falhar. Usar `preview_start` com o nome `gosmas`, navegar até
  `http://localhost:8080/tests.html` e ler `window.__testResults`.

  Esperado: o import de `math.js` falha, ou `fail > 0`.
- [ ] **Passo 4:** implementar `js/core/math.js`, o `t.js`, o `tests.html` e o esqueleto do `index.html`.
- [ ] **Passo 5:** rodar de novo. Esperado: `{pass:4, fail:0}`.
- [ ] **Passo 6:** fazer o commit em `main` com o spec, o plano e a base, usando a mensagem
  `chore: base do projeto e testes no navegador`. Depois criar a branch: `git switch -c etapa-1`.

### Tarefa 2: grade espacial e remoção sem lixo

**Arquivos:**
- Criar: `js/core/grid.js`, `js/core/pool.js`
- Teste: `js/tests/grid.test.js`

**Interfaces:**
- Produz `class Grid`:
  - `constructor(cell = 64)`;
  - `clear()`;
  - `insert(e)`, que usa `e.x` e `e.y`;
  - `query(x, y, r, out)`: esvazia `out` (`out.length = 0`), coloca nele toda entidade das células
    que tocam o quadrado `[x−r, x+r] × [y−r, y+r]` e devolve `out`. Quem chama faz o teste de
    distância exato.
  - As células ficam num `Map` com a chave numérica `cx * 4096 + cy`. Os arrays das células são
    reaproveitados entre os `clear()`: o `clear` zera `length` em vez de criar arrays novos.
- Produz `removeDead(arr) -> number`: tira do array todo item com `.dead` verdadeiro, no próprio
  array. Troca o item com o último e diminui `length`, sem manter a ordem, e devolve quantos tirou.

- [ ] **Passo 1:** escrever os testes que falham:
  ```js
  test('grid: acha vizinho e ignora longe', () => {
    const g = new Grid(64), a = {x:10,y:10}, b = {x:70,y:20}, c = {x:900,y:900}
    g.insert(a); g.insert(b); g.insert(c)
    const out = g.query(30, 15, 50, [])
    ok(out.includes(a) && out.includes(b), 'a e b'); ok(!out.includes(c), 'sem c')
  })
  test('grid: clear esvazia', () => { const g = new Grid(); g.insert({x:1,y:1}); g.clear(); eq(g.query(1,1,10,[]).length, 0) })
  test('grid: coordenadas negativas e borda do mapa', () => { const g = new Grid(64), e = {x:-5,y:4799}; g.insert(e); ok(g.query(0,4790,20,[]).includes(e)) })
  test('pool: removeDead', () => { const a = [{d:1,dead:1},{d:2},{d:3,dead:1},{d:4}]; eq(removeDead(a), 2); eq(a.map(o=>o.d).sort(), [2,4]) })
  ```
- [ ] **Passo 2:** rodar os testes. Esperado: falham, porque o import não existe.
- [ ] **Passo 3:** implementar `grid.js` e `pool.js`.
- [ ] **Passo 4:** rodar os testes. Esperado: `fail: 0`.
- [ ] **Passo 5:** fazer o commit com a mensagem `feat: grade espacial e removeDead`.

### Tarefa 3: tabelas de dados (monstros do Mapa 1, Mago, poderes, mapa)

**Arquivos:**
- Criar: `js/data/enemies.js`, `js/data/powers.js`, `js/data/classes.js`, `js/data/maps.js`
- Teste: `js/tests/data.test.js`

**Interfaces:**
- **`ENEMIES`** (`enemies.js`) é `{[type]: {r, hp, spd, dmg, xp, col, n, k?, bar?, heavy?, split?, boss?, mini?}}`.
  - Monstros portados do `ET` do jogo anterior: `gosma`, `rapida`, `grande` (`split`), `mini`,
    `cusp` (`k:'spit'`), `bomba` (`k:'bomb'`), `touro` (`k:'charge'`), `cura` (`k:'heal'`),
    `ouro` (`k:'gold'`).
  - Mini-chefes novos:
    - `gosmonaGigante`: r 48, hp 700, `k:'splitBoss'`, `mini:1`. Ao morrer, solta 4 `grande`.
    - `touroGigante`: r 40, hp 900, `k:'charge'`, `mini:1`, investida a 640.
  - Chefão: `rei`, com `boss:1` e `k:'king'`. Os números são do jogo anterior, com hp 2600.
  - Os morcegos, o fantasma e a Rainha ficam para o Mapa 2 (fora desta etapa).
- **`POWERS`** (`powers.js`) é `{[id]: {n, cls: 'mago'|null, max, ic, d: string[]}}`. `d[L]` descreve
  o que o nível L dá, com `d[0] = ''`.
  - **Mago:**

    | id | Nome | Níveis |
    |---|---|---|
    | `raio` | Raio Mágico | 6, é o ataque automático e começa no nível 1 |
    | `estrelas` | Estrelas Guardiãs | 5 |
    | `trovao` | Trovão | 5 |
    | `aura` | Aura de Fogo | 5 |
    | `gelo` | Bola de Gelo | 5 |
    | `meteoro` | Meteoro Pequeno | 5 |
    | `escudo` | Escudo Arcano | 5 |
    | `cadeia` | Raio em Cadeia | 5 |

  - **Gerais:**

    | id | Nome | Níveis | Efeito por nível |
    |---|---|---|---|
    | `botas` | Botas Velozes | 5 | +10% de velocidade |
    | `coracao` | Coração Forte | 5 | +20 de vida máxima e cura 40 |
    | `ima` | Ímã | 4 | +60 de raio |
    | `poder` | Poder | 5 | +15% de dano |
    | `recarga` | Recarga Rápida | 4 | −8% de recarga |
    | `armadura` | Armadura | 5 | −8% de dano recebido |
    | `sorte` | Sorte | 3 | +25% de chance de itens |

  - Também exporta `POTION = {n:'Poção', ic:'pot', d:'Cura 60 de vida'}`.
- **Funções de atributos** (`powers.js`), todas puras. `m` é o multiplicador de dano e `cd` o de recarga:
  - `raioS(L, m, cd)` devolve `{n, pierce, dmg, cd}` e porta `boltS`;
  - `estrelasS(L, m)` devolve `{n, r, dmg, spd}` e porta `orbS`;
  - `trovaoS(L, m, cd)` devolve `{n, cd, dmg}` e porta `zapS`;
  - `auraS(L, m)` devolve `{r, dps}`;
  - `geloS(L, m, cd)` devolve `{cd, dmg, r, slow, freeze}`. Do nível 3 em diante, `freeze` vale 0,8 s.
  - `meteoroS(L, m, cd)` devolve `{cd, n, r:90, dmg, warn:0.6}`;
  - `escudoS(L, cd)` devolve `{cd, allies}`. A recarga começa em 8 s e diminui com o nível; do
    nível 3 em diante, `allies` vale `true`.
  - `cadeiaS(L, m, cd)` devolve `{cd, jumps, range:140, dmg}`.
- **`CLASSES`** (`classes.js`) é `{mago: {n:'Mago', hp:90, spd:210, auto:'raio', special:{id:'meteoros', cd:20, n:12, r:320, dmg:80, dur:2}}}`.
- **`MAPS`** (`maps.js`) é `[{id:'campina', n:'Campina das Gosmas', size:4800, len:600, mult:{hp:1, dmg:1, spawn:1}, pool:[[type, fromSec, weight]...], minis:[[180,'gosmonaGigante'],[360,'touroGigante']], boss:[540,'rei'], gold:[50,65], ground:{base:'#86c96a', edge:'#2b5e35'}}]`.
  - `pool`: `gosma` 0, `rapida` 20, `cusp` 50, `bomba` 90, `grande` 130, `touro` 200, `cura` 280.
  - Os pesos vêm do `POOL` antigo.

- [ ] **Passo 1:** escrever os testes que falham:
  ```js
  test('data: todo poder tem descrição por nível', () => { for (const [id,p] of Object.entries(POWERS)) { ok(p.max >= 3, id); if (Array.isArray(p.d)) eq(p.d.length, p.max + 1, id) } })
  test('data: mago tem 8 poderes (auto + 7) e gerais são 7', () => { eq(Object.values(POWERS).filter(p=>p.cls==='mago').length, 8); eq(Object.values(POWERS).filter(p=>!p.cls).length, 7) })
  test('data: pool do mapa só usa monstros existentes e está em ordem', () => { const m = MAPS[0]; for (const [t,from] of m.pool) ok(ENEMIES[t], t); ok(m.pool.every((q,i,a)=>!i||a[i-1][1]<=q[1])) })
  test('data: atributos crescem com nível', () => { ok(raioS(6,1,1).n > raioS(1,1,1).n); ok(auraS(5,1).dps > auraS(1,1).dps); ok(geloS(3,1,1).freeze > 0 && !geloS(2,1,1).freeze) })
  test('data: especial do mago', () => { eq(CLASSES.mago.special.cd, 20) })
  ```
- [ ] **Passo 2:** rodar os testes. Esperado: falham.
- [ ] **Passo 3:** implementar as quatro tabelas, portando os números do jogo anterior quando existirem.
- [ ] **Passo 4:** rodar os testes. Esperado: `fail: 0`.
- [ ] **Passo 5:** fazer o commit com a mensagem `feat: tabelas de monstros, poderes, classe e mapa 1`.

### Tarefa 4: XP do time e subir de nível

**Arquivos:**
- Criar: `js/sim/levelup.js`
- Teste: `js/tests/levelup.test.js`

**Interfaces:**
- Consome: `POWERS`, `POTION` e `shuffle`.
- Produz:
  - `need(l) -> int`: a fórmula do jogo anterior, `floor(3 + l·2,6 + l²·0,3)`, multiplicada por
    `(1 + 0,25·(n−1))` quando chamada como `need(l, n)`.
  - `addXp(world, v)`: soma em `world.xp`. Enquanto `xp >= next`, sobe `world.lvl`, aumenta
    `world.pending` e recalcula `next`. Quando passa de 0 para ≥1 pendente, chama `openLevel(world)`.
  - `openLevel(world)`:
    - muda `world.mode` para `'level'`;
    - preenche `world.levelTimer = 12`;
    - para cada jogador, preenche `world.choices[p.id]` com até 3 ids e `world.picked[p.id] = false`;
    - empurra o evento `{k:'level', lvl}`.
  - `rollChoices(player, cls) -> string[]`:
    - entre os poderes da classe do jogador e os gerais, sorteia até 3 com `player.powers[id] < max`;
    - se nenhum estiver disponível, devolve `['pocao']`.
  - `choosePower(world, playerId, i) -> boolean`:
    - aplica a escolha: `powers[id]++`; o `coracao` dá +20 de máximo e cura 40; a `pocao` cura 60;
    - marca `picked`;
    - quando todos escolheram, diminui `pending`. Se ainda restar pendente, chama `openLevel` de novo;
      senão, volta `mode = 'play'`.
    - Devolve `false` se o índice for inválido ou se o jogador já escolheu.
  - `tickLevel(world, dt)`: diminui `levelTimer`. Em 0, quem não escolheu recebe uma opção aleatória.

- [ ] **Passo 1:** escrever os testes que falham:
  ```js
  test('levelup: need cresce', () => { eq(need(1), 5); ok(need(10) > need(5)) })
  test('levelup: duas subidas abrem dois menus', () => { const w = fakeWorld(1); addXp(w, need(1) + need(2)); eq(w.pending, 2); eq(w.mode, 'level'); choosePower(w, 'p1', 0); eq(w.mode, 'level'); choosePower(w, 'p1', 0); eq(w.mode, 'play') })
  test('levelup: escolhas sem repetir e sem maxados', () => { const p = fakePlayer('mago'); p.powers.raio = 6; const c = rollChoices(p, 'mago'); eq(new Set(c).size, c.length); ok(!c.includes('raio')) })
  test('levelup: tudo no máximo oferece poção', () => { const p = fakePlayer('mago'); for (const [id,q] of Object.entries(POWERS)) if (!q.cls || q.cls==='mago') p.powers[id] = q.max; eq(rollChoices(p,'mago'), ['pocao']) })
  test('levelup: tempo esgotado escolhe sozinho', () => { const w = fakeWorld(1); addXp(w, need(1)); tickLevel(w, 12.1); eq(w.mode, 'play') })
  test('levelup: índice inválido é recusado', () => { const w = fakeWorld(1); addXp(w, need(1)); eq(choosePower(w,'p1',7), false) })
  ```
  - `fakeWorld(n)` e `fakePlayer(cls)` ficam em `js/tests/fixtures.js`. Eles criam o mínimo de campos
    usados aqui, com ids `p1`, `p2`...
  - Depois da Tarefa 6, passam a usar `createWorld`.
- [ ] **Passo 2:** rodar os testes. Esperado: falham.
- [ ] **Passo 3:** implementar `levelup.js` e `fixtures.js`.
- [ ] **Passo 4:** rodar os testes. Esperado: `fail: 0`.
- [ ] **Passo 5:** fazer o commit com a mensagem `feat: XP do time e escolha de poderes`.

### Tarefa 5: surgimento de monstros, escala e chefões no tempo certo

**Arquivos:**
- Criar: `js/sim/spawn.js`
- Teste: `js/tests/spawn.test.js`

**Interfaces:**
- Consome: `ENEMIES`, `MAPS` e o `world` da Tarefa 6. Nesta tarefa basta o `fakeWorld` com
  `players`, `enemies`, `t`, `map`, `events` e `nextId`.
- Produz:
  - `scale(world) -> {hp, spawn, boss}`:
    - `hp = map.mult.hp · (1 + t/150) · (1 + 0,6·(n−1))`;
    - `spawn = map.mult.spawn · (1 + 0,35·(n−1))`;
    - `boss = map.mult.hp · (1 + 0,75·(n−1))`.

    `n` conta só os jogadores conectados.
  - `spawnEnemy(world, type, x?, y?) -> enemy`:
    - Sem posição, nasce num anel fora da tela de um jogador vivo escolhido ao acaso.
    - Se já houver 500 vivos e o tipo não for chefe nem mini, devolve `null` e transforma em
      elite o monstro comum vivo mais próximo do ponto de nascimento:
      `elite = true`, `r ×1,3`, vida ×3 e `xp ×3`.
    - Ao nascer, empurra `{k:'spawn', type}` e, quando for o primeiro daquele tipo,
      `{k:'intro', type}`.
  - `spawning(world, dt)`:
    - Acumula `(1,0 + t·0,03) · spawn` monstros por segundo e escolhe o tipo pelo `pool` com peso.
    - Chama o mini-chefe ou o chefe quando `t` passa de cada marca, uma vez só, empurrando
      `{k:'boss', type}`.
    - Chama a Gosma Dourada a cada `gold[0]` a `gold[1]` segundos.

- [ ] **Passo 1:** escrever os testes que falham:
  ```js
  test('spawn: escala com jogadores', () => { const w = fakeWorld(4); w.t = 0; const s = scale(w); near(s.hp, 1 + 0.6*3); near(s.spawn, 1 + 0.35*3); near(s.boss, 1 + 0.75*3) })
  test('spawn: teto de 500 vira elite', () => { const w = fakeWorld(1); for (let i=0;i<500;i++) spawnEnemy(w,'gosma',100+i,100); eq(spawnEnemy(w,'gosma',100,100), null); eq(w.enemies.length, 500); ok(w.enemies.some(e=>e.elite)) })
  test('spawn: chefão sai uma vez aos 540', () => { const w = fakeWorld(1); w.t = 539.9; spawning(w, 0.2); spawning(w, 0.2); eq(w.enemies.filter(e=>e.type==='rei').length, 1) })
  test('spawn: mini-chefes aos 180 e 360', () => { const w = fakeWorld(1); w.t = 180.05; spawning(w, 0.01); ok(w.enemies.some(e=>e.type==='gosmonaGigante')) })
  test('spawn: chefe ignora o teto', () => { const w = fakeWorld(1); for (let i=0;i<500;i++) spawnEnemy(w,'gosma',100,100); ok(spawnEnemy(w,'rei',200,200)) })
  ```
- [ ] **Passo 2:** rodar os testes. Esperado: falham.
- [ ] **Passo 3:** implementar `spawn.js`. O `spawning` nunca cria mais de 20 monstros num único passo.
- [ ] **Passo 4:** rodar os testes. Esperado: `fail: 0`.
- [ ] **Passo 5:** fazer o commit com a mensagem `feat: surgimento, escala, elites e chefões no tempo`.

### Tarefa 6: mundo, jogadores, IA dos monstros e combate

**Arquivos:**
- Criar: `js/sim/world.js`, `js/sim/players.js`, `js/sim/enemies.js`, `js/sim/combat.js`, `js/sim/bosses.js`
- Modificar: `js/tests/fixtures.js`, que passa a usar `createWorld`
- Teste: `js/tests/world.test.js`

**Interfaces:**
- Produz `createWorld({mapId, players: [{id, name, cls, look}]}) -> world`, com os campos:
  `map`, `t`, `mode:'play'`, `players`, `enemies`, `shots`, `ebullets`, `gems`, `items`, `zones`,
  `xp`, `lvl`, `next`, `pending`, `choices`, `picked`, `levelTimer`, `spawnAcc`, `nextGold`,
  `marks:{}`, `kills`, `bossKills`, `events`, `grid`, `nextId`, `winner`.
- Cada jogador começa em `{id, name, cls, look, x, y, px, py, hp, max, inv:0, face:1, moving:false, walk:0, down:false, connected:true, powers:{raio:1}, cd:{}, specialCd:0, shield:0}`.
- Os monstros guardam `px` e `py` (a posição do passo anterior) para o desenho interpolar.
- `step(world, inputs, dt)`:
  - `inputs` é `{[playerId]: {mx, my, special}}`;
  - roda nesta ordem:
    1. `events.length = 0`
    2. se `mode === 'level'`: `tickLevel` e `return`
    3. guardar `px` e `py`
    4. jogadores
    5. `spawning`
    6. reconstruir a `grid` dos monstros vivos
    7. poderes (Tarefa 7)
    8. monstros
    9. projéteis
    10. coleta
    11. `removeDead` em cada lista
    12. verificar vitória ou derrota
- Fins de partida:
  - **Vitória:** `mode = 'won'`, com o evento `{k:'won'}`, quando morre um inimigo com `boss:1`.
  - **Derrota:** `mode = 'lost'`, com o evento `{k:'lost'}`, quando todos os jogadores estão `down`.
    No solo, isso acontece quando a vida chega a 0.
- `combat.js`:
  - `hit(world, e, dmg, kx, ky, silent?)`: ignora monstros mortos ou escondidos. Empurra `{k:'hit', x, y, n}`.
  - `kill(world, e)`:
    - **é idempotente:** se `e.dead` já for verdadeiro, retorna sem fazer nada;
    - solta cristal (pela Sorte), divide, explode ou chama os prêmios do chefe;
    - empurra `{k:'kill', x, y, type, elite}`.
  - `hurtPlayer(world, p, dmg)`:
    - aplica a Armadura e o escudo (`p.shield > 0` consome o escudo e ignora o golpe);
    - dá 0,75 s de `inv`;
    - empurra `{k:'hurt', id}`.
  - `boom(world, x, y, r, pd, ed, col)`.
- `enemies.js`: `updateEnemies(world, dt)` porta todos os `k` do jogo anterior. O alvo é **o jogador
  vivo mais próximo**. A separação entre monstros usa a `grid` com células de 64.
- `bosses.js`: `updateBoss(world, e, dt)` para `king`, `splitBoss` e `charge` com `mini`.
  - **Rei Gosma, fase 1:** anel de 10 bolas a cada 2,6 s e chama 4 gosmas a cada 8 s.
  - **Rei Gosma, fase 2** (quando a vida fica abaixo de 50%; empurra `{k:'phase', n:2}`):
    - velocidade ×1,4;
    - anel de 16 bolas a cada 1,8 s;
    - **pulo esmagador** a cada 7 s: mostra um aviso no chão com `{k:'warn', x, y, r:160, t:1}` e,
      depois de 1 s, causa 25 de dano dentro do círculo.

- [ ] **Passo 1:** escrever os testes que falham:
  ```js
  test('mundo: monstro anda para o jogador mais perto', () => { const w = createWorld({mapId:'campina', players:[pl('p1')]}); const p = w.players[0]; const e = spawnEnemy(w,'gosma',p.x+300,p.y); const d0 = e.x - p.x; step(w, {p1:{mx:0,my:0}}, 1/30); ok(e.x - p.x < d0) })
  test('combate: contato fere e dá invulnerável', () => { const w = mk(); const p = w.players[0]; spawnEnemy(w,'gosma',p.x,p.y-18); step(w,{p1:{mx:0,my:0}},1/30); ok(p.hp < p.max); const hp = p.hp; step(w,{p1:{mx:0,my:0}},1/30); eq(p.hp, hp) })
  test('combate: morte dupla conta uma vez', () => { const w = mk(); const e = spawnEnemy(w,'gosma',100,100); kill(w,e); kill(w,e); eq(w.kills, 1); eq(w.gems.length, 1) })
  test('combate: bomba explode depois do pavio', () => { const w = mk(); const p = w.players[0]; spawnEnemy(w,'bomba',p.x+60,p.y-18); for (let i=0;i<40;i++) step(w,{p1:{mx:0,my:0}},1/30); ok(w.enemies.every(e=>e.type!=='bomba')) })
  test('fim: solo com vida 0 perde', () => { const w = mk(); w.players[0].hp = 1; spawnEnemy(w,'gosma',w.players[0].x,w.players[0].y-18); step(w,{p1:{mx:0,my:0}},1/30); eq(w.mode,'lost') })
  test('fim: matar o rei vence', () => { const w = mk(); const r = spawnEnemy(w,'rei',100,100); kill(w,r); step(w,{p1:{mx:0,my:0}},1/30); eq(w.mode,'won') })
  test('chefe: rei muda de fase abaixo de 50%', () => { const w = mk(); const r = spawnEnemy(w,'rei',w.players[0].x+400,w.players[0].y); r.hp = r.max*0.49; step(w,{p1:{mx:0,my:0}},1/30); eq(r.phase, 2) })
  ```
  - `mk()` e `pl(id)` ficam em `fixtures.js`.
  - O `mk()` cria um mundo solo do Mago no Mapa 1 com o `spawning` desligado (`w.noSpawn = true`),
    para os testes ficarem previsíveis.
- [ ] **Passo 2:** rodar os testes. Esperado: falham.
- [ ] **Passo 3:** implementar os cinco arquivos. O `step` respeita `w.noSpawn`.
- [ ] **Passo 4:** rodar todos os testes. Esperado: `fail: 0`. Os testes das Tarefas 4 e 5 também
  passam com as fixtures novas.
- [ ] **Passo 5:** fazer o commit com a mensagem `feat: mundo, IA dos monstros, combate e Rei Gosma`.

### Tarefa 7: poderes do Mago, poderes gerais e Chuva de Meteoros

**Arquivos:**
- Criar: `js/sim/powers/index.js`, `js/sim/powers/mago.js`, `js/sim/powers/general.js`
- Teste: `js/tests/powers.test.js`

**Interfaces:**
- Consome: `hit`, `boom` e `grid` da Tarefa 6, e as funções de atributos da Tarefa 3.
- Produz:
  - `updatePowers(world, p, dt)`: roda o ataque automático e cada poder com nível maior que 0.
  - `useSpecial(world, p) -> boolean`: só funciona com `specialCd <= 0` e o jogador vivo. Põe a
    recarga em `20 · recargaMult`.
  - `mods(p) -> {dmg, cd, spd, magnet, armor, luck}`: soma dos poderes gerais.
- Comportamentos novos (os portados do jogo anterior seguem como estão):
  - **`gelo`:** atira uma bola no monstro visível mais próximo. A bola explode com raio `r` e
    aplica `slow` (velocidade ×0,5 por 2 s). Do nível 3 em diante, aplica também `freeze`
    (velocidade 0).
  - **`meteoro`:** escolhe o monstro com mais vizinhos num raio de 90, usando a `grid`.
    - Empurra `{k:'warn', x, y, r:90, t:0.6}`.
    - Depois de `warn` segundos, aplica `boom` sem dano ao jogador.
    - Os meteoros que ainda vão cair ficam em `world.zones` como `{k:'meteor', x, y, t, dmg, r}`.
  - **`escudo`:** a cada `cd`, dá `p.shield = 1`. Com `allies`, dá também a quem está a até 200.
  - **`cadeia`:** acerta o monstro mais próximo e pula até `jumps` vezes para o mais próximo ainda
    não atingido, dentro de `range`.
    - Empurra `{k:'chain', pts:[x0, y0, x1, y1...]}`.
  - **Especial `meteoros`:** 12 meteoros ao longo de 2 s, em pontos aleatórios num raio de 320 do
    jogador. Cada um causa 80 × `mods.dmg`. Usa o mesmo caminho de `zones`.

- [ ] **Passo 1:** escrever os testes que falham:
  ```js
  test('mago: raio acerta o mais perto', () => { const w = mk(); const p = w.players[0]; const a = spawnEnemy(w,'gosma',p.x+100,p.y-18), b = spawnEnemy(w,'gosma',p.x+400,p.y-18); for (let i=0;i<30;i++) step(w,{p1:{mx:0,my:0}},1/30); ok(a.hp < a.max || a.dead); eq(b.hp, b.max) })
  test('mago: especial respeita recarga', () => { const w = mk(); const p = w.players[0]; ok(useSpecial(w,p)); ok(!useSpecial(w,p)); near(p.specialCd, 20) })
  test('mago: chuva de meteoros causa dano na área', () => { const w = mk(); const p = w.players[0]; for (let i=0;i<30;i++) spawnEnemy(w,'grande',p.x+rand(-200,200),p.y+rand(-200,200)); w.enemies.forEach(e=>e.spd=0); useSpecial(w,p); for (let i=0;i<90;i++) step(w,{p1:{mx:0,my:0}},1/30); ok(w.enemies.filter(e=>e.hp<e.max||e.dead).length >= 5) })
  test('mago: gelo nível 3 congela', () => { const w = mk(); const p = w.players[0]; p.powers.raio = 0; p.powers.gelo = 3; const e = spawnEnemy(w,'touro',p.x+150,p.y-18); for (let i=0;i<120;i++) step(w,{p1:{mx:0,my:0}},1/30); ok(e.frozenFor > 0 || e.dead || e.wasFrozen) })
  test('mago: escudo bloqueia um golpe', () => { const w = mk(); const p = w.players[0]; p.shield = 1; hurtPlayer(w,p,20); eq(p.hp, p.max); eq(p.shield, 0) })
  test('gerais: poder aumenta dano e recarga diminui', () => { const p = mk().players[0]; p.powers.poder = 2; p.powers.recarga = 2; near(mods(p).dmg, 1.3); near(mods(p).cd, 1 - 0.16) })
  ```
- [ ] **Passo 2:** rodar os testes. Esperado: falham.
- [ ] **Passo 3:** implementar os três arquivos. O `wasFrozen` e o `frozenFor` ficam no monstro.
- [ ] **Passo 4:** rodar todos os testes. Esperado: `fail: 0`.
- [ ] **Passo 5:** fazer o commit com a mensagem `feat: poderes do mago, gerais e chuva de meteoros`.

### Tarefa 8: desenho otimizado (sprites, chão em blocos, efeitos)

**Arquivos:**
- Criar: `js/render/sprites.js`, `js/render/ground.js`, `js/render/fx.js`, `js/render/draw.js`

**Interfaces:**
- Consome: o `world` e os `events` da Tarefa 6.
- Produz:
  - **`buildSprites() -> SpriteBank`**: pré-desenha em `OffscreenCanvas` ou em `<canvas>` fora da tela.
    - Para cada tipo de monstro, guarda `{img, flash, eliteImg, ox, oy, w, h}`. A sombra já vem
      desenhada dentro do sprite.
    - Também pré-desenha os cristais (3 tamanhos), o coração, o ímã, os projéteis, a estrela, os
      dígitos de 0 a 9 (com o contorno) e o "+".
    - O desenho do sprite reaproveita as funções `slime`, `bat` e `ghost` do jogo anterior, mas
      **chamadas uma única vez**. Os olhos olham para frente.
  - **`buildPlayerSprite(cls, look) -> {img, ox, oy}`**: porta o `wizard()` com cores vindas do
    `look`. O padrão é o mago azul do jogo anterior. Para o lado contrário, o desenho é espelhado
    com `scale(-1, 1)`.
  - **`createGround(map) -> {draw(ctx, view)}`**:
    - Blocos de 512 × 512 desenhados sob demanda.
    - Cada bloco tem o fundo, as manchas e a decoração com semente fixa por bloco, e as árvores
      quando o bloco toca a borda.
    - Cache LRU de até 48 blocos.
  - **`createFx() -> {consume(events, world), update(dt), draw(ctx, view, bank)}`**:
    - Usa piscinas fixas: 300 partículas, 60 números de dano, 30 explosões e 30 avisos de chão.
    - Os números de dano são desenhados com os sprites de dígitos, sem `strokeText`.
  - **`drawWorld(ctx, world, view, alpha, bank, ground, fx, me)`**:
    1. chão;
    2. manchas no chão;
    3. avisos de chão (`warn`, a mira do touro, o círculo da bomba);
    4. aura;
    5. cristais e itens;
    6. monstros e jogadores ordenados por Y, em **baldes de 24 unidades** reaproveitados;
    7. estrelas, projéteis e raios;
    8. efeitos;
    9. números.
  - A posição desenhada é `px + (x − px) · alpha`.
  - O "squash" (balanço) é feito com `setTransform` antes do `drawImage`.
  - Nada fora da tela é desenhado.

- [ ] **Passo 1:** escrever o teste que falha em `js/tests/render.test.js`. Os testes de desenho
  só verificam se as peças existem; a aparência é verificada no navegador.
  ```js
  test('render: banco tem sprite de todo monstro', () => { const b = buildSprites(); for (const t of Object.keys(ENEMIES)) ok(b.enemy[t] && b.enemy[t].img.width > 0, t) })
  test('render: fx respeita limites', () => { const f = createFx(); const ev = []; for (let i=0;i<1000;i++) ev.push({k:'hit',x:0,y:0,n:5},{k:'kill',x:0,y:0,type:'gosma'}); f.consume(ev, {}); ok(f.counts().parts <= 300 && f.counts().nums <= 60) })
  ```
- [ ] **Passo 2:** rodar os testes. Esperado: falham.
- [ ] **Passo 3:** implementar os quatro arquivos. O `fx.counts()` devolve `{parts, nums}`.
- [ ] **Passo 4:** rodar os testes. Esperado: `fail: 0`.
- [ ] **Passo 5:** fazer o commit com a mensagem `feat: desenho com sprites, chão em blocos e efeitos com limite`.

### Tarefa 9: salvamento, som e entrada

**Arquivos:**
- Criar: `js/save.js`, `js/audio.js`, `js/input.js`
- Teste: `js/tests/save.test.js`

**Interfaces:**
- **`save.js`:**
  - `loadSave(storage = localStorage) -> Save`, com
    `Save = {v:1, muted:false, cls:'mago', look:{...padrão}, name:'Mago', maps:{[mapId]:{bestLvl, bestTime, clears}}, unlocked:['campina']}`.
  - `writeSave(s, storage = localStorage)`.
  - `recordRun(save, mapId, {lvl, time, won}) -> Save`: função pura. Atualiza os recordes. Com
    `won`, soma `clears` e libera o próximo mapa de `MAPS`, se ele existir.
  - Qualquer erro de leitura ou de JSON devolve o padrão.
- **`audio.js`:** `initAudio()` (chamado num clique), `setMuted(b)` e `sfx(name)`. Os nomes são os
  do jogo anterior mais `'meteor'`, `'freeze'`, `'shield'` e `'chain'`.
- **`input.js`:** `createInput(canvas, specialBtn) -> {read() -> {mx, my, special}, reset()}`.
  - Teclado: WASD e setas para andar e Espaço para o especial.
  - Toque: joystick onde o dedo encosta (portado) e o `specialBtn`.
  - O `special` vale `true` uma vez por toque ou tecla, não fica repetindo.
  - Os eventos `blur` e `visibilitychange` chamam `reset()`.

- [ ] **Passo 1:** escrever os testes que falham:
  ```js
  const mem = (init) => { const m = new Map(Object.entries(init||{})); return {getItem:k=>m.has(k)?m.get(k):null, setItem:(k,v)=>m.set(k,String(v))} }
  test('save: vazio vira padrão', () => eq(loadSave(mem()).unlocked, ['campina']))
  test('save: JSON quebrado vira padrão', () => eq(loadSave(mem({'gosmasOnline:save':'{oops'})).v, 1))
  test('save: storage que explode vira padrão', () => eq(loadSave({getItem(){throw 1}}).v, 1))
  test('save: vitória libera próximo e soma', () => { const s = recordRun(loadSave(mem()), 'campina', {lvl:20, time:560, won:true}); eq(s.maps.campina.clears, 1); eq(s.maps.campina.bestLvl, 20) })
  test('save: recorde não piora', () => { let s = recordRun(loadSave(mem()), 'campina', {lvl:20,time:300,won:false}); s = recordRun(s,'campina',{lvl:5,time:100,won:false}); eq(s.maps.campina.bestLvl, 20) })
  ```
- [ ] **Passo 2:** rodar os testes. Esperado: falham.
- [ ] **Passo 3:** implementar os três arquivos.
- [ ] **Passo 4:** rodar os testes. Esperado: `fail: 0`.
- [ ] **Passo 5:** fazer o commit com a mensagem `feat: salvamento, som e entrada`.

### Tarefa 10: telas, HUD e laço principal (jogável)

**Arquivos:**
- Modificar: `index.html`, `css/style.css`, `js/main.js`
- Criar: `js/loop.js`, `js/render/hud.js`
- Teste: `js/tests/loop.test.js`

**Interfaces:**
- **`loop.js`:** `advance(acc, frameDt, step=1/30, maxSteps=4) -> {steps, acc, alpha}`. É uma função
  pura: o `frameDt` é limitado a 0,25 s e o `alpha` fica entre 0 e 1.
- **`hud.js`:** `createHud() -> {update(world, me)}`. As escritas no DOM ficam em cache, como no
  `setT` e `setW` do jogo anterior. Mostra:
  - vida;
  - barra de XP do time;
  - "Nv X";
  - tempo `m:ss / 10:00`;
  - monstros derrotados;
  - recarga do especial (anel no botão);
  - barra do chefe com o nome e a fase.
- **Telas** (HTML e CSS no estilo do jogo anterior):
  - **Menu:** título "Ataque das Gosmas Online", Jogar sozinho, Som e uma linha com o recorde do
    Mapa 1. O jogo fica rodando em modo demonstração atrás.
  - **Subir de nível:** as cartas da escolha, 1 a 3 com a mesma trava de 350 ms do jogo anterior
    e o contador de 12 s.
  - **Pausa.**
  - **Vitória e derrota:** tempo, nível, monstros, poderes e "Novo recorde no mapa!".
- **`main.js`:**
  - Faz o boot: `loadSave`, `buildSprites`, `createGround`, `createFx`, `createHud` e `createInput`.
  - A cada `requestAnimationFrame`, chama `advance`. Para cada passo:
    - lê a entrada;
    - se `special` vier, chama `useSpecial`;
    - chama `step`;
    - passa os eventos para `fx.consume` e para os sons.
  - Depois desenha com `alpha`.
  - No fim da partida, grava com `recordRun`.
  - No solo, P ou Esc pausa, e a aba escondida também pausa.
  - Registra `window.claude?.hot` só se existir. Aqui não é artefato, então normalmente não existe.

- [ ] **Passo 1:** escrever os testes que falham:
  ```js
  test('loop: passos fixos', () => { const r = advance(0, 0.1); eq(r.steps, 3); near(r.acc, 0.1 - 3/30) })
  test('loop: acumulador limita a 4 passos', () => { const r = advance(0, 5); eq(r.steps, 4); ok(r.acc < 1/30 + 1e-9) })
  test('loop: alpha entre 0 e 1', () => { const r = advance(0, 0.05); ok(r.alpha >= 0 && r.alpha <= 1) })
  ```
- [ ] **Passo 2:** rodar os testes. Esperado: falham.
- [ ] **Passo 3:** implementar `loop.js`, `hud.js`, as telas e o `main.js`.
- [ ] **Passo 4:** rodar os testes. Esperado: `fail: 0`.
- [ ] **Passo 5:** verificar no navegador embutido. Abrir `http://localhost:8080/` e conferir:
  - Jogar sozinho → o mago anda com as teclas e o raio dispara;
  - a escolha de poder aparece;
  - o Espaço solta os meteoros;
  - não há erro no console (`read_console_messages` com `onlyErrors`);
  - o recorde aparece no menu depois de perder;
  - com `resize_window` em `mobile`, nada estoura a largura, e o joystick e o botão de especial
    funcionam com o toque. Depois, voltar o tamanho com `desktop`.
- [ ] **Passo 6:** fazer o commit com a mensagem `feat: telas, HUD e laço principal — versão solo jogável`.

### Tarefa 11: medidor e teste de estresse (meta: sem travar)

**Arquivos:**
- Modificar: `js/main.js`
- Criar: `js/perf.js`

**Interfaces:**
- **`perf.js`:** `createPerf() -> {begin(tag), end(tag), frame(), report() -> {fps, stepMs, drawMs, enemies, parts}}`.
  - Os valores são médias móveis de 2 s.
  - O `report()` também fica em `window.__perf`.
- **F3** mostra ou esconde um painel pequeno com esses números.
- **`?stress`:**
  - coloca o jogador como invulnerável, com o especial disponível a cada 2 s e todos os poderes do
    Mago no nível 3;
  - mantém 500 monstros vivos o tempo todo, repondo os que morrem num anel ao redor.

- [ ] **Passo 1:** implementar o `perf.js`, o F3 e o `?stress`.
- [ ] **Passo 2:** medir. Mostrar o painel do navegador (`show_pane` com `preview`), abrir
  `http://localhost:8080/?stress`, esperar 10 s e ler `window.__perf`.

  Esperado: `enemies` próximo de 500, `stepMs + drawMs < 10` e `fps >= 55`.
- [ ] **Passo 3:** se não bater, usar o perfil do Chrome do painel para achar o gargalo e corrigir.
  Correções aceitas:
  - reduzir os monstros longe dos jogadores a 1 passo de IA a cada 3;
  - diminuir partículas;
  - reaproveitar mais objetos.

  Medir de novo. Anotar no commit os números de antes e depois.
- [ ] **Passo 4:** fazer o commit com a mensagem `perf: medidor F3 e modo ?stress — <números medidos>`.
- [ ] **Passo 5:** mesclar `etapa-1` em `main` localmente, sem publicar nada.
