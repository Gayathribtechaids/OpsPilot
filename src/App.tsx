import {useState} from 'react';
import Sidebar,{NAV} from './components/Sidebar';
import {StoreProvider} from './store/store';
import Overview from './pages/Overview';import Submit from './pages/Submit';import Diagnosis from './pages/Diagnosis';import Resolution from './pages/Resolution';
import Tickets from './pages/Tickets';import Approvals from './pages/Approvals';import KnowledgeBase from './pages/KnowledgeBase';import Logs from './pages/Logs';import Settings from './pages/Settings';
import type {Page} from './types';
function Shell(){
 const [page,go]=useState<Page>('overview');const title=NAV.find(n=>n.id===page)!.label;
 const view={overview:<Overview/>,submit:<Submit go={go}/>,diagnosis:<Diagnosis go={go}/>,resolution:<Resolution go={go}/>,tickets:<Tickets/>,approvals:<Approvals/>,kb:<KnowledgeBase/>,logs:<Logs/>,settings:<Settings/>}[page];
 return <div className="app"><Sidebar page={page} go={go}/><main><header className="top"><h1>{title}</h1></header><div className="content" key={page}>{view}</div></main></div>}
export default function App(){return <StoreProvider><Shell/></StoreProvider>}
