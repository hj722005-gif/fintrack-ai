# FinTrack — AI-Powered Personal Finance Platform

A full-stack intelligent finance tracker that helps users manage transactions, set budgets, track savings goals, and receive AI-driven financial insights. Built with the MERN stack and OpenAI integration.

## What it does

FinTrack gives you a complete picture of your money. You log income and expenses, set monthly budgets with per-category limits, create savings goals with deadlines, and get personalized financial advice powered by GPT-4o-mini. If the AI service is unavailable, a local heuristic engine takes over seamlessly — so the app never breaks.

## Architecture

```
client/                     server/
├── React 18 + Vite         ├── Express.js
├── Redux Toolkit           ├── MongoDB + Mongoose
├── React Router v6         ├── JWT Authentication
├── Recharts                ├── OpenAI GPT-4o-mini
├── Tailwind CSS            ├── PDFKit (report gen)
└── Axios + Interceptors    └── Helmet + Rate Limiting
```

**Key design decisions:**

- **Fault-tolerant AI layer**: The `aiService.js` always runs a local math engine first (`financeAnalyzer.js`), then attempts OpenAI. If the API call fails (rate limit, timeout, missing key), it falls back to heuristic insights with zero downtime.
- **Redux over Context**: Chose Redux Toolkit for state management because the app has 4 interconnected data domains (auth, transactions, budgets, insights) that share cross-cutting concerns.
- **Compound MongoDB indexes**: Transaction queries use composite indexes on `(userId, transactionDate)`, `(userId, type)`, and `(userId, category)` for sub-millisecond dashboard loads.
- **Security first**: Helmet headers, CORS whitelist, 300 req/15min rate limiting, bcrypt password hashing with salt rounds, and JWT tokens with configurable expiry.

## Features

- **Transaction Ledger** — Full CRUD with search, filter (type/category), sort, and pagination
- **Budget Management** — Set overall monthly budget + per-category spending limits with overage alerts
- **Savings Goals** — Create goals with target amounts and deadlines, track progress with visual indicators
- **AI Insights** — GPT-4o-mini analyzes spending patterns, budget adherence, and goal progress; generates actionable recommendations
- **Expense Prediction** — Forecasts next month's spending based on historical trends with confidence scoring
- **PDF Reports** — Download monthly financial summaries as formatted PDF documents
- **Weekly Email Reports** — Automated weekly financial digest via Gmail API (node-cron scheduler)
- **Dashboard** — Real-time summary cards, income vs expense bar charts, category breakdown pie charts, monthly trend visualization

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite, Redux Toolkit, React Router v6, Recharts, Tailwind CSS |
| Backend | Node.js, Express.js, Mongoose ODM |
| Database | MongoDB |
| AI | OpenAI GPT-4o-mini + local fallback engine |
| Auth | JWT + bcrypt |
| Reports | PDFKit, Gmail API |
| Security | Helmet, CORS, express-rate-limit |
| Testing | Jest, Supertest, Vitest, React Testing Library |

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- OpenAI API key (optional — app works without it via fallback engine)

### Setup

```bash
# Clone
git clone https://github.com/hj722005-gif/fintrack-ai.git
cd fintrack-ai

# Server
cd server
npm install
cp .env.example .env
# Fill in your MongoDB URI, JWT secret, and optionally OpenAI key
npm run dev

# Client (new terminal)
cd client
npm install
npm run dev
```

The client runs on `http://localhost:5173` and proxies API requests to `http://localhost:5000`.

### Environment Variables

```env
# Server (.env)
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ai-finance-tracker
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=7d
OPENAI_API_KEY=           # Optional
OPENAI_MODEL=gpt-4o-mini
FRONTEND_URL=http://localhost:5173
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login and receive JWT |
| GET | `/api/auth/me` | Get current user profile |
| GET/POST/PUT/DELETE | `/api/transactions` | Transaction CRUD |
| GET/POST/PUT | `/api/budget` | Budget management |
| POST | `/api/ai/insights` | Generate AI financial insights |
| POST | `/api/ai/predict` | Predict next month spending |
| GET | `/api/dashboard/summary` | Dashboard aggregated data |
| GET | `/api/reports/monthly` | Monthly report (JSON or PDF) |

## Project Structure

```
fintrack-ai/
├── server/
│   ├── controllers/      # Request handlers
│   ├── middleware/        # JWT auth middleware
│   ├── models/            # Mongoose schemas (User, Transaction, Budget)
│   ├── routes/            # Express route definitions
│   ├── services/          # AI service + finance analyzer engine
│   ├── app.js             # Express app config
│   └── server.js          # Entry point
└── client/
    └── src/
        ├── components/    # Reusable UI components
        ├── pages/         # Route-level page components
        ├── redux/         # Redux store + slices
        ├── services/      # Axios API service layer
        └── utils/         # Formatting helpers
```

## License

MIT
