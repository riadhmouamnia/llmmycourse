# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**llmmycourse.com** is a B2B SaaS platform that transforms online courses into personalized AI tutoring experiences. Course creators upload their materials (PDF, DOCX, TXT, MD), which are processed into embeddings for RAG-based AI tutoring via an embeddable widget.

## Development Commands

```bash
npm run dev       # Start development server
npm run build     # Production build
npm run lint      # Run ESLint
npm run start     # Start production server

# Database
npx drizzle-kit generate   # Generate migrations from schema
npx drizzle-kit push       # Push schema changes to database
npx drizzle-kit studio     # Open Drizzle Studio
```

## Architecture

### Tech Stack
- **Framework**: Next.js 16 (App Router)
- **Database**: Supabase PostgreSQL with pgvector for vector similarity search
- **ORM**: Drizzle ORM
- **Auth**: Supabase Auth
- **LLM**: Anthropic Claude + OpenAI (switchable per course)
- **Embeddings**: OpenAI text-embedding-3-small (1536 dimensions)
- **Payments**: Stripe
- **UI**: Tailwind CSS 4 + shadcn/ui

### Key Directories

```
app/
├── (auth)/              # Login/signup pages
├── (dashboard)/         # Protected dashboard (courses, chat, modules)
├── api/                 # API routes (chat, upload, process)
└── auth/callback/       # OAuth callback

lib/
├── db/schema/           # Drizzle schema (users, courses, modules, content, etc.)
├── ai/                  # LLM abstraction layer with provider pattern
│   └── providers/       # anthropic.ts, openai.ts implementations
├── rag/                 # RAG pipeline (retriever, prompt-builder)
├── processing/          # Content processors (pdf, docx, txt, chunker)
├── storage/             # Supabase Storage wrapper
├── actions/             # Server actions for courses, modules, content
└── supabase/            # Supabase client (server.ts, client.ts, middleware.ts)

components/
├── ui/                  # shadcn components
├── chat/                # Chat interface components
├── dashboard/           # Sidebar, header, modules list
└── upload/              # File uploader
```

### RAG Pipeline Flow

1. **Content Ingestion** (`lib/processing/index.ts`):
   - Upload file → Extract text (pdf-processor, docx-processor, text-processor)
   - Chunk text (1000 chars, 200 overlap) via `chunker.ts`
   - Generate embeddings via OpenAI → Store in `content_chunks` table with pgvector

2. **Query Flow** (`lib/rag/index.ts`):
   - Generate embedding for user question
   - Vector similarity search via `match_content_chunks` Supabase RPC function
   - Build context-aware prompt with retrieved chunks
   - Stream response from LLM with citations

### Database Schema

Core tables in `lib/db/schema/`:
- `users` - Course creators (linked to Supabase Auth)
- `courses`, `course_settings` - Course configuration including AI provider/model
- `modules` - Course organization
- `content_items` - Uploaded files with processing status
- `content_chunks` - RAG chunks with pgvector embeddings (HNSW index)
- `conversations`, `messages` - Chat history with citations
- `students` - Per-course student tracking

### Supabase Integration

- **Server client** (`lib/supabase/server.ts`): Use `await createClient()` for server components/actions
- **Browser client** (`lib/supabase/client.ts`): Use `createClient()` for client components
- **Middleware** (`lib/supabase/middleware.ts`): Handles auth session refresh

### LLM Provider Pattern

`lib/ai/index.ts` exports `getLLMClient(provider)` which returns cached clients:
- Providers implement `LLMClient` interface with `chat()` and `streamChat()` methods
- Per-course AI settings in `course_settings` table (ai_provider, ai_model, temperature)

## Environment Variables

Required in `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
DATABASE_URL
OPENAI_API_KEY
ANTHROPIC_API_KEY
STRIPE_SECRET_KEY
STRIPE_WEBHOOK_SECRET
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
NEXT_PUBLIC_APP_URL
```

## Important Patterns

### Server Actions
Located in `lib/actions/` - Use `"use server"` directive for form submissions and mutations.

### Chat API
`app/api/chat/route.ts` uses Server-Sent Events (SSE) for streaming responses. Returns `text/event-stream` with JSON data events.

### Vector Search
The `match_content_chunks` RPC function (defined in `lib/rag/retriever.ts`) performs cosine similarity search on the `content_chunks` table using pgvector's `<=>` operator.

### Content Processing Status
`content_items.processing_status`: pending → processing → completed/failed
