import type {Approval,Diagnosis,Issue,LogEntry,Priority,Ticket} from '../types';
const ago=(h:number)=>new Date(Date.now()-h*36e5).toISOString();
type R=[string,string,string,string,Issue['status'],'agent'|'human'|undefined,number,Priority,number];
const rows:R[]=[
['Priya Raman','Finance','Laptop very slow after update','Performance','Resolved','agent',4,'Medium',2],
['Arjun Mehta','Engineering','VS Code crashes on launch','Application','Resolved','agent',6,'High',5],
['Sana Iqbal','HR','Cannot connect to office Wi-Fi','Network','Resolved','agent',3,'High',8],
['Karthik S','Sales','Printer queue stuck','Printer','Resolved','agent',2,'Low',12],
['Meera Nair','Legal','Password reset request','Access & Password','Resolved','human',18,'Medium',20],
['Rohit Das','Engineering','Docker install fails','Software Install','Escalated',undefined,0,'High',26],
['Anita Joseph','Marketing','VPN disconnects every hour','Network','Resolved','agent',9,'Medium',30],
['Vikram Rao','Finance','Excel freezes on large files','Performance','Resolved','agent',5,'Medium',44],
['Lakshmi P','Support','Account locked after MFA change','Access & Password','Resolved','human',25,'High',52],
['Dev Patel','Engineering','Suspected malware popup','Application','Escalated',undefined,0,'Critical',60],
['Nisha Kumar','HR','Scanner not detected','Printer','Resolved','agent',7,'Low',75],
['Imran Sheikh','Sales','Teams app will not open','Application','Resolved','agent',4,'High',96],
['Farhan Ali','Operations','Printer offline on 3rd floor','Printer','Open',undefined,0,'Medium',1]];
export const seedIssues:Issue[]=rows.map((r,i)=>({id:`INC-${1001+i}`,name:r[0],dept:r[1],title:r[2],desc:r[2],device:'Laptop',os:'Windows 11',createdAt:ago(r[8]),category:r[3],status:r[4],resolvedBy:r[5],mins:r[6]||undefined,priority:r[7],sample:true}));
export const seedLogs:LogEntry[]=seedIssues.flatMap(i=>{const t=new Date(i.createdAt).getTime();
 const e=(o:number,event:string,detail:string,status:LogEntry['status']='ok'):LogEntry=>({id:`${i.id}-${o}`,ts:new Date(t+o*1000).toISOString(),event,detail:`${i.id} · ${detail}`,status,sample:true});
 return [e(0,'Issue received',i.title),e(2,'Diagnosis completed',i.category),e(3,'Priority assigned',i.priority),
  ...(i.resolvedBy==='agent'?[e(8,'Resolution suggested','safe steps recommended'),e(60*(i.mins||3),'Issue resolved','Resolved autonomously')]
  :i.status==='Open'?[e(8,'Resolution suggested','3 steps recommended','pending')]
  :[e(6,'Approval requested','Sensitive action needs manager approval','warn'),e(9,'Ticket generated','Routed to support team','warn')])]}).sort((a,b)=>b.ts.localeCompare(a.ts));
const tk=(id:string,issue:string,team:string,status:Ticket['status'],hrs:number,note:string):Ticket=>{const i=seedIssues.find(x=>x.id===issue)!;return{id,issueId:issue,title:i.title,priority:i.priority,team,status,createdAt:ago(hrs),sample:true,history:[{ts:ago(hrs),text:'Ticket created by OpsPilot agent'},{ts:ago(hrs-1),text:note}]}};
export const seedTickets:Ticket[]=[
 tk('TKT-5004','INC-1010','Security Operations','In Progress',60,'Assigned to on-call security analyst'),
 tk('TKT-5003','INC-1006','Endpoint Engineering','In Progress',26,'Waiting for admin install approval'),
 tk('TKT-5002','INC-1009','Identity & Access','Resolved',52,'MFA re-registered after identity check'),
 tk('TKT-5001','INC-1005','Identity & Access','Resolved',20,'Password reset completed by technician')];
const ap=(id:string,issue:string,action:string,risk:Approval['risk'],status:Approval['status'],hrs:number,why:string):Approval=>({id,issueId:issue,stepIdx:-1,action,reason:why,risk,status,requestedAt:ago(hrs),decidedAt:status==='Pending'?undefined:ago(hrs-0.5),decidedBy:status==='Pending'?undefined:'Manager (demo)',sample:true});
export const seedApprovals:Approval[]=[
 ap('APR-7004','INC-1006','Install Docker Desktop with elevated privileges','Medium','Pending',3,'Installer needs local admin rights; recommended after the cache-clean step failed to fix the error.'),
 ap('APR-7003','INC-1010','Disable endpoint antivirus for 30 minutes','High','Rejected',58,'Requested to test a false-positive; rejected because the device shows malware indicators.'),
 ap('APR-7002','INC-1009','Re-register the MFA device','High','Approved',51,'Employee changed phones; identity verified through the HR directory.'),
 ap('APR-7001','INC-1005','Reset the password','High','Approved',19,'Employee locked out; identity verified by the service desk.')];
export const seedDiagnoses:Record<string,Diagnosis>={'INC-1013':{issueId:'INC-1013',summary:'Farhan Ali (Operations) reports "Printer offline on 3rd floor" on a Laptop running Windows 11.',category:'Printer',severity:'Medium',severityWhy:'Work is slowed but not blocked.',confidence:0.8,
 causes:['Print spooler stuck','Wrong default printer or missing driver'],steps:[{text:'Restart the print spooler service',safe:true},{text:'Clear the print queue',safe:true},{text:'Reinstall the printer driver',safe:false}],
 decision:'auto',decisionWhy:'The first two steps are low-risk and reversible. The driver reinstall will wait for manager approval.',engine:'pre-recorded sample diagnosis (not generated by a model)'}};
export const weekly=[{d:'Mon',a:18,h:6},{d:'Tue',a:22,h:5},{d:'Wed',a:17,h:8},{d:'Thu',a:26,h:4},{d:'Fri',a:21,h:7},{d:'Sat',a:9,h:2},{d:'Sun',a:6,h:1}];
