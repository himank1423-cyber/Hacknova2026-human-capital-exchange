import {NextResponse} from 'next/server';
import {extract,getState,saveState} from '@/lib/server';
export async function POST(req:Request){const {description}=await req.json();
 if(!description?.trim())return NextResponse.json({error:'Description required'},{status:400});
 const {ext,source}=await extract(description);const s=getState();
 const id='p'+Date.now();const p={id,name:ext.projectName,description,roles:ext.roles,startDate:new Date(Date.now()+14*864e5).toISOString().slice(0,10),approvals:{},interests:[]};
 // reuse the seed project when the demo description is used so approvals persist
 const existing=s.projects.find(x=>x.description===description);
 if(existing){s.currentId=existing.id;saveState(s);return NextResponse.json({projectId:existing.id,source})}
 s.projects.unshift(p);s.currentId=id;saveState(s);return NextResponse.json({projectId:id,source})}

