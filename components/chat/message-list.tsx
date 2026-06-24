"use client";

import { Message } from "@/types";
import { AssistantMessage } from "./assistant-message";
import { UserMessage } from "./user-message";
import { useEffect, useRef } from "react";

interface MessageListProps {
  messages: Message[];
  isStreaming?: boolean;
  currentStream?: string;
  dialect?: string;
}

export function MessageList({ messages, isStreaming, currentStream, dialect }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, currentStream]);

  const getPrecedingUserMessage = (idx: number) => {
    for (let i = idx - 1; i >= 0; i--) {
      if (messages[i].role === 'user') {
        return messages[i].content;
      }
    }
    return "";
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 py-8 space-y-8">
      <div className="max-w-4xl mx-auto space-y-12 pb-20">
        {messages.map((message, idx) => (
          message.role === 'user' ? (
            <UserMessage key={message.id} content={message.content} />
          ) : (
            <AssistantMessage 
              key={message.id} 
              content={message.content} 
              metadata={message.metadata}
              prompt={getPrecedingUserMessage(idx)}
              dialect={dialect}
            />
          )
        ))}
        
        {isStreaming && currentStream && (
          <AssistantMessage 
            content={currentStream} 
            isStreaming={true} 
            dialect={dialect}
          />
        )}
        
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
