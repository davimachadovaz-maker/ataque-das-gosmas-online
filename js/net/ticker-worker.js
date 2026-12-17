// Relógio do anfitrião: abas em segundo plano seguram timers da página, mas não os do worker.
let id=null;
onmessage=e=>{clearInterval(id);id=null;if(e.data>0)id=setInterval(()=>postMessage(0),e.data)};
