import {NextResponse} from 'next/server';
import {getEmployees,getTaxonomy,getState} from '@/lib/server';import {analyse} from '@/lib/core';
export async function POST(req:Request){const b=await req.json().catch(()=>({}));const s=getState();
 const p=s.projects.find(x=>x.id===(b.projectId||s.currentId));if(!p)return NextResponse.json({error:'No project'},{status:404});
 return NextResponse.json({project:p,...analyse(p,getEmployees(),getTaxonomy())})}

