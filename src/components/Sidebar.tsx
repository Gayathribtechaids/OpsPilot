import {LayoutDashboard,FilePlus2,ScanSearch,Zap,Ticket,ShieldCheck,BookOpen,Activity,Settings,Compass} from 'lucide-react';
import type {Page} from '../types';
import {useStore} from '../store/store';
export const NAV:{id:Page;label:string;icon:typeof Zap}[]=[
{id:'overview',label:'Overview',icon:LayoutDashboard},{id:'submit',label:'Submit an Issue',icon:FilePlus2},{id:'diagnosis',label:'AI Diagnosis',icon:ScanSearch},
{id:'resolution',label:'Autonomous Resolution',icon:Zap},{id:'tickets',label:'Ticket Management',icon:Ticket},{id:'approvals',label:'Approval Center',icon:ShieldCheck},
{id:'kb',label:'Knowledge Base',icon:BookOpen},{id:'logs',label:'Agent Activity Logs',icon:Activity},{id:'settings',label:'Settings',icon:Settings}];
export default function Sidebar({page,go}:{page:Page;go:(p:Page)=>void}){
 const pend=useStore().approvals.filter(a=>a.status==='Pending').length;
 return <aside className="side"><div className="brand"><Compass size={22}/><div><b>OpsPilot</b><small>IT resolution agent</small></div></div>
  <nav>{NAV.map(n=><button key={n.id} className={page===n.id?'on':''} onClick={()=>go(n.id)}><n.icon size={17}/>{n.label}{n.id==='approvals'&&pend>0&&<span className="cnt">{pend}</span>}</button>)}</nav>
  <div className="demo"><b>Demo mode</b>Mock diagnosis, simulated actions.</div></aside>}
