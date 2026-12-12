import {NextResponse} from 'next/server';import {getEmployees,saveEmployees,getTaxonomy} from '@/lib/server';
export async function GET(){return NextResponse.json({employees:getEmployees(),taxonomy:getTaxonomy()})}
export async function PATCH(req:Request){const {id,skills}=await req.json();const all=getEmployees();const e=all.find(x=>x.id===id);
 if(!e)return NextResponse.json({error:'not found'},{status:404});e.skills=skills;saveEmployees(all);return NextResponse.json(e)}

