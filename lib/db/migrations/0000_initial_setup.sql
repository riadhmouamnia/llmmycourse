-- Enable pgvector extension for embeddings
CREATE EXTENSION IF NOT EXISTS vector;

-- Users table (course creators)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  name TEXT,
  avatar_url TEXT,
  stripe_customer_id TEXT,
  subscription_tier TEXT NOT NULL DEFAULT 'free',
  subscription_status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Courses table
CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  slug TEXT NOT NULL UNIQUE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS courses_user_id_idx ON courses(user_id);

-- Course settings table
CREATE TABLE IF NOT EXISTS course_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL UNIQUE REFERENCES courses(id) ON DELETE CASCADE,
  ai_model TEXT NOT NULL DEFAULT 'claude-3-5-sonnet-20241022',
  ai_provider TEXT NOT NULL DEFAULT 'anthropic',
  temperature REAL NOT NULL DEFAULT 0.7,
  system_prompt TEXT,
  welcome_message TEXT DEFAULT 'Hi! I''m your AI tutor. How can I help you today?',
  widget_primary_color TEXT DEFAULT '#6366f1',
  widget_position TEXT DEFAULT 'bottom-right',
  widget_theme JSONB,
  allowed_domains TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Modules table
CREATE TABLE IF NOT EXISTS modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  "order" INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS modules_course_id_idx ON modules(course_id);

-- Content items table
CREATE TABLE IF NOT EXISTS content_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  type TEXT NOT NULL,
  original_filename TEXT,
  storage_path TEXT,
  mime_type TEXT,
  size_bytes INTEGER,
  processing_status TEXT NOT NULL DEFAULT 'pending',
  processing_error TEXT,
  metadata JSONB,
  "order" INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS content_items_module_id_idx ON content_items(module_id);

-- Content chunks table (for RAG with vector embeddings)
CREATE TABLE IF NOT EXISTS content_chunks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_item_id UUID NOT NULL REFERENCES content_items(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  chunk_index INTEGER NOT NULL,
  content TEXT NOT NULL,
  embedding vector(1536),
  token_count INTEGER,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS content_chunks_course_id_idx ON content_chunks(course_id);
CREATE INDEX IF NOT EXISTS content_chunks_content_item_id_idx ON content_chunks(content_item_id);

-- HNSW index for fast vector similarity search
CREATE INDEX IF NOT EXISTS content_chunks_embedding_idx ON content_chunks
USING hnsw (embedding vector_cosine_ops);

-- Students table
CREATE TABLE IF NOT EXISTS students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  external_id TEXT,
  email TEXT,
  name TEXT,
  progress JSONB DEFAULT '{}',
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  last_active_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS students_course_external_id_idx ON students(course_id, external_id);
CREATE INDEX IF NOT EXISTS students_course_id_idx ON students(course_id);
CREATE INDEX IF NOT EXISTS students_email_idx ON students(email);

-- Conversations table
CREATE TABLE IF NOT EXISTS conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  student_id UUID REFERENCES students(id) ON DELETE SET NULL,
  session_id TEXT,
  title TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS conversations_course_id_idx ON conversations(course_id);
CREATE INDEX IF NOT EXISTS conversations_student_id_idx ON conversations(student_id);
CREATE INDEX IF NOT EXISTS conversations_session_id_idx ON conversations(session_id);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  citations JSONB,
  prompt_tokens INTEGER,
  completion_tokens INTEGER,
  response_time_ms INTEGER,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS messages_conversation_id_idx ON messages(conversation_id);

-- Analytics events table
CREATE TABLE IF NOT EXISTS analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  student_id UUID REFERENCES students(id) ON DELETE SET NULL,
  session_id TEXT,
  event_type TEXT NOT NULL,
  event_data JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS analytics_events_course_id_idx ON analytics_events(course_id);
CREATE INDEX IF NOT EXISTS analytics_events_event_type_idx ON analytics_events(event_type);
CREATE INDEX IF NOT EXISTS analytics_events_created_at_idx ON analytics_events(created_at);

-- API keys table
CREATE TABLE IF NOT EXISTS api_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  key_hash TEXT NOT NULL UNIQUE,
  key_prefix TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_used_at TIMESTAMP WITH TIME ZONE,
  expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS api_keys_user_id_idx ON api_keys(user_id);
CREATE INDEX IF NOT EXISTS api_keys_course_id_idx ON api_keys(course_id);
CREATE INDEX IF NOT EXISTS api_keys_key_hash_idx ON api_keys(key_hash);

-- Subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  stripe_subscription_id TEXT UNIQUE,
  stripe_price_id TEXT,
  stripe_current_period_end TIMESTAMP WITH TIME ZONE,
  stripe_current_period_start TIMESTAMP WITH TIME ZONE,
  status TEXT NOT NULL DEFAULT 'active',
  tier TEXT NOT NULL DEFAULT 'free',
  messages_used INTEGER NOT NULL DEFAULT 0,
  messages_limit INTEGER NOT NULL DEFAULT 100,
  storage_used_bytes INTEGER NOT NULL DEFAULT 0,
  storage_limit_bytes INTEGER NOT NULL DEFAULT 1073741824,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS subscriptions_user_id_idx ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS subscriptions_stripe_subscription_id_idx ON subscriptions(stripe_subscription_id);

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at trigger to relevant tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_courses_updated_at BEFORE UPDATE ON courses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_course_settings_updated_at BEFORE UPDATE ON course_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_modules_updated_at BEFORE UPDATE ON modules
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_content_items_updated_at BEFORE UPDATE ON content_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_conversations_updated_at BEFORE UPDATE ON conversations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_chunks ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid()::text = id::text);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid()::text = id::text);

CREATE POLICY "Users can insert own profile" ON users
  FOR INSERT WITH CHECK (auth.uid()::text = id::text);

-- RLS Policies for courses table
CREATE POLICY "Users can view own courses" ON courses
  FOR SELECT USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can create own courses" ON courses
  FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "Users can update own courses" ON courses
  FOR UPDATE USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can delete own courses" ON courses
  FOR DELETE USING (auth.uid()::text = user_id::text);

-- RLS Policies for course_settings
CREATE POLICY "Users can manage own course settings" ON course_settings
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM courses WHERE courses.id = course_settings.course_id
      AND courses.user_id::text = auth.uid()::text
    )
  );

-- RLS Policies for modules
CREATE POLICY "Users can manage own modules" ON modules
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM courses WHERE courses.id = modules.course_id
      AND courses.user_id::text = auth.uid()::text
    )
  );

-- RLS Policies for content_items
CREATE POLICY "Users can manage own content items" ON content_items
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM modules
      JOIN courses ON courses.id = modules.course_id
      WHERE modules.id = content_items.module_id
      AND courses.user_id::text = auth.uid()::text
    )
  );

-- RLS Policies for content_chunks
CREATE POLICY "Users can manage own content chunks" ON content_chunks
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM courses WHERE courses.id = content_chunks.course_id
      AND courses.user_id::text = auth.uid()::text
    )
  );

-- RLS Policies for students (course owners can see their course's students)
CREATE POLICY "Users can view students of own courses" ON students
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM courses WHERE courses.id = students.course_id
      AND courses.user_id::text = auth.uid()::text
    )
  );

-- RLS Policies for conversations
CREATE POLICY "Users can view conversations of own courses" ON conversations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM courses WHERE courses.id = conversations.course_id
      AND courses.user_id::text = auth.uid()::text
    )
  );

-- RLS Policies for messages
CREATE POLICY "Users can view messages of own courses" ON messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM conversations
      JOIN courses ON courses.id = conversations.course_id
      WHERE conversations.id = messages.conversation_id
      AND courses.user_id::text = auth.uid()::text
    )
  );

-- RLS Policies for analytics_events
CREATE POLICY "Users can view analytics of own courses" ON analytics_events
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM courses WHERE courses.id = analytics_events.course_id
      AND courses.user_id::text = auth.uid()::text
    )
  );

-- RLS Policies for api_keys
CREATE POLICY "Users can manage own API keys" ON api_keys
  FOR ALL USING (auth.uid()::text = user_id::text);

-- RLS Policies for subscriptions
CREATE POLICY "Users can view own subscription" ON subscriptions
  FOR SELECT USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can update own subscription" ON subscriptions
  FOR UPDATE USING (auth.uid()::text = user_id::text);

-- Vector similarity search function for RAG
CREATE OR REPLACE FUNCTION match_content_chunks(
  query_embedding vector(1536),
  match_course_id uuid,
  match_threshold float DEFAULT 0.5,
  match_count int DEFAULT 5,
  filter_module_id uuid DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  content text,
  content_item_id uuid,
  content_item_title text,
  chunk_index int,
  similarity float,
  metadata jsonb
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    cc.id,
    cc.content,
    cc.content_item_id,
    ci.title as content_item_title,
    cc.chunk_index,
    1 - (cc.embedding <=> query_embedding) as similarity,
    cc.metadata
  FROM content_chunks cc
  JOIN content_items ci ON ci.id = cc.content_item_id
  JOIN modules m ON m.id = ci.module_id
  WHERE cc.course_id = match_course_id
    AND (filter_module_id IS NULL OR ci.module_id = filter_module_id)
    AND 1 - (cc.embedding <=> query_embedding) > match_threshold
  ORDER BY cc.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;
