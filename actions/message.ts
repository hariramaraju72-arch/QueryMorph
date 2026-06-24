"use server";

import { createClient } from "@/lib/supabase/server";
import { Message, MessageMetadata } from "@/types";
import { revalidatePath } from "next/cache";

export async function createMessage(data: {
  chat_id: string;
  role: 'user' | 'assistant';
  content: string;
  metadata?: MessageMetadata;
}) {
  const supabase = await createClient();
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  let metadata = data.metadata;
  if (data.role === 'assistant' && !metadata) {
    try {
      const parsed = JSON.parse(data.content);
      if (parsed.contractType && parsed.contractVersion && parsed.payload) {
        metadata = parsed;
      }
    } catch (e) {
      // Fail silently if content is not JSON or partially streamed
    }
  }

  // Create message
  const { data: message, error: msgError } = await supabase
    .from("messages")
    .insert({
      chat_id: data.chat_id,
      role: data.role,
      content: data.content,
      metadata: metadata || { contractType: "", contractVersion: "v1", payload: {} },
    })
    .select()
    .single();

  if (msgError) throw new Error(msgError.message);

  // Update last_message_at on chat
  const { error: chatError } = await supabase
    .from("chats")
    .update({ last_message_at: new Date().toISOString() })
    .eq("id", data.chat_id);

  if (chatError) console.error("Failed to update last_message_at:", chatError);

  revalidatePath(`/chat/${data.chat_id}`);
  return message as Message;
}

export async function getMessages(chatId: string) {
  const supabase = await createClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .eq("chat_id", chatId)
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return data as Message[];
}
