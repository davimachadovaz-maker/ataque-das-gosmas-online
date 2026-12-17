# Ataque das Gosmas Online — Etapa 2: jogar com amigos

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Objetivo:** de 1 a 4 jogadores no mesmo mapa. O anfitrião cria uma sala com um código de 5 letras e
os amigos entram pelo código, sem conta.

**Arquitetura:**
- O anfitrião roda o `step` da Etapa 1 com as entradas de todos os jogadores.
- Os convidados mandam a entrada 30 vezes por segundo e recebem um retrato binário 20 vezes por
  segundo.
- Cada retrato traz só o que está perto do convidado, mais os efeitos.
- O convidado monta um "espelho" do mundo e o desenha com o mesmo `drawWorld`.
- O próprio personagem do convidado anda na hora (previsão) e é corrigido aos poucos.
- O relógio do anfitrião roda num Web Worker, para o jogo não congelar quando ele troca de aba.

**Tecnologia:**
- PeerJS **1.5.5**, versão fixa, de `cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js`.
- O PeerJS só é carregado quando alguém cria ou entra numa sala.
- O servidor de sinalização é o público do PeerJS.

**Spec:** `docs/superpowers/specs/2026-12-17-gosmas-online-design.md` (seções 5.2 e 7)

## Restrições gerais
- ID do anfitrião: `gosmas-online-<CÓDIGO>`. O código tem 5 letras de `ABCDEFGHJKLMNPQRSTUVWXYZ`
  (sem I e sem O).
- Máximo de 4 jogadores. O 5º recebe `{t:'full'}`.
- Conexões:
  - um canal confiável em JSON (`label 'r'`, `reliable:true`, `serialization:'json'`);
  - um canal não confiável binário (`label 'u'`, `reliable:false`, `serialization:'raw'`).
- Posições: Uint16 com valor × 10. Velocidades: Int16.
- Nada vindo da rede vira HTML:
  - nomes com no máximo 12 caracteres e mostrados com `textContent`;
  - entradas com números limitados de −1 a 1;
  - escolha de poder só aceita os índices 0, 1 e 2.
- Com amigos:
  - o tempo de 12 s para escolher o poder roda;
  - só o anfitrião pausa, e a pausa vale para todos;
  - trocar de aba não pausa.
- **Reviver:** o colega fica a até 60 unidades do caído por 3 s. O caído volta com 50% da vida.

## Foco de revisão
1. **O anfitrião fecha a aba:** os convidados voltam ao menu com "O anfitrião saiu".

   Teste da sessão do convidado: `onClose`.
2. **Um convidado cai no meio da partida:**
   - o personagem dele some (`connected=false`);
   - a escala de dificuldade passa a contar um jogador a menos;
   - se só restarem caídos, a partida termina.

   Teste `host: convidado sai`.
3. **Mensagens inválidas** (tipos errados, nomes enormes, índices fora da faixa): são ignoradas, sem
   quebrar nada.

   Teste `host: entrada inválida é ignorada`.
4. **Código digitado em minúsculas, com espaço ou com letra ambígua:** é normalizado ou recusado.

   Teste `codes: normaliza`.
5. **O pacote binário chega cortado ou vazio:** `decodeSnapshot` devolve `null`.

   Teste `protocol: pacote quebrado`.

---

### Tarefa 1: código da sala e protocolo binário
- **Arquivos:** `js/net/codes.js`, `js/net/protocol.js`, `js/tests/net.test.js`
- **Produz:**
  - `makeCode() -> string`;
  - `normCode(s) -> string|null`: maiúsculas, sem espaços, exatamente 5 letras válidas;
  - `encodeSnapshot(world, pid, events, view={rx:900, ry:620}) -> ArrayBuffer`;
  - `decodeSnapshot(buf) -> {t, mode, lvl, xp, next, kills, bossKills, players[], enemies[], shots[], ebullets[], gems[], items[], events[]} | null`.
- **Eventos binários:**
  - `hit`, `kill`, `boom`, `warn`, `zap`, `ring`, `heal`, `hurt`, `shield`, `flee` e `sfx`.
  - O tipo do monstro e o nome do som viram índices.
  - `chain` vai com até 10 pontos.
- **Eventos raros** (`level`, `intro`, `boss`, `phase`, `toast`, `won`, `lost`, `picked`): vão
  pelo canal confiável.
- **Testes:**
  - ida e volta com 2 jogadores, 3 monstros (um elite e congelado), tiros, bolas, cristais, itens e
    eventos de `hit` e `kill`, com posições ±0,1;
  - interesse: um monstro a 3000 de distância não vai;
  - pacote quebrado devolve `null`;
  - `makeCode` só usa o alfabeto;
  - `normCode(' kramb ')` devolve `'KRAMB'`, e `normCode('KRAMO')` devolve `null`.

### Tarefa 2: reviver e espelho do convidado
- **Arquivos:** `js/sim/players.js` (reviver), `js/net/mirror.js`, testes em `js/tests/net.test.js`
- **Produz:**
  - `updateRevive(w, dt)`, chamado dentro do `step`, logo depois de `updatePlayers`;
  - `createMirror(map, players) -> mirrorWorld`, com o mesmo formato que o `drawWorld` lê;
  - `applySnapshot(m, snap)`:
    - casa entidades pelo `id`;
    - guarda a posição anterior em `px` e `py`;
    - cria os novos com `px = x`;
    - tira os que sumiram.
  - `predict(m, pid, input, dt)`: move o próprio jogador do espelho.
  - `reconcile(m, pid, sx, sy)`: se o erro passar de 80, pula para a posição certa; senão, corrige 20%.
- **Testes:**
  - reviver em 3 s com 50% de vida;
  - colega longe não revive;
  - o espelho cria, move e remove monstros;
  - a previsão anda;
  - `reconcile` com erro grande pula.

### Tarefa 3: sessões do anfitrião e do convidado (transporte trocável)
- **Arquivos:** `js/net/host.js`, `js/net/client.js`, `js/net/memory.js` (transporte em memória para testes)
- **Transporte:** `{onOpen(fn), onData(ch, fn), onClose(fn), send(ch, data), close()}`, com `ch` igual a `'r'` ou `'u'`.
- **Produz:**
  - `createHost({me, save, onLobby, onEvent})`:
    - `addConn(transport)`;
    - `lobby()`;
    - `start(mapId)`, que cria o mundo e o devolve;
    - `tick(dt, myInput)`: roda o `step`, junta os eventos, manda os retratos (a cada 50 ms) e os
      eventos raros;
    - `pick(i)`;
    - `setPause(b)`;
    - `close()`.
  - `createClient({save, transport, onLobby, onStart, onSnap, onEvent, onClose})`:
    - manda `hello`;
    - mantém o espelho;
    - `sendInput(inp)`;
    - `pick(i)`.
- **Mensagens confiáveis:**
  - `hello{name, cls, look, v:1}`
  - `welcome{id}`
  - `lobby{players, map}`
  - `start{map, players, you}`
  - `ev{list}`
  - `pick{i}`
  - `pause{on}`
  - `full`
  - `bye`
- **Testes** (com o transporte em memória):
  - convidado entra e aparece no saguão;
  - o 5º recebe `full`;
  - `start` cria um mundo com 2 jogadores;
  - a entrada do convidado move o jogador dele;
  - depois de `tick`, o espelho do convidado tem o monstro do anfitrião;
  - entrada inválida é ignorada;
  - convidado sai e o jogador dele fica `connected=false`;
  - o anfitrião fecha e dispara o `onClose` do convidado;
  - a escolha de poder do convidado é aplicada.

### Tarefa 4: telas, PeerJS, relógio em worker e ligação no `main.js`
- **Arquivos:** `js/net/peer.js`, `js/net/ticker-worker.js`, `index.html`, `css/style.css`, `js/main.js`
- **`peer.js`:**
  - `loadPeer()`: injeta o script uma única vez e resolve quando `window.Peer` existir.
  - `hostPeer(code, onConn) -> Promise<peer>`: se receber `unavailable-id`, tenta outro código.
  - `joinPeer(code) -> Promise<transport>`:
    - espera os dois canais abrirem, com limite de 12 s;
    - os erros viram mensagens em português.
- **Telas:**
  - **Menu:** Jogar sozinho, Criar sala e Entrar numa sala, mais um campo de nome (até 12 letras,
    salvo no `save`).
  - **Saguão:**
    - código grande com o botão Copiar;
    - lista de jogadores;
    - "Começar" só para o anfitrião;
    - "Sair".
  - **Entrar:** campo do código, botão Entrar e uma mensagem de erro.
- **Na partida com amigos:**
  - nomes em cima dos personagens (já existe no `drawWorld`);
  - o caído vê "Caído! Um amigo pode te reviver";
  - escolher poder mostra o contador de 12 s e "esperando os amigos…".
- **Relógio do anfitrião:** o worker posta uma mensagem a cada 33 ms, e o anfitrião roda a
  simulação por ela. O `requestAnimationFrame` só desenha.
- **Verificação:** duas abas no navegador embutido.
  1. A aba A cria a sala.
  2. A aba B entra com o código.
  3. Os dois aparecem no saguão.
  4. Começar a partida: a aba B vê os monstros e o mago da aba A se mexendo.
  5. A escolha de poder chega para os dois.
  6. Fechar a aba A faz a aba B voltar ao menu.
  7. Não aparece erro no console.
