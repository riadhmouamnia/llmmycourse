# LLMMyCourse MVP Implementation Plan

## Overview
Build an AI Course Companion Platform that transforms online courses into personalized AI tutoring experiences using RAG (Retrieval-Augmented Generation).

## Tech Stack (Confirmed)
- **Framework**: Next.js 16 with App Router (already setup)
- **UI**: Tailwind CSS 4 + shadcn/ui (already setup)
- **Database**: Supabase PostgreSQL with pgvector
- **ORM**: Drizzle ORM
- **Auth**: Supabase Auth (already configured)
- **File Storage**: Supabase Storage
- **LLM**: Anthropic Claude + OpenAI (switchable per course)
- **Embeddings**: OpenAI text-embedding-3-small
- **Payments**: Stripe
- **Background Jobs**: Inngest

---

## Phase 1: Foundation

### 1.1 Fix Middleware & Dependencies
- [ ] Rename `proxy.ts` to `middleware.ts` for Next.js recognition
- [ ] Create `.env.example` with required env vars
- [ ] Install dependencies:
  ```bash
  # ORM
  npm install drizzle-orm postgres && npm install -D drizzle-kit

  # AI
  npm install openai @anthropic-ai/sdk ai

  # File Processing
  npm install pdf-parse mammoth

  # Payments
  npm install stripe @stripe/stripe-js

  # Utilities
  npm install zod uuid nanoid date-fns

  # shadcn components
  npx shadcn@latest add card input textarea form label dialog dropdown-menu avatar tabs toast sheet sidebar scroll-area separator badge progress skeleton tooltip
  ```

### 1.2 Database Schema (Drizzle)
Create schema files in `/lib/db/schema/`:

| File | Tables |
|------|--------|
| `users.ts` | users |
| `courses.ts` | courses, course_settings |
| `modules.ts` | modules |
| `content.ts` | content_items, content_chunks (with pgvector) |
| `students.ts` | students |
| `conversations.ts` | conversations, messages |
| `analytics.ts` | analytics_events |
| `api-keys.ts` | api_keys |
| `subscriptions.ts` | subscriptions |
| `relations.ts` | All table relations |

**Critical**: Enable pgvector extension and create HNSW index for embeddings

### 1.3 Authentication Pages
- [ ] `/app/(auth)/layout.tsx` - Auth layout
- [ ] `/app/(auth)/login/page.tsx` - Login
- [ ] `/app/(auth)/signup/page.tsx` - Signup
- [ ] `/app/auth/callback/route.ts` - OAuth callback

---

## Phase 2: Creator Dashboard

### 2.1 Dashboard Layout
- [ ] `/app/(dashboard)/layout.tsx` - Sidebar layout
- [ ] `/app/(dashboard)/page.tsx` - Dashboard home
- [ ] `/components/dashboard/sidebar.tsx` - Navigation
- [ ] `/components/dashboard/header.tsx` - Header with user nav

### 2.2 Course Management
- [ ] `/app/(dashboard)/courses/page.tsx` - Course list
- [ ] `/app/(dashboard)/courses/new/page.tsx` - Create course
- [ ] `/app/(dashboard)/courses/[courseId]/page.tsx` - Course detail
- [ ] `/app/(dashboard)/courses/[courseId]/settings/page.tsx` - Course settings
- [ ] `/app/(dashboard)/courses/[courseId]/modules/page.tsx` - Module management
- [ ] `/lib/actions/courses.ts` - Server actions for CRUD

---

## Phase 3: Content Ingestion Pipeline

### 3.1 File Upload
- [ ] `/app/api/upload/route.ts` - Upload endpoint
- [ ] `/lib/storage/supabase-storage.ts` - Storage wrapper
- [ ] `/components/upload/file-uploader.tsx` - Drag-drop uploader

### 3.2 Content Processing (PDF, DOCX, TXT, MD only - video deferred)
- [ ] `/lib/processing/pdf-processor.ts` - PDF extraction
- [ ] `/lib/processing/docx-processor.ts` - DOCX extraction
- [ ] `/lib/processing/text-processor.ts` - TXT/MD extraction
- [ ] `/lib/processing/chunker.ts` - Text chunking (1000 chars, 200 overlap)
- [ ] `/lib/processing/embeddings.ts` - Embedding generation

> **Note**: Video transcription deferred to post-MVP to reduce complexity

### 3.3 Background Jobs (Inngest)
- [ ] `/lib/inngest/client.ts` - Inngest setup
- [ ] `/lib/inngest/functions/process-content.ts` - Processing function
- [ ] `/app/api/inngest/route.ts` - Webhook handler

**Processing Flow:**
1. Upload file to Supabase Storage
2. Create content_item record (status: pending)
3. Trigger Inngest job
4. Extract text based on file type
5. Chunk text with overlap
6. Generate embeddings via OpenAI
7. Store chunks with vectors in content_chunks
8. Update status to completed

---

## Phase 4: AI Tutor Chat

### 4.1 LLM Abstraction Layer
- [ ] `/lib/ai/types.ts` - Shared types
- [ ] `/lib/ai/providers/anthropic.ts` - Claude implementation
- [ ] `/lib/ai/providers/openai.ts` - OpenAI implementation
- [ ] `/lib/ai/index.ts` - Provider factory
- [ ] `/lib/ai/embeddings.ts` - Embedding service

### 4.2 RAG Implementation
- [ ] `/lib/rag/retriever.ts` - Vector similarity search with pgvector
- [ ] `/lib/rag/prompt-builder.ts` - Context-aware prompt construction
- [ ] `/lib/rag/index.ts` - RAG orchestrator

**RAG Query Flow:**
1. Generate embedding for user question
2. Vector search for top-k relevant chunks
3. Build prompt with context + system instructions
4. Stream response from LLM
5. Include citations in response

### 4.3 Chat Interface
- [ ] `/app/api/chat/route.ts` - Streaming chat endpoint
- [ ] `/app/(dashboard)/courses/[courseId]/chat/page.tsx` - Chat playground
- [ ] `/components/chat/chat-interface.tsx` - Main component
- [ ] `/components/chat/message-list.tsx` - Messages display
- [ ] `/components/chat/citation-popup.tsx` - Source citations
- [ ] `/hooks/use-chat.ts` - Chat state hook

---

## Phase 5: Embeddable Widget

### 5.1 Widget Bundle (Separate Build)
- [ ] `/widget/src/index.tsx` - Entry point with `LLMMyCourse.init()`
- [ ] `/widget/src/Widget.tsx` - Main widget
- [ ] `/widget/src/ChatWindow.tsx` - Floating chat
- [ ] `/widget/vite.config.ts` - Build config

### 5.2 Widget API
- [ ] `/app/api/widget/init/route.ts` - Widget initialization
- [ ] `/app/api/widget/chat/route.ts` - Widget chat endpoint
- [ ] `/lib/api-keys/validate.ts` - API key validation
- [ ] Update middleware for CORS on widget endpoints

---

## Phase 6: Payments (Stripe)

- [ ] `/lib/stripe/client.ts` - Stripe setup
- [ ] `/lib/stripe/products.ts` - Pricing tiers
- [ ] `/app/api/stripe/checkout/route.ts` - Checkout session
- [ ] `/app/api/stripe/webhook/route.ts` - Webhook handler
- [ ] `/app/api/stripe/portal/route.ts` - Customer portal
- [ ] `/app/(dashboard)/billing/page.tsx` - Billing page

**Pricing Tiers:**
- Free: 1 course, 10 students, 100 msgs/month
- Starter ($29/mo): 5 courses, 100 students, 5k msgs/month
- Pro ($99/mo): Unlimited courses/students, 50k msgs/month

---

## Phase 7: Analytics & Progress

### 7.1 Analytics
- [ ] `/lib/analytics/track.ts` - Event tracking
- [ ] `/app/(dashboard)/courses/[courseId]/analytics/page.tsx` - Analytics page
- [ ] `/components/analytics/usage-chart.tsx` - Usage trends
- [ ] `/components/analytics/top-questions.tsx` - Common questions

### 7.2 Student Progress
- [ ] `/app/(dashboard)/courses/[courseId]/students/page.tsx` - Students list
- [ ] `/lib/progress/tracker.ts` - Progress tracking

---

## Phase 8: Polish

### 8.1 Marketing Pages
- [ ] `/app/(marketing)/page.tsx` - Landing page
- [ ] `/app/(marketing)/pricing/page.tsx` - Pricing page

### 8.2 Error Handling
- [ ] `/app/error.tsx` - Global error boundary
- [ ] `/app/not-found.tsx` - 404 page

### 8.3 SEO
- [ ] `/app/sitemap.ts`
- [ ] `/app/robots.ts`

---

## Final Directory Structure

```
app/
├── (auth)/           # Auth pages (login, signup)
├── (dashboard)/      # Protected dashboard
│   ├── courses/      # Course management
│   │   └── [courseId]/
│   │       ├── chat/
│   │       ├── modules/
│   │       ├── analytics/
│   │       └── students/
│   └── billing/
├── (marketing)/      # Public pages
├── api/
│   ├── chat/         # Chat streaming
│   ├── upload/       # File upload
│   ├── widget/       # Widget endpoints
│   ├── stripe/       # Payment webhooks
│   └── inngest/      # Background jobs
└── auth/callback/    # OAuth callback

lib/
├── db/schema/        # Drizzle schema
├── ai/providers/     # LLM abstraction
├── rag/              # RAG pipeline
├── processing/       # Content processors
├── storage/          # File storage
├── stripe/           # Payments
├── inngest/          # Background jobs
└── actions/          # Server actions

components/
├── ui/               # shadcn components
├── dashboard/        # Dashboard components
├── chat/             # Chat components
├── upload/           # Upload components
└── analytics/        # Analytics components

widget/               # Separate widget build
```

---

## Critical Files to Implement First

1. **`/lib/db/schema/content.ts`** - Content chunks with pgvector (foundation for RAG)
2. **`/lib/ai/index.ts`** - LLM provider abstraction
3. **`/lib/rag/retriever.ts`** - Vector similarity search
4. **`/app/api/chat/route.ts`** - Streaming chat endpoint
5. **`/lib/processing/chunker.ts`** - Text chunking for embeddings

---

## Environment Variables Required

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SERVICE_ROLE_KEY=
DATABASE_URL=

# AI
OPENAI_API_KEY=
ANTHROPIC_API_KEY=

# Stripe
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=

# Inngest
INNGEST_EVENT_KEY=
INNGEST_SIGNING_KEY=

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```
