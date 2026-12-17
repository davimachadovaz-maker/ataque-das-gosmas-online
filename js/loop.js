// Passo fixo da simulação (1/30 s), no máximo 4 passos por quadro de desenho.
export const STEP=1/30;
export function advance(acc,frameDt,step=STEP,maxSteps=4){
  acc+=Math.max(0,Math.min(.25,frameDt));let steps=0;
  while(acc>=step&&steps<maxSteps){acc-=step;steps++}
  if(steps===maxSteps&&acc>step)acc=acc%step;
  return {steps,acc,alpha:Math.max(0,Math.min(1,acc/step))};
}
