# Finance Manager - AI Assistant Guide

This file provides critical context and strict conventions for AI models (like Claude, Gemini, ChatGPT) working on the Finance Manager project.

## 🏗️ Project Architecture & State

The project is structured as a **Monorepo** using npm workspaces.

### Directory Mapping
- `src/` (Root): The React Web Application (Vite + Tailwind V4).
  - `src/Components/`: All React functional components.
  - `src/db/`: Drizzle ORM schema and client (`schema.ts`).
- `server/`: Express.js Backend API.
  - `server/index.ts`: Main entry point and routes.
- `packages/mobile/`: React Native (Expo) mobile application.
- `packages/shared/`: Shared domain logic, types, and utilities for web/mobile.
- `docs/`: Extensive project documentation.

*Note:* `packages/web` is currently empty; web frontend code is primarily in the root `src/` directory.

### 💻 Tech Stack
- **Web Frontend**: React 19, TypeScript, Vite, TailwindCSS (v4).
- **Backend API**: Express, TypeScript, tsx, Pino (logging).
- **Database**: PostgreSQL (Dockerized), Drizzle ORM.
- **Mobile**: React Native, Expo.
- **Authentication**: Clerk (`@clerk/clerk-react`, `@clerk/backend`).
- **Testing**: Jest, React Testing Library.

## 💾 Database Schema (Critical Rules)

The database consists of three main entities: `accounts`, `transactions`, and `categories`.
- **Amounts are ALWAYS stored in cents** (Integer). e.g., $50.50 is stored as 5050. Do not use floats.
- **Amounts are ALWAYS positive** in the DB. The `type` column ('income' vs 'expense') determines the flow.
- Balance is denormalized and stored directly on the `accounts` table in `accounts.balance`.
- Soft deletes are not currently implemented. `ON DELETE CASCADE` is used for account -> transactions.

## 🧩 Frontend Architecture & Components

- **State Management**: We do not use external state libraries (no Redux, no Zustand). We use React's built-in `useState`, `useEffect`, and `useMemo`. Data fetching is done via standard `fetch()` API calls inside `useEffect`.
- **Component Styling**: We use **Tailwind CSS v4**. Dark mode is implemented via the `.dark` class on the root element. Ensure components use both light and dark classes (e.g., `bg-white dark:bg-gray-800`).
- **Component Tree Overview**:
  - `App.tsx` manages routing (client-side, no React Router) and Theme state.
  - Core views: `Dashboard.tsx`, `AccountList.tsx`, `TransactionsList.tsx`.

## 🚀 Running the Project

- **Full Dev Stack (Web + Backend)**: `npm run dev:all` 
- **Backend Only**: `npm run server` (runs on port 3001)
- **Web Only**: `npm run dev` (runs on port 5173)
- **Mobile**: `cd packages/mobile && npm start`
- **Database via Docker**: `docker compose up -d`
- **DB Migrations**: `npm run db:push`
- **DB Seeding**: `npm run db:seed`

## 🛠️ Code Conventions & AI Guidelines

1. **TypeScript First**: Ensure explicit typing. Never use `any`. Interfaces in `PascalCase`, variables/functions in `camelCase`.
2. **Domain-Driven Design (DDD)**: Business logic belongs in `packages/shared/` when possible, so both the React web app and Expo mobile app can reuse it.
3. **Database Changes**: Modifying schemas in `src/db/schema.ts` requires running Drizzle migrations (`npm run db:push`). **Never manipulate DB structures directly via raw SQL without updating ORM schemas.**
4. **Tailwind v4 Specifics**: Be aware that Tailwind v4 configuration differs from v3 (e.g., CSS-driven configuration in `index.css`).
5. **Imports**: Prefer absolute or clear relative paths. If using shared logic, import from `@finance-manager/shared`.

## 🧪 Testing
- Write tests using Jest and React Testing Library. 
- Unit tests go next to the file being tested (e.g., `Component.test.tsx`) or in `src/Test/`.
- Command: `npm run test` or `npm run test:watch`.
