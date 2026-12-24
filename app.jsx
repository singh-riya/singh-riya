import React,{useState,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
function useRequest(){
 const [result,set]=useState(null),[busy,wait]=useState(false),[error,warn]=useState('');
 async function send(payload){
  wait(true);warn('');set(null);
  try{
   const r=await fetch('/api/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
   if(!r.ok)throw Error();
   set({...await r.json(),payload});
  }catch{warn('Could not process this request. Check your input and retry.')}
  finally{wait(false)}
 }
 return {result,busy,error,send}
}
const examples={'Site start':'What approvals do we need before activation?','Retention':'How long can we keep export files?','No evidence':'What is the travel allowance?'};
function App(){
 const [q,setQ]=useState(examples.Retention),[extra,note]=useState('');
 const {result:r,busy,error,send}=useRequest();
 useEffect(()=>{send({question:q})},[]);
 return <main><nav><span><i>⌘</i>EvidenceDesk</span><small>Clinical operations  /  Research sandbox</small></nav>
 <header><div><h1>Ask the study handbook</h1><p>Search six fictional policies and trace each answer to its source.</p></div></header>
 <section><article><label>Your question<textarea rows={3} maxLength={400} value={q} onChange={e=>setQ(e.target.value)}/></label>
 <div className="chips">{Object.entries(examples).map(([k,v])=><button key={k} onClick={()=>setQ(v)}>{k}</button>)}</div>
 <details><summary>Add temporary notes {extra && ' • active'}</summary><label>One passage per line, up to 20. Use fictional data only.<textarea rows={4} maxLength={6000} value={extra} onChange={e=>note(e.target.value)}/></label></details>
 <button className="primary" disabled={busy||q.trim().length<2||extra.split('\n').length>20} onClick={()=>send({question:q,extra})}>{busy?'Searching…':'Find evidence →'}</button>{extra.split('\n').length>20&&'Remove extra lines to continue.'}</article>
 <article aria-live="polite">{error||(!r?'Searching the handbook…':<><div className="row"><h2>Answer</h2><small>{r.mode}</small></div><small>{r.payload.question}</small><aside>{r.answer}</aside>
 {r.hits.length>0&&<h2>Source passages</h2>}{r.hits.map(h=><div className="line" key={h.id}><div className="row"><b>[{h.id}] {h.title}</b><small>BM25 · {h.score}</small></div><p>{h.text}</p></div>)}</>)}</article></section>
 <footer>For demonstration only. No medical guidance. <span>Notes are sent with each query and never saved by the app.</span></footer></main>
}
createRoot(document.getElementById('root')).render(<App/>)
