export const CLASSES={
  mago:{n:'Mago',hp:90,spd:210,auto:'raio',special:{id:'meteoros',n:'Chuva de Meteoros',cd:20,count:12,r:320,dmg:80,dur:2}},
  espadachim:{n:'Espadachim',hp:140,spd:200,auto:'corte',special:{id:'furacao',n:'Furacão de Lâminas',cd:18,dur:3,r:130,dps:70}},
  ninja:{n:'Ninja',hp:80,spd:250,auto:'shuriken',special:{id:'sombras',n:'Dança das Sombras',cd:12,dash:260,inv:1.5,dmg:60}},
  domador:{n:'Domador',hp:110,spd:210,auto:'lobo',special:{id:'manada',n:'Estouro da Manada',cd:22,count:12,dmg:80}}
};
export const CLASS_IDS=Object.keys(CLASSES);
// Só aceita as 4 classes (texto vindo da rede ou do save).
export const cleanCls=c=>typeof c==='string'&&Object.prototype.hasOwnProperty.call(CLASSES,c)?c:'mago';
