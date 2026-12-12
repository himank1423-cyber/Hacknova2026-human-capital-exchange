import fs from 'fs';
// name|title|team|free%|freeFrom|skills  (skill:level:codes[:custom detail]; codes m=manager_review p=project c=certificate s=self_report)
const E=`Arjun Mehta|Senior Data Engineer|Data Platform|60|2026-12-15|Data Engineering:5:m,p;SQL:5:m;Airflow:4:p;Python:4:m;Spark:3:c;ETL:5:p;Kafka:3:s
Marcus Okoye|Data Scientist|Analytics|25|2027-01-05|Machine Learning:5:m;Python:5:m;Statistics:5:m;Time-Series Forecasting:3:s,c;Deep Learning:3:p
Sofia Alvarez|Frontend Developer|Web|5|2027-01-25|React:5:m,p;TypeScript:4:m;Frontend Development:5:m;HTML/CSS:5:m;Data Visualization:3:p;Tailwind CSS:4:p
Hannah Berg|Retail Operations Manager|Store Operations|35|2026-12-18|Retail Domain:5:m;Inventory Planning:5:m,p;Supply Chain:4:m;Agile:2:s;Communication:4:m;Pricing Analytics:3:p
Kwame Mensah|Backend Engineer|Platform|0|2027-02-01|Node.js:5:m;TypeScript:4:m;REST APIs:5:p;SQL:4:p;Docker:4:c;AWS:4:c
Yuki Tanaka|DevOps Engineer|Platform|45|2026-12-16|DevOps:5:m;Kubernetes:4:c;CI/CD:5:m;Terraform:4:p;AWS:4:c;Python:3:p
Rahul Verma|Business Intelligence Analyst|Analytics|30|2026-12-22|Power BI:5:m;Tableau:4:c;SQL:5:m;Data Analysis:5:m;Data Visualization:5:m,p;Python:2:s
Chloe Dubois|Product Manager|Product|15|2027-01-11|Product Management:5:m;Agile:5:m;Retail Domain:4:m;E-commerce:4:p;Communication:5:m
Daniel Kim|Full-Stack Developer|Web|0|2027-03-01|React:4:m;Next.js:4:p;Node.js:4:p;TypeScript:5:m;SQL:3:s;Frontend Development:4:m
Nadia Rahman|Machine Learning Engineer|AI|20|2027-01-10|Machine Learning:5:m;Python:5:m;MLOps:4:p;Deep Learning:4:c;NLP:4:p;Time-Series Forecasting:3:p
Aisha Khan|Supply Chain Analyst|Supply Chain|40|2026-12-17|Supply Chain:5:m;Inventory Planning:4:p;Data Analysis:4:m;SQL:4:p;Excel:4:m;Time-Series Forecasting:2:s;Retail Domain:4:m
Samuel Osei|Data Analyst|Merchandising|35|2026-12-19|Data Analysis:4:m;SQL:4:m;Pricing Analytics:4:p;Retail Domain:4:m;Excel:5:m;Python:2:s;Data Engineering:2:s`.split('\n');
const T={m:'manager_review',p:'project',c:'certificate',s:'self_report'};
const D=(k,s)=>({m:`Manager review (FY26): consistently strong ${s} delivery`,p:`Applied ${s} on a Nimbus Retail project`,c:`Completed a ${s} certification / course`,s:'Self-reported'}[k]);
const emps=E.map((l,i)=>{const [name,title,team,free,from,sk]=l.split('|');const slug=name.toLowerCase().replace(/[^a-z]+/g,'-');
 const skills=sk.split(';').map(x=>{const [skill,lv,codes,custom]=x.split(':');return{skill,level:+lv,evidence:codes.split(',').map((c,j)=>({type:T[c],detail:j===0&&custom?custom:D(c,skill)}))}});
 const top=skills.filter(s=>s.level>=4).map(s=>s.skill).slice(0,4).join(', ');
 return{id:'e'+String(i+9).padStart(3,'0'),name:name.replace('ONeill',"O'Neill"),title,team,availability:{freePct:+free,freeFrom:from},
 cv:`${name} is a ${title} in the ${team} team at Nimbus Retail with ${3+(i*3)%9} years of experience. Strongest areas: ${top}. Has contributed to cross-team initiatives and enjoys mentoring colleagues. (Synthetic profile for demo purposes.)`,
 github:`https://github.com/nimbus-demo/${slug}`,linkedin:`https://www.linkedin.com/in/${slug}-demo`,skills}});

const X=`Python|py,python3|Pandas,Statistics,Machine Learning
JavaScript|js,es6|TypeScript,React
TypeScript|ts|JavaScript,React
React|reactjs,react.js|JavaScript,TypeScript,Frontend Development
Next.js|nextjs,next|React
Vue|vuejs,vue.js|JavaScript,Frontend Development
HTML/CSS|html,css,html5,css3|Frontend Development,Tailwind CSS
Tailwind CSS|tailwind|HTML/CSS
Frontend Development|frontend,front-end,front end,ui development|React,HTML/CSS,JavaScript,Data Visualization
Node.js|node,nodejs|JavaScript,REST APIs
REST APIs|rest,api design|Node.js,GraphQL
GraphQL|gql|REST APIs
Java|jdk|Spring Boot,Kotlin
Spring Boot|spring|Java
Kotlin||Java,Mobile Development
Go|golang|Java,Rust
Rust||Go
C#|csharp,.net|Java
SQL|postgres,postgresql,mysql|Data Modeling,Data Engineering,Data Analysis
Data Modeling|dimensional modeling|SQL,Data Warehousing
Data Warehousing|dwh,snowflake,bigquery|SQL,ETL
ETL|elt,data pipelines|Data Engineering,Airflow
Airflow|apache airflow|ETL,Python
Spark|pyspark,apache spark|Data Engineering,Python
Kafka|apache kafka|Data Engineering
Data Engineering|data engineer,data engineering|ETL,SQL,Spark,Python,Airflow
Pandas|dataframes|Python,Data Analysis
Data Analysis|analytics,data analyst,google analytics|Pandas,SQL,Statistics
Statistics|stats,statistical modelling|Data Analysis,Time-Series Forecasting,Machine Learning,Python
Time-Series Forecasting|forecasting,time series,arima,prophet,demand forecasting,time-series|Statistics,Python,Machine Learning
Machine Learning|ml,scikit-learn|Python,Statistics,Time-Series Forecasting
Deep Learning|dl,pytorch,tensorflow|Machine Learning
NLP|natural language processing|Machine Learning
MLOps||Machine Learning,Docker,CI/CD
Data Visualization|dataviz,dashboards,data visualisation|Tableau,Power BI,Frontend Development,React,JavaScript
Tableau||Data Visualization
Power BI|powerbi|Data Visualization
Excel|spreadsheets,excel modeling|Financial Modeling,Data Analysis
Financial Modeling|financial modelling|Excel,Budgeting
Budgeting|fp&a|Financial Modeling
Docker|containers|Kubernetes,CI/CD
Kubernetes|k8s|Docker,Cloud Infrastructure
CI/CD|continuous integration,github actions|Docker,DevOps
DevOps||CI/CD,Cloud Infrastructure
AWS|amazon web services|Cloud Infrastructure
Azure||Cloud Infrastructure
Cloud Infrastructure|cloud|AWS,Azure,Kubernetes,Terraform
Terraform|iac|Cloud Infrastructure
Cybersecurity|infosec,security|Cloud Infrastructure
Testing|qa,test automation|CI/CD
Mobile Development|ios,android,react native|React,Kotlin
UX Design|ux,ui design,figma|Frontend Development
Product Management|pm,product owner|Agile,Retail Domain
Agile|scrum,kanban,agile delivery|Project Management
Project Management|program management|Agile
Retail Domain|retail,retail operations,merchandising,retail domain expertise|Supply Chain,Inventory Planning,E-commerce
Supply Chain|logistics|Inventory Planning,Retail Domain
Inventory Planning|inventory,replenishment,stock planning,inventory management|Supply Chain,Retail Domain
Customer Support|customer service,helpdesk|Communication
Communication|stakeholder management|Customer Support
E-commerce|ecommerce,online retail|Retail Domain
Pricing Analytics|pricing,price optimisation|Retail Domain,Data Analysis
A/B Testing|ab testing,a/b tests,split testing|Data Analysis,Statistics
User Research|ux research,user interviews|UX Design
Zendesk||Customer Support
Looker Studio|looker,data studio|Data Visualization,SQL
Campaign Management|campaigns,email campaigns|Copywriting,A/B Testing
Copywriting|content writing|Campaign Management
Recruitment|hiring,talent acquisition|Onboarding
Onboarding||Recruitment
Team Management|people management|Project Management
Vendor Negotiation|procurement|Supply Chain
Jira||Agile`.split('\n').map(l=>{const [name,a,r]=l.split('|');return{name,aliases:a?a.split(','):[],rel:r?r.split(','):[]}});
const related={};X.forEach(s=>{related[s.name]??=new Set();s.rel.forEach(r=>{related[s.name].add(r);(related[r]??=new Set()).add(s.name)})});
const names=new Set(X.map(s=>s.name));for(const k in related)for(const v of related[k])if(!names.has(v))console.log('UNKNOWN related',v,'in',k);
const spacedAliases=X.map(s=>({name:s.name,aliases:s.aliases}));
fs.writeFileSync('data/taxonomy.json',JSON.stringify({skills:spacedAliases,related:Object.fromEntries(Object.entries(related).map(([k,v])=>[k,[...v]]))},null,2));
const taxo=JSON.parse(fs.readFileSync('data/taxonomy.json','utf8'));
const esc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const terms=taxo.skills.flatMap(k=>[k.name,...k.aliases].filter(a=>a.length>=5||(a===k.name&&a.length>=3&&a!=='Go')).map(a=>[new RegExp('(?<![a-z0-9])'+esc(a)+'(?![a-z0-9])','i'),k.name]));
const find=t=>[...new Set(terms.filter(([r])=>r.test(t)).map(([,n])=>n))];
const official=JSON.parse(fs.readFileSync('data/sample/employees.json','utf8')).map(o=>{const m={};const add=(sk,type,detail)=>{(m[sk]??=[]).push({type,detail})};
 o.project_history.forEach(h=>find(h).forEach(sk=>add(sk,'project',h)));
 o.certifications.forEach(c=>find(c).forEach(sk=>add(sk,'certificate','Certification: '+c)));
 o.self_reported_skills.forEach(x=>find(x).forEach(sk=>add(sk,'self_report','Self-reported: '+x)));
 const skills=Object.entries(m).map(([skill,evidence])=>{const np=evidence.filter(e=>e.type==='project').length,nc=evidence.filter(e=>e.type==='certificate').length;
  return{skill,level:Math.min(5,2+(np?1:0)+(np>1||nc?1:0)),evidence}});
 const slug=o.name.toLowerCase().replace(/[^a-z]+/g,'-');
 return{id:o.id,name:o.name,title:o.title,team:o.department,availability:{freePct:o.availability_percent,freeFrom:o.availability_percent>0?'2026-12-21':'2027-02-01'},
  cv:`${o.title}, ${o.department}. ${o.years_at_company} years at Nimbus Retail. Work history: ${o.project_history.join(' ')}${o.certifications.length?' Certifications: '+o.certifications.join(', ')+'.':''}`,
  github:`https://github.com/nimbus-demo/${slug}`,linkedin:`https://www.linkedin.com/in/${slug}-demo`,skills}});
const final=[...official,...emps];
fs.writeFileSync('data/employees.json',JSON.stringify(final,null,2));
final.slice(0,8).forEach(e=>console.log(e.name,e.skills.map(k=>k.skill+':'+k.level).join(', ')));
const all=new Set(X.map(s=>s.name));emps.forEach(e=>e.skills.forEach(s=>{if(!all.has(s.skill))console.log('UNKNOWN skill',s.skill)}));
console.log(emps.length,'employees',X.length,'skills');

