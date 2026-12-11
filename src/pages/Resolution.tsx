import {ArrowUpRight,FlaskConical,Play,RotateCcw,ShieldQuestion} from 'lucide-react';
import {useStore} from '../store/store';
import {Badge,Card,prioTone} from '../components/UI';
import type {Page,RunStatus} from '../types';
const LABEL:Record<RunStatus,[string,string]>={idle:['Ready','gray'],running:['Running…','blue'],success:['Completed (simulated)','green'],failed:['Failed (simulated)','red'],awaiting:['Awaiting manager approval','amber'],approved:['Approved · ready to run','violet'],rejected:['Rejected by manager','red']};
export default function Resolution({go}:{go:(p:Page)=>void}){
 const s=useStore();const list=s.issues.filter(i=>s.diagnoses[i.id]);const sel=list.find(i=>i.id===s.activeId)||list[0];
 if(!sel)return <Card><div className="soon"><h2>Nothing to resolve</h2><p>Diagnosed issues appear here with their recommended actions.</p><button className="btn" onClick={()=>go('submit')}>Submit an issue</button></div></Card>;
 const d=s.diagnoses[sel.id],runs=s.runs[sel.id]||[];const done=sel.status==='Resolved';
 const runAll=()=>{let n=0;d.steps.forEach((st,k)=>{if(st.safe&&runs[k]?.status==='idle')setTimeout(()=>s.runStep(sel.id,k),n++*1300)})};
 return <div className="split">
  <div className="stack">{list.map(i=><button key={i.id} className={'pick '+(i.id===sel.id?'on':'')} onClick={()=>s.setActiveId(i.id)}><span><b>{i.id}</b> {!i.sample&&<Badge tone="green">New</Badge>}</span><span>{i.title}</span><small>{i.status==='Resolved'?'Resolved':i.status==='Escalated'?'Escalated to human':'Awaiting action'}</small></button>)}</div>
  <Card title={`${sel.id} · ${sel.title}`} right={<Badge tone={prioTone(sel.priority)}>{sel.priority}</Badge>}>
   <div className="sim"><FlaskConical size={16}/><span><b>Simulation mode.</b> Every action below is simulated by the demo executor. No command runs on any real device until a backend executor is connected.</span></div>
   <p className="lead">{d.summary} <Badge tone="violet">{d.category}</Badge></p>
   <ul className="acts">{d.steps.map((st,k)=>{const r=runs[k]||{status:'idle' as RunStatus,attempts:0};const [lab,tone]=LABEL[r.status];const ready=r.status==='idle'||r.status==='approved';
    return <li key={st.text} className="act"><span className="dot">{k+1}</span><div className="grow"><b>{st.text}</b><div>{!st.safe&&<Badge tone="amber">needs approval</Badge>}<Badge tone={tone}>{lab}</Badge>{r.attempts>1&&<small className="inl"> · attempt {r.attempts}</small>}</div></div>
     {!done&&ready&&(st.safe||r.status==='approved')&&<button className="btn sm" onClick={()=>s.runStep(sel.id,k)}><Play size={14}/>Run (simulated)</button>}
     {!done&&r.status==='failed'&&<button className="btn sm ghost" onClick={()=>s.runStep(sel.id,k)}><RotateCcw size={14}/>Retry</button>}
     {!done&&!st.safe&&r.status==='idle'&&<button className="btn sm ghost" onClick={()=>s.requestApproval(sel.id,k)}><ShieldQuestion size={14}/>Request approval</button>}
     {r.status==='awaiting'&&<button className="btn sm ghost" onClick={()=>go('approvals')}>Open approvals</button>}</li>})}</ul>
   {done?<div className="decide auto">Every step completed in the simulator, so this demo issue is marked resolved. Nothing was changed on a real device.</div>:
   <div className="actions"><button className="btn" onClick={runAll} disabled={!d.steps.some((x,k)=>x.safe&&runs[k]?.status==='idle')}><Play size={15}/>Run all safe steps</button><button className="btn ghost" onClick={()=>{s.escalate(sel.id);go('tickets')}} disabled={sel.status==='Escalated'}><ArrowUpRight size={15}/>{sel.status==='Escalated'?'Already escalated':'Escalate to human'}</button></div>}
  </Card></div>}
