# Gym Management API (Scaffold)

This repository contains a scaffold for a Subscription-Based Gym Management API built with NestJS and TypeORM.

Key decisions in this scaffold:
- TypeORM for the ORM
- PostgreSQL as the database (docker-compose provided)
- Multi-tenancy support via `x-tenant-id` request header (middleware attaches tenantId to request)
- Basic modules scaffolded: `tenants`, `users`, `auth`, `scheduling`

Getting started

1. Copy `.env.example` to `.env` and update values if needed.
2. Run database and app locally with Docker:

   docker-compose up --build

3. In dev, run:

   npm install
   npm run start:dev

Notes
- `synchronize: true` is enabled for local development; switch to migrations for production.
- Billing (Stripe) is deferred for later; we focus on tenanting, RBAC, and scheduling.

What's next
- Implement tenant-scoped repos and middleware enforcement
- Implement JWT auth and RBAC guards
- Build scheduling queries and constraints to prevent double-booking
