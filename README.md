# MediTrack AI 🏥

**Intelligent Personal Health Management Platform** — Built for the House of Edtech Fullstack Assignment (Jan 2026)

[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue)](https://typescriptlang.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green)](https://mongodb.com)
[![AI](https://img.shields.io/badge/AI-Llama%203.3%20via%20Groq-violet)](https://groq.com)

---

## 🌐 Live Demo

> **[https://meditrack-ai.vercel.app](https://meditrack-ai.vercel.app)**

---

## 👤 Author

- **Name**: Your Name
- **GitHub**: [github.com/yourusername](https://github.com/yourusername)
- **LinkedIn**: [linkedin.com/in/yourusername](https://linkedin.com/in/yourusername)

---

## ✨ Features

### Core Health Modules
- **Vital Signs Tracking** — Log blood pressure, heart rate, glucose, weight, temperature, O₂ saturation with trend charts
- **Medication Manager** — Full CRUD with dosage scheduling, refill tracking, active/inactive toggling
- **Appointment Tracker** — Manage doctor visits with status management (upcoming → completed)
- **Symptom Journal** — Log symptoms with severity slider (1-10), triggers, body part, mark as resolved

### 🤖 AI-Powered Features (Key Differentiator)
- **General Health Insights** — Llama 3.3 70B analyses 30 days of vitals, medications, and symptoms to surface personalised patterns
- **Weekly Health Digest** — Auto-generated warm narrative summary of your health week
- **Medication Review** — AI analysis of your medication regimen with scheduling tips
- **AI Health Chat** — Streaming conversational AI for symptom guidance, medication questions, and appointment prep

### Technical Highlights
- **Authentication** — NextAuth v5 with JWT sessions + Google OAuth
- **Server-Side Rendering** — Dashboard uses RSC (React Server Components) for instant data
- **Streaming AI** — Vercel AI SDK streams LLM responses in real-time
- **Compound Indexes** — MongoDB indexes optimised for time-series health queries
- **Route Protection** — Edge middleware guards all dashboard routes without client-side flicker
- **CI/CD** — GitHub Actions runs tests and auto-deploys to Vercel on merge to main

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router, RSC, Server Actions) |
| Language | TypeScript 5.7 |
| Database | MongoDB Atlas + Mongoose ODM |
| Auth | NextAuth v5 (JWT + Google OAuth) |
| AI | Vercel AI SDK + Groq (Llama 3.3 70B) |
| UI | Tailwind CSS + Radix UI primitives |
| Charts | Recharts |
| Testing | Vitest (unit) + Playwright (E2E) |
| Deployment | Vercel + GitHub Actions CI/CD |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- MongoDB Atlas account (free tier works)
- Groq API key (free at [console.groq.com](https://console.groq.com))

### Installation

```bash
git clone https://github.com/yourusername/meditrack-ai
cd meditrack-ai
npm install
```

### Environment Setup

```bash
cp .env.local.example .env.local
```

Fill in your `.env.local`:

```env
MONGODB_URI=mongodb+srv://...
NEXTAUTH_SECRET=generate-with-openssl-rand-base64-32
NEXTAUTH_URL=http://localhost:3000
GROQ_API_KEY=gsk_...
```

### Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🧪 Testing

```bash
# Unit tests
npm test

# E2E tests (requires dev server running)
npm run test:e2e
```

---

## 📁 Project Structure

```
meditrack-ai/
├── app/
│   ├── (auth)/login, register/       # Auth pages
│   ├── (dashboard)/                  # Protected app
│   │   ├── dashboard/page.tsx        # SSR dashboard
│   │   ├── vitals/page.tsx           # Vitals CRUD + charts
│   │   ├── medications/page.tsx      # Medication manager
│   │   ├── appointments/page.tsx     # Appointment tracker
│   │   ├── symptoms/page.tsx         # Symptom journal
│   │   └── insights/page.tsx        # AI insights + chat
│   └── api/
│       ├── auth/register/route.ts    # User registration
│       ├── vitals/[id]/route.ts      # Vitals CRUD
│       ├── medications/[id]/route.ts # Medications CRUD
│       ├── appointments/[id]/route.ts# Appointments CRUD
│       ├── symptoms/[id]/route.ts    # Symptoms CRUD
│       └── ai/
│           ├── insights/route.ts     # Streaming AI analysis
│           └── chat/route.ts         # AI chat endpoint
├── lib/
│   ├── db.ts                         # MongoDB connection
│   ├── models/                       # Mongoose models
│   └── utils.ts                      # Utilities + health logic
├── components/
│   ├── layout/Sidebar, TopBar        # App shell
│   └── charts/DashboardCharts        # Recharts wrappers
├── middleware.ts                     # Auth route protection
└── auth.ts                           # NextAuth configuration
```

---

## 🔒 Security

- **JWT sessions** with configurable expiry
- **bcrypt** password hashing (12 salt rounds)
- **Zod validation** on all API inputs
- **User isolation** — all DB queries include `userId` filter
- **Middleware** protects all dashboard routes server-side
- **No raw MongoDB queries** — Mongoose ODM with schema validation

---

## 🚢 Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project at [vercel.com](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Add `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` to GitHub Secrets for CI/CD

---

## 📝 License

MIT
# meditrack-ai2
