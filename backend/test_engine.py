"""Run with: python -m backend.test_engine"""
from backend.engine import DEMO_DESCRIPTION, parse_project_intake, match_candidates_for_role, analyze_gaps, evaluate_metrics
from backend.data import get_employees
from backend.main import add_skill, broadcast_alert, apply_alert, SkillRequest, AlertRequest, InterestRequest

def main():
    parsed=parse_project_intake(DEMO_DESCRIPTION); people=get_employees()
    matches={role["skill"]:match_candidates_for_role(role,people) for role in parsed["roles"]}
    filled=[]
    for role in parsed["roles"]:
        c=next((x for x in matches[role["skill"]] if x["available_for_allocation"] and not x["transfer_candidate"] and x["verified_level"]>=role["target_level"]),None)
        if c: filled.append((role["skill"],c))
    assert len(people)==60, len(people)
    assert len(filled)==3, [(r,c["display_name"]) for r,c in filled]
    priya=next(c for _,c in filled if c["display_name"]=="Priya Nair")
    assert priya["hidden_talent"] and priya["verified_level"]>=3.6
    assert any(c["display_name"]=="Devon Brooks" and not c["available_for_allocation"] for c in matches["Data Engineering"])
    assert any(c["display_name"]=="Liam Chen" and c["transfer_candidate"] for c in matches["Data Engineering"])
    assert next(c for c in matches["React"] if c["display_name"]=="Marcus Vance")["verified_level"] > next(c for c in matches["React"] if c["display_name"]=="Sofia Alvarez")["verified_level"]
    gaps=analyze_gaps(parsed,matches); assert len(gaps)==1 and gaps[0]["external_hires"]==1 and gaps[0]["recommended"]=="HIRE"
    metrics=evaluate_metrics(matches,parsed); assert metrics["internal_fill_rate_pct"]==75 and metrics["roles_filled"]==3
    assert metrics["hidden_talent_rate_pct"]==33
    added=add_skill("E001",SkillRequest(name="ReactJS",claimed_level=3,proof_type="certificate",evidence_id="cert-test"))
    assert added["skill"]["name"]=="React" and added["skill"]["verified_level"]==2.55
    alert=broadcast_alert(AlertRequest(description=DEMO_DESCRIPTION))
    applied=apply_alert(alert["id"],InterestRequest(employee_id="E001"))
    assert applied["ok"] and applied["applicant_count"]==1
    print("PASS: 60 fictional employees; 3/4 roles filled internally; hidden talent Priya Nair; HIRE recommendation; proof scoring and alert application.")
    print(f"Metrics: fill {metrics['internal_fill_rate_pct']}%, hidden {metrics['hidden_talent_rate_pct']}%, extraction precision {metrics['extraction_precision']}, recall {metrics['extraction_recall']}")
if __name__=="__main__": main()

