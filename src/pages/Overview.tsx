import {Inbox,Bot,UserCheck,Timer,Gauge} from 'lucide-react';
import {useStore} from '../store/store';
import {weekly} from '../data/seed';
import {Badge,Card,ago,prioTone} from '../components/UI';
const COLORS=['#3b6cf6','#7c5cfa','#22a6c9','#e8a33d','#d5586e','#6b7a99','#2f9e75'];
export default function Overview(){
 const {issues}=useStore();
 const auto=issues.filter(i=>i.resolvedBy==='agent').length;
 const human=issues.filter(i=>i.resolvedBy==='human'||i.status==='Escalated').length;
 const done=issues.filter(i=>i.mins);const avg=done.length?Math.round(done.reduce((s,i)=>s+(i.mins||0),0)/done.length):0;
 const rate=auto+human?Math.round(auto/(auto+human)*100):0;
 const stats=[[Inbox,'Total issues',issues.length,'all time'],[Bot,'Resolved autonomously',auto,'no human needed'],[UserCheck,'Needed a human',human,'resolved or escalated'],[Timer,'Avg resolution',`${avg} min`,'resolved issues'],[Gauge,'AI success rate',`${rate}%`,'auto vs. human']] as const;
 const cats=Object.entries(issues.reduce<Record<string,number>>((m,i)=>(m[i.category]=(m[i.category]||0)+1,m),{})).sort((a,b)=>b[1]-a[1]);
 const max=Math.max(...weekly.map(w=>w.a+w.h));
 return <div className="stack">
  <div className="grid5">{stats.map(([Ic,l,v,s])=><div className="card stat" key={l}><span className="ic"><Ic size={18}/></span><small>{l}</small><b>{v}</b><em>{s}</em></div>)}</div>
  <div className="grid2">
   <Card title="Weekly resolution analytics" right={<span className="legend"><i style={{background:'#3b6cf6'}}/>Agent<i style={{background:'#c9d3f5'}}/>Human</span>}>
    <div className="bars">{weekly.map(w=><div key={w.d}><div className="col" style={{height:`${(w.a+w.h)/max*100}%`}}><span style={{flex:w.h,background:'#c9d3f5'}}/><span style={{flex:w.a,background:'linear-gradient(#7c5cfa,#3b6cf6)'}}/></div><small>{w.d}</small></div>)}</div></Card>
   <Card title="Issue categories"><div className="cats">{cats.map(([c,n],i)=><div key={c}><span>{c}</span><div className="track"><div style={{width:`${n/cats[0][1]*100}%`,background:COLORS[i%7]}}/></div><b>{n}</b></div>)}</div></Card></div>
  <Card title="Recent incidents"><div className="scroll"><table><thead><tr><th>ID</th><th>Issue</th><th>Employee</th><th>Priority</th><th>Outcome</th></tr></thead><tbody>
   {[...issues].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,8).map(i=><tr key={i.id}><td className="mono">{i.id} {!i.sample&&<Badge tone="green">New</Badge>}</td><td>{i.title}<small>{i.category}</small></td><td>{i.name}<small>{i.dept}</small></td><td><Badge tone={prioTone(i.priority)}>{i.priority}</Badge></td>
    <td>{i.status==='Escalated'?<Badge tone="red">Escalated</Badge>:i.status==='Open'?<Badge tone="violet">Awaiting action</Badge>:<Badge tone="green">{i.resolvedBy==='agent'?'Agent resolved':'Human resolved'}</Badge>}</td></tr>)}</tbody></table></div></Card></div>}
