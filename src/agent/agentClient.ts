import type {Diagnosis,IssueInput,Priority,Step} from '../types';
/** UI never contains AI logic. Swap MockAgent for HttpAgentClient (Python backend) via VITE_AGENT_URL. */
export interface AgentClient{diagnose(i:IssueInput,issueId:string):Promise<Diagnosis>}
export const MOCK_ENGINE='mock-rules-v0 (keyword rules — NOT an AI model)';
const S=(text:string,safe=true):Step=>({text,safe});
const RULES:{cat:string;re:RegExp;causes:string[];steps:Step[]}[]=[
{cat:'Performance',re:/slow|lag|freez|hang|performance|high cpu|memory/g,causes:['Too many startup programs consuming RAM','Low free disk space or heavy temp files','Pending OS updates running in background'],steps:[S('Clear temporary files and cache'),S('Disable non-essential startup apps'),S('Restart the device to free memory'),S('Run disk cleanup and check free space')]},
{cat:'Application',re:/not opening|won't open|crash|vs ?code|visual studio|app|launch|error on start/g,causes:['Corrupted application cache or settings','Extension or plugin conflict','Insufficient resources while launching'],steps:[S('Kill hung application processes'),S('Launch the app with extensions disabled'),S('Clear the application cache'),S('Reinstall the application',false)]},
{cat:'Network',re:/internet|wifi|wi-fi|network|vpn|dns|no connection|offline/g,causes:['Stale DNS cache','Wi-Fi adapter or driver fault','VPN profile misconfiguration'],steps:[S('Flush the DNS cache'),S('Toggle the network adapter'),S('Re-authenticate the VPN profile'),S('Change network adapter settings',false)]},
{cat:'Printer',re:/print|scanner|toner|spooler/g,causes:['Print spooler stuck','Wrong default printer or missing driver','Printer offline on the network'],steps:[S('Restart the print spooler service'),S('Clear the print queue'),S('Reinstall the printer driver',false)]},
{cat:'Software Install',re:/install|setup|msi|licen[sc]e|update failed/g,causes:['Missing admin rights','Corrupted installer download','Conflicting older version'],steps:[S('Re-download the installer and verify its checksum'),S('Run the installer in a clean environment'),S('Install with elevated privileges',false)]},
{cat:'Access & Password',re:/password|login|locked|account|mfa|2fa|sign in|access/g,causes:['Expired credentials','Account locked after failed attempts','MFA device out of sync'],steps:[S('Verify employee identity'),S('Reset the password',false),S('Re-register the MFA device',false)]}];
const GEN=[S('Collect device logs'),S('Ask the employee for screenshots or error text')];
const sev=(t:string):[Priority,string]=>
/outage|ransom|breach|malware|virus|all users|server down/.test(t)?['Critical','Possible security or multi-user impact.']:
/cannot work|not opening|unable|blocked|urgent|crash|locked/.test(t)?['High','The employee is blocked from doing their work.']:
/minor|sometimes|cosmetic|occasionally/.test(t)?['Low','Low impact; the employee can keep working.']:['Medium','Work is slowed but not blocked.'];
export class MockAgent implements AgentClient{
 async diagnose(i:IssueInput,issueId:string):Promise<Diagnosis>{
  await new Promise(r=>setTimeout(r,700));
  const t=`${i.title} ${i.desc}`.toLowerCase();
  const scored=RULES.map(r=>({r,n:(t.match(r.re)||[]).length})).filter(x=>x.n>0).sort((a,b)=>b.n-a.n);
  const p=scored[0],q=scored[1];const [severity,severityWhy]=sev(t);
  const category=p?p.r.cat:'General';
  const causes=p?[...p.r.causes.slice(0,2),...(q?[q.r.causes[0]]:[])]:['Insufficient detail to identify a cause'];
  const steps=p?[...p.r.steps,...(q?q.r.steps.slice(0,1):[])]:GEN;
  const human=category==='Access & Password'||severity==='Critical'||!p;
  return{issueId,summary:`${i.name} (${i.dept}) reports "${i.title}" on a ${i.device} running ${i.os}.`,category,severity,severityWhy,
   confidence:p?Math.min(0.92,0.6+0.1*p.n):0.3,causes,steps,decision:human?'human':'auto',
   decisionWhy:human?(category==='Access & Password'?'Credential changes are sensitive and need identity verification and manager approval.':severity==='Critical'?'Critical severity needs a human responder.':'Not enough information matched; a technician should review.'):'All recommended first steps are low-risk and reversible. Steps marked "needs approval" will wait for a manager.',engine:MOCK_ENGINE};
 }}
export class HttpAgentClient implements AgentClient{
 constructor(private base:string){}
 async diagnose(i:IssueInput,issueId:string):Promise<Diagnosis>{
  const r=await fetch(`${this.base}/diagnose`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({issueId,...i})});
  if(!r.ok)throw new Error(`Agent backend error ${r.status}`);return r.json();}}
const url=import.meta.env.VITE_AGENT_URL as string|undefined;
export const agent:AgentClient=url?new HttpAgentClient(url):new MockAgent();
