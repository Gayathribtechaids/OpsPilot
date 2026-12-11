import {useState} from 'react';
import {useStore} from '../store/store';
import {Badge,Card} from '../components/UI';
const T={ok:['Completed','green'],pending:['Pending','violet'],warn:['Needs attention','amber']} as const;
export default function Logs(){
 const {logs}=useStore();const [f,setF]=useState('all');const rows=logs.filter(l=>f==='all'||l.status===f).slice(0,120);
 return <Card title="Agent activity" right={<select value={f} onChange={e=>setF(e.target.value)}><option value="all">All statuses</option><option value="ok">Completed</option><option value="pending">Pending</option><option value="warn">Needs attention</option></select>}>
  <div className="scroll"><table><thead><tr><th>Time</th><th>Event</th><th>Details</th><th>Status</th></tr></thead><tbody>
   {rows.map(l=><tr key={l.id}><td className="mono nw">{new Date(l.ts).toLocaleString([], {month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'})}</td><td><b>{l.event}</b></td><td>{l.detail} {!l.sample&&<Badge tone="green">New</Badge>}</td><td><Badge tone={T[l.status][1]}>{T[l.status][0]}</Badge></td></tr>)}</tbody></table></div></Card>}
