# Human Capital Exchange (Nimbus Retail) - hackathon MVP
Next.js 14 (App Router) + TypeScript + Tailwind. No auth; data lives in `/data/*.json`.

## Run
    npm install
    cp .env.local.example .env.local   # optional: add ANTHROPIC_API_KEY
    npm run dev                        # http://localhost:3000

## Data
`data/sample/` = official HackNova starter data (8 employees, 2 projects). `npm run gen` **extracts skills from their free-text
project history / certifications / self-reported lists** (taxonomy + alias matching), tags each with an evidence type, and merges them with
12 extra synthetic employees into `data/employees.json` (20 total). All fictional.

## 2-minute demo
1. **Lead** -> click "Demo: Demand forecasting dashboard" (or the Loyalty programme relaunch) (works with NO API key: seed is cached).
   Point out the ðŸ’Ž Hidden talent badges (Employee A finance analyst -> forecaster, Employee C support executive -> frontend), the evidence-coloured skill chips and "Why this match?".
2. Click **Approve assignment** on a few candidates (humans decide).
3. **Gap summary** -> "4 of 4 roles filled internally" (paste a Kubernetes/Rust brief to see an external hire), hidden talent rate, train/move/hire actions, needed-vs-available skills.
   Paste a new brief (e.g. "Kubernetes, Rust and GraphQL") on Lead to show an external-hire result.
4. **Employee** -> pick Employee A / Employee C, see evidence, paste a work summary to extract skills, add `reactjs` (normalised to React, tagged self-reported), click "I'm interested".

## Internal opportunities
From the Lead workspace, enter a title and project description, then select **Publish opportunity**. The app extracts role skills and saves the requirement in `data/state.json`. Employees can open the Employee workspace, review every role, and apply; HR sees the application count and can open the project matches.

## How it works
- `lib/core.ts` - scoring: evidence-weighted coverage (manager 1.0 / project 0.9 / cert 0.7 / self 0.4) x level ratio,
  +35% partial credit via taxonomy related-skills, x availability factor. Only skills, evidence and availability are used - no protected attributes.
- `lib/server.ts` - JSON persistence + LLM extraction (Anthropic Messages API, `ANTHROPIC_MODEL` env, default `claude-sonnet-5-5`),
  normalised to taxonomy. Fallback chain: cache -> LLM -> keyword extraction. Successful LLM results are cached in `data/extraction-cache.json`.
- Regenerate synthetic data: `npm run gen` (edit `scripts/gen.mjs`). Reset demo state: delete `data/state.json`.
- Gap rules: readiness = share of required skills held at level (related skills count half). >=90% with no gaps & free>=30% = ready; >=70% = train; >=70% but <30% free = move; otherwise hire.

