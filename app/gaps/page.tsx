'use client';
import {useEffect,useState} from 'react';import Link from 'next/link';
import {api,Card,Metric,STATUS} from '@/components/ui';import {RoleResult,Project} from '@/lib/core';
type Res={project:Project;roles:RoleResult[];hiddenRate:number;summary:{text:string;internal:number;hires:number;total:number};supply:{skill:string;level:number;available:number;names:string[]}[]};
export default function Gaps(){const [r,setR]=useState<Res|null>(null);useEffect(()=>{api('/api/match',{}).then(setR)},[]);
 if(!r||!r.roles)return <p className="text-slate-500">Loading... (or <Link href="/" className="text-indigo-600">start on the Lead page</Link>)</p>;
 const approved=Object.keys(r.project.approvals).length;
 return <div className="space-y-5"><div><h1 className="text-xl font-bold">{r.project.name}</h1><p className="text-sm text-slate-500">Gap analysis - recommendations only; a human approves each assignment.</p></div>
  <Card className="border-indigo-200 bg-indigo-50"><div className="text-2xl font-bold text-indigo-800">{r.summary.text}</div></Card>
  <div className="grid gap-3 sm:grid-cols-4"><Metric label="Filled internally" value={`${r.summary.internal}/${r.summary.total}`} tone="emerald"/><Metric label="External hires" value={r.summary.hires} tone="rose"/>
   <Metric label="Hidden talent rate" value={r.hiddenRate+'%'} sub="% of recommended people whose title lacks the skill" tone="fuchsia"/><Metric label="Human-approved" value={`${approved}/${r.summary.total}`} tone="indigo"/></div>
  <Card><h2 className="mb-2 font-semibold">Roles & recommended action</h2><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left text-xs uppercase text-slate-500"><th className="py-2">Role</th><th>Recommended</th><th>Action</th><th>Time</th><th>Gaps</th><th>Approval</th></tr></thead><tbody>
   {r.roles.map(x=><tr key={x.role.id} className="border-b align-top"><td className="py-2 font-medium">{x.role.title}</td>
    <td>{x.assigned?<>{x.assigned.name}{x.assigned.hiddenTalent&&<span className="ml-1 text-xs text-fuchsia-600">ðŸ’Ž</span>}<div className="text-xs text-slate-500">{x.assigned.title} Â· {Math.round(x.assigned.readiness*100)}% ready</div></>:'-'}</td>
    <td><span className={`rounded-full px-2 py-0.5 text-xs ${STATUS[x.gap.status].cls}`}>{STATUS[x.gap.status].label}</span><div className="mt-1 max-w-xs text-xs text-slate-500">{x.gap.note}</div></td>
    <td className="whitespace-nowrap">{x.gap.eta}</td><td className="text-xs text-rose-600">{x.assigned?.missing.map(m=>m.skill).join(', ')||'none'}</td>
    <td className="text-xs">{r.project.approvals[x.role.id]?<span className="font-semibold text-emerald-700">âœ“ approved</span>:<span className="text-slate-400">pending</span>}</td></tr>)}</tbody></table></div></Card>
  <Card><h2 className="mb-2 font-semibold">Skills needed vs available (â‰¥ required level, â‰¥20% free)</h2><div className="grid gap-2 sm:grid-cols-2">
   {r.supply.map(s=><div key={s.skill} className="flex items-center justify-between rounded-lg border p-2 text-sm"><div><b>{s.skill}</b> <span className="text-slate-400">needs L{s.level}</span><div className="text-xs text-slate-500">{s.names.join(', ')||'nobody available'}</div></div>
    <span className={`rounded-full px-2 py-0.5 text-xs ${s.available===0?'bg-rose-100 text-rose-700':s.available<2?'bg-amber-100 text-amber-700':'bg-emerald-100 text-emerald-700'}`}>{s.available} available</span></div>)}</div></Card></div>}

