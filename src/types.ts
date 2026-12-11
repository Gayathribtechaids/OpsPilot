export type Priority='Low'|'Medium'|'High'|'Critical';
export type Page='overview'|'submit'|'diagnosis'|'resolution'|'tickets'|'approvals'|'kb'|'logs'|'settings';
export interface IssueInput{name:string;dept:string;title:string;desc:string;device:string;os:string}
export interface Issue extends IssueInput{id:string;createdAt:string;status:'Open'|'Resolved'|'Escalated';resolvedBy?:'agent'|'human';mins?:number;category:string;priority:Priority;sample:boolean}
export interface Step{text:string;safe:boolean}
export interface Diagnosis{issueId:string;summary:string;category:string;severity:Priority;severityWhy:string;confidence:number;causes:string[];steps:Step[];decision:'auto'|'human';decisionWhy:string;engine:string}
export interface LogEntry{id:string;ts:string;event:string;detail:string;status:'ok'|'pending'|'warn';sample?:boolean}
export type RunStatus='idle'|'running'|'success'|'failed'|'awaiting'|'approved'|'rejected';
export interface StepRun{status:RunStatus;attempts:number}
export interface Ticket{id:string;issueId:string;title:string;priority:Priority;team:string;status:'Open'|'In Progress'|'Resolved'|'Closed';createdAt:string;sample:boolean;history:{ts:string;text:string}[]}
export interface Approval{id:string;issueId:string;stepIdx:number;action:string;reason:string;risk:'Low'|'Medium'|'High';status:'Pending'|'Approved'|'Rejected';requestedAt:string;decidedAt?:string;decidedBy?:string;sample:boolean}
