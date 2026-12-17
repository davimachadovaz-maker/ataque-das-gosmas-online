// Soma dos poderes gerais de um jogador.
import {peleS} from '../../data/powers.js';
export function mods(p){const q=p.powers;return{dmg:(1+.15*(q.poder||0))*(p.buff>0?p.buffM||1:1),cd:1-.08*(q.recarga||0),spd:(1+.1*(q.botas||0))*(p.chill>0?.6:1),magnet:125+60*(q.ima||0),armor:(1-.08*(q.armadura||0))*(1-peleS(q.pele||0).armor),luck:q.sorte||0}}
