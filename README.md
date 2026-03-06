# ABC Corp – Workforce Platform

A full-stack web application for managing client onboarding, projects, trainee sourcing, training, interviews, and hiring — with a **drag-and-drop workflow builder** and **role-based access control**.

## Tech Stack

- **Frontend**: React 18, Vite, React Flow, React Router
- **Backend**: Node.js, Express, SQLite (better-sqlite3)
- **Auth**: JWT with RBAC (Account Manager / Client)

## Quick Start

```bash
# 1. Install & seed backend
cd server
npm install
node seed.js
node index.js          # → http://localhost:3001

# 2. Install & start frontend
cd client
npm install
npm run dev            # → http://localhost:5173
```

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Account Manager | john@abccorp.com | password123 |
| Account Manager | sarah@abccorp.com | password123 |
| Client | mike@techstart.com | password123 |
| Client | lisa@globalfin.com | password123 |

## Features

- **Client Management**: Onboard clients with contacts, industry, status
- **Project Management**: On-site / off-site projects per client
- **Vendor Management**: Training vendor directory
- **Trainee Pipeline**: Source → Train → Certify → Interview → Offer → Hire
- **Training Types**: Computer Skills, Business Skills, Logic Skills
- **Payment Tracking**: ABC Corp / Client / Trainee pays
- **Interview & Hiring**: Schedule, shortlist, offer, hire
- **Workflow Builder**: Drag-and-drop React Flow canvas with custom nodes
- **RBAC**: Account Manager (full) / Client (view-only) roles

## Project Structure

```
abc-corp/
├── server/
│   ├── db.js                 # SQLite schema
│   ├── index.js              # Express server
│   ├── seed.js               # Demo data
│   ├── middleware/auth.js     # JWT + RBAC
│   └── routes/               # 9 API route files
├── client/
│   ├── src/
│   │   ├── context/          # Auth context
│   │   ├── components/       # Layout, workflow nodes
│   │   └── pages/            # 11 page components
│   └── vite.config.js
├── PROMPTS_AND_AI_OUTPUT.md   # AI assessment documentation
└── README.md
```

## AI Code Generation

~95%+ of the code was AI-generated. See [PROMPTS_AND_AI_OUTPUT.md](./PROMPTS_AND_AI_OUTPUT.md) for full details.
