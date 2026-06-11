# ElderCare AI

An explainable multi-agent care decision prototype for monitoring elder health,
predicting risk, coordinating care decisions, and notifying family members.
The current MVP runs entirely in the browser and stores its data in
`localStorage`, so no backend is required.

## Project structure

- `frontend/` - React JSX, local JavaScript care agents, and browser persistence
- `backend/` - preserved FastAPI prototype for a later integration phase

## Run locally

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

The frontend supports manual assessments, deterministic stable and critical
scenarios, editable elder details, explainable agent decisions, simulated
family alerts, and persistent history. Use **Reset data** to clear browser
storage.

> ElderCare AI is a decision-support prototype. It does not provide medical
> diagnosis or replace professional care.
