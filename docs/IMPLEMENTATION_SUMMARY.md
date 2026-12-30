# Codezela Client Content Review & Approval Portal — Full Implementation Document

This document summarizes the complete **Full-Stack** implementation of the **Codezela Client Content Review & Approval Portal** (`frontend/` + `backend/` + **Neon PostgreSQL**), built against `docs/PROJECT_SPECIFICATION.md`.

---

## 1. Overall Project Status

| Area | Status | Summary |
| :--- | :--- | :--- |
| **Frontend (`frontend/`)** | Complete | Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4, responsive Admin & Client portals. |
| **Backend (`backend/`)** | Complete | Express + TypeScript REST API with Zod validation, Helmet, CORS, rate limiting, and JWT auth. |
| **Database (Neon PostgreSQL)** | Connected & Seeded | Prisma ORM (`@prisma/client` v6.19) with pooled (`DATABASE_URL`) and direct (`DIRECT_URL`) connections. |
| **Admin Portal Integration** | Complete | Route protection (`/admin/*`), login/logout, clients, campaigns, content versions, comments, review links, and CSV export. |
| **Client Review Portal (`/review/[token]`)** | Complete | Token-gated no-login review workspace, slide-specific comments, concurrency-safe decisions, and revocation handling. |
| **Private Media Uploads** | Complete | `multer` private disk storage (`backend/storage/`), MIME/size validation, and authorized file serving. |
| **Automated E2E & Security Tests** | Complete | `backend/tests/portal.e2e.test.ts` (`supertest` + `node:test`) — 6/6 tests passing against Neon PostgreSQL. |

---

## 2. Technologies & Installed Packages

### Frontend (`frontend/package.json`)
- **Framework**: Next.js `16.5.3` (App Router)
- **UI**: React `19.3.1`, React DOM `19.3.1`, `lucide-react` `^1.96.0`
- **Language & Styling**: TypeScript `^5`, Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`)
- **Linting**: ESLint `^10`, `eslint-config-next` `16.5.3`

### Backend (`backend/package.json`)
- **Server**: Node.js, Express `^4.21.2`, TypeScript `^5.8.2`, `tsx` `^4.19.3`
- **Database & ORM**: PostgreSQL (Neon) + Prisma `^6.19.0` (`@prisma/client`, `prisma`)
- **Security & Auth**: `bcryptjs` `^3.0.2`, `jsonwebtoken` `^9.0.2`, `helmet` `^8.1.0`, `cors` `^2.8.5`, `cookie-parser` `^1.4.7`, `express-rate-limit` `^7.5.0`
- **Validation & Uploads**: `zod` `^3.24.2`, `multer`, `dotenv` `^16.5.0`, `morgan` `^1.10.0`
- **Testing (devDependencies)**: `supertest`, `@types/supertest`

---

## 3. Frontend Architecture & UI Updates (`frontend/`)

### Folder Highlights
- `src/app/admin/` — `login`, `dashboard`, `clients`, `clients/[clientId]`, `calendar`, `content/new`, `content/[itemId]`, `feedback`, `reports`, `settings`
- `src/app/review/[token]/` — `page.tsx` (name gate / revoked state), `dashboard`, `campaign`, `item/[itemId]`, `help`, `settings`
- `src/components/shells/AdminShell.tsx` — Protects all `/admin/*` pages by verifying `authChecked` & `isAdminSignedIn` and redirecting unauthenticated users to `/admin/login`.
- `src/components/shells/ClientShell.tsx` — Loads token-scoped workspace data from `GET /api/review/:token`.
- `src/components/ui/PortalShell.tsx` — Includes a desktop sidebar collapse/expand toggle (`232px` ↔ `76px` icon-only mode) next to the logo, persisted in `localStorage`.
- `src/components/ui/CodezelaLogo.tsx` & `src/app/icon.png` — Sized logo (`sm`, `md`, `lg`) with `iconOnly` mode (`/logo-icon.png`) and custom dragon icon favicon (`src/app/icon.png`).
- `src/components/admin/ContentEditorView.tsx` — Uploads media files directly to `POST /api/admin/uploads` via `FormData` with upload progress and error display.
- `src/lib/api.ts` & `src/lib/mappers.ts` — Typed `apiRequest` helper (`credentials: "include"`) and enum/record mappers between Prisma and frontend types.
- `src/context/PortalContext.tsx` — Central state synced with `/api/admin/*` and `/api/review/*`.

### UI Refinements Completed
- **Login Page (`src/app/admin/login/page.tsx`)**: Enlarged hero typography, full-height right-side sign-in card, removed pre-filled demo credentials, and moved demo preview links (**Client Review Link** & **Revoked Link State**) to **Admin Settings**.
- **Sidebar**: Collapsible icon-only toggle positioned next to the logo, showing only the dragon icon when collapsed.

---

## 4. Backend Architecture (`backend/`)

### Folder Structure
```text
backend/
├── prisma/
│   ├── schema.prisma          # Neon PostgreSQL schema (DATABASE_URL + DIRECT_URL)
│   └── seed.ts                # Seeds Admin user & Baurs Travels Jan 2027 demo data
├── src/
│   ├── config/
│   │   ├── env.ts             # Zod-validated environment configuration
│   │   └── prisma.ts          # Singleton PrismaClient
│   ├── middleware/
│   │   ├── auth.middleware.ts # JWT verification (HTTP-only cookie or Bearer token)
│   │   ├── error.middleware.ts# Prisma, Multer, Zod & AppError handler
│   │   └── validate.middleware.ts
│   ├── modules/
│   │   ├── auth/              # Admin login, logout, /me
│   │   ├── clients/           # Client CRUD
│   │   ├── campaigns/         # Campaigns + SHA-256 private review link create/revoke
│   │   ├── content/           # Content items, immutable versions, team comments, submit for review
│   │   ├── reports/           # Dashboard KPI summary & CSV approval export
│   │   ├── review/            # Token-gated client review, slide comments, transactional decisions, asset serving
│   │   └── uploads/           # Multer private disk storage & admin asset serving
│   ├── utils/
│   │   ├── app-error.ts       # Typed HTTP error class
│   │   └── token.ts           # Cryptographic base64url token generator + SHA-256 hashing
│   ├── app.ts                 # Helmet, CORS, rate limiters, routes, 404 & error handler
│   └── server.ts              # HTTP server, EADDRINUSE handling & graceful shutdown
├── storage/                   # Private uploaded media (gitignored)
├── tests/
│   └── portal.e2e.test.ts     # Automated functional & security E2E tests
├── .env.example
└── package.json
```

### Database Schema (`backend/prisma/schema.prisma`)
- **Models**: `TeamUser`, `Client`, `Campaign`, `CampaignReviewLink`, `ContentItem`, `ContentVersion`, `ContentAsset`, `ReviewComment`, `ApprovalDecision`.
- **Enums**: `ContentStatus` (`DRAFT`, `AWAITING_REVIEW`, `CHANGES_REQUESTED`, `APPROVED`), `SocialChannel` (`INSTAGRAM`, `FACEBOOK`, `LINKEDIN`), `ContentType` (`SINGLE_IMAGE`, `CAROUSEL`, `ARTICLE_POST`, `VIDEO`), `CampaignStatus` (`DRAFT`, `ACTIVE`, `COMPLETED`), `AuthorType` (`TEAM`, `CLIENT`), `DecisionType` (`APPROVED`, `CHANGES_REQUESTED`).

---

## 5. API Endpoints

### Health
- `GET /health`

### Admin API (`/api/admin/*` — Protected by `requireAdmin`)
- **Auth**: `POST /api/admin/auth/login`, `POST /api/admin/auth/logout`, `GET /api/admin/auth/me`
- **Clients**: `GET /api/admin/clients`, `POST /api/admin/clients`, `GET /api/admin/clients/:clientId`, `PATCH /api/admin/clients/:clientId`
- **Campaigns & Links**: `GET /api/admin/campaigns`, `POST /api/admin/campaigns`, `GET /api/admin/campaigns/:campaignId`, `POST /api/admin/campaigns/:campaignId/review-links`, `POST /api/admin/campaigns/:campaignId/review-links/:linkId/revoke`
- **Content & Versions**: `GET /api/admin/content`, `POST /api/admin/content`, `GET /api/admin/content/:itemId`, `POST /api/admin/content/:itemId/versions`, `POST /api/admin/content/:itemId/submit-for-review`, `POST /api/admin/content/:itemId/comments`
- **Uploads**: `POST /api/admin/uploads` (max 10 files, 25 MB/file, JPG/PNG/WebP/GIF/MP4/WebM/MOV), `GET /api/admin/uploads/:storageKey`
- **Reports**: `GET /api/admin/reports/summary`, `GET /api/admin/reports/export.csv` (supports `?campaignId=` and `?clientId=`)

### Client Review API (`/api/review/*` — Rate-limited & SHA-256 Token-Gated)
- `GET /api/review/:token` — Validates active/non-revoked/non-expired link and returns only that campaign's data.
- `POST /api/review/:token/comments` — Saves client feedback (supports `slideOrder` for carousel slides).
- `POST /api/review/:token/items/:itemId/decision` — Transactional decision endpoint preventing stale-version (`409 STALE_VERSION`), non-reviewable (`409 INVALID_STATE`), duplicate (`409 ALREADY_DECIDED`), and commentless change requests (`400 COMMENT_REQUIRED`).
- `GET /api/review/:token/assets/:assetId` — Streams private assets only if the asset belongs to the token's campaign.

---

## 6. Running & Testing Locally

### Environment Configuration
- `backend/.env`: `PORT=4001`, `FRONTEND_URL=http://localhost:3000`, Neon `DATABASE_URL` & `DIRECT_URL`, `JWT_SECRET`.
- `frontend/.env.local`: `NEXT_PUBLIC_API_URL=http://localhost:4001`.
- **Seeded Admin User** (`backend/prisma/seed.ts`): `Sonalijayakodi2000@gmail.com` / `Admin@12345`.

### Commands
```bash
# Backend (http://localhost:4001)
cd backend
npm run dev
npm test          # Runs E2E & security test suite (6/6 passing)
npm run typecheck # TypeScript check
npm run build     # Compiles src/ to dist/

# Frontend (http://localhost:3000)
cd frontend
npm run dev
npx tsc --noEmit
```
