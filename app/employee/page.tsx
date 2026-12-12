'use client';
import {useEffect,useMemo,useState} from 'react';
import {api,Chip,Legend,Card,Btn} from '@/components/ui';
import {Employee,Taxonomy,Project,Skill,makeNorm,rankRole,extractSkills,EV_LABEL} from '@/lib/core';
export default function EmployeePage(){
 const [emps,setEmps]=useState<Employee[]>([]);const [tax,setTax]=useState<Taxonomy|null>(null);const [projects,setProjects]=useState<Project[]>([]);
 const [id,setId]=useState('e001');const [ns,setNs]=useState('');const [nl,setNl]=useState(3);const [msg,setMsg]=useState('');const [txt,setTxt]=useState('');
 const loadS=()=>api('/api/state').then(s=>setProjects(s.projects));
 useEffect(()=>{api('/api/employees').then(d=>{setEmps(d.employees);setTax(d.taxonomy)});loadS()},[]);
 const e=emps.find(x=>x.id===id);const norm=useMemo(()=>tax?makeNorm(tax):null,[tax]);
 const save=async(skills:Skill[])=>{const u=await api('/api/employees',{id,skills},'PATCH');setEmps(emps.map(x=>x.id===id?u:x))};
 const add=async()=>{const c=norm?.(ns);if(!c)return setMsg('Skill not in taxonomy - pick a suggestion.');if(e!.skills.some(s=>s.skill===c))return setMsg('Already on your profile.');
  await save([...e!.skills,{skill:c,level:nl,evidence:[{type:'self_report',detail:'Self-reported via profile'}]}]);setNs('');setMsg(`Added ${c} (self-reported)`)};
 if(!e||!tax)return <p>Loading...</p>;
 const fromText=async()=>{const found=extractSkills(txt,tax).filter(k=>!e.skills.some(s=>s.skill===k));if(!found.length)return setMsg('No new skills found in that text.');
  await save([...e.skills,...found.map(k=>({skill:k,level:2,evidence:[{type:'self_report' as const,detail:'Extracted from my description: "'+txt.slice(0,90)+(txt.length>90?'...':'')+'"'}]}))]);setTxt('');setMsg(`Extracted ${found.length} skill(s): ${found.join(', ')} (self-reported, level 2 - edit as needed)`)};
 const matches=projects.flatMap(p=>p.roles.map(r=>({p,r,c:rankRole([e],r,tax,p.startDate)[0]}))).sort((a,b)=>(b.c?.score??0)-(a.c?.score??0));
 return <div className="space-y-5">
  <div className="flex flex-wrap items-center gap-3"><h1 className="text-xl font-bold">My profile</h1><select value={id} onChange={ev=>setId(ev.target.value)} className="rounded-lg border px-2 py-1 text-sm">{emps.map(x=><option key={x.id} value={x.id}>{x.name} - {x.title}</option>)}</select><span className="text-xs text-slate-400">(demo: no login - pick who you are)</span></div>
  <Card><div className="text-lg font-semibold">{e.name}</div><div className="text-sm text-slate-500">{e.title} Â· {e.team} Â· {e.availability.freePct}% free from {e.availability.freeFrom}</div>
   <p className="mt-2 text-sm text-slate-700">{e.cv}</p>
   <div className="mt-2 flex gap-4 text-sm"><a className="text-indigo-600 underline" href={e.github} target="_blank" rel="noreferrer">GitHub</a><a className="text-indigo-600 underline" href={e.linkedin} target="_blank" rel="noreferrer">LinkedIn</a><span className="text-xs text-slate-400">links only - nothing is scraped</span></div></Card>
  <Card><div className="mb-2 flex items-center justify-between"><h2 className="font-semibold">My skills & evidence</h2><Legend/></div>
   <div className="space-y-3">{e.skills.map(s=><div key={s.skill} className="rounded-lg border p-3"><div className="flex flex-wrap items-center gap-2"><Chip skill={s.skill} level={s.level} type={s.evidence.length?[...s.evidence].sort((a,b)=>({manager_review:0,project:1,certificate:2,self_report:3}[a.type]-{manager_review:0,project:1,certificate:2,self_report:3}[b.type]))[0].type:'self_report'}/>
     <label className="ml-auto text-xs text-slate-500">Level <select value={s.level} onChange={ev=>save(e.skills.map(x=>x===s?{...x,level:+ev.target.value}:x))} className="rounded border px-1">{[1,2,3,4,5].map(n=><option key={n}>{n}</option>)}</select></label>
     <button onClick={()=>save(e.skills.filter(x=>x!==s))} className="text-xs text-rose-600 hover:underline">Remove</button></div>
    <ul className="mt-2 space-y-0.5 text-xs text-slate-600">{s.evidence.map((ev,i)=><li key={i}><b>{EV_LABEL[ev.type]}:</b> {ev.detail}</li>)}</ul></div>)}</div>
   <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-3"><input list="sk" value={ns} onChange={ev=>setNs(ev.target.value)} placeholder="Add a skill (e.g. reactjs)" className="rounded-lg border px-2 py-1.5 text-sm"/>
    <datalist id="sk">{tax.skills.map(s=><option key={s.name} value={s.name}/>)}</datalist>
    <select value={nl} onChange={ev=>setNl(+ev.target.value)} className="rounded-lg border px-2 py-1.5 text-sm">{[1,2,3,4,5].map(n=><option key={n} value={n}>Level {n}</option>)}</select>
    <Btn onClick={add}>Add (self-reported)</Btn><span className="text-xs text-slate-500">{msg}</span></div>
   <div className="mt-3 flex gap-2"><textarea value={txt} onChange={ev=>setTxt(ev.target.value)} rows={2} placeholder="Or describe your work in plain language and we'll extract skills (e.g. 'I built a dashboard in Power BI on top of Snowflake')" className="flex-1 rounded-lg border px-2 py-1.5 text-sm"/><Btn disabled={!txt.trim()} onClick={fromText}>Extract skills</Btn></div></Card>
  <Card><div className="mb-3"><h2 className="font-semibold">Internal opportunities</h2><p className="mt-1 text-sm text-slate-500">Review project requirements and apply for a role. Your interest is shared with HR.</p></div>
   {matches.length===0&&<p className="text-sm text-slate-500">No matches yet - run a project from the Lead page.</p>}
   <div className="space-y-2">{matches.map(({p,r,c})=>{const done=p.interests.some(i=>i.roleId===r.id&&i.employeeId===e.id);
    return <div key={p.id+r.id} className="flex flex-wrap items-center gap-3 rounded-lg border p-3 text-sm"><div><b>{p.name}</b> - {r.title}<div className="text-xs text-slate-500">{c?<>Match score {c.score} | {c.matched.map(m=>m.skill).join(', ')||'related skills'}{c.missing.length>0&&<span> · to grow: {c.missing.map(m=>m.skill).join(', ')}</span>}</>:<>Skills requested: {r.skills.map(s=>s.skill).join(', ')}</>}</div></div>
     <Btn className={`ml-auto ${done?'bg-emerald-600 text-white':'bg-indigo-600 text-white hover:bg-indigo-700'}`} disabled={done} onClick={async()=>{await api('/api/state',{action:'interest',projectId:p.id,roleId:r.id,employeeId:e.id});loadS()}}>{done?'Applied':'Apply for this role'}</Btn></div>})}</div></Card></div>}

