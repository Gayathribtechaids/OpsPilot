import {useState} from 'react';
import {Search} from 'lucide-react';
import {articles} from '../data/kb';
import {Badge,Card} from '../components/UI';
export default function KnowledgeBase(){
 const [q,setQ]=useState('');const [id,setId]=useState(articles[0].id);
 const list=articles.filter(a=>`${a.title} ${a.summary} ${a.tags.join(' ')}`.toLowerCase().includes(q.toLowerCase()));const a=articles.find(x=>x.id===id)||list[0];
 return <div className="split"><div className="stack"><label className="search"><Search size={15}/><input placeholder="Search solutions" value={q} onChange={e=>setQ(e.target.value)}/></label>
  {list.map(x=><button key={x.id} className={'pick '+(x.id===a?.id?'on':'')} onClick={()=>setId(x.id)}><b>{x.title}</b><small>{x.summary}</small></button>)}{!list.length&&<p className="inl">No articles match "{q}".</p>}</div>
  {a&&<Card title={a.title} right={<Badge tone="violet">{a.category}</Badge>}><p className="lead">{a.summary}</p><ol className="kbsteps">{a.steps.map(s=><li key={s}>{s}</li>)}</ol><div className="decide human"><div><b>When to escalate</b><p>{a.escalate}</p></div></div></Card>}</div>}
