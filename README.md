# Synora — Where Research Lives, Breathes, and Reproduces

<div align="center">

**AI-Powered Research Assistant Platform**

Convert scientific papers into executable, verifiable, and shareable research workflows.

Built with Next.js 16 · TypeScript · Tailwind CSS · Gemini AI · ReactFlow · Zustand

</div>

---

## Features

### Multi-Agent RAG System
- **Router Agent** — Automatically routes queries to the best specialist agent
- **Summarizer Agent** — Context-aware paper summaries adapted to user expertise level
- **Fact-Checker Agent** — Citation validation with evidence chains and verdicts
- **Critic Agent** — Methodological critique with strengths/weaknesses analysis
- **Gap Finder Agent** — Research gap identification with feasibility & impact scores
- **Comparison Agent** — Side-by-side method comparison across papers
- **Literature Agent** — Research lineage tracing and related work discovery

### Workflow DAG Visualization
Interactive directed acyclic graph showing the complete research pipeline:
Upload → Extract → Chunk → Embed → Agent Query → Validate

### Citation Validation
Automated verification of paper claims with:
- SUPPORTED / PARTIALLY_SUPPORTED / UNSUPPORTED verdicts
- Evidence chain visualization
- Confidence scores with retraction alerts

### Research Gap Finder
AI-identified opportunities with:
- Feasibility badges (HIGH/MEDIUM/LOW)
- Impact scores (1-10)
- Suggested approaches and related papers

### Gemini Multi-Key Failover
Enterprise-grade API key management:
- Feature-level key allocation
- Automatic backup switching on failure
- Smart rotation when usage exceeds 80%
- Health status monitoring dashboard

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| AI | Google Gemini Pro (via REST API) |
| Animations | Framer Motion |
| DAG | ReactFlow |
| State | Zustand |
| Icons | Lucide React |

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- At least one Gemini API key ([Get one here](https://aistudio.google.com/apikey))

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd Synora2

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
```

### Configure API Keys

Edit `.env.local` and add your Gemini API keys:

```env
GEMINI_KEY_1=your_key_here
GEMINI_KEY_2=optional_second_key
GEMINI_KEY_3=optional_third_key
GEMINI_KEY_4=optional_fourth_key
```

> **Note**: The app works with a single key, but multiple keys enable the multi-key failover strategy.

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see Synora.

### Build for Production

```bash
npm run build
npm start
```

---

## Project Structure

```
src/
├── app/
│   ├── api/                    # Backend API routes
│   │   ├── chat/route.ts       # Multi-agent chat endpoint
│   │   ├── upload/route.ts     # PDF upload & processing
│   │   ├── validate/route.ts   # Citation validation
│   │   ├── gaps/route.ts       # Research gap analysis
│   │   ├── compare/route.ts    # Method comparison
│   │   ├── retraction/route.ts # CrossRef retraction check
│   │   └── keys/route.ts       # API key health status
│   ├── dashboard/              # Dashboard pages
│   │   ├── page.tsx            # Dashboard home
│   │   ├── upload/             # PDF upload with pipeline
│   │   ├── papers/             # Papers list (Zustand-connected)
│   │   ├── viewer/             # Split-screen viewer + chat
│   │   ├── workflow/           # DAG visualization (ReactFlow)
│   │   ├── citations/          # Citation validation UI
│   │   ├── gaps/               # Research gap finder
│   │   ├── compare/            # Method comparison tool
│   │   ├── settings/           # API key manager + profile
│   │   ├── layout.tsx          # Dashboard layout with sidebar
│   │   ├── loading.tsx         # Loading skeleton
│   │   └── error.tsx           # Error boundary
│   ├── login/                  # Login page
│   ├── register/               # Registration page
│   ├── page.tsx                # Landing page
│   ├── layout.tsx              # Root layout (ToastProvider)
│   ├── loading.tsx             # Root loading
│   ├── not-found.tsx           # Custom 404
│   └── global-error.tsx        # Global error boundary
├── components/
│   ├── landing/                # Landing page sections
│   │   ├── Navbar.tsx
│   │   ├── HeroSection.tsx
│   │   ├── StatsStrip.tsx
│   │   ├── FeaturesSection.tsx
│   │   ├── TestimonialsSection.tsx
│   │   ├── FAQSection.tsx
│   │   ├── CTABanner.tsx
│   │   └── Footer.tsx
│   ├── dashboard/
│   │   └── DashboardSidebar.tsx
│   └── ui/
│       └── ToastProvider.tsx   # Toast notification system
├── lib/
│   ├── gemini-key-manager.ts   # Multi-key failover engine
│   └── agent-prompts.ts       # Agent system prompts
├── stores/
│   ├── papers-store.ts        # Papers state management
│   ├── chat-store.ts          # Chat state management
│   └── workflow-store.ts      # Workflow DAG state
└── middleware.ts              # Route protection middleware
```

---

## API Reference

### POST /api/chat
Multi-agent chat with automatic routing.

```json
{
  "message": "Summarize the key contributions",
  "agent": "auto",
  "userLevel": "phd",
  "paperContext": "optional paper text"
}
```

### POST /api/upload
Upload and process a PDF paper.
- Content-Type: `multipart/form-data`
- Field: `file` (PDF, max 50MB)

### POST /api/validate
Validate a claim against paper evidence.

```json
{
  "claim": "Transformers reduce training time by 30%",
  "paperContext": "optional paper text"
}
```

### POST /api/gaps
Find research gaps in a paper.

```json
{
  "paperContext": "paper text",
  "focusArea": "optional focus area"
}
```

### POST /api/compare
Compare methods across papers.

```json
{
  "papers": ["Transformer", "BERT", "GPT-2"],
  "aspects": ["Architecture", "Dataset", "Performance"]
}
```

### POST /api/retraction
Check retraction status via CrossRef.

```json
{
  "doi": "10.1016/S0140-6736(97)11096-0"
}
```

### GET /api/keys
Get current API key health status.

---

## Design System

| Token | Value | Usage |
|-------|-------|-------|
| `purple-primary` | `#7c3aed` | Primary actions, accents |
| `purple-light` | `#a78bfa` | Text highlights, links |
| `navy` | `#0a0a1a` | Card backgrounds |
| Background | `#050510` | Page background |
| Text | `#ffffff` | Primary text |
| Muted text | `#6b7280` | Secondary text |

---

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new).

Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for details.

---

## License

MIT © Synora
