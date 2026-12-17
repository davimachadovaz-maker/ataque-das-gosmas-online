// Teclado (WASD/setas, Espaço) e toque (joystick onde o dedo encosta + botão de especial).
const KM={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'};
export function createInput(canvas,specialBtn){
  const keys={u:0,d:0,l:0,r:0},joy={on:false,id:null,ox:0,oy:0,x:0,y:0};let special=false;
  const reset=()=>{keys.u=keys.d=keys.l=keys.r=0;joy.on=false;special=false};
  addEventListener('keydown',e=>{const k=KM[e.code];if(k){keys[k]=1;e.preventDefault();return}if(e.code==='Space'){if(!e.repeat)special=true;e.preventDefault()}});
  addEventListener('keyup',e=>{const k=KM[e.code];if(k)keys[k]=0});
  addEventListener('blur',reset);document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});
  canvas.addEventListener('pointerdown',e=>{const r=canvas.getBoundingClientRect();joy.on=true;joy.id=e.pointerId;joy.ox=joy.x=e.clientX-r.left;joy.oy=joy.y=e.clientY-r.top;try{canvas.setPointerCapture(e.pointerId)}catch(_){}});
  canvas.addEventListener('pointermove',e=>{if(!joy.on||e.pointerId!==joy.id)return;const r=canvas.getBoundingClientRect();joy.x=e.clientX-r.left;joy.y=e.clientY-r.top;const dx=joy.x-joy.ox,dy=joy.y-joy.oy,l=Math.hypot(dx,dy);if(l>70){joy.ox=joy.x-dx/l*70;joy.oy=joy.y-dy/l*70}});
  const off=e=>{if(e.pointerId===joy.id)joy.on=false};canvas.addEventListener('pointerup',off);canvas.addEventListener('pointercancel',off);
  if(specialBtn)specialBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();special=true});
  return {
    read(){let mx=keys.r-keys.l,my=keys.d-keys.u;if(joy.on){const dx=joy.x-joy.ox,dy=joy.y-joy.oy,l=Math.hypot(dx,dy);if(l>6){mx=dx/Math.max(l,46);my=dy/Math.max(l,46)}}const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}const s=special;special=false;return {mx,my,special:s}},
    reset,joy
  };
}
