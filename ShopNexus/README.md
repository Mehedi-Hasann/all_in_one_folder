# ShopNexus

Production-ready e-commerce platform with a decoupled **Next.js** frontend and **Express.js** API backend.

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | Next.js 15, TypeScript, Tailwind CSS |
| Backend  | Express.js, TypeScript              |
| Database | PostgreSQL + Prisma ORM             |
| Auth     | JWT (access + refresh tokens)       |
| Upload   | Multer + Cloudinary                 |
| Payments | Stripe Checkout                     |
| RBAC     | CUSTOMER, ADMIN                     |

## Project Structure

```
ShopNexus/
├── frontend/          # Next.js App Router application
├── backend/           # Express REST API
├── docs/              # Architecture documentation
├── docker-compose.yml # Local PostgreSQL
└── README.md
```

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) for the full system design, API reference, and data model.

## Prerequisites

- Node.js 20+
- Docker (for PostgreSQL)
- Stripe account (test mode)
- Cloudinary account

## Quick Start

### 1. Configure database

PostgreSQL must be running. Update `backend/.env` → `DATABASE_URL` with your credentials.

See [docs/DATABASE_SETUP.md](./docs/DATABASE_SETUP.md) if you see `P1000 Authentication failed`.

Or start Docker PostgreSQL:

```bash
docker compose up -d
```

### 2. Backend

```bash
cd backend
cp .env.example .env        # fill in secrets (JWT keys must be 32+ chars)
npm install
npx prisma migrate deploy
npm run seed
npm run dev                 # http://localhost:5000
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env.local  # NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
npm install
npm run dev                 # http://localhost:3000
```

From project root you can also run:

```bash
npm run dev:backend   # terminal 1
npm run dev:frontend  # terminal 2
```

## Default Accounts (after seed)

| Role     | Email              | Password    |
|----------|--------------------|-------------|
| Admin    | admin@shopnexus.com | Admin@123  |
| Customer | demo@shopnexus.com  | Demo@123   |

## Scripts

### Backend

| Command            | Description                |
|--------------------|----------------------------|
| `npm run dev`      | Start dev server (tsx)     |
| `npm run build`    | Compile TypeScript         |
| `npm start`        | Run production build       |
| `npm run seed`     | Seed database              |
| `npx prisma studio`| Open Prisma Studio         |

### Frontend

| Command         | Description           |
|-----------------|-----------------------|
| `npm run dev`   | Start Next.js dev     |
| `npm run build` | Production build      |
| `npm start`     | Serve production build|

## License

MIT
