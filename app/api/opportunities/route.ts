import {NextResponse} from 'next/server';
import {randomBytes} from 'crypto';
import {extract,getState,saveState} from '@/lib/server';

export async function GET(){
 const state=getState();
 return NextResponse.json(state.projects.filter(p=>p.isOpportunity));
}

export async function POST(req:Request){
 const body=await req.json().catch(()=>({}));
 const title=typeof body.title==='string'?body.title.trim():'';
 const description=typeof body.description==='string'?body.description.trim():'';
 if(title.length<3||title.length>100)return NextResponse.json({error:'Title must be 3 to 100 characters.'},{status:400});
 if(description.length<8||description.length>3000)return NextResponse.json({error:'Description must be 8 to 3000 characters.'},{status:400});

 const {ext,source}=await extract(description);
 if(!ext.roles.length)return NextResponse.json({error:'Add skill requirements so employees can find a suitable role.'},{status:400});
 const state=getState();
 const id='opp-'+Date.now()+'-'+randomBytes(3).toString('hex');
 const project={
  id,name:title,description,
  roles:ext.roles.map((role,index)=>({...role,id:'role-'+(index+1)})),
  startDate:new Date(Date.now()+14*864e5).toISOString().slice(0,10),
  approvals:{},interests:[],isOpportunity:true
 };
 state.projects.unshift(project);
 state.currentId=id;
 saveState(state);
 return NextResponse.json({project,source},{status:201});
}
