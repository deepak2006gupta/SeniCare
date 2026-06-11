# ElderCare AI

An explainable multi-agent care decision prototype for monitoring elder health,
predicting risk, coordinating care decisions, and notifying family members.

## Project structure

- `backend/` - FastAPI API, agents, SQLite storage, WebSockets, notifications
- `frontend/` - React and TypeScript dashboard

## Run locally

### Backend

```powershell
cd backend
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

The API is available at `http://localhost:8000` and Swagger UI at
`http://localhost:8000/docs`.

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

Notifications default to `SIMULATION` mode. See `backend/.env.example` for live
Gmail SMTP settings.

> ElderCare AI is a decision-support prototype. It does not provide medical
> diagnosis or replace professional care.
