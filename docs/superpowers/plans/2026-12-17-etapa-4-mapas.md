# Etapa 4 — Mapas 2 a 5: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Pôr no jogo a Floresta Sombria, o Deserto das Dunas, a Caverna de Gelo e o Vulcão, com monstros novos, mini-chefes, chefões com fases e a escolha de mapa (sozinho e na sala).

**Architecture:** Cada mapa é só dados em `js/data/maps.js`: pool, minis, chefão, multiplicadores e tema do chão. Os monstros novos são entradas em `ENEMIES` com um comportamento `k`. Os chefões novos usam um motor genérico (`js/sim/bosses.js` → `phased`), que lê uma lista de fases com ataques. O Rei Gosma continua igual.

**Tech Stack:** ES modules puros, testes em `tests.html` (`window.__testResults`).

**Spec:** `docs/superpowers/specs/2026-12-17-gosmas-online-design.md` §5.5 e `docs/superpowers/specs/2026-12-17-etapa-3-meta-e-classes-design.md` (meta de mortes). O Davi aprovou em 2026-12-17: todo mapa usa meta de 2000 por jogador e chefão aos 70%; vencer libera o próximo; na sala, o anfitrião escolhe entre os mapas que ele liberou.

## Global Constraints
- Mapas 4800×4800; meta `goal:2000` em todos; `boss:[.7,…]`; minis a .3 e .55.
- Fases dos chefões: Rainha Morcego 2, Faraó 3, Dragão de Gelo 3, Rei Vulcão 4. Cada golpe forte tem aviso no chão (evento `warn` / zona com `t`). Na última fase ficam mais rápidos. Todos chamam ajudantes.
- Dificuldade sobe por `mult` (hp, dmg, spawn): floresta 1.35/1.15/1.05, deserto 1.8/1.3/1.1, gelo 2.4/1.45/1.15, vulcão 3.1/1.6/1.2.
- Até 500 monstros, 60 fps em `?stress` em todos os mapas.
- Protocolo sobe para `VER=3` (tipos novos de monstro).
- Textos em português simples.

## Review Focus
1. Mapa trancado pedido por um convidado ou por save adulterado → cai na Campina (`mapById` e checagem de `unlocked`).
2. Monstro escondido (fantasma, verme) não leva dano nem dá dano de contato, e não fica escondido para sempre.
3. Múmia revive uma vez só e a segunda morte conta como morte normal (meta não conta a primeira "morte").
4. Chefão de 4 fases passa por todas em ordem mesmo levando dano grande de uma vez (pula direto da 1 para a 3 sem travar).
5. Convidado recebe o mapa certo no início e vê o chão do mapa certo.

---

### Task 1: Dados e comportamentos dos monstros novos
**Files:** `js/data/enemies.js`, `js/data/maps.js`, `js/sim/enemies.js`, `js/sim/combat.js`, `js/sim/world.js`, `js/sim/players.js`, `js/tests/maps.test.js` (novo, registrar em `tests.html`), `js/tests/data.test.js`.

Monstros (comportamento `k`):
- Floresta: `morcego` (k `bat`: zigue-zague rápido), `fantasma` (k `ghost`: some 1,2 s a cada ~4 s; escondido não leva nem dá dano), `cogumelo` (k `shroom`: perto do jogador solta nuvem de esporos, zona `gas` que fere jogadores).
- Deserto: `escorpiao` (k `charge`, investida curta), `mumia` (k `mummy`: na primeira morte levanta de novo com 50% de vida, sem contar morte), `verme` (k `worm`: anda escondido, para perto do jogador, aviso de 0,8 s, sai do chão com dano em área).
- Gelo: `pinguim` (k `bomb` com explosão azul), `yeti` (k `throw`: joga bola de neve grande e lenta), `gelada` (k `chill`: contato deixa o jogador lento por 2 s — `p.chill`).
- Vulcão: `diabinho` (k `spit` com bola de fogo), `lava` (k `lava`: deixa poça de fogo, zona `fire` que fere jogadores), `golem` (k `slam`: para, aviso de 0,9 s, pancada em área).
- Minis: `morcegao`, `cogumeloGigante`, `escorpiaoGigante`, `mumiaGigante`, `yetiGigante`, `pinguimGigante`, `golemGigante`, `lavaGigante`.

Testes (falhar primeiro): todo mapa tem pool/minis/chefão existentes, em ordem, `goal` 2000, `boss[0]` .7; fantasma escondido não leva dano; múmia levanta uma vez e conta 1 morte no total; verme sai do chão e fere; cogumelo cria `gas` que fere; gelada deixa o jogador mais lento; golem avisa antes de bater; lava deixa `fire`.

### Task 2: Chefões com fases
**Files:** `js/data/enemies.js` (`phases`), `js/sim/bosses.js` (`phased`), `js/sim/enemies.js`, `js/tests/maps.test.js`.

`phased(w,e,dt,p,ux,uy,sp)`: `T.phases=[{hp:1,spd,atk:[...]},{hp:.5,...}]`; a fase é a última cujo `hp` ≥ vida atual (pula fases se o dano for grande, emite um `phase` por fase nova). Ataques: `ring`, `spiral`, `cone` (leque mirado), `summon`, `slam` (zona com aviso no jogador), `dive` (investida com linha de aviso), `meteors` (vários avisos perto dos jogadores), `trail` (poças de fogo).
Testes: Rainha Morcego tem 2 fases, Faraó 3, Dragão 3, Rei Vulcão 4; fase muda nos limites; dano grande pula fase sem travar; cada chefão chama ajudante em ≤ 10 s; `slam` emite `warn` antes do dano.

### Task 3: Visual
**Files:** `js/render/sprites.js`, `js/render/ground.js`, `js/render/draw.js`, `js/render/fx.js`, `js/tests/render.test.js`.
Gosmas com acessórios por tipo (`T.look`): asas, lençol de fantasma, chapéu de cogumelo, garras e ferrão, faixas, pinguim, pelo de yeti, cristais, chifres, rachaduras de lava, pedra. Chão por tema (`ground.deco`): floresta (cogumelos que brilham, árvores escuras), deserto (cactos, ossos, pedras), gelo (cristais, neve), vulcão (rachaduras de lava, pedras pretas). Zonas `gas`/`fire` desenhadas; escondidos ficam transparentes (fantasma) ou viram um monte de terra (verme); aviso do golem/dive.
Testes: todo monstro tem sprite; o chão de cada mapa pinta um bloco sem erro; desenhar zonas e escondidos não dá erro.

### Task 4: Escolha de mapa, rede e fim de partida
**Files:** `index.html`, `css/style.css`, `js/main.js`, `js/net/host.js`, `js/net/client.js`, `js/net/protocol.js`, `js/net/mirror.js`, `js/save.js`, `js/tests/net.test.js`, `js/tests/session.test.js`, `js/tests/save.test.js`.
Menu e sala ganham seletor de mapa (trancados mostram cadeado e "vença o mapa anterior"). Sozinho joga o mapa escolhido. Anfitrião: `setMap(id)` só no saguão e só mapa liberado; `lobby` leva `map`; `start` usa o mapa da sala. Convidado mostra o mapa escolhido (não pode trocar). Fim de partida grava recorde e libera o próximo mapa do mapa jogado; textos usam nome do mapa e do chefão. Zonas `gas`/`fire` e `hide` passam pelo retrato. `VER=3`.
Testes: snapshot v3 ida e volta com monstro novo e zona; v2 rejeitado; `setMap` com mapa trancado é ignorado; `start` leva o mapa da sala; vencer o Deserto libera o Gelo.

### Task 5: Verificação final
Suite inteira; `?stress` em cada mapa (≥60 fps); partida rápida em cada mapa com robô; sala com 2 abas no Vulcão; revisão do ramo; merge local no `main`. Publicar só com novo OK do Davi.
