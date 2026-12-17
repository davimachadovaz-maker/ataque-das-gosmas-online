// Poderes. d[L] = o que o nível L dá (d[0] vazio). Poderes gerais usam texto único.
export const POWERS={
  raio:{n:'Raio Mágico',cls:'mago',max:6,d:['','Dispara no inimigo mais perto','+1 projétil','Atravessa 1 inimigo e +20% de dano','+1 projétil','Dispara 25% mais rápido','+1 projétil e atravessa mais 1']},
  estrelas:{n:'Estrelas Guardiãs',cls:'mago',max:5,d:['','2 estrelas giram ao seu redor','+1 estrela','Giro maior e +30% de dano','+1 estrela, girando mais rápido','+1 estrela']},
  trovao:{n:'Trovão',cls:'mago',max:5,d:['','Um raio cai numa gosma a cada 2 s','+1 raio por vez','Raios 30% mais fortes','+1 raio por vez','Raios a cada 1,2 s']},
  aura:{n:'Aura de Fogo',cls:'mago',max:5,d:['','Queima e deixa lentas as gosmas perto','Aura maior','Queima mais forte','Aura maior ainda','Queima muito mais forte']},
  gelo:{n:'Bola de Gelo',cls:'mago',max:5,d:['','Bola que explode e deixa lento','Mais dano e área','Congela por 0,8 s','Mais rápida e mais forte','Área enorme e muito dano']},
  meteoro:{n:'Meteoro Pequeno',cls:'mago',max:5,d:['','Um meteoro cai no meio do grupo','Mais dano e mais rápido','+1 meteoro','Cai mais vezes','+1 meteoro e muito dano']},
  escudo:{n:'Escudo Arcano',cls:'mago',max:5,d:['','Bloqueia 1 golpe a cada 8 s','Recarrega mais rápido','Protege também os amigos perto','Recarrega mais rápido','Recarrega a cada 4 s']},
  cadeia:{n:'Raio em Cadeia',cls:'mago',max:5,d:['','Raio pula entre 3 inimigos','Pula em 4','Pula em 5 e mais dano','Pula em 6, mais rápido','Pula em 8 e muito dano']},
  corte:{n:'Corte',cls:'espadachim',max:6,d:['','Corta em arco os monstros na frente','+20% de dano','Arco maior','Corta 25% mais rápido','+30% de dano','Corta dos dois lados']},
  espada:{n:'Espada Voadora',cls:'espadachim',max:5,d:['','Joga uma espada que vai e volta','+1 espada','Mais dano','Espadas mais rápidas','+1 espada e muito dano']},
  onda:{n:'Onda de Corte',cls:'espadachim',max:5,d:['','Solta uma onda que atravessa tudo','Mais dano','Onda maior','Sai mais vezes','Muito dano e onda enorme']},
  grito:{n:'Grito de Guerra',cls:'espadachim',max:5,d:['','Você e amigos perto ganham +20% de dano','Dura mais','+30% de dano','Alcança mais longe','+45% de dano']},
  pele:{n:'Pele de Ferro',cls:'espadachim',max:5,d:['','Recebe 8% menos dano e cura 1 por segundo','12% menos dano','Cura 2 por segundo','16% menos dano','20% menos dano e cura 3 por segundo']},
  shuriken:{n:'Shuriken',cls:'ninja',max:6,d:['','Joga shuriken rápida no monstro mais perto','+1 shuriken','Atravessa 1 monstro','+20% de dano','Joga 25% mais rápido','+1 shuriken e atravessa mais 1']},
  kunai:{n:'Kunais em Leque',cls:'ninja',max:5,d:['','Leque de 5 kunais','+2 kunais','Mais dano','Sai mais vezes','+3 kunais e muito dano']},
  fumaca:{n:'Bomba de Fumaça',cls:'ninja',max:5,d:['','Fumaça que fere e deixa os monstros lentos e perdidos','Fumaça maior e mais forte','Dura mais','Sai mais vezes e fere mais','Fumaça enorme']},
  veneno:{n:'Veneno',cls:'ninja',max:5,d:['','Seus ataques envenenam por 3 s','Veneno mais forte','Dura mais','Veneno mais forte','Veneno muito forte']},
  marca:{n:'Marca da Morte',cls:'ninja',max:5,d:['','10% de chance de crítico (2,5× dano)','15% de chance','Crítico de 3× dano','20% de chance','25% de chance e 3,5× dano']},
  lobo:{n:'Lobo',cls:'domador',max:6,d:['','Um lobo persegue e morde os monstros','Mordida mais forte','+1 lobo','Lobos mais rápidos','Mordida muito forte','+1 lobo']},
  falcao:{n:'Falcão',cls:'domador',max:5,d:['','Um falcão mergulha num monstro a cada 2 s','Mergulha mais vezes','+1 monstro por mergulho','Mais dano','+1 monstro e muito dano']},
  urso:{n:'Urso',cls:'domador',max:5,d:['','Um urso puxa os monstros para ele e dá patadas','Patada mais forte','Atrai de mais longe','Patada maior','Patada muito forte']},
  gosminha:{n:'Gosminha Amiga',cls:'domador',max:5,d:['','Uma gosminha estoura curando o time','Cura mais','Sai mais vezes','Cura e dano maiores','Sai muito mais vezes']},
  chicote:{n:'Chicote',cls:'domador',max:5,d:['','Chicotada em linha no monstro mais perto','Mais dano','Chicote mais longo','Chicoteia mais rápido','Muito dano']},
  botas:{n:'Botas Velozes',cls:null,max:5,d:'Anda 10% mais rápido'},
  coracao:{n:'Coração Forte',cls:null,max:5,d:'+20 de vida máxima e cura 40'},
  ima:{n:'Ímã',cls:null,max:4,d:'Puxa os cristais de bem mais longe'},
  poder:{n:'Poder',cls:null,max:5,d:'+15% de dano em todos os ataques'},
  recarga:{n:'Recarga Rápida',cls:null,max:4,d:'Poderes e especial recarregam 8% mais rápido'},
  armadura:{n:'Armadura',cls:null,max:5,d:'Recebe 8% menos dano'},
  sorte:{n:'Sorte',cls:null,max:3,d:'Mais corações, ímãs e Gosmas Douradas'}
};
export const POTION={n:'Poção',ic:'pocao',d:'Cura 60 de vida'};
const at=(a,L)=>a[Math.max(0,Math.min(a.length-1,L))];
export const raioS=(L,m=1,cd=1)=>({n:1+(L>=2)+(L>=4)+(L>=6),pierce:(L>=3)+(L>=6),dmg:15*(L>=3?1.2:1)*m,cd:.55*(L>=5?.75:1)*cd});
export const estrelasS=(L,m=1)=>({n:at([0,2,3,3,4,5],L),r:L>=3?92:74,dmg:10*(L>=3?1.3:1)*m,spd:L>=4?3.6:2.8});
export const trovaoS=(L,m=1,cd=1)=>({n:at([0,1,2,2,3,3],L),cd:(L>=5?1.2:2)*cd,dmg:34*(L>=3?1.3:1)*m});
export const auraS=(L,m=1)=>({r:at([0,70,90,90,112,112],L),dps:at([0,12,12,20,20,34],L)*m});
export const geloS=(L,m=1,cd=1)=>({cd:at([0,2.5,2.2,2.2,1.8,1.5],L)*cd,dmg:at([0,20,26,26,34,44],L)*m,r:at([0,70,80,90,100,120],L),slow:2,freeze:L>=3?.8:0});
export const meteoroS=(L,m=1,cd=1)=>({cd:at([0,4,3.5,3.5,3,2.6],L)*cd,n:at([0,1,1,2,2,3],L),r:90,dmg:at([0,60,75,80,95,120],L)*m,warn:.6});
export const escudoS=(L,cd=1)=>({cd:at([0,8,7,6,5,4],L)*cd,allies:L>=3});
export const cadeiaS=(L,m=1,cd=1)=>({cd:at([0,1.6,1.5,1.4,1.2,1],L)*cd,jumps:at([0,3,4,5,6,8],L),range:140,dmg:at([0,18,22,26,30,38],L)*m});
// Espadachim
export const corteS=(L,m=1,cd=1)=>({r:L>=3?125:105,arc:1.9,dmg:28*(L>=2?1.2:1)*(L>=5?1.3:1)*m,cd:.75*(L>=4?.75:1)*cd,both:L>=6});
export const espadaS=(L,m=1,cd=1)=>({n:at([0,1,2,2,2,3],L),dmg:at([0,22,22,30,30,40],L)*m,cd:at([0,2.2,2.2,2,1.6,1.4],L)*cd,spd:L>=4?560:460});
export const ondaS=(L,m=1,cd=1)=>({cd:at([0,3,3,3,2.2,2],L)*cd,dmg:at([0,30,40,40,45,65],L)*m,r:at([0,20,20,30,30,40],L)});
export const gritoS=(L,cd=1)=>({cd:10*cd,dur:at([0,4,6,6,6,7],L),mult:at([0,1.2,1.2,1.3,1.3,1.45],L),r:at([0,220,220,220,320,320],L)});
export const peleS=L=>({armor:at([0,.08,.12,.12,.16,.2],L),regen:at([0,1,1,2,2,3],L)});
// Ninja
export const shurikenS=(L,m=1,cd=1)=>({n:1+(L>=2)+(L>=6),pierce:(L>=3)+(L>=6),dmg:16*(L>=4?1.2:1)*m,cd:.42*(L>=5?.75:1)*cd});
export const kunaiS=(L,m=1,cd=1)=>({n:at([0,5,7,7,7,10],L),dmg:at([0,16,16,24,24,34],L)*m,cd:at([0,2.4,2.4,2.4,1.8,1.6],L)*cd});
export const fumacaS=(L,cd=1,m=1)=>({cd:at([0,9,9,9,7,7],L)*cd,r:at([0,120,150,150,150,200],L),dur:at([0,3,3,4.5,4.5,5],L),dps:at([0,14,20,20,28,36],L)*m});
export const venenoS=(L,m=1)=>({dps:at([0,6,10,10,15,24],L)*m,dur:at([0,3,3,4.5,4.5,5],L)});
export const marcaS=L=>({ch:at([0,.1,.15,.15,.2,.25],L),mult:at([0,2.5,2.5,3,3,3.5],L)});
// Domador
export const loboS=(L,m=1,cd=1)=>({n:1+(L>=3)+(L>=6),dmg:20*(L>=2?1.25:1)*(L>=5?1.4:1)*m,spd:L>=4?380:300,cd:.7*cd});
export const falcaoS=(L,m=1,cd=1)=>({cd:at([0,2,1.5,1.5,1.5,1.2],L)*cd,n:at([0,1,1,2,2,3],L),dmg:at([0,35,35,35,50,65],L)*m});
export const ursoS=(L,m=1,cd=1)=>({dmg:at([0,25,35,35,45,65],L)*m,taunt:at([0,200,200,280,280,320],L),r:at([0,70,70,70,95,95],L),cd:cd});
export const gosminhaS=(L,m=1,cd=1)=>({cd:at([0,9,9,7,7,5],L)*cd,heal:at([0,15,25,25,35,35],L),dmg:at([0,30,30,30,50,50],L)*m,r:160});
export const chicoteS=(L,m=1,cd=1)=>({cd:at([0,1.4,1.4,1.4,1,1],L)*cd,dmg:at([0,26,34,34,34,50],L)*m,len:at([0,220,220,290,290,290],L)});
