import {Card,Badge} from '../components/UI';
import {useStore} from '../store/store';
export default function Settings(){
 const {reset}=useStore();const url=import.meta.env.VITE_AGENT_URL as string|undefined;
 return <div className="stack"><Card title="AI agent"><p>{url?<Badge tone="green">Python backend</Badge>:<Badge tone="amber">Built-in mock (not an AI model)</Badge>}</p>
  <p className="inl">{url||'To connect a backend, set VITE_AGENT_URL in a .env file.'}</p></Card>
  <Card title="Demo data"><p className="inl">Records you create are marked New. They are saved only in this browser.</p><div className="actions"><button className="btn ghost" onClick={reset}>Reset to sample data</button></div></Card></div>}
