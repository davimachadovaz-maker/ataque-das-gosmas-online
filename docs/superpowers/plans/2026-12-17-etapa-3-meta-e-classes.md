# Etapa 3: meta de mortes e classes — Plano

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** partida sem relógio guiada por meta de mortes (chefão aos 70%) e 3 classes novas escolhidas no menu e na sala.

**Architecture:** o progresso (mortes ÷ meta) substitui `w.t` em tudo que gera monstros. Classes novas seguem o molde do Mago: dados em `js/data`, um arquivo de poderes por classe em `js/sim/powers`, ligados em `powers/index.js`. Bichos do Domador ficam em `w.pets`. O retrato binário sobe para a versão 2.

**Tech Stack:** ES modules sem build, testes em `tests.html` (`window.__testResults`).

**Spec:** `docs/superpowers/specs/2026-12-17-etapa-3-meta-e-classes-design.md` (e o desenho principal).

## Global Constraints

- Meta = `2000 × jogadores conectados`. Chefão aos 70%, mini-chefes aos 30% e 55%.
- Vitória = chefão derrotado **e** mortes ≥ meta. Gosma Dourada não conta como morte.
- População alvo de monstros comuns = `min(500, round((30 + 170·prog) · (1 + 0.35·(n−1))))`, reposição de no máximo 20 por passo.
- Vida dos monstros = `mult.hp · (1 + 4·prog) · (1 + 0.6·(n−1))`.
- Classes: Espadachim 140/200, Ninja 80/250, Domador 110/210 (vida/velocidade). Recargas dos especiais 18 / 12 / 22 s.
- Cada classe nova: auto (máx 6) + 4 poderes (máx 5) + especial.
- Tudo que vem da rede é validado (classe só entre as 4; texto nunca vai cru para `innerHTML`).
- Textos em português simples.

## Review Focus

1. Convidado troca de classe depois de a partida começar → anfitrião ignora.
2. Classe inválida vinda da rede (`'__proto__'`, número, texto enorme) → vira `mago`.
3. Chefão morre antes da meta → partida continua e vence quando bater a meta.
4. Amigo sai e a meta cai abaixo das mortes já feitas → vence assim que o chefão estiver morto.
5. Retrato antigo (versão 1) ou quebrado → `decodeSnapshot` devolve `null`.

---

### Task 1: Meta de mortes

**Files:** `js/data/maps.js`, `js/sim/spawn.js`, `js/sim/combat.js`, `js/sim/world.js`, `js/tests/spawn.test.js`, `js/tests/world.test.js`, `js/tests/data.test.js`

**Produces:** `goalOf(w):number`, `progress(w):0..1`, `targetPop(w):number` em `spawn.js`; mapa com `goal:2000`, `pool:[[tipo,prog,peso]]`, `minis:[[prog,tipo]]`, `boss:[prog,tipo]` (sem `len`).

- [ ] Testes (falham primeiro): `goalOf` 2000/8000 com 1/4 jogadores e cai quando um desconecta; `progress` limita em 1; `scale().hp` = 5 com prog 1; população repõe até o alvo e não passa 20 por passo; mini-chefes aos 30%/55% e chefão aos 70% uma vez só; Gosma Dourada não soma `kills`; vitória só com chefão morto e meta batida; chefão morto antes da meta não vence; evento `toast` "Meta batida!" uma vez.
- [ ] Implementar; trocar testes antigos de tempo (540/180/360) pelos de progresso.
- [ ] Rodar `tests.html`, commit `feat: meta de mortes no lugar do relógio`.

### Task 2: Classes na simulação

**Files:** `js/data/classes.js`, `js/data/powers.js`, `js/sim/powers/{espadachim,ninja,domador,index,general}.js`, `js/sim/{players,enemies,world,combat}.js`, `js/tests/classes.test.js`, `tests.html`

**Produces:**
- `CLASSES.espadachim|ninja|domador` com `auto` = `corte|shuriken|lobo` e `special.id` = `furacao|sombras|manada`.
- Poderes: Espadachim `espada, onda, grito, pele`; Ninja `kunai, fumaca, veneno, marca`; Domador `falcao, urso, gosminha, chicote`.
- `hit(w,e,dmg,kx,ky,silent,col)` (col liga número laranja).
- Estado novo do jogador: `p.spin` (s de furacão), `p.buff` (s de grito), `p.buffM`.
- Monstro: `e.poison`, `e.pdps`, `e.lost` (fumaça: anda sem alvo).
- `w.pets=[{id,kind:'lobo'|'urso'|'falcao',owner,x,y,px,py,cd,face}]`; ursos atraem monstros a 220.
- Tiros com `kind` em `bolt, ice, shuriken, kunai, sword, wave, beast`; `sword` volta para o dono.
- Eventos novos: `slash {x,y,a,r}`, `whip {x,y,a,len}`, `smoke {x,y,r,t}`.

- [ ] Testes (falham primeiro), um por habilidade: cada auto causa dano; cada especial respeita recarga e faz efeito (furacão fere em volta, sombras move e deixa invulnerável, manada fere na linha); espada volta; onda atravessa; grito dá bônus a amigo perto; pele reduz dano; kunais saem em leque; fumaça deixa lento/perdido; veneno fere com o tempo; marca dá crítico; falcão fere; urso atrai monstro; gosminha cura amigo; chicote fere em linha; `rollChoices` só oferece poderes da própria classe; toda classe tem ≥ 3 poderes únicos.
- [ ] Implementar, rodar, commit `feat: Espadachim, Ninja e Domador`.

### Task 3: Rede

**Files:** `js/net/{protocol,mirror,host,client}.js`, `js/tests/{net,session}.test.js`

**Produces:** retrato versão 2 com `goal` (u32), bandeiras `buff`(64) e `spin`(128) no jogador, tipo do tiro como índice, lista de bichos (`id u16, kind u8, x, y, face`), eventos `slash/whip/smoke`. `host.setClass(cls)`, mensagem `{t:'cls',cls}` aceita só no saguão; `client.setClass(cls)`.

- [ ] Testes: ida e volta com tiro `sword`, bicho e `goal`; versão 1 → `null`; espelho copia bichos e meta; convidado troca classe no saguão e aparece na lista; troca depois de começar é ignorada; classe inválida vira `mago`.
- [ ] Implementar, rodar, commit `feat: rede leva classes, bichos e meta`.

### Task 4: Telas

**Files:** `js/render/{sprites,draw,fx,hud}.js`, `js/ui/icons.js`, `js/main.js`, `index.html`, `css/style.css`, `js/tests/render.test.js`

- [ ] Teste: `buildPlayerSprite` funciona para as 4 classes; todo poder e especial tem ícone.
- [ ] Sprites das 3 classes, dos bichos e dos tiros; furacão e bônus no jogador; efeitos `slash/whip/smoke`.
- [ ] HUD: "Mortes 1234 / 2000" com barra e marca dos 70%.
- [ ] Menu e saguão com 4 botões de classe; lista do saguão mostra a classe; textos sem "9 minutos".
- [ ] Rodar, commit `feat: telas das classes e da meta`.

### Task 5: Verificação

- [ ] `tests.html` todo verde; jogar sozinho com cada classe; sala com 2 abas e classes diferentes; estresse a 500 monstros.
- [ ] Revisão do ramo inteiro; corrigir o que for importante.
