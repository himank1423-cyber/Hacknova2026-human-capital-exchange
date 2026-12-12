"""Synthetic Nimbus Retail workforce, skill taxonomy, and skill relationships."""
from __future__ import annotations
from copy import deepcopy

ALIASES = {
    "reactjs": "React", "react.js": "React", "react": "React", "react native": "React",
    "arima": "Time-Series Forecasting", "prophet": "Time-Series Forecasting", "forecasting": "Time-Series Forecasting", "time series forecasting": "Time-Series Forecasting", "time-series forecasting": "Time-Series Forecasting",
    "etl": "Data Engineering", "airflow": "Data Engineering", "spark": "Data Engineering", "data engineering": "Data Engineering",
    "merchandising": "Retail Domain Knowledge", "inventory": "Retail Domain Knowledge", "retail": "Retail Domain Knowledge", "retail domain knowledge": "Retail Domain Knowledge", "store operations": "Retail Domain Knowledge",
    "financial modeling": "Financial Modeling", "fp&a": "Financial Modeling", "python": "Python", "sql": "SQL", "data visualization": "Data Visualization", "tableau": "Data Visualization", "power bi": "Data Visualization",
    "javascript": "JavaScript", "typescript": "TypeScript", "fastapi": "FastAPI", "aws": "Cloud Infrastructure", "azure": "Cloud Infrastructure", "project management": "Project Management", "leadership": "People Leadership", "excel": "Spreadsheet Modeling", "machine learning": "Machine Learning", "customer research": "Customer Research", "marketing analytics": "Marketing Analytics", "communication": "Communication", "agile": "Agile Delivery", "git": "Version Control", "java": "Java", "accounting": "Accounting", "supply chain": "Supply Chain", "logistics": "Supply Chain", "product management": "Product Management", "design": "Product Design", "figma": "Product Design", "testing": "Software Testing", "docker": "Cloud Infrastructure", "database": "SQL", "analytics": "Data Analytics", "data analytics": "Data Analytics", "sales": "Sales Operations", "human resources": "People Operations", "recruiting": "People Operations", "security": "Cybersecurity", "writing": "Content Writing", "operations": "Operations Management", "pricing": "Pricing Strategy", "forecast models": "Time-Series Forecasting"
}
ADJACENCY = {
    "Financial Modeling": {"Time-Series Forecasting": .78}, "Python": {"Data Engineering": .72}, "SQL": {"Data Engineering": .80},
    "Data Engineering": {"Data Analytics": .72, "Cloud Infrastructure": .65}, "JavaScript": {"React": .78}, "TypeScript": {"React": .82},
    "Retail Domain Knowledge": {"Supply Chain": .68, "Pricing Strategy": .65}, "Data Analytics": {"Data Visualization": .72, "Time-Series Forecasting": .60},
}
EVIDENCE_WEIGHTS = {"project": 1.0, "confirmation": .90, "certificate": .85, "learning": .50,
                    "project_artifact": 1.0, "manager_review": .90, "cv_history": .75, "self_report": .50}
DEPARTMENTS = ["Finance", "Engineering", "Store Operations", "Marketing", "Supply Chain", "People", "Product", "Customer Experience", "Data & Analytics", "IT"]

def _skill(name, level, evidence, source_id=None):
    tier = {"project_artifact":"project", "manager_review":"confirmation", "self_report":"learning", "cv_history":"learning"}.get(evidence, evidence)
    link = source_id if isinstance(source_id, str) and source_id.startswith("http") else None
    secondary = [{"proof_type":"confirmation", "evidence_id":"Q3 performance review", "weight":.90}] if name == "Time-Series Forecasting" and link and "prophet-model" in link else []
    return {"name": name, "claimed_level": level, "verified_level": round(level * EVIDENCE_WEIGHTS[tier], 2), "evidence_source": evidence, "proof_type":tier, "evidence_id": source_id or f"{evidence}-{name.lower().replace(' ', '-')}", "proof_url":link, "secondary_proofs":secondary, "verified": tier!="learning"}

def _employee(id, name, title, dept, availability, skills, projects=None):
    slug=name.lower().replace(" ", "-")
    return {"id": id, "name": name, "title": title, "department": dept, "availability_pct": availability, "skills": skills, "active_projects": projects or [], "current_project": (projects or ["Nimbus Retail operations"])[0], "cv_summary": f"{title} in {dept}, contributing to {((projects or ['Nimbus Retail operations'])[0])}.", "github_url":f"https://github.com/{slug}", "linkedin_url":f"https://www.linkedin.com/in/{slug}"}

EMPLOYEES = [
 _employee("E001","Priya Nair","Senior Finance Analyst","Finance",60,[_skill("Financial Modeling",5,"project_artifact","fpna-modeling-workbook"),_skill("Time-Series Forecasting",4,"project_artifact","https://github.com/nimbus-internal/fpna-revenue-prophet-model"),_skill("Python",4,"project_artifact","priya-python-forecasting"),_skill("SQL",3,"cv_history")]),
 _employee("E002","Marcus Vance","Frontend Software Engineer","Engineering",80,[_skill("React",5,"project_artifact","jira-UI-184"),_skill("React",5,"project_artifact","github-storefront-ui"),_skill("Data Visualization",4,"project_artifact","sales-dashboard-v2"),_skill("JavaScript",5,"manager_review")]),
 _employee("E003","Ananya Sharma","Store Operations & Merchandising Lead","Store Operations",50,[_skill("Retail Domain Knowledge",5,"manager_review","regional-operations-review across 85 stores"),_skill("SQL",3,"certificate","Nimbus SQL credential"),_skill("Supply Chain",4,"cv_history"),_skill("People Leadership",4,"manager_review")]),
 _employee("E004","Devon Brooks","Data Engineer","Data & Analytics",10,[_skill("Data Engineering",5,"project_artifact","erp-cloud-migration-pipelines"),_skill("Python",4,"manager_review"),_skill("SQL",5,"project_artifact")],["Critical ERP Cloud Migration (90% allocation)"]),
 _employee("E005","Liam Chen","Backend Engineer","Engineering",70,[_skill("Python",4,"project_artifact","github-order-api"),_skill("SQL",4,"project_artifact","query-optimization-pr-28"),_skill("FastAPI",4,"manager_review")]),
 _employee("E006","Sofia Alvarez","Junior Marketing Coordinator","Marketing",90,[_skill("React",4,"learning","In progress: React practice course"),_skill("Marketing Analytics",3,"cv_history")]),
]
# Additional fictional colleagues provide a realistic company-wide supply baseline.
_roles = [
 ("Finance Analyst","Finance",["Financial Modeling","Spreadsheet Modeling","Accounting"]),("Software Engineer","Engineering",["Python","SQL","JavaScript","React","Software Testing"]),
 ("Store Manager","Store Operations",["Retail Domain Knowledge","People Leadership","Operations Management"]),("Marketing Specialist","Marketing",["Marketing Analytics","Customer Research","Content Writing"]),
 ("Supply Planner","Supply Chain",["Supply Chain","SQL","Data Analytics"]),("People Partner","People",["People Operations","Communication","Project Management"]),
 ("Product Analyst","Product",["Data Analytics","SQL","Product Management"]),("Customer Success Lead","Customer Experience",["Communication","Customer Research","Operations Management"]),
 ("BI Analyst","Data & Analytics",["Data Visualization","SQL","Data Analytics"]),("IT Administrator","IT",["Cloud Infrastructure","Cybersecurity","Project Management"]),
]
_first = ["Avery","Jordan","Taylor","Morgan","Casey","Riley","Cameron","Drew","Quinn","Rowan","Jamie","Reese","Skyler","Parker","Emery","Kendall","Alex","Dakota","Finley","Harper","Logan","Peyton","Robin","Sage","Shiloh","Terry","Val","Wren","Zion","Ellis","Kai","Remy","Blake","Noel","Micah","Ari","Sam","Lee","Jules","River","Ash","Milan","Indigo","Cory","Devin","Frankie","Gray","Jesse","Marley","Nico","Oakley","Rory","Salem","Tatum"]
_last = ["Adams","Bennett","Carter","Diaz","Evans","Foster","Garcia","Hayes","Ito","James","Khan","Lewis","Morris","Nguyen","Owens","Patel","Quinn","Reed","Singh","Turner","Usman","Vega","White","Xu","Young","Zhao","Brooks","Cole","Dunn","Ellis","Flores","Green","Hall","Irwin","Jones","Kim","Lopez","Miller","Nair","Ortiz","Price","Ross","Shah","Taylor","Upton","Ward","Xiong","Yates","Zimmer","Allen","Baker","Clark","Davis","Edwards"]
for n in range(54):
    title, dept, names = _roles[n % len(_roles)]
    skills = [_skill(s, 3 + ((n + j) % 3), "project_artifact" if (n+j)%4 == 0 else "manager_review", f"work-sample-{n+1}-{j+1}") for j,s in enumerate(names)]
    EMPLOYEES.append(_employee(f"E{n+7:03d}", f"{_first[n]} {_last[n]}", title, dept, [20,40,60,70,80,90][n%6], skills))

def get_employees(): return deepcopy(EMPLOYEES)

BENCHMARK = [
 {"text":"Built React.js interface using TypeScript and JavaScript","expected":["React","TypeScript","JavaScript"]},
 {"text":"Created ARIMA and Prophet demand forecasting models","expected":["Time-Series Forecasting"]},
 {"text":"Designed Airflow ETL pipelines with Spark and SQL","expected":["Data Engineering","SQL"]},
 {"text":"Led merchandising and inventory planning across retail stores","expected":["Retail Domain Knowledge"]},
 {"text":"Python analytics and machine learning model deployment","expected":["Python","Data Analytics","Machine Learning"]},
 {"text":"Financial modeling and FP&A budget scenarios in Excel","expected":["Financial Modeling","Spreadsheet Modeling"]},
 {"text":"Built Tableau and Power BI executive sales dashboard","expected":["Data Visualization"]},
 {"text":"Managed cloud infrastructure on AWS and Azure","expected":["Cloud Infrastructure"]},
 {"text":"Led supply chain logistics and demand planning","expected":["Supply Chain"]},
 {"text":"Product manager organized agile delivery with Git","expected":["Product Management","Agile Delivery","Version Control"]},
 {"text":"Customer research, pricing strategy and marketing analytics","expected":["Customer Research","Pricing Strategy","Marketing Analytics"]},
 {"text":"Java backend services with Docker and database design","expected":["Java","Cloud Infrastructure","SQL"]},
 {"text":"People operations recruiting and communication","expected":["People Operations","Communication"]},
 {"text":"Figma product design and usability testing","expected":["Product Design","Software Testing"]},
 {"text":"Cybersecurity controls and project management","expected":["Cybersecurity","Project Management"]},
 {"text":"Store operations leadership and inventory merchandising","expected":["Operations Management","People Leadership","Retail Domain Knowledge"]},
 {"text":"FastAPI Python service with SQL database","expected":["FastAPI","Python","SQL"]},
 {"text":"Sales operations and customer communication","expected":["Sales Operations","Communication"]},
 {"text":"Data analytics, visualization and forecasting","expected":["Data Analytics","Data Visualization","Time-Series Forecasting"]},
 {"text":"Accounting with spreadsheet financial models","expected":["Accounting","Spreadsheet Modeling","Financial Modeling"]},
]

