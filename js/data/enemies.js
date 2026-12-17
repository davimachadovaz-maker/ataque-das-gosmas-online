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
  rei:{r:62,hp:2600,spd:52,dmg:20,xp:40,col:'#ff9f1c',boss:1,heavy:1,k:'king',n:'Rei Gosma'}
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
  rei:['O Rei Gosma chegou!','Derrote o rei para vencer o mapa!']
};
