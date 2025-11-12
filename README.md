# Biometric Attendance Hub

Highly designed biometric attendance orchestration portal built with Next.js 14, Prisma, and Tailwind CSS. Manage ZKTeco devices, synchronize employees, and ingest realtime attendance data with automated fleet-wide sync cycles.

## ✨ Highlights
- Register, edit, and retire biometric devices with realtime status monitoring and manual override syncs.
- Five-minute auto-sync loop (plus manual trigger) that pushes employee profiles (name, ID, email, photo, PIN/RFID) to every registered device.
- Attendance collection pipeline with simulated ZKTeco payloads, rich timeline visualisation, and sync audit logging.
- Postgres schema managed through Prisma with idempotent SQL migration (creates enum types, tables, triggers).
- Modern glassmorphism UI, dark/light mode, SWR-driven realtime updates, and cron-friendly sync endpoint.

## 🧱 Tech Stack
- [Next.js 14 (App Router, TypeScript)](https://nextjs.org)
- [Prisma ORM](https://prisma.io)
- [Tailwind CSS](https://tailwindcss.com)
- [SWR](https://swr.vercel.app)
- [Zod](https://zod.dev)

## ⚙️ Environment
Configure a `.env` file (see `.env.example`) with your database credentials:

```env
DATABASE_PROVIDER=postgresql
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/biometric_attendance
NEXT_PUBLIC_APP_URL=http://localhost:3000
SYNC_INTERVAL_MINUTES=5
```

## 🚀 Commands
```bash
npm install                 # Install dependencies
npm run prisma:migrate      # Apply Prisma SQL migration
npm run seed                # Seed demo devices & employees (optional)
npm run dev                 # Start Next.js in development
npm run build && npm start  # Production build & start
```

## 🗄️ Database Migration
Initial migration lives at `prisma/migrations/0001_init/migration.sql`. It:
- Creates enum types for device/attendance/sync states (idempotent `IF NOT EXISTS`).
- Creates biometric, employee, registration, attendance, and sync log tables.
- Adds triggers to maintain `updatedAt` timestamps automatically.

## 🔄 Sync Automation
- `app/api/sync/route.ts` – manual orchestration endpoint (`scope`: `all`, `employees`, `attendance`, `device`, `auto`).
- `app/api/cron/sync/route.ts` – edge function compatible with Vercel Cron for 5-minute auto sync.
- Frontend SWR loop pings the auto sync scope every minute for realtime status.

## 📦 Deployment
```bash
npm run build
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-93440913
```

## ✅ Testing Checklist
- [ ] Run `npm run prisma:migrate`
- [ ] Run `npm run seed`
- [ ] Launch `npm run dev` and verify device + employee CRUD
- [ ] Trigger manual sync and observe sync log stream
- [ ] Inspect `/api/cron/sync` for JSON response

Feel free to extend the platform with real ZKTeco integrations or additional analytics modules.
