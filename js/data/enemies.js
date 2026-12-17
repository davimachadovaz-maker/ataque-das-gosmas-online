// Monstros. k = comportamento. Números do jogo anterior, com mini-chefes e Rei mais fortes.
export const ENEMIES={
  gosma:{r:16,hp:15,spd:64,dmg:6,xp:1,col:'#ff5fa2',n:'Gosma'},
  rapida:{r:12,hp:11,spd:108,dmg:5,xp:1,col:'#3fb6ff',n:'Gosma Veloz'},
  grande:{r:27,hp:70,spd:46,dmg:12,xp:3,col:'#9b5cff',split:1,bar:1,n:'Gosmona'},
  mini:{r:12,hp:12,spd:92,dmg:5,xp:1,col:'#c39bff',n:'Gosminha'},
  cusp:{r:17,hp:22,spd:72,dmg:6,xp:2,col:'#19c2b0',k:'spit',n:'Cuspidora'},
  bomba:{r:17,hp:18,spd:98,dmg:6,xp:2,col:'#ff5a36',k:'bomb',n:'Gosma-Bomba'},
  touro:{r:21,hp:48,spd:58,dmg:11,xp:3,col:'#a8642f',k:'charge',heavy:1,bar:1,n:'Gosma Touro'},
  cura:{r:18,hp:32,spd:62,dmg:5,xp:3,col:'#f4f6ff',k:'heal',bar:1,n:'Enfermeira'},
  ouro:{r:15,hp:60,spd:150,dmg:0,xp:0,col:'#ffd23f',k:'gold',bar:1,n:'Gosma Dourada'},
  gosmonaGigante:{r:48,hp:700,spd:44,dmg:16,xp:15,col:'#9b5cff',k:'splitBoss',mini:1,heavy:1,bar:1,n:'Gosmona Gigante'},
  touroGigante:{r:40,hp:900,spd:56,dmg:18,xp:15,col:'#a8642f',k:'charge',dash:640,mini:1,heavy:1,bar:1,n:'Touro Gigante'},
  rei:{r:62,hp:2600,spd:52,dmg:20,xp:40,col:'#ff9f1c',boss:1,heavy:1,k:'king',n:'Rei Gosma'},
  // Floresta Sombria
  morcego:{r:11,hp:13,spd:135,dmg:5,xp:1,col:'#6a55a8',k:'bat',look:'bat',n:'Morcego'},
  fantasma:{r:16,hp:24,spd:72,dmg:7,xp:2,col:'#e8ecff',k:'ghost',look:'ghost',n:'Fantasminha'},
  cogumelo:{r:18,hp:34,spd:48,dmg:6,xp:2,col:'#f0dcc0',cap:'#d23a62',k:'shroom',look:'shroom',bar:1,n:'Cogumelo Venenoso'},
  morcegao:{r:34,hp:650,spd:115,dmg:14,xp:15,col:'#6a55a8',k:'bat',look:'bat',summon:['morcego',3,6],mini:1,heavy:1,bar:1,n:'Morcegão'},
  cogumeloGigante:{r:46,hp:900,spd:40,dmg:16,xp:15,col:'#f0dcc0',cap:'#d23a62',k:'shroom',gasR:160,look:'shroom',mini:1,heavy:1,bar:1,n:'Cogumelo Gigante'},
  // Deserto das Dunas
  escorpiao:{r:17,hp:40,spd:80,dmg:9,xp:2,col:'#d49a3a',k:'charge',dash:480,heavy:1,look:'scorp',n:'Escorpião'},
  mumia:{r:19,hp:44,spd:55,dmg:9,xp:3,col:'#e8dcb8',k:'mummy',look:'mummy',bar:1,n:'Múmia-Gosma'},
  verme:{r:20,hp:50,spd:125,dmg:14,xp:3,col:'#c98a4b',k:'worm',look:'worm',bar:1,n:'Verme da Areia'},
  escorpiaoGigante:{r:42,hp:1000,spd:62,dmg:18,xp:15,col:'#d49a3a',k:'charge',dash:720,look:'scorp',mini:1,heavy:1,bar:1,n:'Escorpião Rei'},
  mumiaGigante:{r:46,hp:1100,spd:46,dmg:18,xp:15,col:'#e8dcb8',k:'mummy',look:'mummy',summon:['mumia',2,6],mini:1,heavy:1,bar:1,n:'Múmia Gigante'},
  // Caverna de Gelo
  pinguim:{r:15,hp:26,spd:118,dmg:6,xp:2,col:'#2d3550',k:'bomb',boomCol:'#9fe8ff',chill:1,look:'peng',n:'Pinguim-Bomba'},
  yeti:{r:28,hp:120,spd:50,dmg:14,xp:4,col:'#f4f8ff',k:'throw',heavy:1,bar:1,look:'yeti',n:'Yeti'},
  gelada:{r:17,hp:34,spd:78,dmg:7,xp:2,col:'#8fd8ff',k:'chill',look:'ice',n:'Gosma de Gelo'},
  pinguimGigante:{r:40,hp:950,spd:70,dmg:18,xp:15,col:'#2d3550',k:'charge',dash:760,look:'peng',summon:['pinguim',3,7],mini:1,heavy:1,bar:1,n:'Pinguim Imperador'},
  yetiGigante:{r:52,hp:1200,spd:44,dmg:20,xp:15,col:'#f4f8ff',k:'throw',look:'yeti',mini:1,heavy:1,bar:1,n:'Yeti Gigante'},
  // Vulcão
  diabinho:{r:13,hp:30,spd:120,dmg:7,xp:2,col:'#e8343c',k:'spit',bcol:'#ff7a3d',look:'devil',n:'Diabinho'},
  lava:{r:19,hp:55,spd:66,dmg:9,xp:3,col:'#ff6a1f',k:'lava',look:'lava',bar:1,n:'Gosma de Lava'},
  golem:{r:30,hp:200,spd:42,dmg:16,xp:5,col:'#7a7280',k:'slam',heavy:1,bar:1,look:'golem',n:'Golem de Pedra'},
  lavaGigante:{r:46,hp:1200,spd:52,dmg:20,xp:15,col:'#ff6a1f',k:'lava',puddleR:90,look:'lava',summon:['lava',2,7],mini:1,heavy:1,bar:1,n:'Gosmona de Lava'},
  golemGigante:{r:56,hp:1600,spd:38,dmg:24,xp:15,col:'#7a7280',k:'slam',slamR:190,look:'golem',mini:1,heavy:1,bar:1,n:'Golem Gigante'},
  // chefões com fases (motor em sim/bosses.js)
  rainha:{r:58,hp:3200,spd:70,dash:820,dmg:20,xp:40,col:'#6a55a8',boss:1,heavy:1,k:'phased',look:'bat',crown:1,n:'Rainha Morcego',phases:[
    {hp:1,spd:1,atk:[['ring',2.6,{n:12,spd:180,col:'#c9a6ff'}],['summon',7,{type:'morcego',n:5}]]},
    {hp:.5,spd:1.35,atk:[['dive',3.2,{dash:820}],['ring',2,{n:16,spd:200,col:'#c9a6ff'}],['summon',6,{type:'fantasma',n:3}]]}]},
  farao:{r:60,hp:4200,spd:50,dmg:22,xp:40,col:'#e8c95a',boss:1,heavy:1,k:'phased',look:'mummy',crown:1,n:'Faraó Gosma',phases:[
    {hp:1,spd:1,atk:[['cone',2.4,{n:7,spread:.9,spd:230,col:'#ffb347'}],['summon',8,{type:'mumia',n:3}]]},
    {hp:.66,spd:1.1,atk:[['slam',4,{r:150,t:1}],['ring',2.6,{n:14,spd:190,col:'#ffb347'}],['summon',8,{type:'escorpiao',n:3}]]},
    {hp:.33,spd:1.4,atk:[['spiral',.18,{n:3,spd:210,col:'#ffb347'}],['slam',3,{r:150,t:.9}],['summon',7,{type:'verme',n:2}]]}]},
  dragao:{r:64,hp:5400,spd:56,dash:860,dmg:24,xp:40,col:'#7fc8f0',boss:1,heavy:1,k:'phased',look:'ice',wings:'#4a8cc8',crown:1,n:'Dragão de Gelo',phases:[
    {hp:1,spd:1,atk:[['cone',1.8,{n:9,spread:.7,spd:250,col:'#9fe8ff',chill:1}],['summon',8,{type:'gelada',n:4}]]},
    {hp:.66,spd:1.15,atk:[['meteors',5,{n:5,r:110,t:1.1,chill:1}],['ring',2.4,{n:18,spd:200,col:'#9fe8ff'}],['summon',8,{type:'pinguim',n:4}]]},
    {hp:.33,spd:1.45,atk:[['dive',3,{dash:860}],['cone',1.4,{n:11,spread:.9,spd:270,col:'#9fe8ff',chill:1}],['meteors',5,{n:6,r:110,t:1,chill:1}],['summon',8,{type:'yeti',n:2}]]}]},
  reiVulcao:{r:68,hp:7000,spd:50,dmg:26,xp:40,col:'#ff4a1c',boss:1,heavy:1,k:'phased',look:'lava',crown:1,n:'Rei Vulcão',phases:[
    {hp:1,spd:1,atk:[['ring',2.4,{n:14,spd:190,col:'#ff7a3d'}],['summon',8,{type:'diabinho',n:4}]]},
    {hp:.75,spd:1.1,atk:[['meteors',4,{n:6,r:120,t:1.1}],['cone',2,{n:7,spread:.8,spd:240,col:'#ff7a3d'}],['summon',8,{type:'lava',n:3}]]},
    {hp:.5,spd:1.2,atk:[['trail',.5,{r:60,t:5}],['slam',3.5,{r:170,t:.9}],['ring',2.2,{n:18,spd:210,col:'#ff7a3d'}],['summon',9,{type:'golem',n:2}]]},
    {hp:.25,spd:1.55,atk:[['spiral',.14,{n:4,spd:220,col:'#ff7a3d'}],['meteors',3.5,{n:8,r:120,t:1}],['trail',.4,{r:60,t:5}],['summon',8,{type:'diabinho',n:5}]]}]}
};
export const INTRO={
  rapida:['Gosma Veloz!','Pequena e muito rápida.'],
  cusp:['Cuspidora!','Fica de longe e cospe gosma em você.'],
  bomba:['Gosma-Bomba!','Explode quando chega perto. Fuja do círculo vermelho!'],
  grande:['Gosmona!','Quando estoura, vira duas.'],
  touro:['Gosma Touro!','Mira e dá uma investida. Saia da linha vermelha!'],
  cura:['Enfermeira!','Cura as gosmas perto dela. Acerte ela primeiro!'],
  ouro:['Gosma Dourada!','Pegue antes que ela fuja: é tesouro! Siga a seta.'],
  gosmonaGigante:['Gosmona Gigante!','Quando estoura, solta quatro Gosmonas.'],
  touroGigante:['Touro Gigante!','Investidas longas. Fique de olho na linha vermelha!'],
  rei:['O Rei Gosma chegou!','Derrote o rei para vencer o mapa!'],
  morcego:['Morcego!','Voa em zigue-zague. Difícil de acertar!'],
  fantasma:['Fantasminha!','Some de vez em quando: invisível, não leva dano.'],
  cogumelo:['Cogumelo Venenoso!','Solta uma nuvem roxa. Não fique dentro dela!'],
  escorpiao:['Escorpião!','Dá investidas curtas. Saia da linha vermelha!'],
  mumia:['Múmia-Gosma!','Quando cai, levanta de novo uma vez.'],
  verme:['Verme da Areia!','Anda debaixo da areia e pula do chão. Fuja do círculo!'],
  pinguim:['Pinguim-Bomba!','Explode e deixa você lento. Fuja do círculo!'],
  yeti:['Yeti!','Joga bolas de neve enormes.'],
  gelada:['Gosma de Gelo!','Se encostar, você fica lento.'],
  diabinho:['Diabinho!','Rápido e joga bolas de fogo.'],
  lava:['Gosma de Lava!','Deixa poças de fogo pelo caminho.'],
  golem:['Golem de Pedra!','Muito forte. Quando levanta os braços, saia do círculo!'],
  morcegao:['Morcegão!','Chama morcegos para ajudar.'],
  cogumeloGigante:['Cogumelo Gigante!','Nuvens de veneno enormes.'],
  escorpiaoGigante:['Escorpião Rei!','Investidas muito longas.'],
  mumiaGigante:['Múmia Gigante!','Chama múmias e levanta de novo.'],
  pinguimGigante:['Pinguim Imperador!','Desliza com tudo e chama pinguins-bomba.'],
  yetiGigante:['Yeti Gigante!','Joga três bolas de neve de uma vez.'],
  lavaGigante:['Gosmona de Lava!','Poças de fogo gigantes.'],
  golemGigante:['Golem Gigante!','A pancada dele é enorme. Fique longe do círculo!'],
  rainha:['A Rainha Morcego chegou!','Derrote a rainha para vencer a Floresta!'],
  farao:['O Faraó Gosma chegou!','Derrote o faraó para vencer o Deserto!'],
  dragao:['O Dragão de Gelo chegou!','Derrote o dragão para vencer a Caverna!'],
  reiVulcao:['O Rei Vulcão chegou!','Derrote o rei para vencer o último mapa!']
};
// Aviso de fase nova dos chefões (índice = número da fase).
export const PHASE={
  rei:{2:['O Rei Gosma ficou furioso!','Cuidado com o pulo: saia do círculo vermelho.']},
  rainha:{2:['A Rainha ficou furiosa!','Agora ela mergulha: saia da linha vermelha.']},
  farao:{2:['O Faraó acordou de vez!','Pancadas no chão: saia do círculo.'],3:['Fúria do Faraó!','Ele gira atirando para todo lado.']},
  dragao:{2:['O Dragão está chamando gelo!','Fuja dos círculos azuis.'],3:['O Dragão está furioso!','Agora ele mergulha também.']},
  reiVulcao:{2:['O Vulcão vai entrar em erupção!','Fuja dos círculos de fogo.'],3:['O Rei Vulcão pegou fogo!','Ele deixa um rastro de lava.'],4:['Erupção final!','Tudo ao mesmo tempo. Aguenta firme!']}
};
