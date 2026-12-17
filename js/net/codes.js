export const ALPHA='ABCDEFGHJKLMNPQRSTUVWXYZ';
export function makeCode(){let s='';for(let i=0;i<5;i++)s+=ALPHA[Math.floor(Math.random()*ALPHA.length)];return s}
export function normCode(s){if(typeof s!=='string')return null;const c=s.toUpperCase().replace(/\s+/g,'');return c.length===5&&[...c].every(ch=>ALPHA.includes(ch))?c:null}
export const peerId=code=>'gosmas-online-'+code;
