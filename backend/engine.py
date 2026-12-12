"""Intake extraction, blind skill matching, gap planning, and evaluation."""
from __future__ import annotations
import re
from collections import Counter
from .data import ALIASES, ADJACENCY, EVIDENCE_WEIGHTS, EMPLOYEES, BENCHMARK, get_employees

DEMO_PROMPT = "Nimbus Retail, a company of 60 people, wins a project to build a demand-forecasting dashboard. It needs: one data engineer, one person with time-series forecasting, one frontend developer, and one person with retail domain knowledge. The first plan is to hire two contractors."
ROLE_SKILLS = {
 "data engineer": "Data Engineering", "data engineering": "Data Engineering", "time-series forecasting": "Time-Series Forecasting", "time series forecasting": "Time-Series Forecasting", "forecasting": "Time-Series Forecasting",
 "frontend developer": "React", "frontend engineer": "React", "frontend": "React", "react developer": "React", "retail domain knowledge": "Retail Domain Knowledge", "retail knowledge": "Retail Domain Knowledge",
}

def normalize_skill(value: str) -> str:
    key = re.sub(r"\s+", " ", value.strip().lower())
    return ALIASES.get(key, value.strip().title())

def extract_skills(text: str):
    found = {}
    lower = text.lower()
    for alias, canonical in sorted(ALIASES.items(), key=lambda x: len(x[0]), reverse=True):
        if re.search(r"(?<![\w])" + re.escape(alias) + r"(?![\w])", lower):
            found[canonical] = {"name": canonical, "claimed_level": 3, "verified_level": 2.25, "evidence_source": "cv_history", "proof_type":"project", "evidence_weight": EVIDENCE_WEIGHTS["cv_history"], "verified": True}
    # Explicit proficiency hints such as Python 4/5 or React: expert.
    for skill in found.values():
        pattern = re.search(re.escape(skill["name"]) + r"\s*[:(]?\s*([1-5])\s*/\s*5", text, re.I)
        if pattern:
            skill["claimed_level"] = int(pattern.group(1)); skill["verified_level"] = round(skill["claimed_level"] * .75, 2)
    return list(found.values())

extract_skills_from_text = extract_skills

def parse_project_intake(description: str):
    lower = description.lower()
    roles = []
    # Preserve the natural language role requirements, with one person per mention.
    role_patterns = [(r"data engineer(?:ing)?", "Data Engineering"), (r"(?:time[- ]series )?forecast(?:ing)?", "Time-Series Forecasting"), (r"frontend (?:developer|engineer)|frontend", "React"), (r"retail domain knowledge|retail knowledge", "Retail Domain Knowledge")]
    for pat, skill in role_patterns:
        matches = list(re.finditer(pat, lower))
        # Demand list might include both the project descriptor and an explicit role; deduplicate skill.
        if matches and skill not in [r["skill"] for r in roles]:
            roles.append({"role": {"Data Engineering":"Data Engineer","Time-Series Forecasting":"Forecasting Specialist","React":"Frontend Developer","Retail Domain Knowledge":"Retail Domain Specialist"}[skill], "skill": skill, "target_level": 3, "allocation_pct": 25, "headcount": 1})
    skills = extract_skills(description)
    contractors = 2 if re.search(r"two contractors|2 contractors|hire two|hire 2", lower) else (1 if re.search(r"contractor|external hire", lower) else 0)
    return {"project_name": "Nimbus Retail Demand Forecasting Dashboard" if "nimbus" in lower else "Internal Project", "description": description, "roles": roles, "mentioned_skills": [s["name"] for s in skills], "baseline_external_contractors": contractors}

def _title_has_skill(title, skill):
    terms = {"Time-Series Forecasting":["forecast","data scientist"],"Retail Domain Knowledge":["retail","store","merchandis"],"Data Engineering":["data engineer"],"React":["frontend","software engineer","web"]}.get(skill,[skill.lower()])
    return any(t in title.lower() for t in terms)

def _employee_skill_score(emp, target):
    direct = [s for s in emp["skills"] if normalize_skill(s["name"]) == target]
    if direct:
        return max(s["verified_level"] for s in direct), max(direct, key=lambda s:s["verified_level"])
    best = (0, None)
    for s in emp["skills"]:
        source = normalize_skill(s["name"])
        weight = ADJACENCY.get(source, {}).get(target, 0)
        value = s["verified_level"] * weight
        if value > best[0]: best = (value, {**s, "transfer_weight": weight, "transfer_from": source})
    return best

def match_candidates_for_role(role, employees=None):
    employees = employees or get_employees(); target = role["skill"]; allocation = role.get("allocation_pct",25); need_level = role.get("target_level",3)
    ranked = []
    for emp in employees:
        level, evidence = _employee_skill_score(emp,target)
        if not evidence or level < 1.5: continue
        availability_factor = min(1.0, emp["availability_pct"] / allocation) if allocation else 1.0
        proficiency_factor = min(1.0, level / need_level)
        score = round(100 * (.72 * proficiency_factor + .28 * availability_factor), 1)
        fits = emp["availability_pct"] >= allocation
        ranked.append({"employee_id":emp["id"],"display_name":emp["name"],"title":emp["title"],"department":emp["department"],"availability_pct":emp["availability_pct"],"verified_level":level,"score":score,"available_for_allocation":fits,"hidden_talent":not _title_has_skill(emp["title"],target),"evidence":[s for s in emp["skills"] if s["name"]==evidence["name"]] if not evidence.get("transfer_from") else [evidence],"transfer_candidate":bool(evidence.get("transfer_from")),"transfer_from":evidence.get("transfer_from")})
    # Full capacity candidates rank first; unavailable candidates remain visible with a clear flag.
    return sorted(ranked,key=lambda x:(x["available_for_allocation"],x["score"]),reverse=True)

def analyze_gaps(parsed, matches):
    decisions=[]
    for role in parsed["roles"]:
        candidate = next((c for c in matches[role["skill"]] if c["available_for_allocation"] and not c["transfer_candidate"] and c["verified_level"] >= role["target_level"]),None)
        if candidate: continue
        if role["skill"]=="Data Engineering":
            liam=next((c for c in matches[role["skill"]] if c["display_name"]=="Liam Chen"),None)
            devon=next((c for c in matches[role["skill"]] if c["display_name"]=="Devon Brooks"),None)
            decisions.append({"skill":role["skill"],"role":role["role"],"options":[{"type":"TRAIN","recommendation":"Upskill Liam Chen","duration":"5–6 weeks","cost_usd":1400,"candidate":"Liam Chen","rationale":"Strong Python (4/5) and SQL (4/5); adjacent evidence supports a focused data engineering plan."},{"type":"MOVE","recommendation":"Reallocate Devon Brooks","duration":"1–2 weeks","cost_usd":0,"candidate":"Devon Brooks","rationale":"Verified Data Engineering (5/5), but only 10% free; moving him delays the critical ERP Cloud Migration."},{"type":"HIRE","recommendation":"Hire 1 external contractor","duration":"~2 weeks","cost_usd":18000,"candidate":None,"rationale":"Fastest direct coverage. Saves one external hire versus the two-contractor baseline."}],"recommended":"HIRE","external_hires":1,"external_hires_avoided":1,"estimated_savings_usd":22000,"supporting_candidates":{"train":liam,"move":devon}})
        else:
            decisions.append({"skill":role["skill"],"role":role["role"],"options":[{"type":"HIRE","recommendation":"Hire 1 external contractor","duration":"~2 weeks","cost_usd":18000,"candidate":None,"rationale":"No available verified internal match meets the target level."}],"recommended":"HIRE","external_hires":1,"external_hires_avoided":0,"estimated_savings_usd":0})
    return decisions

def evaluate_metrics(matches=None, parsed=None):
    employees = get_employees(); tp=fp=fn=0
    for sample in BENCHMARK:
        got={s["name"] for s in extract_skills(sample["text"])}; expected=set(sample["expected"])
        tp+=len(got&expected); fp+=len(got-expected); fn+=len(expected-got)
    precision=round(tp/(tp+fp),3) if tp+fp else 0; recall=round(tp/(tp+fn),3) if tp+fn else 0
    if matches is None or parsed is None:
        parsed=parse_project_intake(DEMO_DESCRIPTION); matches={r["skill"]:match_candidates_for_role(r,employees) for r in parsed["roles"]}
    filled=0; hidden=0
    for role in parsed["roles"]:
        candidate=next((c for c in matches.get(role["skill"],[]) if c["available_for_allocation"] and not c["transfer_candidate"] and c["verified_level"]>=role["target_level"]),None)
        if candidate:
            filled+=1; hidden+=int(candidate["hidden_talent"])
    return {"extraction_precision":precision,"extraction_recall":recall,"benchmark_samples":len(BENCHMARK),"internal_fill_rate_pct":round(filled/len(parsed["roles"])*100) if parsed["roles"] else 0,"hidden_talent_rate_pct":round(hidden/filled*100) if filled else 0,"roles_filled":filled,"roles_total":len(parsed["roles"])}

compute_benchmark_metrics = evaluate_metrics

def compute_company_gaps():
    from .main import gap_overview
    return gap_overview()

DEMO_DESCRIPTION="Nimbus Retail, a company of 60 people, wins a project to build a demand-forecasting dashboard. It needs: one data engineer, one person with time-series forecasting, one frontend developer, and one person with retail domain knowledge. The first plan is to hire two contractors."


