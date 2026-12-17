// Sons sintetizados (WebAudio), com limite de repetição. Portado do jogo anterior.
let AC=null,muted=false;const last={};
export function initAudio(){if(muted)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){AC=null}}
export function setMuted(b){muted=!!b;if(!muted)initAudio()}
export const isMuted=()=>muted;
function tone(n,fs,d,type,v){if(muted||!AC)return;try{let t=AC.currentTime;if(last[n]&&t-last[n]<.06)return;last[n]=t;t+=.01;for(const f of fs){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d*1.6);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d*1.7);t+=d}}catch(e){}}
const S={shoot:()=>tone('s',[900],.03,'sine',.02),hit:()=>tone('h',[240],.04,'square',.025),pop:()=>tone('p',[520,780],.04,'triangle',.05),gem:()=>tone('g',[1320],.03,'sine',.035),hurt:()=>tone('u',[170,110],.1,'sawtooth',.06),
  lvl:()=>tone('l',[523,659,784,1047],.08,'triangle',.1),zap:()=>tone('z',[95,60],.08,'sawtooth',.06),boss:()=>tone('b',[110,98,82],.22,'square',.06),over:()=>tone('o',[392,330,262,196],.18,'triangle',.1),
  boom:()=>tone('x',[150,90,55],.08,'sawtooth',.08),spit:()=>tone('c',[420,260],.05,'triangle',.04),fuse:()=>tone('f',[1250,1500,1250,1500],.04,'square',.025),heal:()=>tone('e',[660,990],.07,'sine',.04),
  charge:()=>tone('t',[150,230],.06,'square',.045),gold:()=>tone('d',[1047,1319,1568,2093],.06,'triangle',.06),meteor:()=>tone('m',[300,200,120],.09,'sawtooth',.06),freeze:()=>tone('i',[1800,1400],.04,'sine',.04),
  shield:()=>tone('k',[880,1320],.05,'triangle',.05),chain:()=>tone('n',[700,1100,700],.03,'square',.03),win:()=>tone('w',[523,659,784,1047,1319],.12,'triangle',.1)};
export function sfx(n){const f=S[n];if(f)f()}
