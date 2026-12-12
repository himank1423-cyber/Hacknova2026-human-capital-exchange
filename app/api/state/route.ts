import {NextResponse} from 'next/server';import {getState,saveState} from '@/lib/server';
export async function GET(){return NextResponse.json(getState())}
export async function POST(req:Request){const b=await req.json();const s=getState();const p=s.projects.find(x=>x.id===b.projectId);
 if(!p)return NextResponse.json({error:'not found'},{status:404});
 if(b.action==='approve')p.approvals[b.roleId]=b.employeeId;
 if(b.action==='unapprove')delete p.approvals[b.roleId];
 if(b.action==='interest'&&!p.interests.some(i=>i.roleId===b.roleId&&i.employeeId===b.employeeId))p.interests.push({roleId:b.roleId,employeeId:b.employeeId});
 saveState(s);return NextResponse.json(s)}

