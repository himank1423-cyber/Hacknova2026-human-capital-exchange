export type EType='manager_review'|'project'|'certificate'|'self_report';
export interface Evidence{type:EType;detail:string}
export interface Skill{skill:string;level:number;evidence:Evidence[]}
export interface Employee{id:string;name:string;title:string;team:string;availability:{freePct:number;freeFrom:string};cv:string;github:string;linkedin:string;skills:Skill[]}
export interface Req{skill:string;level:number}
export interface Role{id:string;title:string;skills:Req[]}
export interface Project{id:string;name:string;description:string;roles:Role[];startDate:string;approvals:Record<string,string>;interests:{roleId:string;employeeId:string}[];isOpportunity?:boolean}
export interface Taxonomy{skills:{name:string;aliases:string[]}[];related:Record<string,string[]>}
export interface Candidate{employeeId:string;name:string;title:string;score:number;coverage:number;readiness:number;availability:{freePct:number;freeFrom:string};reasons:string[];missing:{skill:string;have?:number;need:number}[];matched:{skill:string;level:number;type:EType;detail:string}[];hiddenTalent:boolean}
export type GapStatus='ready'|'train'|'move'|'hire';
export interface RoleResult{role:Role;ranking:Candidate[];assigned:Candidate|null;gap:{status:GapStatus;eta:string;note:string}}

export const EW:Record<EType,number>={manager_review:1,project:0.9,certificate:0.7,self_report:0.4};
export const EV_LABEL:Record<EType,string>={manager_review:'Manager review',project:'Project',certificate:'Certificate',self_report:'Self-reported'};

export interface Seed{id:string;projectName:string;description:string;startDate:string;roles:Role[]}
export const SEEDS:Seed[]=[
 {id:'seed1',projectName:'Demand forecasting dashboard',startDate:'2026-12-21',description:'Build a dashboard that forecasts weekly demand per store and product category. Needs a data pipeline from the POS system, a forecasting model, a web frontend, and someone who knows how retail stock planning works.',roles:[
  {id:'r1',title:'Data engineer',skills:[{skill:'ETL',level:3},{skill:'SQL',level:3},{skill:'Airflow',level:3}]},
  {id:'r2',title:'Forecasting specialist',skills:[{skill:'Time-Series Forecasting',level:3},{skill:'Python',level:3}]},
  {id:'r3',title:'Frontend developer',skills:[{skill:'React',level:3},{skill:'Data Visualization',level:3}]},
  {id:'r4',title:'Retail domain expert',skills:[{skill:'Inventory Planning',level:4},{skill:'Retail Domain',level:4}]}]},
 {id:'seed2',projectName:'Loyalty programme relaunch',startDate:'2026-12-21',description:'Relaunch the loyalty programme with a new tier structure, an email campaign, and a measurement plan.',roles:[
  {id:'r1',title:'Project coordinator',skills:[{skill:'Agile',level:3},{skill:'Communication',level:3}]},
  {id:'r2',title:'Campaign analyst',skills:[{skill:'A/B Testing',level:3},{skill:'SQL',level:3}]},
  {id:'r3',title:'UX designer',skills:[{skill:'UX Design',level:3},{skill:'User Research',level:3}]}]}];
export const SEED_DESCRIPTION=SEEDS[0].description;
export function extractSkills(text:string,t:Taxonomy):string[]{
 const esc=(x:string)=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const out=new Set<string>();
 for(const k of t.skills)for(const a of [k.name,...k.aliases])if(a.length>=5||(a===k.name&&a.length>=3&&a!=='Go'))
  if(new RegExp('(?<![a-z0-9])'+esc(a)+'(?![a-z0-9])','i').test(text))out.add(k.name);
 return [...out]}

export function makeNorm(t:Taxonomy){const m=new Map<string,string>();for(const s of t.skills){m.set(s.name.toLowerCase(),s.name);s.aliases.forEach(a=>m.set(a.toLowerCase(),s.name))}
 return (x:string)=>m.get(String(x).trim().toLowerCase().replace(/\s+/g,' '));}

const best=(s:Skill)=>s.evidence.length?Math.max(...s.evidence.map(e=>EW[e.type])):0.4;
const bestEv=(s:Skill)=>[...s.evidence].sort((a,b)=>EW[b.type]-EW[a.type])[0];
export const topEvidence=(s:Skill):EType=>bestEv(s)?.type??'self_report';

export function scoreEmployee(e:Employee,role:Role,t:Taxonomy,start:string):Candidate{
 let sum=0,rd=0;const matched:Candidate['matched']=[],missing:Candidate['missing']=[],reasons:string[]=[];
 for(const r of role.skills){
  const d=e.skills.find(s=>s.skill===r.skill);
  if(d){const ev=bestEv(d);sum+=best(d)*Math.min(1,d.level/r.level);rd+=Math.min(1,d.level/r.level);
   matched.push({skill:r.skill,level:d.level,type:ev?.type??'self_report',detail:ev?.detail??''});
   reasons.push(`${r.skill} L${d.level} (needs L${r.level}) - ${EV_LABEL[ev?.type??'self_report']}: ${ev?.detail??'no detail'}`);
   if(d.level<r.level)missing.push({skill:r.skill,have:d.level,need:r.level});continue}
  let rb=0,via='';
  for(const rel of t.related[r.skill]??[]){const o=e.skills.find(s=>s.skill===rel);if(o){const v=0.35*best(o)*Math.min(1,o.level/r.level);if(v>rb){rb=v;via=rel}}}
  sum+=rb;if(via)rd+=0.5;missing.push({skill:r.skill,need:r.level});if(via)reasons.push(`Partial credit for ${r.skill}: related skill ${via}`)}
 const coverage=role.skills.length?sum/role.skills.length:0;
 const late=(new Date(e.availability.freeFrom).getTime()-new Date(start).getTime())>0;
 const factor=(0.15+0.85*e.availability.freePct/100)*(late?0.9:1);
 reasons.push(`Availability: ${e.availability.freePct}% free from ${e.availability.freeFrom}`);
 const covered=matched.map(m=>m.skill),title=e.title.toLowerCase();
 const names=(sk:string)=>[sk,...(t.skills.find(s=>s.name===sk)?.aliases??[])].map(x=>x.toLowerCase());
 const hiddenTalent=covered.length>0&&!covered.some(sk=>names(sk).some(n=>title.includes(n)))&&!title.includes(role.title.toLowerCase());
 return{employeeId:e.id,name:e.name,title:e.title,score:Math.round(coverage*factor*100),coverage:Math.round(coverage*100)/100,readiness:Math.round(100*(role.skills.length?rd/role.skills.length:0))/100,availability:e.availability,reasons,missing,matched,hiddenTalent}}

export const rankRole=(emps:Employee[],role:Role,t:Taxonomy,start:string)=>
 emps.map(e=>scoreEmployee(e,role,t,start)).filter(c=>c.score>0).sort((a,b)=>b.score-a.score);

function gapFor(c:Candidate|null):RoleResult['gap']{
 // readiness = share of required skills held at level (related skills count half); evidence weighting lives in the score
 const hire={status:'hire' as GapStatus,eta:'8-12 weeks',note:'No internal candidate is close enough - external hire recommended.'};
 if(!c||c.readiness<0.7)return hire;const f=c.availability.freePct,n=c.missing.length,pct=Math.round(c.readiness*100);
 if(f<30)return{status:'move',eta:'2-4 weeks',note:`${c.name} is ${pct}% ready but only ${f}% free - negotiate a move/release with their manager.`};
 if(c.readiness>=0.9&&n===0)return{status:'ready',eta:`from ${c.availability.freeFrom}`,note:`${c.name} is ready to start.`};
 return{status:'train',eta:`${Math.max(2,n*2)}-${n*3+2} weeks`,note:`${c.name} is ~${pct}% ready - upskill on ${c.missing.map(m=>m.skill).join(', ')||'minor gaps'}.`}}

export function analyse(p:Project,emps:Employee[],t:Taxonomy){
 const ranked=p.roles.map(r=>({role:r,ranking:rankRole(emps,r,t,p.startDate)}));
 const used=new Set<string>(),assign:Record<string,Candidate|null>={};
 [...ranked].sort((a,b)=>(b.ranking[0]?.score??0)-(a.ranking[0]?.score??0)).forEach(r=>{const free=r.ranking.filter(x=>!used.has(x.employeeId));const c=free.find(x=>gapFor(x).status!=='hire')??free[0]??null;if(c)used.add(c.employeeId);assign[r.role.id]=c});
 const roles:RoleResult[]=ranked.map(r=>{const a=assign[r.role.id];return{role:r.role,ranking:r.ranking.slice(0,4),assigned:a,gap:gapFor(a)}});
 const internal=roles.filter(r=>r.gap.status!=='hire').length,hires=roles.length-internal;
 const picks=roles.filter(r=>r.gap.status!=='hire'&&r.assigned);
 const hiddenRate=picks.length?Math.round(100*picks.filter(r=>r.assigned!.hiddenTalent).length/picks.length):0;
 const need:Record<string,number>={};p.roles.forEach(r=>r.skills.forEach(s=>need[s.skill]=Math.max(need[s.skill]??0,s.level)));
 const supply=Object.entries(need).map(([skill,level])=>{const has=emps.filter(e=>e.skills.some(s=>s.skill===skill&&s.level>=level&&e.availability.freePct>=20));
  return{skill,level,available:has.length,names:has.slice(0,3).map(e=>e.name)}});
 return{roles,supply,hiddenRate,summary:{total:roles.length,internal,hires,text:`${internal} of ${roles.length} roles filled internally${hires?`, ${hires} external hire${hires>1?'s':''} needed`:''}`}}}

