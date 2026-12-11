# OpsPilot – Autonomous IT Problem Resolution Agent
Hackathon prototype: React + TypeScript + Vite.
```
npm install
npm run dev      # http://localhost:5173
npm run build
```
## Demo script (3 min)
1. Overview: KPIs, weekly analytics, categories.
2. Submit an Issue → "Fill example" → Diagnose. Watch the 6-step workflow.
3. Autonomous Resolution → "Run all safe steps" (cache step fails once, use Retry) → request approval on the sensitive step.
4. Approval Center → Approve. Run the approved step. The issue is marked resolved (simulated).
5. Try a password-reset issue: the agent escalates and a ticket is created automatically. Check Tickets and Agent Activity Logs.
## Honest by design
- Diagnosis comes from `MockAgent` (keyword rules). It is labelled "NOT an AI model" in the UI.
- Actions run in a simulator and are labelled "simulated". Nothing touches a real device.
- Records you create show a green "New" badge; seeded sample records have none. Reset is in Settings.
## Plugging in a Python agent
Set `VITE_AGENT_URL` (see `.env.example`). The UI then calls `POST {url}/diagnose` with `{issueId,name,dept,title,desc,device,os}` and expects the `Diagnosis` JSON from `src/types.ts`.
Only `src/agent/agentClient.ts` changes. A real action executor would be added next to it (e.g. `POST /execute`) behind the same approval flow.
## Structure
`src/agent` agent client · `src/store` state + localStorage · `src/data` seed + KB · `src/pages` screens · `src/components` shared UI
## Limits
No login or shared database yet: every visitor starts from the same seeded sample data; new records stay in that browser's localStorage.
