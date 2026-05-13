# Nexa AI — Full-Stack Next.js App

A complete AI SaaS platform built entirely in **Next.js 15** — no Python, no venv, no separate backend.

## 🏗️ Architecture

```
nexa-ai/  (single Next.js project)
├── src/app/            → Pages (React)
├── src/app/api/        → API routes (Node.js serverless)
│   ├── auth/signup     → User registration
│   ├── auth/login      → Login + JWT
│   ├── users/me        → Current user info
│   ├── users/update-email
│   ├── users/update-password
│   ├── subscription/update
│   ├── ask             → AI chatbot via Groq
│   ├── scrape          → Web scrape + AI Q&A
│   ├── reports/generate→ Interview report via Groq
│   ├── stripe-checkout → Stripe payment
│   ├── razorpay-order  → Razorpay payment
│   └── contact         → Contact form
└── src/lib/
    ├── db.ts           → NeonDB (PostgreSQL)
    ├── auth.ts         → JWT helpers
    ├── groq.ts         → Groq LLM client
    ├── limits.ts       → Trial & rate limit logic
    └── config.ts       → API path constants
```

## ⚡ Quick Start

```bash
npm install
# Edit .env.local with your keys
npm run dev
```

Visit http://localhost:3000 — no separate server needed.

## 🔑 Environment Variables (`.env.local`)

| Variable | Source |
|---|---|
| `DATABASE_URL` | [neon.tech](https://neon.tech) → Connection string |
| `GROQ_API_KEY` | [console.groq.com/keys](https://console.groq.com/keys) |
| `JWT_SECRET` | Any long random string |
| `STRIPE_SECRET_KEY_TEST` | [dashboard.stripe.com](https://dashboard.stripe.com) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY_TEST` | Same Stripe dashboard |
| `RAZORPAY_KEY_ID` | [dashboard.razorpay.com](https://dashboard.razorpay.com/app/keys) |
| `RAZORPAY_KEY_SECRET` | Same Razorpay dashboard |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Same as `RAZORPAY_KEY_ID` |

## 🗄️ Database

Uses **NeonDB** (serverless Postgres). Tables are **auto-created** on first API call — no migrations needed.

## 🚀 Deploy to Vercel

```bash
# Push to GitHub → connect to Vercel → add env vars → deploy
```

Next.js API routes run as serverless functions automatically on Vercel.

## ✅ What Changed vs. Original

- Removed Python/FastAPI backend entirely
- Removed venv, requirements.txt, uvicorn
- Groq → `groq-sdk` (npm)
- PostgreSQL → `@neondatabase/serverless` (npm)
- JWT → `jsonwebtoken` (npm)
- Passwords → `bcryptjs` (npm)
- Web scraping → native `fetch` in Node.js
- All API calls use relative paths `/api/...`
