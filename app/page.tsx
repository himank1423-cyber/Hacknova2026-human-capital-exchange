'use client';
import {useEffect,useState} from 'react';import Link from 'next/link';
import {api,Chip,Legend,Card,Btn,Metric,STATUS} from '@/components/ui';
import {SEEDS,RoleResult,Project} from '@/lib/core';
type Res={project:Project;roles:RoleResult[];hiddenRate:number;summary:{text:string}};
export default function Lead(){
 const [text,setText]=useState('');const [res,setRes]=useState<Res|null>(null);const [src,setSrc]=useState('');const [busy,setBusy]=useState(false);const [err,setErr]=useState('');const [projects,setProjects]=useState<Project[]>([]);const [reqTitle,setReqTitle]=useState('');const [reqDescription,setReqDescription]=useState('');const [posting,setPosting]=useState(false);const [postErr,setPostErr]=useState('');
 const load=async(pid?:string)=>setRes(await api('/api/match',{projectId:pid}));
 useEffect(()=>{api('/api/state').then(s=>{setProjects(s.projects||[]);const p=s.projects?.find((x:Project)=>x.id===s.currentId);if(p&&s.projects.length>1)load(p.id)})},[]);
 const run=async(d:string)=>{setBusy(true);setErr('');try{const e=await api('/api/extract',{description:d});if(e.error)throw new Error(e.error);setSrc(e.source);await load(e.projectId)}catch(x){setErr(String(x))}setBusy(false)};
 const approve=async(roleId:string,employeeId:string,on:boolean)=>{await api('/api/state',{action:on?'unapprove':'approve',projectId:res!.project.id,roleId,employeeId});await load(res!.project.id)};
 const postOpportunity=async()=>{if(!reqTitle.trim()||reqDescription.trim().length<8)return;setPosting(true);setPostErr('');try{const result=await api('/api/opportunities',{title:reqTitle.trim(),description:reqDescription.trim()});if(result.error)throw new Error(result.error);setReqTitle('');setReqDescription('');const state=await api('/api/state');setProjects(state.projects||[]);await load(result.project.id)}catch(e){setPostErr(String(e))}finally{setPosting(false)}};
 const openProjects=projects.filter(p=>p.isOpportunity);const matchedRoles=res?.roles.filter(r=>r.assigned).length||0;
 return <div className="space-y-5"><section className="page-intro"><div><h1 className="page-title">Build the team from skills already inside Nimbus.</h1><p className="page-subtitle">Review experience and availability, then make the staffing call.</p></div><div className="review-note"><span className="status-dot"/>{res?`${matchedRoles} of ${res.roles.length} roles have internal matches`:"Human review required"}</div></section>
  <Card className="brief-panel"><h2 className="text-lg font-bold">Project brief</h2><p className="section-note">Describe the work and the skills it needs.</p>
   <textarea value={text} onChange={e=>setText(e.target.value)} rows={4} placeholder="e.g. We need a data engineer, a forecaster, a frontend dev and a retail expert for a demand-forecasting dashboard..." className="mt-2 w-full rounded-lg border border-slate-300 p-3 text-sm"/>
   <div className="mt-2 flex flex-wrap gap-2"><Btn disabled={busy||!text.trim()} onClick={()=>run(text)}>{busy?'Analysing...':'Extract roles & match'}</Btn>
   {SEEDS.map(x=><Btn key={x.id} className="bg-emerald-600 text-white hover:bg-emerald-700" disabled={busy} onClick={()=>{setText(x.description);run(x.description)}}>⚡ Demo: {x.projectName}</Btn>)}</div>
   {err&&<p className="mt-2 text-sm text-rose-600">{err}</p>}</Card>

  <Card className="opportunity-panel"><div className="flex flex-wrap items-start justify-between gap-3"><div><h1 className="text-lg font-bold">Post an internal opportunity</h1><p className="mt-1 max-w-2xl text-sm text-slate-500">Share a project requirement with employees. They can review the skills and apply from their workspace.</p></div><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">{openProjects.length} open</span></div><div className="mt-4 grid gap-3 md:grid-cols-[minmax(200px,.7fr)_minmax(300px,1.3fr)_auto]"><input value={reqTitle} onChange={e=>setReqTitle(e.target.value)} maxLength={100} placeholder="Opportunity title" className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm"/><textarea value={reqDescription} onChange={e=>setReqDescription(e.target.value)} maxLength={3000} rows={2} placeholder="Describe the project and skills needed" className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm"/><Btn disabled={posting||!reqTitle.trim()||reqDescription.trim().length<8} onClick={postOpportunity}>{posting?'Publishing...':'Publish opportunity'}</Btn></div>{postErr&&<p className="mt-2 text-sm text-rose-600">{postErr}</p>}{openProjects.length>0&&<div className="mt-4 divide-y rounded-lg border">{openProjects.map(p=><button key={p.id} onClick={()=>load(p.id)} className="flex w-full flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-left hover:bg-slate-50"><span><b className="text-sm">{p.name}</b><span className="ml-2 text-xs text-slate-500">{p.roles.length} roles</span></span><span className="text-xs text-indigo-700">{p.interests.length} applications · view matches</span></button>)}</div>}</Card>
  {res&&<>
   <div className="grid gap-3 sm:grid-cols-3"><Metric label="Project" value={res.project.name} sub={src&&`Extraction source: ${src}`}/>
    <Metric label="Staffing outcome" value={res.summary.text} tone="indigo"/><Metric label="Hidden talent rate" value={res.hiddenRate+'%'} sub="Recommended people whose job title lacks the skill" tone="emerald"/></div>
   <Legend/>
   {res.roles.map(r=><Card key={r.role.id} className={`role-ledger-row ${r.gap.status==='ready'?'is-ready':r.gap.status==='hire'?'is-gap':'is-developing'}`}><div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold">{r.role.title}</h2>
     <span className={`rounded-full px-2 py-0.5 text-xs ${STATUS[r.gap.status].cls}`}>{STATUS[r.gap.status].label}</span>
     <div className="flex flex-wrap gap-1">{r.role.skills.map(s=><span key={s.skill} className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">{s.skill} L{s.level}</span>)}</div></div>
    <div className="mt-3 grid gap-3 md:grid-cols-3">{r.ranking.slice(0,3).map((c,i)=>{const ok=res.project.approvals[r.role.id]===c.employeeId;
     return <div key={c.employeeId} className={`rounded-lg border p-3 ${ok?'border-emerald-400 bg-emerald-50':i===0&&r.assigned?.employeeId===c.employeeId?'border-indigo-300':'border-slate-200'}`}>
      <div className="flex items-start justify-between"><div><div className="font-medium">{c.name}</div><div className="text-xs text-slate-500">{c.title}</div></div><div className="text-right"><div className="text-xl font-bold text-indigo-600">{c.score}</div><div className="text-[10px] text-slate-400">match score</div></div></div>
      <div className="mt-1 flex flex-wrap gap-1">{c.hiddenTalent&&<span className="rounded-full bg-fuchsia-100 px-2 py-0.5 text-[10px] font-semibold text-fuchsia-700">💎 Hidden talent</span>}
       {r.assigned?.employeeId===c.employeeId&&<span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">Recommended</span>}
       <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px]">{c.availability.freePct}% free from {c.availability.freeFrom}</span></div>
      <div className="mt-2 flex flex-wrap gap-1">{c.matched.map(m=><Chip key={m.skill} skill={m.skill} level={m.level} type={m.type} title={m.detail}/>)}</div>
      {c.missing.length>0&&<p className="mt-2 text-xs text-rose-600">Missing: {c.missing.map(m=>m.have?`${m.skill} (L${m.have}/${m.need})`:m.skill).join(', ')}</p>}
      <details className="mt-2 text-xs text-slate-600"><summary className="cursor-pointer text-indigo-600">Why this match?</summary><ul className="mt-1 list-disc space-y-0.5 pl-4">{c.reasons.map((x,j)=><li key={j}>{x}</li>)}</ul></details>
      <Btn className={ok?'mt-2 w-full bg-emerald-600 text-white':'mt-2 w-full bg-white border border-indigo-600 text-indigo-700 hover:bg-indigo-50'} onClick={()=>approve(r.role.id,c.employeeId,ok)}>{ok?'✓ Approved (click to undo)':'Approve assignment'}</Btn></div>})}
     {r.ranking.length===0&&<p className="text-sm text-slate-500">No internal candidates found.</p>}</div></Card>)}
   <div className="text-right"><Link href="/gaps" className="text-sm font-medium text-indigo-600">View gap summary →</Link></div></>}
 </div>}

