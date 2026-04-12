# Sherrifs Mountain Stables — Booking Platform

Online lesson booking, payment, and management system for Sherrifs Mountain Stables.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) + TypeScript |
| Styling | Tailwind CSS v4 + custom components |
| Database | PostgreSQL (Neon) + Prisma ORM |
| Auth | Auth.js v5 (NextAuth) — credentials |
| Payments | Stripe (Payment Intents + Webhooks) |
| Email | Resend + React Email |
| Charts | Recharts |
| Deployment | Vercel |

## Features

**Member Portal**
- Register and sign in
- Browse available lessons (group, private, jumping, dressage, hacking)
- Book lessons and pay by card online
- Pay using lesson package credits
- View and manage upcoming/past bookings
- Cancel bookings (configurable refund policy)
- Purchase lesson packages (block bookings at a discount)
- View riding profile and notification preferences

**Admin Panel**
- Revenue dashboard with monthly charts and KPIs
- View all bookings with filtering by status, date, instructor
- Manage lesson schedule (create one-off slots)
- Assign horses/ponies to lesson slots and individual riders
- Manage members, instructors, horses
- Manage lesson packages
- Payment and transaction history
- Configurable cancellation policy and school settings

**Architecture**
- API-first (`/api/v1/`) — ready for React Native mobile app
- Extensible for tack shop links and livery management module
- Booking state machine enforced server-side only
- Stripe webhook as the single source of payment truth

## Getting Started

### 1. Clone and install

```bash
git clone <repo-url>
cd EquineBooking
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
# Edit .env.local with your values (see comments in .env.example)
```

Required services:
- **Database**: [Neon](https://neon.tech) — free PostgreSQL
- **Auth secret**: `openssl rand -base64 32`
- **Stripe**: [dashboard.stripe.com](https://dashboard.stripe.com) — use test keys for dev
- **Email**: [Resend](https://resend.com) — free tier sufficient

### 3. Set up the database

```bash
npm run db:push       # push schema to your database
npm run db:generate   # generate Prisma client
npm run db:seed       # seed with demo data
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 5. Stripe webhooks (local testing)

Install the [Stripe CLI](https://stripe.com/docs/stripe-cli) and run:

```bash
stripe listen --forward-to localhost:3000/api/v1/webhooks/stripe
```

Copy the webhook secret it provides into `STRIPE_WEBHOOK_SECRET` in `.env.local`.

## Demo Credentials (after seeding)

| Role | Email | Password |
|---|---|---|
| Owner | owner@sherrifs.co.uk | Admin1234! |
| Admin | admin@sherrifs.co.uk | Admin1234! |
| Instructor | sarah@sherrifs.co.uk | Instructor1! |
| Member | member@example.com | Member1234! |

## Project Structure

```
src/
├── app/
│   ├── (public)/          # Homepage, instructors, horses
│   ├── (member)/          # Dashboard, lessons, bookings, packages
│   ├── (admin)/           # Admin panel — all management pages
│   ├── login/ register/   # Auth pages
│   └── api/v1/            # REST API (versioned for mobile app)
├── components/
│   ├── ui/                # Button, Input, Card, Badge, Select...
│   ├── layout/            # Navbar, Footer, AdminSidebar, MemberSidebar
│   ├── lessons/           # BookingFlow, LessonCard
│   └── admin/             # RevenueChart, NewSlotForm, SettingsForm
├── lib/                   # Prisma, auth, stripe, resend, utils, constants
├── server/
│   ├── actions/           # Server Actions (mutations)
│   ├── queries/           # Database queries
│   └── services/          # BookingService, PaymentService, NotificationService
└── types/                 # API types, next-auth extensions
emails/                    # React Email templates
prisma/
├── schema.prisma          # Full database schema
└── seed.ts                # Development seed data
```

## Deployment

### Vercel + Neon

1. Push to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add all environment variables from `.env.example`
4. Add Stripe webhook endpoint: `https://yourdomain.com/api/v1/webhooks/stripe`

## Roadmap

- [ ] Waitlist for fully booked lessons
- [ ] Gift vouchers
- [ ] Recurring lesson templates (RRULE)
- [ ] 24h / 2h email reminders (Vercel Cron)
- [ ] Digital waiver signing
- [ ] Instructor public profiles
- [ ] Tack shop links section
- [ ] Livery management module
- [ ] React Native mobile app
