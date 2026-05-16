# Lumenia — Fullstack Learning Platform

React (Vite) frontend, Express.js backend, PostgreSQL, and Prisma ORM.

## Docker

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (or Docker Engine + Compose v2)
- Ports **5173**, **4000**, and **5432** available on your machine

### Quick start (development)

1. Copy environment defaults:

   ```bash
   cp .env.example .env
   ```

2. Start all services with hot reload:

   ```bash
   docker compose up --build
   ```

3. Open the app:

   | Service    | URL                          |
   |------------|------------------------------|
   | Frontend   | http://localhost:5173        |
   | Backend API| http://localhost:4000/api    |
   | Health     | http://localhost:4000/health |
   | PostgreSQL | localhost:5432               |

On first start the backend container will:

1. Wait until PostgreSQL is healthy
2. Run `prisma generate`
3. Apply migrations with `prisma migrate deploy`, or run `prisma db push` if no migrations exist yet
4. Seed the database when `SEED_DATABASE=true` (default in dev)

Default seeded admin (from `backend/prisma/seed.js`):

- Email: `admin@lumenia.local`
- Password: `admin12345`

### Development architecture

```
Browser → http://localhost:5173 (Vite)
              ↓ proxy /api
         backend:4000 (Express)
              ↓
         postgres:5432 (PostgreSQL)
```

- **Frontend → backend**: Vite proxies `/api` and `/health` to the `backend` service (`VITE_PROXY_TARGET=http://backend:4000` in Compose). The browser uses relative URLs (`/api`), so no hardcoded container hostnames in client code.
- **Backend → database**: `DATABASE_URL` uses the Docker service name `postgres` as hostname.
- **Hot reload**: source folders are bind-mounted; `nodemon` (backend) and Vite HMR (frontend) pick up changes.
- **node_modules**: stored in named volumes so host and container dependencies do not conflict.

### Useful commands

```bash
# Run in background
docker compose up -d --build

# View logs
docker compose logs -f backend

# Stop and remove containers
docker compose down

# Stop and remove containers + database volume
docker compose down -v

# Re-run migrations manually
docker compose exec backend npx prisma migrate deploy

# Open Prisma Studio against the Docker database
docker compose exec backend npx prisma studio
```

### Production

1. Set a strong `JWT_SECRET` in `.env`.
2. Set `SEED_DATABASE=false` after the first deploy (optional).
3. Create migrations locally before deploying:

   ```bash
   cd backend
   npx prisma migrate dev --name init
   ```

4. Build and start:

   ```bash
   docker compose -f docker-compose.prod.yml up --build -d
   ```

5. Open http://localhost (port 80 by default). Nginx serves the React build and proxies `/api` to the backend.

### Environment variables

| Variable         | Default (dev) | Description                                      |
|------------------|---------------|--------------------------------------------------|
| `POSTGRES_USER`  | `postgres`    | PostgreSQL username                              |
| `POSTGRES_PASSWORD` | `postgres` | PostgreSQL password                              |
| `POSTGRES_DB`    | `lumenia`     | Database name                                    |
| `JWT_SECRET`     | (see `.env.example`) | Secret for JWT signing              |
| `SEED_DATABASE`  | `true`        | Run `prisma db seed` on container start          |
| `FRONTEND_PORT`  | `5173` (dev) / `80` (prod) | Host port for frontend        |
| `BACKEND_PORT`   | `4000`        | Host port for backend (dev compose only)         |

### Running without Docker

**Backend**

```bash
cd backend
cp .env.example .env   # point DATABASE_URL to your Postgres instance
npm install
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run dev
```

**Frontend**

```bash
cd client
npm install
npm run dev
```

The Vite dev server proxies `/api` to `http://localhost:4000` by default.
