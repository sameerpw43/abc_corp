# ABC Corp — Prompts Used, AI Outputs & Corrections

## Overview

This document records the prompts used during AI-assisted development, what the AI generated, and what corrections were made to produce the final working application.

> **AI Code Generation**: Approximately **95%+** of the code was AI-generated. Corrections were minimal and primarily related to interactive CLI prompts during project scaffolding.

---

## Prompt 1 — Initial Application Requirements

### Prompt Given
```
Build a dynamic and Interactive Web application as per the below requirement:

Business Scope:
There is a company ABC Corp which has many clients. Each client is onboarded by ABC.
Each client is represented by client contacts who coordinate with ABC Corp. Clients provide
projects which are handled by account managers of ABC Corp and client contacts. A client can
have multiple projects. Projects can be on-site or off-site.

Each project involves sourcing candidates (trainees) for a specific client demand and then
training them if required. Training, if required, is provided by vendors of ABC Corp.

On site projects always requires a minimum of two trainings. Offsite projects do not have
that restrictions. There are 3 types of training, Computer skills, Business skills and
Logic skills between which clients can demand any or all. Same vendor may or may not provide
all or any one of the trainings. Sometimes, ABC pays for the training, sometimes client pays
for some trainings, sometimes trainees pay for own training. Once training is completed, the
vendors may certify the trainees officially. Then the clients take interviews of the trainees.
If they like them, they shortlist, give offer letters and then hire them.

Assessment Scope:
Build an application which can cover the above business requirement with a workflow logic
builder (GUI drag and drop based), where a process lifecycle can be defined for any new
client project.

Logic points: Every new project will have certain definitive logic points.
Is the project on-site or off-site? For a client project, is training required? If yes,
then which trainings. For each of the required trainings, who will pay. Which vendor will
be giving the required training. Is certification required?

The process workflow builder should allow to create unique flows for each client project
with option to tweak at every logic point.

The Application UI must have two roles: Client and Account Manager.
```

### AI Output
The AI produced a comprehensive **implementation plan** covering:
- **Tech stack**: React 18 + Vite frontend, Express + SQLite backend, React Flow for workflow builder, JWT for auth
- **Database schema**: 12 tables (users, clients, client_contacts, projects, vendors, trainees, project_trainees, trainings, training_enrollments, interviews, offers, workflows)
- **RBAC permission matrix**: Account Manager vs Client role access
- **API design**: 9 route files with full CRUD endpoints
- **Frontend architecture**: 11 page components + custom workflow nodes

### Corrections Made
- **None** — the plan was approved as-is and implementation proceeded.

---

## Prompt 2 — "Continue" (Resume Implementation)

### Prompt Given
```
Continue
```

### AI Output
The AI continued creating the remaining page components that were interrupted:
- `Projects.jsx` — Project CRUD with status filters
- `ProjectDetail.jsx` — Comprehensive tabbed view (Overview, Trainees, Trainings, Interviews, Offers)
- `Vendors.jsx` — Vendor card grid with CRUD
- `Trainees.jsx` — Trainee pipeline tracker with visual status progression
- `Interviews.jsx` — Global interview management with shortlist/reject
- `Offers.jsx` — Offer management with accept & hire flow
- `WorkflowBuilder.jsx` — Full React Flow drag-and-drop editor
- `CustomNodes.jsx` — 6 custom node types (Start, End, Decision, Training, Interview, Offer)

### Corrections Made
- **None** — all code was generated correctly and worked on first run.

---

## AI Code Generation Summary

### What AI Generated (95%+ of total code)

| Category | Files | Lines (approx) |
|----------|-------|----------------|
| Backend DB & Server | `db.js`, `index.js`, `seed.js` | ~280 |
| Auth Middleware | `middleware/auth.js` | ~25 |
| API Routes (9 files) | `auth.js`, `clients.js`, `projects.js`, `vendors.js`, `trainees.js`, `trainings.js`, `interviews.js`, `offers.js`, `workflows.js` | ~750 |
| CSS Design System | `index.css` | ~680 |
| React Components | `AuthContext.jsx`, `Layout.jsx`, `CustomNodes.jsx` | ~200 |
| React Pages (11 files) | Login, Dashboard, Clients, ClientDetail, Projects, ProjectDetail, Vendors, Trainees, Interviews, Offers, WorkflowBuilder | ~1,400 |
| Config | `vite.config.js`, `main.jsx` | ~20 |
| **Total** | **~27 files** | **~3,355 lines** |

### Corrections Made by Human

| Issue | What Was Wrong | Correction |
|-------|---------------|------------|
| PowerShell `mkdir` syntax | Initial `mkdir` command failed with multiple directory args on Windows PowerShell | Changed to use `New-Item -ItemType Directory -Force -Path` cmdlet |
| Vite CLI interactive prompts | `create-vite` asked interactive questions (Vite 8 beta, install now) | Answered "No" to Vite 8 beta, "Yes" to install — then stopped the auto-started dev server |
| `npm init -y` shell chaining | `cd server && npm init -y` failed due to PowerShell `&&` parsing | Re-ran as a single `npm init -y` command with proper working directory |

> **Key takeaway**: All corrections were related to **shell/CLI environment differences** (Windows PowerShell vs Unix). Zero corrections to application logic, API design, database schema, frontend components, or CSS styling.

---

## Prompting Strategy

1. **Single comprehensive prompt**: Provided the entire business scope, assessment scope, and role requirements in one detailed prompt
2. **Let AI plan first**: Allowed the AI to create a full implementation plan before coding, ensuring architecture was sound
3. **Approved plan before execution**: Reviewed the plan and approved to proceed
4. **Minimal intervention**: Only used "Continue" when the AI was interrupted mid-task
5. **Trust the output**: The AI's code worked correctly on first compilation and first browser test

---

## Verification Results

- ✅ Login/Register with JWT authentication
- ✅ Role-based dashboards (Account Manager vs Client)
- ✅ Client CRUD with contacts
- ✅ Project CRUD with on-site/off-site type
- ✅ Vendor management
- ✅ Trainee sourcing and pipeline visualization
- ✅ Training assignment with type, vendor, and payment tracking
- ✅ Interview scheduling with shortlist/reject
- ✅ Offer management with accept & hire
- ✅ Drag-and-drop workflow builder with React Flow
- ✅ Custom nodes (Start, Decision, Training, Interview, Offer, End)
- ✅ Node editor panel for configuring logic points
- ✅ On-site project validation (≥ 2 training nodes)
- ✅ Workflow save/load persistence
- ✅ Client role: view-only workflows, limited navigation
