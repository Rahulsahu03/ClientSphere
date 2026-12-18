# ClientSphere – Implementation Plan

## Repository Audit Summary
- **Current State**: Empty workspace (`c:\Users\rahul\OneDrive\Desktop\tayana 06`).
- **Available Runtimes**: Node.js v22.23.1, npm 10.9.8, Python 3.11.9, Git 2.55.0, Docker 29.10.2.
- **Architecture**: Monorepo structure:
  - `apps/web` — Next.js App Router, TypeScript, Tailwind CSS, TanStack Query, React Hook Form, Zod
  - `apps/api` — Node.js, Express.js, TypeScript, Prisma ORM, BullMQ (Redis), JWT auth, RBAC
  - `services/intelligence` — Python 3.11, FastAPI, Pydantic, pytest, HTTPX (CSV processing, lead scoring, forecasting, sales velocity, AI/RAG & LangGraph-style agentic workflows)
  - `infra/` — Docker Compose, PostgreSQL (+ pgvector), Redis, GitHub Actions

## Phases, Modules & Verification

### Phase 0 – Repository Audit and Planning
- Inspect workspace and available runtimes.
- Create `IMPLEMENTATION_PLAN.md` and `PROJECT_PROGRESS.md`.
- **Verification**: Plan and progress files created.

### Phase 1 – Design System and Application Shell
- Initialize `apps/web` (Next.js App Router + TypeScript + Tailwind CSS).
- Define design tokens (deep navy primary `#1E3A5F`, soft off-white `#F8FAFC` background, white surfaces, slate text, subtle borders).
- Build reusable UI primitives: Button, Input, Select, Badge, Dropdown, Dialog, Table, Tabs, Card, Skeleton, EmptyState.
- Build Application Shell: collapsible Left Sidebar (with mobile drawer), Top Navigation (search, quick-create, notifications, help, profile menu), and Dashboard preview.
- **Verification**: `npm run build` and `npm run lint` in `apps/web`; responsive layout check.

### Phase 2 – Authentication and Database
- Initialize `apps/api` (Express + TypeScript + Prisma).
- Design PostgreSQL schema (`prisma/schema.prisma`): Organizations, Users, Teams, TeamMemberships, Leads, Contacts, Companies, ContactCompany (M:N), Opportunities, OpportunityTeamMembers, Pipelines, PipelineStages, Activities, Tasks, Imports, ImportRecords, DuplicateCandidates, AutomationRules, AutomationExecutions, AuditLogs, AiDocuments, AiExecutions, ApprovalRequests, IntegrationConfigs.
- Implement JWT + Refresh Token + Token Revocation, RBAC (5 roles: Sales Rep, Sales Manager, Marketing User, Support User, CRM Admin), and tenant/team isolation middleware.
- Add seed script with realistic synthetic data.
- **Verification**: Prisma schema validation, TypeScript build, auth & RBAC unit/integration tests.

### Phase 3 – Core CRM Modules
- Backend CRUD + validation + RBAC + audit logging for: Leads, Contacts, Companies, Contact-Company M:N, Opportunities + Opportunity Teams, Sales Pipeline (Kanban stage transitions), Activities, Tasks.
- Frontend pages wired to backend APIs via TanStack Query & React Hook Form + Zod.
- **Verification**: Supertest API tests (success, invalid input, unauthorized, cross-tenant, failure) + frontend build & component tests.

### Phase 4 – Imports, Deduplication, and Workflow Automation
- Multi-step CSV Import Wizard (Upload -> Preview -> Map -> Validate -> Duplicates -> Confirm -> Summary) with error report download.
- Deduplication engine (email, phone, company name, domain) & controlled merge workflow preserving relationships and audit history.
- Workflow Automation Engine (triggers, conditions, actions, delayed follow-ups, retries, execution history, loop prevention) with BullMQ/worker support.
- **Verification**: Import, dedup merge, and automation retry/loop-prevention tests.

### Phase 5 – Reporting and Python Intelligence Service
- Initialize `services/intelligence` (FastAPI, Pydantic, pytest, HTTPX).
- Implement CSV lead processing, normalization, explainable lead scoring, pipeline conversion, sales velocity, and revenue forecasting with documented formulas.
- Wire Reporting & Forecasting dashboards in `apps/web`.
- **Verification**: `pytest` suite in `services/intelligence` + frontend build.

### Phase 6 – AI and Agentic Features
- Provider-agnostic AI service (OpenAI-compatible + deterministic mock provider).
- Versioned prompts, structured I/O, token/timeout limits, correlation IDs, tenant/role-aware retrieval.
- Bounded stateful agentic workflow (explicit states, tool allowlists, argument validation, human-in-the-loop approval, idempotency, audit events).
- Contextual AI Assistant panel in `apps/web` with progressive responses, source citations, feedback, and graceful degradation when AI is disabled.
- **Verification**: AI evaluation dataset tests, prompt-injection & permission boundary tests, agent approval tests.

### Phase 7 – Integrations and Infrastructure
- Email/calendar sandbox, telephony mock/webhook, external lead-capture endpoint with consent & signature verification.
- Dockerfiles & `docker-compose.yml` (web, api, intelligence, postgres, redis, worker) with health checks and non-root execution.
- GitHub Actions CI/CD workflow (lint, typecheck, tests, security/AI quality gates).
- **Verification**: `docker compose config` validation, integration tests.

### Phase 8 – Testing and Documentation
- Complete documentation suite: `README.md`, `ARCHITECTURE.md`, `DATABASE_DESIGN.md`, `API_DOCUMENTATION.md`, `AI_ARCHITECTURE.md`, `SECURITY.md`, `TESTING.md`, `DEPLOYMENT.md`, `INCIDENT_REPORTS.md`, OpenAPI spec, Postman collection.
- **Verification**: All test suites executed and passing.

### Phase 9 – Final Verification
- Run full build, all unit/integration/e2e/Python tests, verify routes, RBAC, and Docker Compose.
- Update `PROJECT_PROGRESS.md` with final completion report.
