# Etapa 3: meta de mortes e escolha de classes

Muda a seção 5.2 (Partida) e entrega a etapa 3 do desenho principal
(`2026-12-17-gosmas-online-design.md`). O que não está aqui continua valendo do desenho principal.

## Por quê

Davi quer que passar de mapa seja um objetivo claro de matar monstros, sem relógio, e que cada
amigo escolha a sua classe antes de começar. Hoje só existe o Mago.

## O que o Davi decidiu

- **Sem relógio.** A partida não tem mais 10 minutos nem eventos por tempo.
- **Meta de mortes:** 2000 monstros sozinho, e cada jogador a mais soma 2000
  (2 → 4000, 3 → 6000, 4 → 8000).
- **Os monstros vão aparecendo conforme morrem**, até bater a meta.
- **Com 70% da meta, o chefão aparece.**
- **Cada um escolhe a classe antes de começar.** Toda classe tem pelo menos 3 habilidades só dela.

## Abordagens consideradas

1. **Meta chama o chefão (escolhida pelo Davi, com 70%).** Um objetivo só na tela.
2. Meta e chefão separados, chefão no tempo. Descartada: o Davi não quer tempo.
3. Meta acumulada entre partidas. Descartada: ele falou em passar de mapa matando, não em somar
   várias partidas.

## Regras da partida (decisões minhas, marcadas)

- **Progresso** = mortes ÷ meta, de 0 a 1. Tudo que antes dependia do tempo passa a depender do
  progresso: tipos novos de monstro entram, a vida dos monstros sobe (até 5× no fim, igual aos
  10 minutos de antes).
- **Reposição:** existe uma população alvo de monstros vivos que cresce com o progresso
  (de uns 30 até uns 200, vezes 1 + 0,35 por jogador a mais, no máximo 500). Quando monstros
  morrem, novos aparecem no anel em volta dos jogadores até voltar ao alvo, no máximo 20 por passo.
  *(minha decisão: assim matar mais rápido traz monstros mais rápido, e ficar parado não enche a tela.)*
- **Meta com quem saiu:** a meta usa os jogadores conectados. Se um amigo sai, a meta cai.
  *(minha decisão: um time menor não fica preso numa meta impossível.)*
- **Mini-chefes** aos 30% e 55% da meta. *(minha decisão, no lugar de 3:00 e 6:00.)*
- **Chefão** aos 70%.
- **Vitória:** chefão derrotado **e** meta batida. Se o chefão cair antes da meta, os monstros
  continuam até bater a meta. *(minha decisão.)*
- **Mortes que contam:** todo monstro derrotado conta 1, inclusive mini-chefes e chefão;
  a Gosma Dourada não conta.
- **HUD:** no lugar do relógio, uma barra "Mortes 1234 / 2000". O tempo continua sendo contado
  para o recorde do mapa.
- A Gosma Dourada continua aparecendo de tempos em tempos.
- Hoje só existe o mapa 1: vencer libera o mapa 2 no save, que fica jogável na etapa dos mapas.

## Classes (decisões minhas)

Cada classe nova tem ataque automático, especial e 4 poderes de classe (até 5 níveis), tirados da
lista do desenho principal, mais os poderes gerais. Pelo menos um ajuda o time.

| Classe | Vida / vel. | Ataque automático | Especial | Poderes de classe |
|---|---|---|---|---|
| Espadachim | 140 / 200 | Corte em arco na frente | Furacão de Lâminas (gira 3 s, 18 s) | Espada Voadora, Onda de Corte, Grito de Guerra (time), Pele de Ferro |
| Ninja | 80 / 250 | Shuriken em linha | Dança das Sombras (avanço + invulnerável 1,5 s, 12 s) | Kunais em Leque, Bomba de Fumaça (time), Veneno, Marca da Morte |
| Domador | 110 / 210 | Lobo que persegue e morde | Estouro da Manada (onda de bichos, 22 s) | Falcão, Urso, Gosminha Amiga (cura o time), Chicote |

O Mago continua igual. Clones da Dança das Sombras e os outros 3 poderes de cada classe ficam
para depois.

## Escolha da classe

- **Menu:** 4 botões de classe; a escolha fica salva e vale para jogar sozinho.
- **Sala:** cada jogador troca a própria classe no saguão até o anfitrião começar. A lista mostra
  nome e classe de todos. A classe chega ao anfitrião por mensagem, e ele só aceita as 4 válidas.

## Rede

O retrato binário ganha o que as classes novas precisam: tipo do tiro (shuriken, kunai, espada,
gelo, raio), os bichos do Domador (lobo, urso, falcão) e o progresso da meta. Cortes e ondas vão
como eventos de efeito.

## Fora desta etapa

Mapas 2 a 5, personalização, frases rápidas.
