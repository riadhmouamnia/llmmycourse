# Product Requirements Document (PRD)

## llmmycourse.com - AI Course Companion Platform

**Version:** 1.0
**Date:** December 2024
**Status:** Draft

---

## 1. Executive Summary

**llmmycourse.com** is a B2B SaaS platform that transforms online courses into personalized AI tutoring experiences. By allowing course creators to upload their materials, the platform generates a custom AI learning companion trained specifically on their content—enabling 24/7 student support, personalized learning paths, and dramatically improved course completion rates.

### Vision

Become the invisible AI infrastructure layer behind online education, positioning as the default AI companion for course platforms worldwide.

### Key Value Proposition

- Increase course completion rates from ~15% to ~60%
- Provide 24/7 personalized tutoring using the creator's actual content
- Generate actionable insights for course improvement

---

## 2. Problem Statement

### The Core Problem

Online courses suffer from extremely low completion rates (5-15%). Students don't fail because content is bad—they get **stuck**, **bored**, or **busy**. One instructor teaching one way to hundreds of students is fundamentally broken.

### Pain Points

| Stakeholder     | Pain Point                                                          |
| --------------- | ------------------------------------------------------------------- |
| Students        | Get stuck without immediate help, especially outside business hours |
| Students        | One-size-fits-all delivery doesn't match learning styles            |
| Course Creators | Low completion rates damage testimonials and referrals              |
| Course Creators | Can't scale personalized support                                    |
| Platforms (LMS) | No differentiation in an increasingly competitive market            |

---

## 3. Target Users

### Primary Users

#### 1. Course Creators (B2B Customer)

- Independent educators and content creators
- Small to mid-sized course businesses
- Subject matter experts selling courses on platforms like Teachable, Thinkific, Kajabi

#### 2. Students (End Users)

- Online learners enrolled in courses
- Self-paced learners needing on-demand support
- Non-native English speakers requiring adaptive explanations

### Secondary Users

#### 3. LMS Platforms / Educational Institutions

- White-label integration partners
- Corporate training departments
- Universities with online programs

---

## 4. Core Features & Requirements

### 4.1 MVP Features (Phase 1)

#### F1: Course Content Ingestion

**Priority:** P0 (Critical)

| Requirement | Description                                                          |
| ----------- | -------------------------------------------------------------------- |
| F1.1        | Support upload of video files (mp4, webm) with transcript extraction |
| F1.2        | Support upload of text documents (PDF, DOCX, TXT, MD)                |
| F1.3        | Support upload of slide decks (PPTX, PDF)                            |
| F1.4        | Support direct text/markdown content input                           |
| F1.5        | Automatic content chunking and embedding generation                  |
| F1.6        | Course structure/curriculum mapping                                  |

#### F2: AI Tutor Chat Interface

**Priority:** P0 (Critical)

| Requirement | Description                                                    |
| ----------- | -------------------------------------------------------------- |
| F2.1        | Real-time chat interface for student questions                 |
| F2.2        | Context-aware responses based on course content only           |
| F2.3        | Citation of source material in responses                       |
| F2.4        | Conversation history persistence                               |
| F2.5        | Multiple explanation styles (simple, technical, analogy-based) |
| F2.6        | Support for follow-up questions and clarifications             |

#### F3: Creator Dashboard

**Priority:** P0 (Critical)

| Requirement | Description                                            |
| ----------- | ------------------------------------------------------ |
| F3.1        | Course management (create, edit, delete courses)       |
| F3.2        | Content upload and organization interface              |
| F3.3        | Basic analytics (total chats, common questions, usage) |
| F3.4        | API key management for integrations                    |
| F3.5        | Subscription and billing management                    |

#### F4: Student Progress Tracking

**Priority:** P1 (High)

| Requirement | Description                                          |
| ----------- | ---------------------------------------------------- |
| F4.1        | Track student progress through course modules        |
| F4.2        | Identify struggle points based on repeated questions |
| F4.3        | Basic completion metrics per student                 |

#### F5: Embeddable Widget

**Priority:** P1 (High)

| Requirement | Description                                          |
| ----------- | ---------------------------------------------------- |
| F5.1        | JavaScript widget for embedding on any website       |
| F5.2        | Customizable appearance (colors, position, branding) |
| F5.3        | Responsive design for mobile and desktop             |
| F5.4        | Authentication via URL parameters or cookies         |

---

### 4.2 Phase 2 Features (Post-MVP)

#### F6: Advanced Analytics Dashboard

| Requirement | Description                                                 |
| ----------- | ----------------------------------------------------------- |
| F6.1        | Detailed engagement metrics and trends                      |
| F6.2        | Drop-off point identification                               |
| F6.3        | Content gap analysis (what students ask that isn't covered) |
| F6.4        | Exportable reports                                          |

#### F7: Proactive Engagement System

| Requirement | Description                                  |
| ----------- | -------------------------------------------- |
| F7.1        | Automated nudges for inactive students       |
| F7.2        | Personalized learning path suggestions       |
| F7.3        | Progress milestone celebrations              |
| F7.4        | Struggle detection and intervention triggers |

#### F8: LMS Integrations

| Requirement | Description                     |
| ----------- | ------------------------------- |
| F8.1        | Native Teachable integration    |
| F8.2        | Native Thinkific integration    |
| F8.3        | Moodle plugin                   |
| F8.4        | Generic LTI integration support |

#### F9: Multi-language Support

| Requirement | Description                                  |
| ----------- | -------------------------------------------- |
| F9.1        | UI localization                              |
| F9.2        | AI responses in student's preferred language |
| F9.3        | Content translation assistance               |

#### F10: White-Label Solution

| Requirement | Description                     |
| ----------- | ------------------------------- |
| F10.1       | Complete branding customization |
| F10.2       | Custom domain support           |
| F10.3       | API for platform integration    |
| F10.4       | Multi-tenant architecture       |

---

## 5. Technical Architecture

### 5.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                              │
├─────────────────┬─────────────────┬─────────────────────────────┤
│  Creator        │  Student        │  Embeddable                 │
│  Dashboard      │  Chat UI        │  Widget                     │
│  (Next.js)      │  (Next.js)      │  (Vanilla JS/React)         │
└────────┬────────┴────────┬────────┴──────────────┬──────────────┘
         │                 │                       │
         └─────────────────┼───────────────────────┘
                           │
┌──────────────────────────┴──────────────────────────────────────┐
│                        API LAYER                                 │
├─────────────────────────────────────────────────────────────────┤
│                    Next.js API Routes / tRPC                     │
│                         (TypeScript)                             │
└────────┬────────────────┬────────────────┬──────────────────────┘
         │                │                │
┌────────┴────────┐ ┌─────┴─────┐ ┌────────┴────────┐
│  Auth Service   │ │  AI/RAG   │ │  Analytics      │
│  (Clerk/Auth.js)│ │  Service  │ │  Service        │
└─────────────────┘ └─────┬─────┘ └─────────────────┘
                          │
┌─────────────────────────┴───────────────────────────────────────┐
│                     AI/ML LAYER                                  │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  │
│  │ Embedding Gen   │  │ Vector Store    │  │ LLM Provider    │  │
│  │ (OpenAI/Local)  │  │ (Pinecone/      │  │ (Claude/GPT-4)  │  │
│  │                 │  │  Qdrant/PGvec)  │  │                 │  │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                           │
┌──────────────────────────┴──────────────────────────────────────┐
│                      DATA LAYER                                  │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  │
│  │ PostgreSQL      │  │ Redis           │  │ S3/R2           │  │
│  │ (Primary DB)    │  │ (Cache/Queue)   │  │ (File Storage)  │  │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### 5.2 Technology Stack

| Layer        | Technology                    | Rationale                            |
| ------------ | ----------------------------- | ------------------------------------ |
| Frontend     | Next.js 16+ (App Router)      | Full-stack React, SSR, API routes    |
| Styling      | Tailwind CSS + shadcn/ui      | Rapid UI development, accessibility  |
| Language     | TypeScript                    | Type safety, better DX               |
| Database     | PostgreSQL (Neon/Supabase)    | Reliable, scalable, pgvector support |
| Vector DB    | Pinecone or pgvector          | RAG implementation                   |
| ORM          | Prisma or Drizzle             | Type-safe database access            |
| Auth         | Clerk or NextAuth.js          | Managed authentication               |
| File Storage | Cloudflare R2 or AWS S3       | Cost-effective object storage        |
| AI/LLM       | Anthropic Claude API          | High-quality responses               |
| Embeddings   | OpenAI text-embedding-3-small | Cost-effective embeddings            |
| Payments     | Stripe                        | Subscriptions and billing            |
| Hosting      | Vercel                        | Next.js optimized hosting            |
| Queue        | Upstash Redis or BullMQ       | Background job processing            |

### 5.3 RAG Pipeline Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    CONTENT INGESTION PIPELINE                    │
└─────────────────────────────────────────────────────────────────┘

1. UPLOAD          2. EXTRACT           3. CHUNK            4. EMBED
┌─────────┐       ┌─────────────┐      ┌─────────────┐     ┌──────────┐
│ Video   │──────▶│ Transcribe  │─────▶│ Semantic    │────▶│ OpenAI   │
│ PDF     │       │ (Whisper)   │      │ Chunking    │     │ Embedding│
│ DOCX    │       │ Extract     │      │ (500-1000   │     │ API      │
│ Text    │       │ Text        │      │  tokens)    │     │          │
└─────────┘       └─────────────┘      └─────────────┘     └────┬─────┘
                                                                │
                                                                ▼
                                                         ┌──────────┐
                                                         │ Vector   │
                                                         │ Database │
                                                         └──────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    QUERY PIPELINE                                │
└─────────────────────────────────────────────────────────────────┘

1. QUERY          2. EMBED            3. RETRIEVE         4. GENERATE
┌─────────┐       ┌─────────────┐     ┌─────────────┐    ┌──────────┐
│ Student │──────▶│ Query       │────▶│ Vector      │───▶│ LLM      │
│ Question│       │ Embedding   │     │ Search      │    │ (Claude) │
└─────────┘       └─────────────┘     │ (Top K)     │    │          │
                                      └─────────────┘    └────┬─────┘
                                                              │
                                                              ▼
                                                       ┌──────────┐
                                                       │ Response │
                                                       │ + Sources│
                                                       └──────────┘
```

---

## 6. Data Models

### 6.1 Core Entities

```typescript
// User (Course Creator)
interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  subscriptionTier: "starter" | "pro" | "enterprise";
  subscriptionStatus: "active" | "past_due" | "canceled";
  stripeCustomerId?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Course
interface Course {
  id: string;
  userId: string;
  title: string;
  description?: string;
  slug: string;
  isPublished: boolean;
  settings: CourseSettings;
  createdAt: Date;
  updatedAt: Date;
}

interface CourseSettings {
  aiPersonality: string;
  welcomeMessage: string;
  primaryColor: string;
  logoUrl?: string;
  allowedDomains: string[];
}

// Content Module
interface Module {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  order: number;
  createdAt: Date;
}

// Content Item (individual pieces of content)
interface ContentItem {
  id: string;
  moduleId: string;
  type: "video" | "document" | "text" | "slides";
  title: string;
  originalUrl?: string;
  processedContent: string;
  status: "pending" | "processing" | "ready" | "failed";
  metadata: Record<string, any>;
  createdAt: Date;
}

// Content Chunk (for RAG)
interface ContentChunk {
  id: string;
  contentItemId: string;
  courseId: string;
  text: string;
  embedding: number[]; // vector
  metadata: {
    moduleTitle: string;
    itemTitle: string;
    chunkIndex: number;
    tokenCount: number;
  };
  createdAt: Date;
}

// Student
interface Student {
  id: string;
  courseId: string;
  externalId?: string; // ID from creator's system
  email?: string;
  name?: string;
  progress: Record<string, any>;
  createdAt: Date;
  lastActiveAt: Date;
}

// Conversation
interface Conversation {
  id: string;
  courseId: string;
  studentId: string;
  createdAt: Date;
  updatedAt: Date;
}

// Message
interface Message {
  id: string;
  conversationId: string;
  role: "user" | "assistant";
  content: string;
  sources?: ContentChunk[]; // referenced chunks
  metadata?: {
    tokensUsed: number;
    responseTimeMs: number;
  };
  createdAt: Date;
}

// Analytics Event
interface AnalyticsEvent {
  id: string;
  courseId: string;
  studentId?: string;
  eventType: string;
  eventData: Record<string, any>;
  createdAt: Date;
}
```

### 6.2 Database Schema (Prisma)

```prisma
// schema.prisma

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model User {
  id                 String   @id @default(cuid())
  email              String   @unique
  name               String?
  avatarUrl          String?
  subscriptionTier   String   @default("starter")
  subscriptionStatus String   @default("active")
  stripeCustomerId   String?
  courses            Course[]
  createdAt          DateTime @default(now())
  updatedAt          DateTime @updatedAt
}

model Course {
  id           String        @id @default(cuid())
  userId       String
  user         User          @relation(fields: [userId], references: [id], onDelete: Cascade)
  title        String
  description  String?
  slug         String        @unique
  isPublished  Boolean       @default(false)
  settings     Json          @default("{}")
  modules      Module[]
  students     Student[]
  chunks       ContentChunk[]
  createdAt    DateTime      @default(now())
  updatedAt    DateTime      @updatedAt

  @@index([userId])
}

model Module {
  id          String        @id @default(cuid())
  courseId    String
  course      Course        @relation(fields: [courseId], references: [id], onDelete: Cascade)
  title       String
  description String?
  order       Int           @default(0)
  items       ContentItem[]
  createdAt   DateTime      @default(now())

  @@index([courseId])
}

model ContentItem {
  id               String         @id @default(cuid())
  moduleId         String
  module           Module         @relation(fields: [moduleId], references: [id], onDelete: Cascade)
  type             String
  title            String
  originalUrl      String?
  processedContent String?        @db.Text
  status           String         @default("pending")
  metadata         Json           @default("{}")
  chunks           ContentChunk[]
  createdAt        DateTime       @default(now())

  @@index([moduleId])
}

model ContentChunk {
  id            String      @id @default(cuid())
  contentItemId String
  contentItem   ContentItem @relation(fields: [contentItemId], references: [id], onDelete: Cascade)
  courseId      String
  course        Course      @relation(fields: [courseId], references: [id], onDelete: Cascade)
  text          String      @db.Text
  embedding     Unsupported("vector(1536)")?
  metadata      Json        @default("{}")
  createdAt     DateTime    @default(now())

  @@index([courseId])
  @@index([contentItemId])
}

model Student {
  id            String         @id @default(cuid())
  courseId      String
  course        Course         @relation(fields: [courseId], references: [id], onDelete: Cascade)
  externalId    String?
  email         String?
  name          String?
  progress      Json           @default("{}")
  conversations Conversation[]
  createdAt     DateTime       @default(now())
  lastActiveAt  DateTime       @default(now())

  @@unique([courseId, externalId])
  @@index([courseId])
}

model Conversation {
  id        String    @id @default(cuid())
  courseId  String
  studentId String
  student   Student   @relation(fields: [studentId], references: [id], onDelete: Cascade)
  messages  Message[]
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt

  @@index([studentId])
}

model Message {
  id             String       @id @default(cuid())
  conversationId String
  conversation   Conversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
  role           String
  content        String       @db.Text
  sources        Json?
  metadata       Json?
  createdAt      DateTime     @default(now())

  @@index([conversationId])
}
```

---

## 7. API Specification

### 7.1 REST API Endpoints

#### Authentication

```
POST   /api/auth/register        - Register new creator
POST   /api/auth/login           - Login
POST   /api/auth/logout          - Logout
GET    /api/auth/me              - Get current user
```

#### Courses

```
GET    /api/courses              - List creator's courses
POST   /api/courses              - Create new course
GET    /api/courses/:id          - Get course details
PATCH  /api/courses/:id          - Update course
DELETE /api/courses/:id          - Delete course
POST   /api/courses/:id/publish  - Publish course
```

#### Content

```
GET    /api/courses/:id/modules           - List modules
POST   /api/courses/:id/modules           - Create module
PATCH  /api/modules/:id                   - Update module
DELETE /api/modules/:id                   - Delete module

POST   /api/modules/:id/content           - Upload content
GET    /api/content/:id                   - Get content item
DELETE /api/content/:id                   - Delete content
GET    /api/content/:id/status            - Check processing status
```

#### Chat (Student-facing)

```
POST   /api/chat/:courseSlug/conversations     - Start new conversation
POST   /api/chat/:courseSlug/messages          - Send message
GET    /api/chat/:courseSlug/conversations/:id - Get conversation history
```

#### Analytics

```
GET    /api/courses/:id/analytics/overview     - Dashboard overview
GET    /api/courses/:id/analytics/questions    - Common questions
GET    /api/courses/:id/analytics/engagement   - Engagement metrics
GET    /api/courses/:id/analytics/students     - Student activity
```

#### Billing

```
GET    /api/billing/subscription       - Get subscription details
POST   /api/billing/checkout           - Create checkout session
POST   /api/billing/portal             - Create billing portal session
POST   /api/billing/webhook            - Stripe webhook handler
```

### 7.2 Widget API

```javascript
// Embed script
<script src="https://llmmycourse.com/widget.js"></script>
<script>
  LLMMyCourse.init({
    courseId: 'course_xxx',
    studentId: 'student_xxx', // optional
    position: 'bottom-right',
    theme: {
      primaryColor: '#6366f1',
      // ...
    }
  });
</script>
```

---

## 8. User Stories

### Creator Stories

| ID  | Story                                                                               | Priority |
| --- | ----------------------------------------------------------------------------------- | -------- |
| C1  | As a creator, I want to create a new course so I can start adding my content        | P0       |
| C2  | As a creator, I want to upload videos so the AI can learn from my video content     | P0       |
| C3  | As a creator, I want to upload PDFs/documents so all my written content is included | P0       |
| C4  | As a creator, I want to see how my AI tutor responds to test its quality            | P0       |
| C5  | As a creator, I want to embed the chat widget on my course platform                 | P1       |
| C6  | As a creator, I want to see what questions students are asking                      | P1       |
| C7  | As a creator, I want to customize the AI's personality/tone                         | P1       |
| C8  | As a creator, I want to see completion rates and engagement metrics                 | P2       |
| C9  | As a creator, I want to identify content gaps from student questions                | P2       |

### Student Stories

| ID  | Story                                                                 | Priority |
| --- | --------------------------------------------------------------------- | -------- |
| S1  | As a student, I want to ask questions about the course material       | P0       |
| S2  | As a student, I want to get explanations in simpler terms             | P0       |
| S3  | As a student, I want to see where in the course the answer comes from | P1       |
| S4  | As a student, I want to continue previous conversations               | P1       |
| S5  | As a student, I want to get help at any time (24/7)                   | P0       |
| S6  | As a student, I want the AI to remember my progress                   | P2       |

---

## 9. Non-Functional Requirements

### 9.1 Performance

| Requirement        | Target                       |
| ------------------ | ---------------------------- |
| Chat response time | < 3 seconds (p95)            |
| Page load time     | < 2 seconds                  |
| Content processing | < 5 minutes for 1-hour video |
| API response time  | < 500ms (p95)                |
| Widget load time   | < 1 second                   |

### 9.2 Scalability

| Requirement         | Target          |
| ------------------- | --------------- |
| Concurrent users    | 10,000+         |
| Messages per day    | 100,000+        |
| Courses per creator | Unlimited       |
| Content storage     | 10GB per course |

### 9.3 Security

| Requirement       | Description                                        |
| ----------------- | -------------------------------------------------- |
| Authentication    | OAuth 2.0 / JWT-based                              |
| Data encryption   | TLS 1.3 in transit, AES-256 at rest                |
| API security      | Rate limiting, API key authentication              |
| GDPR compliance   | Data export, deletion capabilities                 |
| Content isolation | Strict multi-tenancy, no cross-course data leakage |

### 9.4 Reliability

| Requirement       | Target                  |
| ----------------- | ----------------------- |
| Uptime            | 99.9%                   |
| Data backup       | Daily, 30-day retention |
| Disaster recovery | < 4 hour RTO            |

---

## 10. MVP Scope Definition

### In Scope (MVP)

1. **Creator Dashboard**

   - User registration/login
   - Course creation and management
   - Content upload (PDF, text, video with transcript)
   - Basic settings configuration
   - Test chat interface

2. **AI Chat System**

   - RAG-based question answering
   - Context-aware responses
   - Source citations
   - Conversation persistence

3. **Embeddable Widget**

   - JavaScript embed code
   - Basic customization (colors)
   - Mobile responsive

4. **Basic Analytics**

   - Total conversations/messages
   - Most common questions
   - Daily active users

5. **Billing**
   - Stripe integration
   - Starter plan ($50/month - 20 students)
   - Pro plan ($200/month - unlimited students)

### Out of Scope (MVP)

- Proactive nudging/engagement
- Advanced analytics dashboard
- Native LMS integrations (API-only)
- White-label features
- Multi-language support
- Video timestamp linking
- Quiz/assessment generation
- Mobile native apps

---

## 11. Success Metrics

### Primary KPIs

| Metric                             | Target (6 months) |
| ---------------------------------- | ----------------- |
| Course completion rate improvement | +30% average      |
| Monthly Active Courses             | 100               |
| Monthly Recurring Revenue (MRR)    | $10,000           |
| Customer Acquisition Cost (CAC)    | < $150            |
| Monthly Churn Rate                 | < 5%              |
| Net Promoter Score (NPS)           | > 40              |

### Secondary Metrics

| Metric                          | Target           |
| ------------------------------- | ---------------- |
| Average messages per student    | > 10/month       |
| Response satisfaction rate      | > 85%            |
| Content processing success rate | > 95%            |
| Widget adoption rate            | > 80% of courses |

---

## 12. Pricing Tiers

### Starter Plan - $50/month

- Up to 20 active students
- 1 course
- Basic analytics
- Email support
- Standard widget

### Pro Plan - $200/month

- Unlimited students
- Up to 5 courses
- Advanced analytics
- Priority support
- Custom widget branding
- API access

### Enterprise - Custom ($10,000+/year)

- Unlimited courses
- White-label solution
- Custom integrations
- Dedicated support
- SLA guarantees
- Custom AI training

---

## 13. Development Phases

### Phase 1: MVP (Months 1-3)

- Core platform development
- RAG pipeline implementation
- Creator dashboard
- Student chat interface
- Embeddable widget
- Stripe billing integration

### Phase 2: Enhancement (Months 4-6)

- Advanced analytics
- LMS integrations (Teachable, Thinkific)
- Improved content processing
- Conversation analytics
- Proactive engagement features

### Phase 3: Scale (Months 7-12)

- White-label solution
- Enterprise features
- Multi-language support
- Advanced AI features (learning paths)
- Mobile optimization

### Phase 4: Expansion (Months 12-18)

- Platform partnerships
- Corporate training vertical
- International expansion
- Advanced personalization

---

## 14. Technical Implementation Notes

### Content Processing Pipeline

```typescript
// Pseudocode for content processing

async function processContent(contentItem: ContentItem) {
  // 1. Extract text based on type
  let text: string;

  switch (contentItem.type) {
    case "video":
      text = await transcribeVideo(contentItem.originalUrl);
      break;
    case "document":
      text = await extractFromDocument(contentItem.originalUrl);
      break;
    case "text":
      text = contentItem.processedContent;
      break;
  }

  // 2. Chunk the text
  const chunks = semanticChunk(text, {
    maxTokens: 500,
    overlap: 50,
  });

  // 3. Generate embeddings
  const embeddings = await generateEmbeddings(chunks);

  // 4. Store in vector database
  await storeChunks(contentItem.id, chunks, embeddings);

  // 5. Update status
  await updateContentStatus(contentItem.id, "ready");
}
```

### RAG Query Pipeline

```typescript
// Pseudocode for RAG query

async function answerQuestion(
  courseId: string,
  question: string,
  conversationHistory: Message[]
) {
  // 1. Generate query embedding
  const queryEmbedding = await generateEmbedding(question);

  // 2. Retrieve relevant chunks
  const relevantChunks = await vectorSearch(courseId, queryEmbedding, {
    topK: 5,
    minScore: 0.7,
  });

  // 3. Build context
  const context = buildContext(relevantChunks);

  // 4. Generate response with LLM
  const response = await generateResponse({
    systemPrompt: TUTOR_SYSTEM_PROMPT,
    context,
    conversationHistory,
    question,
  });

  // 5. Return with sources
  return {
    answer: response,
    sources: relevantChunks.map((c) => ({
      text: c.text,
      module: c.metadata.moduleTitle,
      item: c.metadata.itemTitle,
    })),
  };
}
```

---

## 15. Risk Mitigation

| Risk                       | Mitigation                                                         |
| -------------------------- | ------------------------------------------------------------------ |
| AI hallucination           | Strict RAG implementation, source citations, confidence thresholds |
| High API costs             | Token usage monitoring, caching, rate limiting per tier            |
| Content quality variance   | Clear upload guidelines, processing validation                     |
| LMS integration complexity | Start with embed widget, prioritize popular platforms              |
| Competition from platforms | Focus on outcome metrics, build switching costs                    |

---

## 16. Open Questions

1. **Video Processing**: Use third-party transcription (AssemblyAI/Whisper API) or self-hosted?
2. **Vector Database**: Pinecone (managed) vs pgvector (self-hosted)?
3. **LLM Provider**: Claude vs GPT-4 vs hybrid approach?
4. **Real-time Features**: WebSockets for chat or polling?
5. **Multi-tenancy**: Separate databases per customer or shared with row-level security?

---

## Appendix A: Competitor Analysis

| Competitor       | Strengths            | Weaknesses          | Our Differentiation    |
| ---------------- | -------------------- | ------------------- | ---------------------- |
| Generic ChatGPT  | Broad knowledge      | Not course-specific | Course-trained AI      |
| Coursera AI      | Platform integration | Locked to platform  | Platform-agnostic      |
| Duolingo         | Gamification         | Language only       | Any course type        |
| Custom solutions | Tailored             | Expensive, slow     | SaaS model, fast setup |

---

## Appendix B: Glossary

| Term        | Definition                                                                     |
| ----------- | ------------------------------------------------------------------------------ |
| RAG         | Retrieval-Augmented Generation - AI technique combining search with generation |
| LMS         | Learning Management System - Platform for delivering courses                   |
| Embedding   | Vector representation of text for semantic search                              |
| Chunk       | Segment of content optimized for AI processing                                 |
| White-label | Product rebranded by another company                                           |

---

_This PRD is a living document and will be updated as requirements evolve._
