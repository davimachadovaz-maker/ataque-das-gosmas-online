// Soma dos poderes gerais de um jogador.
export function mods(p){const q=p.powers;return{dmg:1+.15*(q.poder||0),cd:1-.08*(q.recarga||0),spd:1+.1*(q.botas||0),magnet:125+60*(q.ima||0),armor:1-.08*(q.armadura||0),luck:q.sorte||0}}
