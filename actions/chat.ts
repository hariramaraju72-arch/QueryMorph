"use server";

import { createClient } from "@/lib/supabase/server";
import { Chat, DatabaseMode, SQLDialect } from "@/types";
import { revalidatePath } from "next/cache";

export async function createChat(data: {
  mode: DatabaseMode;
  dialect: SQLDialect;
  guest_session_id?: string;
}) {
  const supabase = await createClient();
  if (!supabase) {
    throw new Error("Supabase is not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.");
  }
  const { data: { user } } = await supabase.auth.getUser();

  const { data: chat, error } = await supabase
    .from("chats")
    .insert({
      user_id: user?.id,
      guest_session_id: data.guest_session_id,
      primary_mode: data.mode,
      dialect: data.dialect,
      title: "New Chat",
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  
  revalidatePath("/");
  return chat as Chat;
}

export async function getChats(guest_session_id?: string) {
  const supabase = await createClient();
  if (!supabase) {
    console.warn("Supabase is not configured. Returning empty chat list.");
    return [];
  }
  const { data: { user } } = await supabase.auth.getUser();

  let query = supabase.from("chats").select("*");

  if (user) {
    query = query.eq("user_id", user.id);
  } else if (guest_session_id) {
    query = query.eq("guest_session_id", guest_session_id);
  } else {
    return [];
  }

  const { data, error } = await query.order("last_message_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data as Chat[];
}

export async function starChat(chatId: string, isStarred: boolean) {
  const supabase = await createClient();
  if (!supabase) return;
  const { error } = await supabase
    .from("chats")
    .update({ is_starred: isStarred })
    .eq("id", chatId);

  if (error) throw new Error(error.message);
  revalidatePath("/");
}

export async function renameChat(chatId: string, title: string) {
  const supabase = await createClient();
  if (!supabase) return;
  const { error } = await supabase
    .from("chats")
    .update({ title })
    .eq("id", chatId);

  if (error) throw new Error(error.message);
  revalidatePath("/");
}

export async function archiveChat(chatId: string, isArchived: boolean) {
  const supabase = await createClient();
  if (!supabase) return;
  const { error } = await supabase
    .from("chats")
    .update({ archived: isArchived })
    .eq("id", chatId);

  if (error) throw new Error(error.message);
  revalidatePath("/");
}

export async function deleteChat(chatId: string) {
  const supabase = await createClient();
  if (!supabase) return;
  const { error } = await supabase.from("chats").delete().eq("id", chatId);

  if (error) throw new Error(error.message);
  revalidatePath("/");
}

export async function updateChatMode(chatId: string, mode: DatabaseMode) {
  const supabase = await createClient();
  if (!supabase) return;
  const { error } = await supabase
    .from("chats")
    .update({ primary_mode: mode })
    .eq("id", chatId);

  if (error) throw new Error(error.message);
  revalidatePath("/");
}

export async function updateChatDialect(chatId: string, dialect: SQLDialect) {
  const supabase = await createClient();
  if (!supabase) return;
  const { error } = await supabase
    .from("chats")
    .update({ dialect })
    .eq("id", chatId);

  if (error) throw new Error(error.message);
  revalidatePath("/");
}

export async function migrateOfflineChats(chatsPayload: Array<{
  localId: string;
  title: string;
  primary_mode: DatabaseMode;
  dialect: SQLDialect;
  is_starred: boolean;
  archived: boolean;
  schema_raw?: string;
  schema_parsed?: any;
  created_at: string;
  updated_at: string;
  messages: Array<{
    role: 'user' | 'assistant';
    content: string;
    metadata: any;
    created_at: string;
  }>;
}>) {
  const supabase = await createClient();
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    throw new Error("User is not authenticated.");
  }

  const results = [];

  for (const item of chatsPayload) {
    // 1. Insert chat
    const { data: chat, error: chatError } = await supabase
      .from("chats")
      .insert({
        user_id: user.id,
        title: item.title,
        primary_mode: item.primary_mode,
        dialect: item.dialect,
        is_starred: item.is_starred,
        archived: item.archived,
        schema_raw: item.schema_raw,
        schema_parsed: item.schema_parsed,
        created_at: item.created_at,
        updated_at: item.updated_at,
        last_message_at: item.updated_at,
      })
      .select()
      .single();

    if (chatError) {
      console.error("Failed to migrate chat:", chatError);
      continue;
    }

    // 2. Insert messages for this chat
    if (item.messages && item.messages.length > 0) {
      const messagesToInsert = item.messages.map(msg => ({
        chat_id: chat.id,
        role: msg.role,
        content: msg.content,
        metadata: msg.metadata || { contractType: "", contractVersion: "v1", payload: {} },
        created_at: msg.created_at,
      }));

      const { error: msgError } = await supabase
        .from("messages")
        .insert(messagesToInsert);

      if (msgError) {
        console.error("Failed to migrate messages for chat:", chat.id, msgError);
      }
    }

    results.push({
      localId: item.localId,
      serverId: chat.id,
    });
  }

  revalidatePath("/");
  return results;
}

