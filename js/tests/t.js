const T=[];let cur='';
export const test=(name,fn)=>T.push({name,fn,file:cur});
export const setFile=f=>cur=f;
const J=v=>JSON.stringify(v);
export function eq(a,b,msg=''){if(J(a)!==J(b))throw new Error(`${msg} esperado ${J(b)}, veio ${J(a)}`)}
export function ok(c,msg='falhou'){if(!c)throw new Error(msg)}
export function near(a,b,eps=1e-6,msg=''){if(!(Math.abs(a-b)<=eps))throw new Error(`${msg} esperado ~${b}, veio ${a}`)}
export async function run(files){
  const res={pass:0,fail:0,failures:[]};
  for(const f of files){setFile(f);try{await import('./'+f)}catch(e){res.fail++;res.failures.push({name:'import '+f,error:String(e)})}}
  for(const t of T){try{await t.fn();res.pass++}catch(e){res.fail++;res.failures.push({name:t.name,error:String(e&&e.message||e)})}}
  const out=document.getElementById('out');
  out.textContent=`${res.pass} passaram, ${res.fail} falharam\n`+res.failures.map(f=>'✗ '+f.name+': '+f.error).join('\n');
  window.__testResults=res;return res;
}
