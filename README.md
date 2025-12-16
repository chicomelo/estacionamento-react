# Estacionamento – Visão Geral

## Backend
- **Stack**: Node + Express + Prisma (SQLite).
- **Auth**: JWT (middleware `ensureAuthenticated`).
- **Domínios**: veículos, vagas, alocações (`assignments`), usuários.
- **Modelo** (`prisma/schema.prisma`):
  - `User`, `Vehicle`, `ParkingSpot`, `VehicleSpot` (alocação) com `endedAt` e `feeCents`.
- **Rotas principais** (`src/routes.ts`):
  - `POST /auth/register`, `POST /auth/login`.
  - `GET/POST/PUT/DELETE /vehicles`.
  - `GET/POST/PUT /spots`.
  - `POST /assignments` (alocar), `DELETE /assignments/:id` (liberar com cálculo de tarifa), `GET /assignments` (filtros status/from/to), `GET /assignments/summary`.
- **Tarifas**: configuráveis em `.env` (`RATE_FIRST_HOUR`, `RATE_EXTRA_HALF`); liberação grava `endedAt` + `feeCents`.
- **Scripts**:
  - `npm run dev` – servidor com ts-node-dev.
  - `npm run prisma:migrate` – aplicar migrações.
  - `npm run build` – transpilar TS.

## Frontend
- **Stack**: Vite + React + TS + Tailwind v4 (shadcn UI) + Zustand (auth).
- **Tema/Layout**: `ThemeProvider`, sidebar/topbar em `components/layout`.
- **Páginas**:
  - Auth: `/login`, `/signup`.
  - Operação: `/dashboard` (cards + grid de vagas com alocar/liberar), `/vagas`, `/carros`, `/alocacoes`.
  - Relatório: `/relatorio` (filtros de período, atalhos Hoje/7d/30d, resumo e tabela de alocações concluídas).
- **HTTP**: `lib/api-client.ts` com token Bearer + helpers `tryApi*`.
- **Estado**: `store/auth.store.ts` (user/token em localStorage).
- **Env**: `.env` com `VITE_API_URL`.

## Testes (frontend)
- **Stack**: Jest + Testing Library.
- **Config**: `jest.config.ts`, `jest.setup.ts`, `tsconfig.jest.json`.
- **Cobertura**: `npm test -- --coverage`.
- **Rodar**: `npm test` (scripts em `package.json`).

## Como rodar
1) Backend
   - `cd backend`
   - `npm install`
   - `npm run prisma:migrate`
   - `npm run dev`
2) Frontend
   - `cd frontend`
   - `npm install`
   - `npm run dev` (Vite)
   - Testes: `npm test`

## Observações
- Relatório e dashboard dependem do backend com `endedAt`/`feeCents` e novas rotas de summary.
- Ajuste URLs e tarifas via `.env` em ambos os lados.
