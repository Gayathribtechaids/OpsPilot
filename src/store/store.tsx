import {createContext,useContext,useEffect,useState,ReactNode} from 'react';
import type {Approval,Diagnosis,Issue,IssueInput,LogEntry,StepRun,Ticket} from '../types';
import {seedApprovals,seedDiagnoses,seedIssues,seedLogs,seedTickets} from '../data/seed';
interface State{issues:Issue[];diagnoses:Record<string,Diagnosis>;logs:LogEntry[];tickets:Ticket[];approvals:Approval[];runs:Record<string,StepRun[]>}
interface Ctx extends State{activeId?:string;setActiveId(id:string):void;nextId():string;submit(i:IssueInput,d:Diagnosis):void;runStep(id:string,k:number):void;requestApproval(id:string,k:number):void;decide(aid:string,ok:boolean):void;escalate(id:string):void;setTicketStatus(tid:string,s:Ticket['status']):void;reset():void}
const KEY='opspilot.v2';
export const teamFor=(c:string,p:string)=>p==='Critical'?'Security Operations':({Network:'Network Operations','Software Install':'Endpoint Engineering','Access & Password':'Identity & Access',General:'Service Desk'} as Record<string,string>)[c]??'Desktop Support';
const now=()=>new Date().toISOString();
const log=(event:string,detail:string,status:LogEntry['status']='ok'):LogEntry=>({id:Math.random().toString(36).slice(2),ts:now(),event,detail,status});
const idle=(d:Diagnosis):StepRun[]=>d.steps.map((): StepRun=>({status:'idle',attempts:0}));
const fresh=():State=>({issues:seedIssues,diagnoses:seedDiagnoses,logs:seedLogs,tickets:seedTickets,approvals:seedApprovals,runs:Object.fromEntries(Object.values(seedDiagnoses).map(d=>[d.issueId,idle(d)]))});
const load=():State=>{try{const s=localStorage.getItem(KEY);return s?JSON.parse(s):fresh()}catch{return fresh()}};
const setRun=(p:State,id:string,k:number,f:(r:StepRun)=>StepRun)=>({...p.runs,[id]:p.runs[id].map((r,j)=>j===k?f(r):r)});
const mkTicket=(p:State,i:Issue,why:string):Ticket=>({id:`TKT-${5001+p.tickets.length}`,issueId:i.id,title:i.title,priority:i.priority,team:teamFor(i.category,i.priority),status:'Open',createdAt:now(),sample:false,history:[{ts:now(),text:`Ticket created: ${why}`}]});
const C=createContext<Ctx>(null!);
export const useStore=()=>useContext(C);
export function StoreProvider({children}:{children:ReactNode}){
 const [s,setS]=useState<State>(load);const [activeId,setActiveId]=useState<string>();
 useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch{/* storage unavailable */}},[s]);
 const submit=(i:IssueInput,d:Diagnosis)=>{setS(p=>{
  const human=d.decision==='human';
  const issue:Issue={...i,id:d.issueId,createdAt:now(),status:human?'Escalated':'Open',category:d.category,priority:d.severity,sample:false};
  const t=human?mkTicket(p,issue,d.decisionWhy):null;
  const logs=[log('Issue received',`${d.issueId} · ${i.title}`),log('Diagnosis completed',`${d.issueId} · ${d.category} (${d.engine.split(' ')[0]})`),log('Priority assigned',`${d.issueId} · ${d.severity}`),
   human?log('Ticket generated',`${d.issueId} · ${t!.id} → ${t!.team}`,'warn'):log('Resolution suggested',`${d.issueId} · ${d.steps.length} steps recommended`,'pending')];
  return{...p,issues:[issue,...p.issues],diagnoses:{...p.diagnoses,[d.issueId]:d},runs:{...p.runs,[d.issueId]:idle(d)},tickets:t?[t,...p.tickets]:p.tickets,logs:[...logs.reverse(),...p.logs]}});setActiveId(d.issueId)};
 const runStep=(id:string,k:number)=>{
  setS(p=>({...p,runs:setRun(p,id,k,r=>({status:'running',attempts:r.attempts+1}))}));
  setTimeout(()=>setS(p=>{const r=p.runs[id][k],step=p.diagnoses[id].steps[k];
   const fail=r.attempts===1&&/cache/i.test(step.text); // demo: cache steps fail once so Retry is visible
   const runs=setRun(p,id,k,x=>({...x,status:fail?'failed':'success'}));
   let n:State={...p,runs,logs:[log(fail?'Action failed (simulated)':'Action completed (simulated)',`${id} · ${step.text}`,fail?'warn':'ok'),...p.logs]};
   if(!fail&&runs[id].every(x=>x.status==='success'))n={...n,issues:p.issues.map((i):Issue=>i.id===id?{...i,status:'Resolved',resolvedBy:'agent',mins:2+runs[id].length}:i),logs:[log('Issue resolved',`${id} · all steps completed (simulated)`),...n.logs]};
   return n}),1000)};
 const requestApproval=(id:string,k:number)=>setS(p=>{const step=p.diagnoses[id].steps[k];
  const a:Approval={id:`APR-${7001+p.approvals.length}`,issueId:id,stepIdx:k,action:step.text,risk:/password|mfa|privilege|elevat/i.test(step.text)?'High':'Medium',status:'Pending',requestedAt:now(),sample:false,reason:`Recommended for ${id} (${p.diagnoses[id].category}). It changes system or account state, so the agent cannot run it without a manager.`};
  return{...p,approvals:[a,...p.approvals],runs:setRun(p,id,k,r=>({...r,status:'awaiting'})),logs:[log('Approval requested',`${id} · ${step.text}`,'pending'),...p.logs]}});
 const decide=(aid:string,ok:boolean)=>setS(p=>{const a=p.approvals.find(x=>x.id===aid);if(!a)return p;
  return{...p,approvals:p.approvals.map((x):Approval=>x.id===aid?{...x,status:ok?'Approved':'Rejected',decidedAt:now(),decidedBy:'Manager (demo)'}:x),
   runs:a.stepIdx>=0&&p.runs[a.issueId]?setRun(p,a.issueId,a.stepIdx,r=>({...r,status:ok?'approved':'rejected'})):p.runs,
   logs:[log(ok?'Approval granted':'Approval rejected',`${a.issueId} · ${a.action}`,ok?'ok':'warn'),...p.logs]}});
 const escalate=(id:string)=>setS(p=>{const i=p.issues.find(x=>x.id===id);if(!i)return p;const t=p.tickets.some(x=>x.issueId===id)?null:mkTicket(p,i,'autonomous resolution incomplete, escalated to a human');
  return{...p,issues:p.issues.map((x):Issue=>x.id===id?{...x,status:'Escalated'}:x),tickets:t?[t,...p.tickets]:p.tickets,logs:[log('Ticket generated',`${id} · ${t?`${t.id} → ${t.team}`:'existing ticket'}`,'warn'),...p.logs]}});
 const setTicketStatus=(tid:string,st:Ticket['status'])=>setS(p=>{const t=p.tickets.find(x=>x.id===tid);if(!t)return p;const done=st==='Resolved'||st==='Closed';
  return{...p,tickets:p.tickets.map((x):Ticket=>x.id===tid?{...x,status:st,history:[...x.history,{ts:now(),text:`Status changed to ${st}`}]}:x),
   issues:done?p.issues.map((i):Issue=>i.id===t.issueId&&i.status!=='Resolved'?{...i,status:'Resolved',resolvedBy:'human',mins:20}:i):p.issues,
   logs:[log(done?'Issue resolved':'Ticket updated',`${t.issueId} · ${tid} → ${st}`),...p.logs]}});
 return <C.Provider value={{...s,activeId,setActiveId,nextId:()=>`INC-${1001+s.issues.length}`,submit,runStep,requestApproval,decide,escalate,setTicketStatus,reset:()=>{setS(fresh());setActiveId(undefined)}}}>{children}</C.Provider>}
