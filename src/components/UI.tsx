import type {ReactNode} from 'react';
export const Card=({title,right,children,className=''}:{title?:string;right?:ReactNode;children:ReactNode;className?:string})=>
 <section className={'card '+className}>{title&&<header><h3>{title}</h3>{right}</header>}{children}</section>;
export const Badge=({tone,children}:{tone:string;children:ReactNode})=><span className={'badge '+tone}>{children}</span>;
export const prioTone=(p:string)=>({Low:'gray',Medium:'blue',High:'amber',Critical:'red'} as Record<string,string>)[p]??'gray';
export const ago=(iso:string)=>{const m=Math.max(1,Math.round((Date.now()-new Date(iso).getTime())/6e4));return m<60?`${m}m ago`:m<1440?`${Math.round(m/60)}h ago`:`${Math.round(m/1440)}d ago`};
export const Soon=({title,phase,items}:{title:string;phase:number;items:string[]})=>
 <Card><div className="soon"><h2>{title}</h2><p>Scheduled for build phase {phase}. It will include:</p><ul>{items.map(x=><li key={x}>{x}</li>)}</ul></div></Card>;
