# Database Setup (Windows / PostgreSQL)

## Error: `P1000 Authentication failed`

Your `DATABASE_URL` in `backend/.env` must match your local PostgreSQL credentials.

### Option A — Use your `postgres` superuser

1. Open **pgAdmin** or **psql** and note your `postgres` user password.
2. Create the database:

```sql
CREATE DATABASE shopnexus;
```

3. Update `backend/.env`:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/shopnexus?schema=public"
```

### Option B — Create dedicated `shopnexus` user (matches docker-compose)

Run in pgAdmin or psql as superuser:

```sql
CREATE USER shopnexus WITH PASSWORD 'shopnexus';
CREATE DATABASE shopnexus OWNER shopnexus;
GRANT ALL PRIVILEGES ON DATABASE shopnexus TO shopnexus;
```

Keep the default `DATABASE_URL` in `.env`:

```env
DATABASE_URL="postgresql://shopnexus:shopnexus@localhost:5432/shopnexus?schema=public"
```

### Apply schema & seed

```bash
cd backend
npx prisma migrate deploy
npm run seed
npm run dev
```

### Option C — Docker (if installed)

```bash
docker compose up -d
cd backend
npx prisma migrate deploy
npm run seed
```
