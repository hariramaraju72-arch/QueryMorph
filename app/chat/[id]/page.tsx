"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { MessageList } from "@/components/chat/message-list";
import { Composer } from "@/components/chat/composer";
import { Sidebar } from "@/components/sidebar/sidebar";
import { useStreaming } from "@/hooks/use-streaming";
import { getMessages, createMessage } from "@/actions/message";
import { updateChatMode, updateChatDialect } from "@/actions/chat";
import { Chat, Message, DatabaseMode, SQLDialect } from "@/types";
import { createClient } from "@/lib/supabase/client";
import { 
  isSupabaseConfigured, 
  getOfflineChat, 
  getOfflineMessages, 
  createOfflineMessage,
  updateOfflineChatMode,
  updateOfflineChatDialect
} from "@/lib/offline-storage";

export default function ChatPage() {
  const { id } = useParams() as { id: string };
  const searchParams = useSearchParams();
  const prefilledPrompt = searchParams?.get("prompt") || undefined;
  const [messages, setMessages] = useState<Message[]>([]);
  const [chat, setChat] = useState<Chat | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { stream, isStreaming, currentStream } = useStreaming();

  useEffect(() => {
    async function loadChat() {
      if (!isSupabaseConfigured() || id.startsWith('local_')) {
        const localChat = getOfflineChat(id);
        if (localChat) {
          setChat(localChat);
          setMessages(getOfflineMessages(id));
        }
        setIsLoading(false);
        return;
      }

      const supabase = createClient();
      if (!supabase) {
        setIsLoading(false);
        return;
      }
      try {
        const { data: chatData } = await supabase.from("chats").select("*").eq("id", id).single();
        if (chatData) {
          setChat(chatData as Chat);
          const msgs = await getMessages(id);
          setMessages(msgs);
        }
      } catch (error) {
        console.warn("Failed to load chat from server, trying offline fallback:", error);
        const localChat = getOfflineChat(id);
        if (localChat) {
          setChat(localChat);
          setMessages(getOfflineMessages(id));
        }
      } finally {
        setIsLoading(false);
      }
    }
    loadChat();
  }, [id]);

  const handleSend = async (content: string) => {
    if (!chat) return;
    const isOffline = !isSupabaseConfigured() || id.startsWith('local_');

    // 1. Save user message
    let userMsg: Message;
    if (isOffline) {
      userMsg = createOfflineMessage(id, 'user', content);
    } else {
      try {
        userMsg = await createMessage({
          chat_id: id,
          role: 'user',
          content
        });
      } catch (error) {
        console.warn("Failed to save message to server, saving offline:", error);
        userMsg = createOfflineMessage(id, 'user', content);
      }
    }
    setMessages(prev => [...prev, userMsg]);

    // 2. Start streaming
    const fullResponse = await stream(content, {
      mode: chat.primary_mode,
      dialect: chat.dialect,
      history: messages.slice(-5).map(m => ({ role: m.role, content: m.content }))
    });

    // 3. Save assistant response
    if (fullResponse) {
      let assistantMsg: Message;
      if (isOffline) {
        assistantMsg = createOfflineMessage(id, 'assistant', fullResponse);
      } else {
        try {
          assistantMsg = await createMessage({
            chat_id: id,
            role: 'assistant',
            content: fullResponse
          });
        } catch (error) {
          console.warn("Failed to save assistant message to server, saving offline:", error);
          assistantMsg = createOfflineMessage(id, 'assistant', fullResponse);
        }
      }
      setMessages(prev => [...prev, assistantMsg]);
    }
  };

  if (isLoading) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  return (
    <div className="flex h-screen w-full">
      <Sidebar />
      <div className="flex-1 flex flex-col relative overflow-hidden">
        {chat && (
          <div className="border-b border-border p-4 bg-background/50 backdrop-blur-sm z-10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="bg-foreground text-background text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                {chat.primary_mode}
              </span>
              <h2 className="text-sm font-medium">{chat.title}</h2>
            </div>
            <div className="text-xs text-muted-foreground font-mono uppercase tracking-widest">
              {chat.dialect}
            </div>
          </div>
        )}

        <MessageList 
          messages={messages} 
          isStreaming={isStreaming} 
          currentStream={currentStream} 
          dialect={chat?.dialect}
        />
        
        {chat && (
          <Composer 
            onSend={handleSend}
            isLoading={isStreaming}
            mode={chat.primary_mode}
            dialect={chat.dialect}
            onModeChange={async (newMode) => {
              setChat(prev => prev ? { ...prev, primary_mode: newMode } : null);
              const isOffline = !isSupabaseConfigured() || id.startsWith('local_');
              if (isOffline) {
                updateOfflineChatMode(id, newMode);
              } else {
                try {
                  await updateChatMode(id, newMode);
                } catch (error) {
                  console.error("Failed to update chat mode:", error);
                }
              }
            }}
            onDialectChange={async (newDialect) => {
              setChat(prev => prev ? { ...prev, dialect: newDialect } : null);
              const isOffline = !isSupabaseConfigured() || id.startsWith('local_');
              if (isOffline) {
                updateOfflineChatDialect(id, newDialect);
              } else {
                try {
                  await updateChatDialect(id, newDialect);
                } catch (error) {
                  console.error("Failed to update chat dialect:", error);
                }
              }
            }}
            isLocked={messages.length > 0}
            prefilledPrompt={prefilledPrompt}
          />
        )}
      </div>
    </div>
  );
}
