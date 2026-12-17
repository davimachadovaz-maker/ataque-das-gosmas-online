// Grade espacial: células reaproveitadas entre os clear(), sem lixo por passo.
export class Grid{
  constructor(cell=64){this.cell=cell;this.cells=new Map();this.used=[]}
  key(cx,cy){return (cx+1024)*4096+(cy+1024)}
  clear(){for(const c of this.used)c.length=0;this.used.length=0}
  insert(e){const s=this.cell,k=this.key(Math.floor(e.x/s),Math.floor(e.y/s));let c=this.cells.get(k);if(!c)this.cells.set(k,c=[]);if(!c.length)this.used.push(c);c.push(e)}
  query(x,y,r,out){out.length=0;const s=this.cell,x0=Math.floor((x-r)/s),x1=Math.floor((x+r)/s),y0=Math.floor((y-r)/s),y1=Math.floor((y+r)/s);
    for(let cx=x0;cx<=x1;cx++)for(let cy=y0;cy<=y1;cy++){const c=this.cells.get(this.key(cx,cy));if(c)for(let i=0;i<c.length;i++)out.push(c[i])}return out}
}
