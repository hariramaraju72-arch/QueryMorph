export type DatabaseMode = 'generate' | 'explain' | 'review' | 'optimize';
export type SQLDialect = 'postgresql' | 'mysql' | 'sqlite';

export interface User {
  id: string;
  email: string;
  name?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Chat {
  id: string;
  user_id?: string;
  guest_session_id?: string;
  title: string;
  primary_mode: DatabaseMode;
  dialect: SQLDialect;
  is_starred: boolean;
  archived: boolean;
  schema_raw?: string;
  schema_parsed?: any;
  last_message_at: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  chat_id: string;
  role: 'user' | 'assistant';
  content: string;
  metadata: MessageMetadata;
  created_at: string;
}

export interface MessageMetadata {
  contractType: string;
  contractVersion: string;
  payload: any;
}

export interface Share {
  id: string;
  message_id: string;
  token: string;
  prompt: string;
  response: string;
  mode: DatabaseMode;
  dialect: SQLDialect;
  created_at: string;
}
