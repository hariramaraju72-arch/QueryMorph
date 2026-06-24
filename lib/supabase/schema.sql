-- QueryMorph Initial Schema

-- Users table (mirrors Supabase Auth)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Chats table
CREATE TABLE IF NOT EXISTS public.chats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id),
  guest_session_id TEXT,
  title TEXT NOT NULL DEFAULT 'New Chat',
  primary_mode TEXT NOT NULL DEFAULT 'generate' 
    CHECK (primary_mode IN ('generate', 'explain', 'review', 'optimize')),
  dialect TEXT NOT NULL DEFAULT 'postgresql'
    CHECK (dialect IN ('postgresql', 'mysql', 'sqlite')),
  is_starred BOOLEAN NOT NULL DEFAULT false,
  archived BOOLEAN NOT NULL DEFAULT false,
  schema_raw TEXT,
  schema_parsed JSONB,
  last_message_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Messages table
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_id UUID NOT NULL REFERENCES public.chats(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{"contractType": "", "contractVersion": "v1", "payload": {}}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Shares table
CREATE TABLE IF NOT EXISTS public.shares (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID NOT NULL REFERENCES public.messages(id),
  token TEXT UNIQUE NOT NULL,
  prompt TEXT NOT NULL,
  response TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('generate', 'explain', 'review', 'optimize')),
  dialect TEXT NOT NULL CHECK (dialect IN ('postgresql', 'mysql', 'sqlite')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_chats_user_id ON public.chats(user_id);
CREATE INDEX IF NOT EXISTS idx_chats_guest_session_id ON public.chats(guest_session_id);
CREATE INDEX IF NOT EXISTS idx_chats_last_message_at ON public.chats(last_message_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_chat_id ON public.messages(chat_id);
CREATE INDEX IF NOT EXISTS idx_shares_token ON public.shares(token);

-- RLS Policies
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shares ENABLE ROW LEVEL SECURITY;

-- Users: Read/Write own
CREATE POLICY "Users can manage own profile" ON public.users
  FOR ALL USING (auth.uid() = id);

-- Chats: Read/Write own (including Guest validation via app.guest_session_id)
CREATE POLICY "Users can manage own chats" ON public.chats
  FOR ALL USING (
    auth.uid() = user_id 
    OR (
      guest_session_id IS NOT NULL 
      AND guest_session_id = current_setting('app.guest_session_id', true)
    )
  );

-- Messages: Read if chat is accessible
CREATE POLICY "Users can read own messages" ON public.messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.chats 
      WHERE chats.id = messages.chat_id 
      AND (
        chats.user_id = auth.uid() 
        OR (
          chats.guest_session_id IS NOT NULL 
          AND chats.guest_session_id = current_setting('app.guest_session_id', true)
        )
      )
    )
  );

-- Shares: Public read by token, write by owner
CREATE POLICY "Public read shares by token" ON public.shares
  FOR SELECT USING (true);

CREATE POLICY "Owners can create shares" ON public.shares
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.messages m
      JOIN public.chats c ON m.chat_id = c.id
      WHERE m.id = shares.message_id
      AND (c.user_id = auth.uid() OR (c.guest_session_id IS NOT NULL AND auth.uid() IS NULL))
    )
  );

-- Auth Trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (id, email, name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        name = EXCLUDED.name,
        avatar_url = EXCLUDED.avatar_url,
        updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- (Note: Trigger creation should be done in Supabase UI or via separate SQL execution if possible)
