import fs from 'fs';import path from 'path';import crypto from 'crypto';
import {Employee,Project,Taxonomy,SEEDS,makeNorm} from './core';
const D=(f:string)=>path.join(process.cwd(),'data',f);
const rd=<T,>(f:string,def:T):T=>{try{return JSON.parse(fs.readFileSync(D(f),'utf8'))}catch{return def}};
const wr=(f:string,v:unknown)=>fs.writeFileSync(D(f),JSON.stringify(v,null,2));
export const getEmployees=()=>rd<Employee[]>('employees.json',[]);
export const saveEmployees=(e:Employee[])=>wr('employees.json',e);
export const getTaxonomy=()=>rd<Taxonomy>('taxonomy.json',{skills:[],related:{}});
export interface State{projects:Project[];currentId:string}
export function getState():State{const s=rd<State|null>('state.json',null);if(s)return s;
 const init={projects:SEEDS.map(x=>({id:x.id,name:x.projectName,description:x.description,roles:x.roles,startDate:x.startDate,approvals:{},interests:[]} as Project)),currentId:'seed1'};wr('state.json',init);return init}
export const saveState=(s:State)=>wr('state.json',s);
const key=(d:string)=>crypto.createHash('md5').update(d.toLowerCase().replace(/\s+/g,' ').trim()).digest('hex');
type Ext={projectName:string;roles:{id:string;title:string;skills:{skill:string;level:number}[]}[]};

function heuristic(desc:string,t:Taxonomy):Ext{const d=' '+desc.toLowerCase()+' ';const found:{skill:string;level:number}[]=[];
 for(const s of t.skills)if([s.name,...s.aliases].some(a=>d.includes(a.toLowerCase())&&a.length>2))found.push({skill:s.name,level:3});
 return{projectName:'New project',roles:[{id:'r1',title:'Project team (keyword fallback)',skills:found.slice(0,8)}]}}

export async function extract(desc:string):Promise<{ext:Ext;source:string}>{
 const t=getTaxonomy(),norm=makeNorm(t),cache=rd<Record<string,Ext>>('extraction-cache.json',{}),k=key(desc);
 const clean=(x:Ext):Ext=>({projectName:x.projectName||'New project',roles:(x.roles||[]).map((r,i)=>({id:'r'+(i+1),title:r.title,
  skills:(r.skills||[]).map(s=>({skill:norm(s.skill)??'',level:Math.min(5,Math.max(1,Math.round(+s.level||3)))})).filter(s=>s.skill)})).filter(r=>r.skills.length)});
 const fromCache=():{ext:Ext;source:string}|null=>cache[k]?{ext:cache[k],source:'cache'}:SEEDS.find(x=>key(x.description)===k)?{ext:{projectName:SEEDS.find(x=>key(x.description)===k)!.projectName,roles:SEEDS.find(x=>key(x.description)===k)!.roles},source:'cache (demo seed)'}:null;
 const hit=fromCache();if(hit&&!process.env.HCX_FORCE_LLM)return hit;
 try{
  if(!process.env.ANTHROPIC_API_KEY)throw new Error('no key');
  const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal:AbortSignal.timeout(25000),
   headers:{'content-type':'application/json','x-api-key':process.env.ANTHROPIC_API_KEY,'anthropic-version':'2023-06-01'},
   body:JSON.stringify({model:process.env.ANTHROPIC_MODEL||'claude-sonnet-5-5',max_tokens:1500,
    system:`Extract staffing needs from a project description. Reply with ONLY JSON: {"projectName":string,"roles":[{"title":string,"skills":[{"skill":string,"level":1-5}]}]}. Use ONLY skill names from this list: ${t.skills.map(s=>s.name).join(', ')}. 3-5 skills per role. Level = proficiency required. Never consider personal or protected attributes.`,
    messages:[{role:'user',content:desc}]})});
  if(!r.ok)throw new Error('api '+r.status);
  const j=await r.json();const txt=(j.content||[]).map((c:{text?:string})=>c.text||'').join('').replace(/```json|```/g,'').trim();
  const ext=clean(JSON.parse(txt));if(!ext.roles.length)throw new Error('empty');
  cache[k]=ext;wr('extraction-cache.json',cache);return{ext,source:'LLM'}
 }catch(e){const h=fromCache();if(h)return h;return{ext:clean(heuristic(desc,t)),source:'keyword fallback (LLM unavailable)'}}}

