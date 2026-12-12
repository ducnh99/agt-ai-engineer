let runtime;
let outputBytes=0;
function send(type,text){
  if(outputBytes>=65536)return;
  const clipped=String(text).slice(0,65536-outputBytes);outputBytes+=clipped.length;
  postMessage({type,text:clipped});
}
self.onmessage=async ({data})=>{
  try {
    if(data.type==='init'){
      const {loadPyodide}=await import('https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs');
      runtime=await loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/',stdout:text=>send('stdout',text),stderr:text=>send('stderr',text)});
      postMessage({type:'ready'});
    }
    if(data.type==='run'){
      if(!runtime||typeof data.code!=='string'||data.code.length>20000)throw Error('Invalid program');
      await runtime.runPythonAsync(data.code);
      postMessage({type:'done'});
    }
  }catch(error){postMessage({type:'error',text:String(error)});}
};
