import {useState} from 'react';
import {Search} from 'lucide-react';
import {useStore} from '../store/store';
import {Badge,Card,ago,prioTone} from '../components/UI';
import type {Ticket} from '../types';
const ST:Ticket['status'][]=['Open','In Progress','Resolved','Closed'];
const stTone=(s:string)=>({Open:'blue','In Progress':'violet',Resolved:'green',Closed:'gray'} as Record<string,string>)[s];
export default function Tickets(){
 const {tickets,setTicketStatus}=useStore();const [q,setQ]=useState(''),[st,setSt]=useState('All'),[pr,setPr]=useState('All'),[sel,setSel]=useState<string>();
 const rows=tickets.filter(t=>(st==='All'||t.status===st)&&(pr==='All'||t.priority===pr)&&`${t.id} ${t.title} ${t.team} ${t.issueId}`.toLowerCase().includes(q.toLowerCase()));
 const cur=tickets.find(t=>t.id===sel);
 return <div className="stack"><div className="filters"><label className="search"><Search size={15}/><input placeholder="Search tickets, teams, incidents" value={q} onChange={e=>setQ(e.target.value)}/></label>
  <select value={st} onChange={e=>setSt(e.target.value)}>{['All',...ST].map(x=><option key={x}>{x}</option>)}</select><select value={pr} onChange={e=>setPr(e.target.value)}>{['All','Low','Medium','High','Critical'].map(x=><option key={x}>{x}</option>)}</select></div>
  <div className="grid2"><Card title={`${rows.length} tickets`}><div className="scroll"><table><thead><tr><th>Ticket</th><th>Issue</th><th>Priority</th><th>Recommended team</th><th>Status</th></tr></thead><tbody>
   {rows.map(t=><tr key={t.id} className={'click '+(t.id===sel?'sel':'')} onClick={()=>setSel(t.id)}><td className="mono">{t.id} {!t.sample&&<Badge tone="green">New</Badge>}</td><td>{t.title}<small>{t.issueId} · {ago(t.createdAt)}</small></td><td><Badge tone={prioTone(t.priority)}>{t.priority}</Badge></td><td>{t.team}</td><td><Badge tone={stTone(t.status)}>{t.status}</Badge></td></tr>)}
   {!rows.length&&<tr><td colSpan={5}>No tickets match these filters.</td></tr>}</tbody></table></div></Card>
  <Card title={cur?cur.id:'Ticket details'}>{cur?<div className="stack"><div><b>{cur.title}</b><small className="blk">{cur.issueId} · created {ago(cur.createdAt)}</small></div>
   <label className="lab">Status<select value={cur.status} onChange={e=>setTicketStatus(cur.id,e.target.value as Ticket['status'])}>{ST.map(x=><option key={x}>{x}</option>)}</select></label>
   <div><small className="blk">Recommended team</small><b>{cur.team}</b></div>
   <div><small className="blk">History</small><ul className="hist">{[...cur.history].reverse().map((h,i)=><li key={i}><b>{h.text}</b><small>{new Date(h.ts).toLocaleString()}</small></li>)}</ul></div></div>:<p className="inl">Select a ticket to see its history and update its status.</p>}</Card></div></div>}
