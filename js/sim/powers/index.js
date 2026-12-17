import {CLASSES} from '../../data/classes.js';
import {mods} from './general.js';
import * as mago from './mago.js';
const RUN={raio:mago.raio,estrelas:mago.estrelas,trovao:mago.trovao,aura:mago.aura,gelo:mago.gelo,meteoro:mago.meteoro,escudo:mago.escudo,cadeia:mago.cadeia};
const SPECIAL={meteoros:mago.meteoros};
export function updatePowers(w,p,dt){const M=mods(p);for(const id in p.powers){const L=p.powers[id],f=RUN[id];if(L>0&&f)f(w,p,dt,M,L)}}
export function useSpecial(w,p){
  if(p.down||p.specialCd>0)return false;const C=CLASSES[p.cls],M=mods(p),f=SPECIAL[C.special.id];if(!f)return false;
  p.specialCd=C.special.cd*M.cd;f(w,p,M);w.events.push({k:'special',id:p.id,s:C.special.id});return true;
}
