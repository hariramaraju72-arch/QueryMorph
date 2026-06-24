"use client";

import { Chat, Message, MessageMetadata, DatabaseMode, SQLDialect } from "@/types";

const CHATS_KEY = "querymorph_chats";
const MESSAGES_KEY_PREFIX = "querymorph_messages_";

export function isSupabaseConfigured(): boolean {
  if (typeof window === "undefined") return false;
  let url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || key === "your-supabase-anon-key") return false;
  return true;
}

export function getOfflineChats(): Chat[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(CHATS_KEY);
  if (!raw) return [];
  try {
    const chats = JSON.parse(raw) as (Chat & { migrated_to_server_at?: string })[];
    
    const now = Date.now();
    const sevenDaysInMs = 7 * 24 * 60 * 60 * 1000;
    const activeChats: Chat[] = [];
    const updatedRawChats: typeof chats = [];

    for (const chat of chats) {
      if (chat.migrated_to_server_at) {
        const migratedTime = new Date(chat.migrated_to_server_at).getTime();
        if (now - migratedTime > sevenDaysInMs) {
          // Delete messages too
          localStorage.removeItem(`${MESSAGES_KEY_PREFIX}${chat.id}`);
          continue; // Delete chat from raw list
        }
      }
      updatedRawChats.push(chat);
      if (!chat.migrated_to_server_at) {
        activeChats.push(chat);
      }
    }

    if (updatedRawChats.length !== chats.length) {
      localStorage.setItem(CHATS_KEY, JSON.stringify(updatedRawChats));
    }

    return activeChats;
  } catch (e) {
    return [];
  }
}

export function saveOfflineChats(chats: Chat[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(CHATS_KEY, JSON.stringify(chats));
}

export function createOfflineChat(mode: DatabaseMode, dialect: SQLDialect): Chat {
  const newChat: Chat = {
    id: `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    title: `New ${mode.toUpperCase()} Chat`,
    primary_mode: mode,
    dialect: dialect,
    is_starred: false,
    archived: false,
    last_message_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const chats = getOfflineChats();
  chats.unshift(newChat);
  saveOfflineChats(chats);
  return newChat;
}

export function getOfflineChat(id: string): Chat | null {
  const chats = getOfflineChats();
  return chats.find(c => c.id === id) || null;
}

export function deleteOfflineChat(id: string) {
  const chats = getOfflineChats();
  const filtered = chats.filter(c => c.id !== id);
  saveOfflineChats(filtered);
  if (typeof window !== "undefined") {
    localStorage.removeItem(`${MESSAGES_KEY_PREFIX}${id}`);
  }
}

export function starOfflineChat(id: string, isStarred: boolean) {
  const chats = getOfflineChats();
  const updated = chats.map(c => c.id === id ? { ...c, is_starred: isStarred, updated_at: new Date().toISOString() } : c);
  saveOfflineChats(updated);
}

export function renameOfflineChat(id: string, title: string) {
  const chats = getOfflineChats();
  const updated = chats.map(c => c.id === id ? { ...c, title, updated_at: new Date().toISOString() } : c);
  saveOfflineChats(updated);
}

export function archiveOfflineChat(id: string, isArchived: boolean) {
  const chats = getOfflineChats();
  const updated = chats.map(c => c.id === id ? { ...c, archived: isArchived, updated_at: new Date().toISOString() } : c);
  saveOfflineChats(updated);
}

export function attachOfflineSchema(id: string, rawSchema: string, parsedSchema: any) {
  const chats = getOfflineChats();
  const updated = chats.map(c => 
    c.id === id 
      ? { ...c, schema_raw: rawSchema, schema_parsed: parsedSchema, updated_at: new Date().toISOString() } 
      : c
  );
  saveOfflineChats(updated);
}

export function getOfflineMessages(chatId: string): Message[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(`${MESSAGES_KEY_PREFIX}${chatId}`);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Message[];
  } catch (e) {
    return [];
  }
}

export function createOfflineMessage(chatId: string, role: "user" | "assistant", content: string, metadata?: MessageMetadata): Message {
  let parsedMetadata = metadata;
  if (role === "assistant" && !parsedMetadata) {
    try {
      const parsed = JSON.parse(content);
      if (parsed.contractType && parsed.contractVersion && parsed.payload) {
        parsedMetadata = parsed;
      }
    } catch (e) {
      // Fail silently for non-JSON content
    }
  }

  const newMessage: Message = {
    id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    chat_id: chatId,
    role,
    content,
    metadata: parsedMetadata || { contractType: "", contractVersion: "v1", payload: {} },
    created_at: new Date().toISOString(),
  };

  const messages = getOfflineMessages(chatId);
  messages.push(newMessage);
  if (typeof window !== "undefined") {
    localStorage.setItem(`${MESSAGES_KEY_PREFIX}${chatId}`, JSON.stringify(messages));
  }

  // Also update last_message_at on the offline chat
  const chats = getOfflineChats();
  const updatedChats = chats.map(c => 
    c.id === chatId 
      ? { ...c, last_message_at: new Date().toISOString() } 
      : c
  );
  saveOfflineChats(updatedChats);

  return newMessage;
}

export function updateOfflineChatMode(id: string, mode: DatabaseMode) {
  const chats = getOfflineChats();
  const updated = chats.map(c => c.id === id ? { ...c, primary_mode: mode, updated_at: new Date().toISOString() } : c);
  saveOfflineChats(updated);
}

export function updateOfflineChatDialect(id: string, dialect: SQLDialect) {
  const chats = getOfflineChats();
  const updated = chats.map(c => c.id === id ? { ...c, dialect, updated_at: new Date().toISOString() } : c);
  saveOfflineChats(updated);
}

export function getStorageUsage(): { used: number; total: number; percentage: number } {
  if (typeof window === "undefined") return { used: 0, total: 5242880, percentage: 0 };
  
  let totalSize = 0;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key) {
      const val = localStorage.getItem(key);
      if (val) {
        // UTF-16 uses 2 bytes per character
        totalSize += (key.length + val.length) * 2;
      }
    }
  }
  
  // Standard localStorage limit is ~5MB
  const LIMIT = 5 * 1024 * 1024;
  return {
    used: totalSize,
    total: LIMIT,
    percentage: Math.min((totalSize / LIMIT) * 100, 100)
  };
}

