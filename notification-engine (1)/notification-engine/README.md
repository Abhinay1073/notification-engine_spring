# 🔔 Notification Prioritization Engine (NPE) — Stack 2

A React-based dashboard for an AI-powered notification prioritization system built with **Java Spring Boot + Next.js** for Cyepro Solutions.

---

## 📁 Project Structure

```
notification-engine/
├── src/
│   ├── App.jsx                   # Root app — routing, state, layout
│   ├── styles/
│   │   └── colors.js             # Global color palette (JS)
│   ├── data/
│   │   └── mockData.js           # Seed data — rules, audit log, queues, metrics
│   └── components/
│       ├── UI.jsx                # Shared UI: Badge, Card, Tile, Btn, Toggle, FInput, FSel, Spin
│       ├── Login.jsx             # Authentication screen with demo credentials
│       ├── Sidebar.jsx           # Navigation sidebar
│       ├── Dashboard.jsx         # Live event feed + system health + circuit breaker
│       ├── Simulator.jsx         # Event submission + AI classification + retry log
│       ├── AuditLog.jsx          # Filterable, searchable audit table
│       ├── LaterQueue.jsx        # Deferred notifications queue
│       ├── DeadLetterQueue.jsx   # Failed events with replay support
│       ├── RulesManager.jsx      # CRUD rules + fatigue threshold sliders
│       └── Metrics.jsx           # KPI tiles, decision chart, hourly bar chart
├── public/
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js >= 18
- npm or yarn

### Install & Run

```bash
npm install
npm run dev
```

### Demo Credentials

| Role     | Email                    | Password   |
|----------|--------------------------|------------|
| Admin    | admin@cyepro.com         | Admin@123  |
| Operator | operator@cyepro.com      | Op@456     |

---

## ✨ Features

- **Live Dashboard** — Real-time event feed with auto-updating counts
- **Event Simulator** — Submit events for AI classification via Anthropic API
- **Audit Log** — Filterable, searchable immutable decision history
- **LATER Queue** — Deferred events with scheduler trigger simulation
- **Dead Letter Queue** — Failed events with manual replay
- **Rules Manager** — CRUD rules + per-user fatigue thresholds (admin only)
- **Metrics** — KPIs, decision distribution, hourly volume chart
- **Circuit Breaker** — Interactive demo: CLOSED / HALF-OPEN / OPEN states
- **Fallback Engine** — Rule-based fallback when AI is unavailable
- **Exponential Backoff** — 800ms → 1.6s → 3.2s retry with visible log

---

## 🤖 AI Integration

Uses `claude-sonnet-4-20250514` via the Anthropic API to classify events as `NOW`, `LATER`, or `NEVER`. Falls back to a rule-based engine when AI is unavailable.

---

## 🛠 Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Frontend  | React + Vite                      |
| Styling   | CSS-in-JS (inline styles)         |
| AI        | Anthropic Claude (claude-sonnet)  |
| Fonts     | IBM Plex Mono (Google Fonts)      |
| Backend*  | Java Spring Boot (reference only) |

\* Backend is simulated in this frontend-only demo.
