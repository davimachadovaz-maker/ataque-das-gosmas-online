# Ataque das Gosmas Online — design

Data: 17/12/2026 · Status: aguardando aprovação do Davi

## 1. O que é e por quê

Um jogo 2D de navegador, sequência do "Ataque das Gosmas" (artefato público no Claude,
slug `d2633d8a-6851-4b09-8dcf-42fc2124d909`). O estilo continua o mesmo: sobrevivência
em arena, visto de cima. O herói ataca sozinho, o jogador anda, desvia, junta cristais
e escolhe um poder novo a cada nível. Os desenhos continuam no estilo cartoon, com
contorno escuro.

O que o Davi pediu de novo:
- **Jogar com amigos**, cada um no seu PC. Os amigos **não podem precisar da conta Claude**
  do Davi: basta abrir um link e digitar o código da sala.
- **4 classes** com habilidades diferentes: Mago, Espadachim, Ninja e Domador. As habilidades
  mudam e ficam mais fortes conforme sobem de nível.
- **Muito mais habilidades** que o jogo anterior.
- **5 mapas** diferentes, maiores que o antigo e cada um mais difícil que o anterior.
- **Contagem de nível em cada mapa.**
- **Chefões mais difíceis.**
- **Personalização do personagem.**
- **Sem lag.** O jogo anterior travava quando tinha muitos monstros.

Por que fazer: o primeiro jogo foi divertido, mas era solo e travava. O Davi quer jogar
com os amigos e quer mais variedade.

## 2. Objetivos, fora do escopo e anti-objetivos

**Objetivos**
- De 1 a 4 jogadores na mesma partida, em modo cooperativo (todos contra os monstros).
- Os amigos entram só com o link e o código da sala, sem conta, cadastro ou instalação.
- Manter 60 quadros por segundo no PC de quem cria a sala com 400 monstros na área da partida e
  4 jogadores. O PC do Davi é um i7-1255U com 16 GB.
- Jogar sozinho continua funcionando, inclusive sem internet depois que a página carrega.

**Fora do escopo (versão 1)**
- Ranking global, contas, salvar progresso na nuvem.
- Chat de texto livre. Só existem frases rápidas prontas.
- Entrar numa partida que já começou. Só dá para entrar pelo saguão, antes de começar.
- Lista de salas públicas para jogar com desconhecidos.
- Tela pensada primeiro para celular. O toque continua funcionando, mas o foco é o PC.

**Anti-objetivos (se acontecer, falhou mesmo "funcionando")**
- Travar com muitos monstros.
- Um amigo precisar fazer qualquer coisa além de abrir o link e digitar o código.
- Uma partida com amigos virar um "espera todo mundo" constante.

## 3. Restrições

- **O jogo não pode ficar na página do Claude.** Ela bloqueia WebSocket, fetch para outros
  sites e WebRTC. Ele vai para o **GitHub Pages** da conta `davimachadovaz-maker`, que já está
  logada no `gh`. O repositório precisa ser público e o nome é decidido na publicação.
  Criar o repositório e ligar o Pages publica conteúdo, então isso só acontece com um "sim" do
  Davi na hora.
- **Sem servidor de jogo.** A conexão é WebRTC direto entre os navegadores, usando o PeerJS.
  O PeerJS usa o servidor gratuito dele (`0.peerjs.com`) só para os navegadores se encontrarem.
  Os STUN são públicos (Google). Não tem servidor TURN, porque os gratuitos exigem conta. Por
  isso, em algumas redes (4G com NAT simétrico, redes de escola ou empresa) a conexão pode
  falhar. O Davi sabe disso e aceitou. Quando falhar, o jogo mostra uma mensagem clara.
- **Sem etapa de build.** O jogo é feito só com HTML, CSS e JavaScript em módulos ES. O PeerJS
  vem de uma CDN, em versão fixa. O Node não está instalado no PC, e o jogo não depende dele.
- Os dados do jogador ficam no `localStorage`: personagem, mapas liberados, recordes e som.

## 4. Abordagens consideradas

| Abordagem | Vantagem | Desvantagem | Decisão |
|---|---|---|---|
| 1. Servidor no PC do Davi + túnel da Cloudflare | Mais rápido, grátis, sem contas | Só funciona com o PC do Davi ligado; o link muda toda vez; precisa instalar Node e cloudflared | Não escolhida |
| 2. Servidor na internet (Render) | Link fixo, funciona sem o Davi | No plano grátis o servidor é fraco (travaria), dorme quando ninguém joga e precisa de conta; sem esses limites custa cerca de US$ 7/mês | Não escolhida |
| **3. Navegador com navegador (WebRTC/PeerJS) + GitHub Pages** | Link fixo, grátis, sem servidor para manter, os amigos não criam conta | Pode não conectar em algumas redes; tudo roda no navegador de quem cria a sala | **Escolhida pelo Davi** |

**Como diminuir as desvantagens da opção 3**
- Quem cria a sala vira o "anfitrião", e é o navegador dele que roda a simulação.
  - **Problema:** se ele trocar de aba, o navegador desacelera os timers e o jogo congelaria
    para todos.
  - **Solução:** o passo da simulação é disparado por um Web Worker que só serve de relógio.
    Ele manda uma mensagem a cada 33 ms, e os timers de worker não sofrem esse freio.
  - **O que muda com a aba em segundo plano:** só o desenho para; a simulação e a rede
    continuam.
- Quando a conexão falha, a mensagem é amigável: "Não deu pra conectar com essa sala. Tente
  outra rede (o Wi-Fi de casa costuma funcionar)".

## 5. Como o jogo funciona

### 5.1 Fluxo de telas
1. **Menu:** Jogar sozinho · Criar sala · Entrar numa sala · Personagem · Mapas · Som.
2. **Personagem:** escolher a classe e personalizar (seção 5.4). Uma prévia animada aparece ao lado.
3. **Criar sala:** gera um código de 5 letras sem letras ambíguas (por exemplo `KRAMB`) e mostra um
   botão Copiar. O saguão mostra até 4 jogadores, com nome, classe e cor, e o anfitrião escolhe o mapa.
4. **Entrar numa sala:** um campo para o código e o botão Entrar, que leva ao saguão.
5. **Partida:** HUD, mapa e jogadores.
6. **Fim:** vitória ou derrota, com tempo, nível, monstros derrotados, poderes e o recorde do mapa.

### 5.2 Partida
- Cada mapa tem uma **partida de 10 minutos**:
  - um mini-chefe aos 3:00 e outro aos 6:00;
  - o **chefão final** aos 9:00.
- **Vitória:** derrotar o chefão final. O mapa fica marcado como concluído e o próximo é liberado.
- **Derrota:** todos os jogadores caídos ao mesmo tempo.
- Quanto mais tempo passa, mais monstros aparecem, com novos tipos entrando aos poucos, como no jogo anterior.
- **Mapas liberados com amigos:** o anfitrião só pode escolher mapas que ele já liberou. Quando o
  time vence um mapa, todos que estavam na partida ganham a vitória e o próximo mapa no próprio save.
- **Nível por mapa.** Cada mapa guarda:
  - o melhor nível alcançado;
  - o melhor tempo;
  - quantas vezes foi concluído.

  A tela Mapas mostra esses números. Na partida, o nível começa em 1.
- **XP do time:** os cristais vão para uma barra de XP compartilhada.
  - Quando o time sobe de nível, o jogo **pausa para todos** e cada jogador escolhe seu poder ao mesmo tempo.
  - Cada um tem 12 segundos. Quem não escolher recebe um poder aleatório.
  - Isso evita pausas toda hora com 4 jogadores. É uma pausa por nível.
- **Cair e reviver:**
  - Com 0 de vida, o jogador fica caído, com um círculo em volta.
  - Um colega parado dentro do círculo por 3 segundos revive o jogador com 50% da vida.
  - Jogando sozinho, cair é fim de jogo.
- **Pausa:** sozinho, P pausa. Com amigos, só o anfitrião pode pausar, e a pausa vale para todos.
- **Frases rápidas:** as teclas 5, 6, 7 e 8 mandam "Socorro!", "Vem cá!", "Boa!" e "Cuidado!".
  A frase aparece num balão em cima do personagem. Não existe texto livre.

### 5.3 Classes e habilidades

Cada classe tem:
- um **ataque automático** próprio;
- **7 poderes de classe**, cada um com até 5 níveis, sendo que cada nível muda o poder de algum
  jeito, como no jogo anterior;
- **1 especial** com recarga, ativado no Espaço ou num botão na tela.

Os **poderes gerais** valem para todas as classes:
- Botas Velozes;
- Coração Forte;
- Ímã;
- Poder (+dano);
- Recarga Rápida (−recarga);
- Armadura (−dano recebido);
- Sorte (mais itens).

Ao subir de nível, aparecem 3 opções sorteadas entre os poderes da classe e os gerais.

| Classe | Vida / velocidade | Ataque automático | Especial (Espaço) |
|---|---|---|---|
| **Mago** | baixa / média | Raio Mágico no inimigo mais perto | Chuva de Meteoros na área (recarga de 20 s) |
| **Espadachim** | alta / média | Corte em arco na frente, corpo a corpo | Furacão de Lâminas: gira causando dano por 3 s (recarga de 18 s) |
| **Ninja** | baixa / alta | Shuriken rápida em linha | Dança das Sombras: avanço, fica invulnerável por 1,5 s e deixa clones (recarga de 12 s) |
| **Domador** | média / média | Lobo companheiro que persegue e morde | Estouro da Manada: uma onda de bichos atravessa a tela (recarga de 22 s) |

**Poderes de classe**
- **Mago:** Estrelas Guardiãs, Trovão, Aura de Fogo, Bola de Gelo (deixa lento ou congela),
  Meteoro Pequeno, Escudo Arcano (bloqueia golpes) e Raio em Cadeia.
- **Espadachim:**
  - Espada Voadora (vai e volta);
  - Onda de Corte;
  - Escudo (bloqueia e devolve dano);
  - Grito de Guerra (+dano para o time perto);
  - Investida;
  - Lâmina Flamejante;
  - Pele de Ferro.
- **Ninja:**
  - Kunais em Leque;
  - Bomba de Fumaça (inimigos perdem o alvo e ficam lentos);
  - Clone de Sombra;
  - Veneno (dano ao longo do tempo);
  - Passo Rápido;
  - Corrente com Foice (giro longo);
  - Marca da Morte (acertos críticos).
- **Domador:**
  - Falcão (mergulha em inimigos);
  - Urso (tanque que atrai os monstros);
  - Gosminha Amiga (estoura curando o time);
  - Chicote;
  - Rugido (empurra e assusta);
  - Laço de Amizade (chance de um monstro virar aliado por 10 s);
  - Bichos Mais Fortes (+dano e +vida dos bichos).

Pensando no jogo cooperativo, cada classe tem pelo menos uma habilidade que ajuda o time:
- Mago: Escudo Arcano;
- Espadachim: Grito de Guerra;
- Ninja: Bomba de Fumaça;
- Domador: Gosminha Amiga e Urso.

### 5.4 Personalização
- **Classe:** uma das 4.
- **Cor da pele:** 5 opções.
- **Cor principal da roupa:** 8 opções.
- **Cor secundária:** 8 opções.
- **Chapéu ou cabelo:** 3 estilos por classe:
  - Mago: chapéu pontudo, capuz ou coroa de estrelas;
  - Espadachim: elmo, faixa ou cabelo espetado;
  - Ninja: máscara, faixa ou capuz;
  - Domador: chapéu de explorador, orelhas de lobo ou boné.
- **Nome:** até 12 caracteres, aparece em cima do personagem com amigos.
- Tudo fica salvo no navegador.

### 5.5 Mapas

Os mapas têm **4800 × 4800** unidades. O antigo tinha 2400, então são 4 vezes maiores em área.
A dificuldade sobe a cada mapa: monstros mais fortes, mais rápidos e mais numerosos, e chefões
com mais fases.

| # | Mapa | Visual | Monstros novos (exemplos) | Chefão final |
|---|---|---|---|---|
| 1 | Campina das Gosmas | grama, flores, árvores | os do jogo anterior (Gosma, Veloz, Cuspidora, Bomba...) | Rei Gosma (2 fases) |
| 2 | Floresta Sombria | árvores escuras, cogumelos que brilham | Morcegos, Fantasminhas, Cogumelo Venenoso | Rainha Morcego (2 fases) |
| 3 | Deserto das Dunas | areia, cactos, ossos | Escorpião, Múmia-Gosma, Verme da Areia | Faraó Gosma (3 fases) |
| 4 | Caverna de Gelo | gelo, cristais azuis | Pinguim-Bomba, Yeti, Gosma de Gelo (congela) | Dragão de Gelo (3 fases) |
| 5 | Vulcão | rocha preta, rios de lava | Diabinho, Gosma de Lava, Golem de Pedra | Rei Vulcão (4 fases) |

- **Mini-chefes:** são versões grandes de monstros do próprio mapa.
- **Chefões finais:**
  - Cada fase tem um padrão de ataque novo, sempre com aviso no chão antes do golpe (círculo
    ou linha vermelha), como o Touro e a Bomba do jogo anterior.
  - Eles chamam ajudantes.
  - Na última fase ficam mais rápidos.
- **Escala com o número de jogadores** (n = número de jogadores):
  - vida dos monstros × (1 + 0,6·(n−1));
  - monstros por segundo × (1 + 0,35·(n−1));
  - vida dos chefões × (1 + 0,75·(n−1)).
- **Item especial:** a Gosma Dourada (tesouro que foge) aparece em todos os mapas.
- **Obstáculos:** são só decoração. Monstros e jogadores passam por cima, para não ter bicho
  preso em parede. O único limite físico é a borda do mapa.

## 6. Desempenho (por que não vai travar)

O jogo anterior travava por quatro motivos:
- até 280 monstros desenhados forma por forma a cada quadro (curvas, `save/clip/restore`, elipses);
- cada tiro testava todos os monstros;
- arrays novos criados a cada quadro (`filter`, `sort`);
- texto com contorno para cada número de dano.

O que muda:
1. **Sprites prontos.** Na hora que o jogo carrega, cada tipo de monstro, jogador, cristal e
   projétil é desenhado uma vez em canvases fora da tela. Isso cobre poucas poses (2 a 4 de
   "respiração" e piscada) e uma versão branca para quando o monstro é atingido. Na partida, é só
   `drawImage`. O personagem personalizado vira sprite quando a partida começa.
2. **Grade espacial** (células de 64 unidades) para tudo que testa proximidade: tiro contra monstro,
   aura, explosão, monstro contra jogador, separação entre monstros e cristais. A grade é
   reconstruída a cada passo da simulação.
3. **Sem lixo por quadro.**
   - Monstros, projéteis, partículas e números de dano usam piscinas de objetos.
   - Para remover algo, ele troca de lugar com o último e o array é encurtado.
   - Para ordenar o desenho por altura, os objetos vão para "baldes" por faixa de Y, em vez de usar `sort`.
4. **Limites.**
   - Até 300 partículas e 60 números de dano.
   - Os números de dano usam dígitos pré-desenhados.
   - Monstros fora da tela não são desenhados.
   - Monstros muito longe de todos os jogadores (fora de 1,5× da tela) andam com uma lógica
     simplificada.
5. **Chão em pedaços prontos.** O chão de cada mapa é desenhado em blocos de 512×512 guardados em
   cache. Só os blocos visíveis são desenhados.
6. **Teto de monstros:** 500 vivos ao mesmo tempo. Depois disso, os novos viram "elites" (maiores e
   com mais vida) em vez de aumentar a quantidade.
7. **Medidor de FPS escondido** (tecla F3) e um modo de teste de estresse com o parâmetro `?stress`,
   que coloca 500 monstros para medir.

## 7. Rede

- **Modelo:** o anfitrião manda em tudo. O navegador do anfitrião roda a simulação a 30 passos por
  segundo. Os convidados só mandam o que estão apertando (direção, especial, escolha de poder,
  frase rápida) e desenham o que recebem.
- **Conexão:**
  - O PeerJS fica numa versão fixa, carregada de cdn.jsdelivr.net ou unpkg.
  - O ID de peer do anfitrião é `gosmas-online-<CÓDIGO>`. Os convidados conectam nesse ID.
- **Mensagens:**
  - Eventos usam um canal confiável, em JSON: entrar, saguão, começar, escolha de poder, frases,
    fim e saiu.
  - Os estados do jogo usam um canal **não confiável** (`reliable:false`), com dados **binários**
    em `ArrayBuffer` e `DataView`:
    - Posições vão em Int16, e o resto em bytes.
    - Cada convidado recebe, **20 vezes por segundo**, só os monstros perto dele
      (até 1,3× a área da tela), os projéteis visíveis, todos os jogadores e o HUD.
    - Os efeitos (explosões, raios, números de dano) vão como eventos curtos dentro do mesmo pacote.
- **Convidado:**
  - Desenha com **interpolação**, 100 ms atrás do mais recente.
  - O próprio personagem anda na hora (**previsão local**) e é corrigido aos poucos se o anfitrião
    discordar.
- **Saídas:**
  - Se um convidado cair da conexão, o personagem dele some e a partida continua.
  - Se o anfitrião sair, os convidados veem "O anfitrião saiu" e voltam ao menu.
- **Segurança básica:**
  - Mensagens de convidados são validadas (tipos, tamanhos, limites).
  - Nomes são mostrados como texto, nunca como HTML.
  - Nomes têm no máximo 12 caracteres.
  - Pacotes estranhos são ignorados.

## 8. Arte e som

- O estilo é o do jogo anterior:
  - contorno `#1b1f3b`;
  - cores fortes, fontes Lilita One e Nunito;
  - monstros com olhos que seguem o jogador;
  - números de dano saltando.
- **Os desenhos são feitos em código** (canvas e SVG), não em imagens geradas. Assim não há custo e o
  estilo continua igual ao anterior.
- **Som:** efeitos sintetizados com WebAudio, como antes, com limite de repetição. A música fica de
  fora na versão 1.
- O jogo respeita `prefers-reduced-motion`, que tira o tremor de tela e reduz as partículas.

## 9. Controles

- **PC:**
  - WASD ou setas para andar;
  - **Espaço** para o especial;
  - 1, 2 e 3 para escolher o poder;
  - 5 a 8 para as frases rápidas;
  - P para pausar;
  - F3 para o FPS.
- **Toque:** joystick onde o dedo encosta, como antes, mais um botão de especial no canto.

## 10. Estrutura de arquivos (sugestão para quem for construir)

```
index.html         telas e HUD (HTML/CSS)
js/main.js         início, troca de telas, laço de desenho
js/sim/            simulação (roda só no anfitrião ou sozinho): world, spawn, enemies, players,
                   powers/*.js (um arquivo por classe + gerais), bosses/*.js, grid.js, pool.js
js/data/           tabelas: classes, poderes, monstros, mapas (números de balanceamento)
js/render/         sprites.js (gera os sprites), draw.js, ground.js, fx.js, hud.js
js/net/            peer.js (PeerJS), protocol.js (codificar/decodificar binário), host.js, client.js
js/ticker-worker.js  relógio do anfitrião
js/save.js         localStorage
tests.html + js/tests/  testes no navegador (grade, protocolo binário, escala, sorteio de poderes)
```

## 11. Testes e verificação

- Testes de lógica num `tests.html` aberto no navegador embutido. Cobrem:
  - consultas na grade;
  - ida e volta da codificação binária;
  - fórmulas de escala;
  - sorteio de poderes sem repetir;
  - regras de reviver;
  - liberação de mapas.
- **Multijogador:** duas abas no navegador embutido, uma anfitriã e uma convidada, na mesma máquina.
- **Desempenho:** `?stress` com 500 monstros e 4 jogadores simulados. A meta é 60 fps no PC do Davi.
- O Davi testa com um amigo de verdade antes de chamar de pronto.

## 12. Ordem de construção (cada etapa termina jogável)

1. Motor otimizado + Mago + Mapa 1, sozinho.
2. Multijogador: criar e entrar em sala, saguão, anfitrião manda, interpolação, reviver, XP do time.
3. As outras 3 classes com seus poderes e especiais.
4. Mapas 2 a 5 com monstros e chefões.
5. Personalização, tela de Mapas com os níveis, frases rápidas e acabamento.
6. Publicação no GitHub Pages, só depois do "sim" do Davi.

## 13. Decisões que tomei e o Davi pode mudar

- Partida de 10 minutos por mapa, com chefão final aos 9 minutos, em vez de sobreviver sem fim.
- XP compartilhado pelo time, com pausa para todos ao subir de nível e 12 s para escolher.
- Cair e ser revivido pelos colegas.
- Um especial por classe no Espaço.
- Nomes, monstros e chefões dos mapas 2 a 5.
- Nome do jogo: "Ataque das Gosmas Online".
- Entrar só pelo saguão, sem entrar no meio da partida.
- Frases rápidas em vez de chat.
- Vencer um mapa com amigos libera o próximo para todos que estavam na partida.

## 14. O que fica para quem for construir decidir

- Os números exatos de balanceamento (dano, vida, recargas), ajustados jogando.
- O desenho exato de cada monstro e chefão, dentro do estilo.
- A versão exata do PeerJS (uma estável 1.5.x com pelo menos duas semanas de lançamento).
