import {CLASSES} from '../../data/classes.js';
import {mods} from './general.js';
import * as mago from './mago.js';
import * as esp from './espadachim.js';
import * as nin from './ninja.js';
import * as dom from './domador.js';
const RUN={raio:mago.raio,estrelas:mago.estrelas,trovao:mago.trovao,aura:mago.aura,gelo:mago.gelo,meteoro:mago.meteoro,escudo:mago.escudo,cadeia:mago.cadeia,
  corte:esp.corte,espada:esp.espada,onda:esp.onda,grito:esp.grito,pele:esp.pele,
  shuriken:nin.shuriken,kunai:nin.kunai,fumaca:nin.fumaca,
  lobo:dom.lobo,falcao:dom.falcao,urso:dom.urso,gosminha:dom.gosminha,chicote:dom.chicote};
const SPECIAL={meteoros:mago.meteoros,furacao:esp.furacao,sombras:nin.sombras,manada:dom.manada};
export function updatePowers(w,p,dt){const M=mods(p);for(const id in p.powers){const L=p.powers[id],f=RUN[id];if(L>0&&f)f(w,p,dt,M,L)}if(p.spin>0)esp.girar(w,p,dt,M)}
export function useSpecial(w,p){
  if(p.down||p.specialCd>0)return false;const C=CLASSES[p.cls],M=mods(p),f=SPECIAL[C.special.id];if(!f)return false;
  p.specialCd=C.special.cd*M.cd;f(w,p,M);w.events.push({k:'special',id:p.id,s:C.special.id});return true;
}
