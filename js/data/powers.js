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
