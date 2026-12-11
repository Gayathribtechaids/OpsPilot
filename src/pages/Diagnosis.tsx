import {useEffect,useState} from 'react';
import {CheckCircle2,Info,ShieldAlert,UserRound,Zap} from 'lucide-react';
import {useStore} from '../store/store';
import {Badge,Card,prioTone} from '../components/UI';
import type {Page} from '../types';
export default function Diagnosis({go}:{go:(p:Page)=>void}){
 const {issues,diagnoses,activeId}=useStore();
 const issue=issues.find(i=>i.id===activeId)||issues.find(i=>diagnoses[i.id]);const d=issue&&diagnoses[issue.id];
 const [n,setN]=useState(0);
 useEffect(()=>{setN(0);const t=setInterval(()=>setN(x=>{if(x>=6){clearInterval(t);return x}return x+1}),600);return()=>clearInterval(t)},[issue?.id]);
 if(!issue||!d)return <Card><div className="soon"><h2>No diagnosis yet</h2><p>Submit an issue and the agent will walk through its analysis here.</p><button className="btn" onClick={()=>go('submit')}>Submit an issue</button></div></Card>;
 const S=[
  ['Understand the problem',<p>{d.summary}</p>],
  ['Identify the category',<p><Badge tone="violet">{d.category}</Badge> <small className="inl">match score {Math.round(d.confidence*100)}% (heuristic, not a model probability)</small></p>],
  ['Estimate severity and priority',<p><Badge tone={prioTone(d.severity)}>{d.severity}</Badge> <small className="inl">{d.severityWhy}</small></p>],
  ['Possible root causes',<ul>{d.causes.map(c=><li key={c}>{c}</li>)}</ul>],
  ['Troubleshooting recommendations',<ul className="plain">{d.steps.map(s=><li key={s.text}>{s.safe?<CheckCircle2 size={15} className="ok"/>:<ShieldAlert size={15} className="warn"/>}{s.text}<Badge tone={s.safe?'green':'amber'}>{s.safe?'safe to automate':'needs approval'}</Badge></li>)}</ul>],
  ['Resolution decision',<div className={'decide '+d.decision}>{d.decision==='auto'?<Zap size={18}/>:<UserRound size={18}/>}<div><b>{d.decision==='auto'?'Can be resolved automatically':'Human intervention required'}</b><p>{d.decisionWhy}</p></div></div>]] as const;
 return <div className="stack">
  <div className="note"><Info size={16}/>Reasoning below is a short, structured summary — not the model's private chain-of-thought. Engine: <b>{d.engine}</b>.</div>
  <Card title={`${issue.id} · ${issue.title}`} right={<Badge tone={prioTone(issue.priority)}>{issue.priority}</Badge>}>
   <ol className="flow">{S.map(([t,body],i)=><li key={t} className={i<n?'done':i===n?'run':''}><span className="dot">{i<n?'✓':i+1}</span><div><h4>{t}</h4>{i<n?body:i===n?<div className="skel"/>:null}</div></li>)}</ol>
   {n>=6&&<div className="actions"><button className="btn" onClick={()=>go('resolution')}>Open resolution center</button><button className="btn ghost" onClick={()=>go('submit')}>Submit another</button></div>}</Card></div>}
