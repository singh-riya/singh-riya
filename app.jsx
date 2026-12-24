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
const cases={'Outage':'All users report API timeout errors after an outage','Payment':'Duplicate payment on invoice','Ambiguous':'Something looks strange here','Integration':'Salesforce webhook sync stopped'};
function App(){
 const [text,edit]=useState(cases.Outage),[log,save]=useState([]),[team,pick]=useState('');
 const {result:r,busy,error,send}=useRequest();
 useEffect(()=>{send({text})},[]);
 const chosen=team||r?.team;
 return <main><nav><span><i>↗</i>SignalDesk</span><small>Support operations  /  Demo workspace</small></nav>
 <header><div><h1>Ticket triage</h1><p>Review the model’s suggestion before assigning a team.</p></div><b>{log.length} reviewed this session</b></header>
 <section><article><label>Ticket description<textarea rows={4} value={text} maxLength={500} onChange={e=>edit(e.target.value)}/></label>
 <div className="chips">{Object.entries(cases).map(([k,v])=><button key={k} onClick={()=>edit(v)}>{k}</button>)}</div>
 <button className="primary" disabled={busy||text.trim().length<3} onClick={()=>{pick('');send({text})}}>Analyse ticket →</button></article>
 <article aria-live="polite">{error||(!r?'Scoring…':<><div className="row"><h2>{r.team}</h2><strong>{r.urgent?'Urgent · review required':r.review?'Manual review':'Suggested routing'}</strong></div>
 <aside>{r.payload.text}</aside>{Object.entries(r.scores).map(([k,v])=><div key={k}><div className="row"><small>{k}</small><b>{(100*v).toFixed(1)}%</b></div><progress aria-label={k} value={v} max="1"/></div>)}
 <p><small>Matched terms · {r.words.join(', ')||'None'}</small></p>
 <div className="line row"><select aria-label="Assign team" value={chosen} onChange={e=>pick(e.target.value)}>{['Unassigned',...Object.keys(r.scores)].map(x=><option key={x}>{x}</option>)}</select>
 <button disabled={chosen==='Unassigned'||text!==r.payload.text||log.some(l=>l.text===text)} onClick={()=>save([{text,team:chosen,model:r.team,urgent:r.urgent},...log])}>Confirm assignment</button></div></>)}</article></section>
 <article><div className="row"><h2>Decision log</h2><button disabled={!log.length} onClick={()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(log,null,2)],{type:'application/json'}));a.download='decisions.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}}>Export JSON ↓</button></div>
 {!log.length&&<small>Confirmed assignments appear here until you refresh.</small>}{log.map(l=><div className="line row" key={l.text}>{l.text}<b>{l.model} → {l.team}</b></div>)}</article>
 <footer>Multinomial Naive Bayes · 24 synthetic tickets · Scores are uncalibrated. Use fictional inputs only.</footer></main>
}
createRoot(document.getElementById('root')).render(<App/>)
