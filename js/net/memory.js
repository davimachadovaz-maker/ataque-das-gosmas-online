// Transporte em memória (para testes): dois lados ligados; JSON é clonado, binário é copiado.
function side(){return {h:{r:[],u:[]},closeFns:[],closed:false,peer:null}}
export function memoryPair(){
  const A=side(),B=side();A.peer=B;B.peer=A;
  const api=S=>({
    onData(ch,fn){S.h[ch].push(fn)},onClose(fn){S.closeFns.push(fn)},onOpen(fn){fn()},
    send(ch,data){if(S.closed)return;const o=S.peer;let d=data;if(ch==='r')d=data===undefined?undefined:JSON.parse(JSON.stringify(data));else if(data instanceof ArrayBuffer)d=data.slice(0);for(const f of o.h[ch])f(d)},
    close(){if(S.closed)return;S.closed=true;S.peer.closed=true;for(const f of S.closeFns)f();for(const f of S.peer.closeFns)f()}
  });
  return [api(A),api(B)];
}
