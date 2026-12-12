'use client';
import Link from 'next/link';import {usePathname} from 'next/navigation';
import {EType,EV_LABEL} from '@/lib/core';
export const api=async(p:string,body?:unknown,method?:string)=>{const r=await fetch(p,body?{method:method||'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}:undefined);return r.json()};
const COL:Record<EType,string>={manager_review:'bg-emerald-100 text-emerald-800 border-emerald-300',project:'bg-blue-100 text-blue-800 border-blue-300',certificate:'bg-purple-100 text-purple-800 border-purple-300',self_report:'bg-amber-100 text-amber-800 border-amber-300'};
export function Chip({skill,level,type,title}:{skill:string;level?:number;type:EType;title?:string}){
 return <span title={title} className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white pl-2.5 pr-1 py-0.5 text-xs font-medium">{skill}{level?<span className="text-slate-400">L{level}</span>:null}<span className={`rounded-full border px-1.5 py-px text-[10px] ${COL[type]}`}>{EV_LABEL[type]}</span></span>}
export const Legend=()=><div className="flex flex-wrap gap-2 text-xs text-slate-500">Evidence:{(Object.keys(COL) as EType[]).map(t=><span key={t} className={`rounded-full border px-2 py-px ${COL[t]}`}>{EV_LABEL[t]}</span>)}</div>;
export const Card=({children,className=''}:{children:React.ReactNode;className?:string})=><div className={`rounded-xl border border-slate-200 bg-white p-4 shadow-sm ${className}`}>{children}</div>;
export const Metric=({label,value,sub,tone='slate'}:{label:string;value:string|number;sub?:string;tone?:string})=><Card><div className="text-xs font-medium text-slate-500">{label}</div><div className={`mt-1 text-3xl font-bold text-${tone}-600`}>{value}</div>{sub&&<div className="mt-1 text-xs text-slate-500">{sub}</div>}</Card>;
export const Btn=({className='',...p}:React.ButtonHTMLAttributes<HTMLButtonElement>)=><button {...p} className={`rounded-lg px-3 py-1.5 text-sm font-medium transition disabled:opacity-50 ${className||'bg-indigo-600 text-white hover:bg-indigo-700'}`}/>;
export function Nav(){const p=usePathname();const L=[['/','Project staffing'],['/gaps','Skills & gaps'],['/employee','Employee portal']];
 return <header className="border-b bg-white"><div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3"><div className="font-bold text-slate-800"><span className="brand-mark" aria-hidden="true">N</span>Human Capital Exchange <span className="font-normal text-slate-400">Nimbus Retail</span></div>
 <nav className="flex gap-1">{L.map(([h,t])=><Link key={h} href={h} aria-current={p===h?'page':undefined} className={`rounded-md px-3 py-2 text-sm ${p===h?'bg-slate-100 font-semibold text-slate-800':'text-slate-600 hover:bg-slate-100'}`}>{t}</Link>)}</nav>
 <span className="ml-auto text-xs text-slate-400">System recommendations · human decisions</span></div></header>}
export const STATUS:Record<string,{label:string;cls:string}>={ready:{label:'Ready now',cls:'bg-emerald-100 text-emerald-800'},train:{label:'Train',cls:'bg-blue-100 text-blue-800'},move:{label:'Move / release',cls:'bg-amber-100 text-amber-800'},hire:{label:'External hire',cls:'bg-rose-100 text-rose-800'}};

