import {Check,ShieldCheck,X} from 'lucide-react';
import {useStore} from '../store/store';
import {Badge,Card,ago} from '../components/UI';
const risk=(r:string)=>({Low:'blue',Medium:'amber',High:'red'} as Record<string,string>)[r];
export default function Approvals(){
 const {approvals,decide}=useStore();const pend=approvals.filter(a=>a.status==='Pending'),hist=approvals.filter(a=>a.status!=='Pending');
 return <div className="stack"><div className="note"><ShieldCheck size={16}/>Sensitive actions never run automatically. The agent waits here until a manager decides. In this demo, any viewer acts as the manager.</div>
  <h3 className="sec">Pending ({pend.length})</h3>
  {pend.length?<div className="grid-cards">{pend.map(a=><Card key={a.id} className="apr"><header><b className="mono">{a.id}</b><span>{!a.sample&&<Badge tone="green">New</Badge>}<Badge tone={risk(a.risk)}>{a.risk} risk</Badge></span></header>
   <div><small className="blk">Requested action</small><b>{a.action}</b></div><div><small className="blk">Reason</small><p>{a.reason}</p></div><small className="inl">{a.issueId} · requested {ago(a.requestedAt)}</small>
   <div className="actions"><button className="btn" onClick={()=>decide(a.id,true)}><Check size={15}/>Approve</button><button className="btn ghost" onClick={()=>decide(a.id,false)}><X size={15}/>Reject</button></div></Card>)}</div>
  :<Card><p className="inl">No pending requests. Request approval on a sensitive step in Autonomous Resolution.</p></Card>}
  <Card title="Approval history"><div className="scroll"><table><thead><tr><th>Request</th><th>Action</th><th>Risk</th><th>Decision</th><th>Decided by</th></tr></thead><tbody>
   {hist.map(a=><tr key={a.id}><td className="mono">{a.id} {!a.sample&&<Badge tone="green">New</Badge>}<small>{a.issueId}</small></td><td>{a.action}</td><td><Badge tone={risk(a.risk)}>{a.risk}</Badge></td><td><Badge tone={a.status==='Approved'?'green':'red'}>{a.status}</Badge><small>{a.decidedAt&&ago(a.decidedAt)}</small></td><td>{a.decidedBy}</td></tr>)}</tbody></table></div></Card></div>}
