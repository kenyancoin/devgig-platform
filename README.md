# DevGig — Full-Stack Coding Gig & Engineering Portfolio Platform

Built with Next.js 16 (App Router + TypeScript), Tailwind CSS v4 (Turbopack), Prisma ORM v6 (SQLite), and Vitest.

## Key Features
- Coder Directory (/): Search by skill, project, or name; filter by Available for Hire, Open to Offers, Booked, max hourly rate, and Verified Only; sort by rate, experience, or rating.
- Coder Portfolios (/coders/[username]): Skill proficiency bars with peer endorsements, weekly bookable calendar slots, career experience timeline, project case studies (/coders/[username]/projects/[projectId]), client reviews, shortlisting, and direct hire inquiry forms.
- Coder Studio (/dashboard & /onboarding): 4-step onboarding wizard, 1-click hire availability toggle, 1-click GitHub public repo importer, profile view & earnings analytics, and inquiry/proposal management.
- Gig Job Board (/gigs, /gigs/new, /gigs/[id]): Clients post fixed/hourly contracts; coders submit proposals; clients shortlist/accept proposals.
- Messaging & Milestone Contracts (/messages, /contracts, /contracts/[id]/invoice): Real-time polling chat rooms, scoped milestone contracts with progress tracking, escrow disputes, and printable PDF invoices.
- Team Workspaces, API Keys, Webhooks & Admin (/teams, /settings/api, /settings/webhooks, /admin): Multi-recruiter organizations, Bearer API (GET /api/v1/coders), HMAC-SHA256 signed webhooks, notification center (/notifications), and admin verification + dispute resolution + audit logs.

## Demo Accounts (Password: password123)
- Coder: amina@devgig.io
- Client: client@acme.io
- Admin: admin@devgig.io

## Commands
    npx prisma db push
    npx tsx prisma/seed.ts
    npx vitest run
    npm run build
    npm run dev