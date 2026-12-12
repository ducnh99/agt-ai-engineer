"use client";
import { useEffect, useRef, useState } from 'react';
const samples = {
  orders: `orders = [\n    {"id": "A01", "items": [120, 80], "discount": 0.10},\n    {"id": "A02", "items": [50, 70], "discount": 0},\n]\nfor order in orders:\n    total = sum(order["items"]) * (1 - order["discount"])\n    print(f"{order['id']}: {total:.2f}")\n`,
  oop: `from dataclasses import dataclass\n\n@dataclass\nclass Ticket:\n    text: str\n    tenant: str\n\nclass RuleClassifier:\n    def predict(self, ticket):\n        if not ticket.tenant:\n            raise ValueError("Tenant is required")\n        return "refund" if "refund" in ticket.text.lower() else "review"\n\nmodel = RuleClassifier()\nprint(model.predict(Ticket("Please refund order A01", "shop-a")))\nprint(model.predict(Ticket("Change my address", "shop-a")))\n`,
  vectors: `from math import sqrt\n\ndef cosine(a, b):\n    norm = sqrt(sum(x*x for x in a)) * sqrt(sum(x*x for x in b))\n    return sum(x*y for x, y in zip(a, b)) / norm if norm else None\n\nquery = [1, 0.5]\nfor name, vector in {"refund policy": [0.9, 0.4], "weather": [-0.2, 1]}.items():\n    print(name, round(cosine(query, vector), 3))\n`
};
export default function PythonPlayground({ locale }) {
  const vi=locale==='vi';const [code,setCode]=useState(samples.orders),[output,setOutput]=useState(''),[status,setStatus]=useState('idle');
  const worker=useRef(null),timer=useRef(null),pending=useRef('');
  const terminate=()=>{worker.current?.terminate();worker.current=null;clearTimeout(timer.current);};
  useEffect(()=>()=>{worker.current?.terminate();clearTimeout(timer.current);},[]);
  const busy=status==='loading'||status==='running';
  function run(){
    terminate();setOutput('');setStatus('loading');pending.current=code;
    const instance=new Worker('/python-worker.js',{type:'module'});worker.current=instance;
    const timeout=ms=>{clearTimeout(timer.current);timer.current=setTimeout(()=>{terminate();setStatus('timeout');setOutput(value=>value+'\n'+(vi?'Đã dừng vì vượt giới hạn thời gian.':'Stopped after the execution time limit.'));},ms);};
    timeout(60000);
    instance.onmessage=({data})=>{
      if(data.type==='ready'){setStatus('running');timeout(10000);instance.postMessage({type:'run',code:pending.current});}
      if(data.type==='stdout'||data.type==='stderr')setOutput(value=>(value+data.text+'\n').slice(0,65536));
      if(data.type==='done'){terminate();setStatus('done');}
      if(data.type==='error'){terminate();setStatus('error');setOutput(value=>(value+'\n'+data.text).slice(0,65536));}
    };
    instance.onerror=event=>{terminate();setStatus('error');setOutput(event.message || (vi?'Không tải được Python runtime. Kiểm tra kết nối CDN.':'Could not load the Python runtime. Check the CDN connection.'));};
    instance.postMessage({type:'init'});
  }
  const labels=vi?{idle:'Sẵn sàng',loading:'Đang tải Python runtime…',running:'Đang chạy…',done:'Đã chạy',error:'Có lỗi',stopped:'Đã dừng',timeout:'Hết thời gian'}:{idle:'Ready',loading:'Loading Python runtime…',running:'Running…',done:'Finished',error:'Error',stopped:'Stopped',timeout:'Timed out'};
  return <div className="python-playground">
    <p>{vi?'Chạy Python ngay trên trình duyệt với Pyodide. Runtime chỉ tải từ CDN khi nhấn Run; cần Internet ở lần tải đầu. Các ví dụ dùng Python standard library, không gửi code lên server.':'Run Python in your browser with Pyodide. The runtime loads from a CDN only when you press Run; the first load needs Internet. These examples use the Python standard library and do not send code to a server.'}</p>
    <label className="field-label" htmlFor="python-sample">{vi?'Ví dụ thực hành':'Practical example'}</label><select id="python-sample" disabled={busy} onChange={e=>{setCode(samples[e.target.value]);setOutput('');}}><option value="orders">{vi?'Tính tổng đơn hàng':'Order totals'}</option><option value="oop">OOP: ticket classifier</option><option value="vectors">Cosine similarity</option></select>
    <label className="field-label" htmlFor="python-source">Python</label><textarea id="python-source" spellCheck={false} value={code} onChange={e=>setCode(e.target.value)} disabled={busy} maxLength={20000} rows={17}/>
    <div className="lab-actions"><button className="button primary" onClick={run} disabled={busy||!code.trim()}>{vi?'Chạy Python':'Run Python'}</button><button className="button secondary" disabled={!busy} onClick={()=>{terminate();setStatus('stopped');}}>{vi?'Dừng':'Stop'}</button><span role="status">{labels[status]}</span></div>
    <p className="small-copy">{vi?'Giới hạn chạy 10 giây sau khi tải runtime; output tối đa 64 KB. Runtime khởi tạo mới mỗi lần chạy. Không hỗ trợ PyTorch, Docker hoặc secret trong playground.':'10-second execution limit after loading; output capped at 64 KB. Each run starts a fresh runtime. PyTorch, Docker, and secrets belong in your local environment.'}</p>
    <h2>{vi?'Kết quả':'Output'}</h2><pre className="python-output" aria-label={vi?'Kết quả chạy Python':'Python output'}>{output||'—'}</pre>
  </div>;
}
