# Collaborative Task Board

## Stack
- **Frontend:** React, TypeScript, TanStack Router, TanStack Query, TanStack DB, Zod
- **Backend:** Express, TypeScript, Zod, Drizzle ORM, PostgreSQL

## Setup

### Option A: Run everything with Docker
```bash
docker compose up --build -d
docker compose exec server npm run db:seed
```
Then open `http://localhost:5173`.

### Option B: Run locally with Node

1. **Install dependencies:**
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```

2. **Start PostgreSQL** (using Docker or your local Postgres):
   ```bash
   docker compose up -d
   ```

3. **Configure environment variables:**
   ```bash
   cp server/.env.example server/.env
   cp client/.env.example client/.env
   ```

4. **Run Drizzle migrations & seed team members/tasks:**
   ```bash
   npm --prefix server run db:migrate
   npm --prefix server run db:seed
   ```

5. **Start backend & frontend (in separate terminals):**
   ```bash
   npm --prefix server run dev
   npm --prefix client run dev
   ```
