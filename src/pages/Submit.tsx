import {useState} from 'react';
import {Loader2,Sparkles} from 'lucide-react';
import {agent} from '../agent/agentClient';
import {useStore} from '../store/store';
import {Card} from '../components/UI';
import type {IssueInput,Page} from '../types';
const EMPTY:IssueInput={name:'',dept:'Engineering',title:'',desc:'',device:'Laptop',os:'Windows 11'};
const EXAMPLE:IssueInput={name:'Gayathri G',dept:'Engineering',title:'Laptop slow and VS Code not opening',desc:'My laptop is running slowly and Visual Studio Code is not opening.',device:'Laptop',os:'Windows 11'};
export default function Submit({go}:{go:(p:Page)=>void}){
 const {nextId,submit}=useStore();const [f,setF]=useState(EMPTY);const [busy,setBusy]=useState(false);const [err,setErr]=useState('');
 const set=(k:keyof IssueInput)=>(e:{target:{value:string}})=>setF({...f,[k]:e.target.value});
 const run=async(e:React.FormEvent)=>{e.preventDefault();setBusy(true);setErr('');
  try{const id=nextId();const d=await agent.diagnose(f,id);submit(f,d);go('diagnosis')}catch(x){setErr(x instanceof Error?x.message:'The agent could not be reached.');setBusy(false)}};
 const sel=(k:'dept'|'device'|'os',o:string[])=><select value={f[k]} onChange={set(k)}>{o.map(x=><option key={x}>{x}</option>)}</select>;
 return <Card title="Report a technical problem" right={<button type="button" className="btn ghost" onClick={()=>setF(EXAMPLE)}>Fill example</button>}>
  <form className="form" onSubmit={run}>
   <label>Employee name<input required value={f.name} onChange={set('name')} placeholder="e.g. Priya Raman"/></label>
   <label>Department{sel('dept',['Engineering','Finance','HR','Sales','Marketing','Legal','Support'])}</label>
   <label className="w2">Issue title<input required value={f.title} onChange={set('title')} placeholder="One line summary"/></label>
   <label className="w2">Describe what happens<textarea required rows={4} value={f.desc} onChange={set('desc')} placeholder="What were you doing? Any error messages?"/></label>
   <label>Device type{sel('device',['Laptop','Desktop','Mobile','Tablet'])}</label>
   <label>Operating system{sel('os',['Windows 11','Windows 10','macOS','Ubuntu','Android','iOS'])}</label>
   {err&&<p className="err w2">{err}</p>}
   <div className="w2"><button className="btn" disabled={busy}>{busy?<><Loader2 className="spin" size={16}/>Diagnosing…</>:<><Sparkles size={16}/>Diagnose issue</>}</button></div>
  </form></Card>}
