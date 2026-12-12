"""Human Capital Exchange API."""
from __future__ import annotations
from pathlib import Path
import json, csv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from .data import get_employees, EMPLOYEES, EVIDENCE_WEIGHTS
from .engine import parse_project_intake, match_candidates_for_role, analyze_gaps, evaluate_metrics, extract_skills, DEMO_DESCRIPTION

app=FastAPI(title="Human Capital Exchange",version="1.0.0",description="Internal talent discovery and skills intelligence for Nimbus Retail")
app.add_middleware(CORSMiddleware,allow_origins=["*"],allow_methods=["*"],allow_headers=["*"])

# Optional import: drop JSON/CSV exports in sample-data/human-capital-exchange/.
def _ingest_sample_data():
    root=Path(__file__).resolve().parents[1]/"sample-data"/"human-capital-exchange"
    if not root.exists(): return
    for path in sorted(root.iterdir()):
        try:
            if path.suffix.lower()==".json":
                raw=json.loads(path.read_text(encoding="utf-8")); rows=raw if isinstance(raw,list) else raw.get("employees",[])
            elif path.suffix.lower()==".csv":
                with path.open(encoding="utf-8-sig",newline="") as f: rows=list(csv.DictReader(f))
            else: continue
            if not isinstance(rows,list): continue
            known={e["id"] for e in EMPLOYEES}
            for row in rows:
                if not isinstance(row,dict): continue
                emp={"id":str(row.get("id",f"IMPORT{len(EMPLOYEES)+1:03d}")),"name":str(row.get("name","Colleague")),"title":str(row.get("title","Team Member")),"department":str(row.get("department","Other")),"availability_pct":int(row.get("availability_pct",50)),"skills":row.get("skills",[]) if isinstance(row.get("skills",[]),list) else [],"active_projects":row.get("active_projects",[])}
                if emp["id"] not in known: EMPLOYEES.append(emp); known.add(emp["id"])
        except (OSError,ValueError,TypeError): continue
_ingest_sample_data()

class IntakeRequest(BaseModel): description:str=Field(min_length=8)
class CVRequest(BaseModel): text:str=Field(min_length=2); evidence_source:str="cv_history"
class SkillRequest(BaseModel): name:str; claimed_level:int=Field(ge=1,le=5); evidence_source:str|None=None; proof_type:str="learning"; evidence_id:str|None=None; proof_url:str|None=None
class InterestRequest(BaseModel): employee_id:str; project_id:str="nimbus-demand-forecasting"
class AvailabilityRequest(BaseModel): availability_pct:int=Field(ge=0,le=100)
class AlertRequest(BaseModel): description:str; project_name:str="Nimbus Retail Demand Forecasting Dashboard"

ALERTS=[]
CONFIRMATION_REQUESTS=[]

@app.get("/api/health")
def health(): return {"status":"ok","employees":len(EMPLOYEES)}
@app.get("/api/employees")
def employees(): return get_employees()
@app.get("/api/gap-overview")
def gap_overview():
    parsed=parse_project_intake(DEMO_DESCRIPTION); matches={r["skill"]:match_candidates_for_role(r,EMPLOYEES) for r in parsed["roles"]}
    skills=sorted({s["name"] for e in EMPLOYEES for s in e["skills"]}|{r["skill"] for r in parsed["roles"]})
    rows=[]
    for skill in skills:
        supply=sum(1 for e in EMPLOYEES if max([s["verified_level"] for s in e["skills"] if s["name"]==skill] or [0])>=3)
        demand=sum(r["headcount"] for r in parsed["roles"] if r["skill"]==skill)
        rows.append({"skill":skill,"supply_people":supply,"demand_people":demand,"gap":max(0,demand-supply)})
    return {"employee_count":len(EMPLOYEES),"skills":rows,"metrics":evaluate_metrics(matches,parsed)}
@app.post("/api/staff-project")
def staff_project(req:IntakeRequest):
    parsed=parse_project_intake(req.description); matches={r["skill"]:match_candidates_for_role(r,EMPLOYEES) for r in parsed["roles"]}; gaps=analyze_gaps(parsed,matches); metrics=evaluate_metrics(matches,parsed)
    filled=[]
    for role in parsed["roles"]:
        chosen=next((c for c in matches[role["skill"]] if c["available_for_allocation"] and not c["transfer_candidate"] and c["verified_level"]>=role["target_level"]),None)
        if chosen: filled.append({"role":role,"candidate":chosen})
    hires=sum(g["external_hires"] for g in gaps); saved=max(0,parsed["baseline_external_contractors"]-hires)
    return {"project":parsed,"roles":parsed["roles"],"matches":matches,"filled_roles":filled,"gaps":gaps,"metrics":metrics,"external_hires_recommended":hires,"external_hires_avoided":saved,"estimated_savings_usd":22000 if saved else 0,"human_approval_required":True}
@app.post("/api/extract-cv")
def extract_cv(req:CVRequest):
    if req.evidence_source not in EVIDENCE_WEIGHTS: raise HTTPException(400,"Unsupported evidence source")
    result=extract_skills(req.text)
    for skill in result:
        skill["evidence_source"]=req.evidence_source; skill["evidence_weight"]=EVIDENCE_WEIGHTS[req.evidence_source]; skill["verified_level"]=round(skill["claimed_level"]*EVIDENCE_WEIGHTS[req.evidence_source],2); skill["verified"]=req.evidence_source!="self_report"
    return {"skills":result,"count":len(result)}
@app.post("/api/employees/{employee_id}/skills")
def add_skill(employee_id:str,req:SkillRequest):
    emp=next((e for e in EMPLOYEES if e["id"]==employee_id),None)
    if emp is None: raise HTTPException(404,"Employee not found")
    proof=req.proof_type or "learning"; legacy={"project_artifact":"project","manager_review":"confirmation","self_report":"learning","cv_history":"project"}
    proof=legacy.get(req.evidence_source, req.evidence_source) if req.evidence_source else proof
    if proof not in ("project","confirmation","certificate","learning"): raise HTTPException(400,"Unsupported proof tier")
    weights={"project":1.0,"confirmation":.90,"certificate":.85,"learning":.50}
    from .engine import normalize_skill
    canonical=normalize_skill(req.name); skill={"name":canonical,"claimed_level":req.claimed_level,"verified_level":round(req.claimed_level*weights[proof],2),"evidence_source":proof,"proof_type":proof,"evidence_id":req.evidence_id or f"{proof}-{canonical.lower().replace(' ','-')}","proof_url":req.proof_url,"verified":proof!="learning"}
    emp["skills"].append(skill); return {"employee_id":employee_id,"skill":skill}
@app.delete("/api/employees/{employee_id}/skills/{skill_name}")
def delete_skill(employee_id:str,skill_name:str):
    emp=next((e for e in EMPLOYEES if e["id"]==employee_id),None)
    if emp is None: raise HTTPException(404,"Employee not found")
    from .engine import normalize_skill
    target=normalize_skill(skill_name); before=len(emp["skills"]); emp["skills"]=[s for s in emp["skills"] if s["name"]!=target]
    return {"removed":before-len(emp["skills"]),"employee_id":employee_id}

@app.patch("/api/employees/{employee_id}/skills/{skill_name}/confirm")
def confirm_skill(employee_id:str,skill_name:str):
    from .engine import normalize_skill
    emp=next((e for e in EMPLOYEES if e["id"]==employee_id),None)
    if emp is None: raise HTTPException(404,"Employee not found")
    target=normalize_skill(skill_name); found=[s for s in emp["skills"] if s["name"]==target]
    if not found: raise HTTPException(404,"Skill not found")
    s=found[0]; s["proof_type"]="confirmation"; s["evidence_source"]="confirmation"; s["verified_level"]=round(s["claimed_level"]*.9,2); s["verified"]=True; s["evidence_id"]="Manager confirmation"
    return {"employee_id":employee_id,"skill":s}

@app.post("/api/employees/{employee_id}/skills/{skill_name}/request-confirmation")
def request_confirmation(employee_id:str,skill_name:str):
    from .engine import normalize_skill
    emp=next((e for e in EMPLOYEES if e["id"]==employee_id),None)
    if emp is None: raise HTTPException(404,"Employee not found")
    target=normalize_skill(skill_name)
    if not any(s["name"]==target for s in emp["skills"]): raise HTTPException(404,"Skill not found")
    item={"employee_id":employee_id,"skill":target,"status":"pending"}
    if item not in CONFIRMATION_REQUESTS: CONFIRMATION_REQUESTS.append(item)
    return {"ok":True,"request":item}

@app.patch("/api/employees/{employee_id}/availability")
def update_availability(employee_id:str,req:AvailabilityRequest):
    emp=next((e for e in EMPLOYEES if e["id"]==employee_id),None)
    if emp is None: raise HTTPException(404,"Employee not found")
    emp["availability_pct"]=req.availability_pct
    return {"employee_id":employee_id,"availability_pct":emp["availability_pct"]}

@app.post("/api/alerts")
def broadcast_alert(req:AlertRequest):
    from uuid import uuid4
    parsed=parse_project_intake(req.description)
    alert={"id":str(uuid4()),"project_name":req.project_name,"description":req.description,"roles":parsed["roles"],"applicants":[],"active":True}
    ALERTS.insert(0,alert); return alert

@app.get("/api/alerts")
def get_alerts(): return ALERTS

@app.post("/api/alerts/{alert_id}/apply")
def apply_alert(alert_id:str,req:InterestRequest):
    emp=next((e for e in EMPLOYEES if e["id"]==req.employee_id),None)
    if emp is None: raise HTTPException(404,"Employee not found")
    alert=next((a for a in ALERTS if a["id"]==alert_id),None)
    if alert is None: raise HTTPException(404,"Alert not found")
    if req.employee_id not in [a["employee_id"] for a in alert["applicants"]]: alert["applicants"].append({"employee_id":emp["id"],"name":emp["name"]})
    return {"ok":True,"alert_id":alert_id,"applicant_count":len(alert["applicants"]),"message":"Application sent to the project team."}

@app.get("/api/analytics")
def analytics(): return gap_overview()
@app.post("/api/express-interest")
def express_interest(req:InterestRequest):
    emp=next((e for e in EMPLOYEES if e["id"]==req.employee_id),None)
    if emp is None: raise HTTPException(404,"Employee not found")
    return {"ok":True,"employee_id":req.employee_id,"project_id":req.project_id,"message":"Interest recorded for the project team to review."}


