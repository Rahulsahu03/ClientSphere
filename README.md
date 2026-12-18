# ClientSphere — Enterprise CRM, Sales Pipeline & Workflow Automation Platform

## Architecture
- `apps/web`: Next.js 15 App Router, TypeScript, Tailwind CSS v4, TanStack Query
- `apps/api`: Node.js, Express.js, TypeScript, Prisma ORM (PostgreSQL), BullMQ (Redis), JWT + Refresh Token Revocation, RBAC
- `services/intelligence`: Python 3.11, FastAPI, Pydantic, pytest, HTTPX (Lead Scoring, Sales Velocity, Revenue Forecasting, AI Assistant)
- `docker-compose.yml`: PostgreSQL, Redis, Intelligence Service, API

## Quick Start
1. **Frontend (`apps/web`)**:
   ```bash
   cd apps/web
   npm install
   npm run dev
   ```
2. **Backend (`apps/api`)**:
   ```bash
   cd apps/api
   npm install
   npx prisma generate
   npm run dev
   ```
3. **Python Intelligence (`services/intelligence`)**:
   ```bash
   cd services/intelligence
   pip install -r requirements.txt
   uvicorn app.main:app --reload --port 8000
   ```
