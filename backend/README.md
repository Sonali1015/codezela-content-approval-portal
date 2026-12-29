# Codezela Content Approval Portal — Backend

Production-ready **Node.js + Express + TypeScript + Prisma + PostgreSQL (Neon)** backend for the Codezela Client Content Review & Approval Portal.

## Folder Structure

```text
backend/
├── prisma/
│   ├── schema.prisma      # PostgreSQL schema (Neon pooled + direct URLs)
│   └── seed.ts            # Initial Admin user + Baurs Travels Jan 2027 demo data
├── src/
│   ├── config/            # Zod-validated env & singleton PrismaClient
│   ├── middleware/        # JWT auth, Zod validation, centralized error handling
│   ├── modules/           # Feature modules (auth, clients, campaigns, content, reports)
│   ├── utils/             # AppError & SHA-256 token utilities
│   ├── app.ts             # Express app setup (Helmet, CORS, rate limiting, routes)
│   └── server.ts          # HTTP server + graceful shutdown
├── .env.example
└── package.json
```

## Setup with Neon PostgreSQL

1. Create a free PostgreSQL database at [neon.tech](https://neon.tech).
2. Copy `.env.example` to `.env` inside `backend/`:
   ```bash
   cp .env.example .env
   ```
3. Paste your Neon **Pooled connection string** into `DATABASE_URL` and your **Direct connection string** into `DIRECT_URL`, and set a strong `JWT_SECRET`.
4. Generate Prisma Client, push/migrate the schema, and seed the Admin user:
   ```bash
   npm run prisma:generate
   npm run prisma:migrate -- --name init
   npm run prisma:seed
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```

## Admin Endpoints Implemented

- `POST /api/admin/auth/login` — Sign in with email & password (sets HTTP-only cookie + returns JWT)
- `POST /api/admin/auth/logout` — Sign out
- `GET /api/admin/auth/me` — Get current signed-in admin
- `GET /api/admin/clients`, `POST /api/admin/clients`, `GET /api/admin/clients/:clientId`, `PATCH /api/admin/clients/:clientId`
- `GET /api/admin/campaigns`, `POST /api/admin/campaigns`, `GET /api/admin/campaigns/:campaignId`
- `POST /api/admin/campaigns/:campaignId/review-links` — Generate high-entropy private review link (stores SHA-256 hash)
- `POST /api/admin/campaigns/:campaignId/review-links/:linkId/revoke` — Revoke a review link
- `GET /api/admin/content`, `POST /api/admin/content`, `GET /api/admin/content/:itemId`
- `POST /api/admin/content/:itemId/versions` — Create a new immutable version (resets status to Draft or Awaiting review)
- `POST /api/admin/content/:itemId/submit-for-review` — Submit current version for client review
- `GET /api/admin/reports/summary` — Dashboard KPI counts
- `GET /api/admin/reports/export.csv` — Download CSV approval report
