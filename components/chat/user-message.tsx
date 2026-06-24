"use client";

import { User } from "lucide-react";

interface UserMessageProps {
  content: string;
}

export function UserMessage({ content }: UserMessageProps) {
  return (
    <div className="flex gap-4 group">
      <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
        <User className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="flex-1 space-y-2">
        <div className="font-semibold text-xs text-muted-foreground uppercase tracking-wider">You</div>
        <div className="text-sm leading-relaxed whitespace-pre-wrap font-mono bg-secondary/20 p-4 rounded-xl border border-border/50">
          {content}
        </div>
      </div>
    </div>
  );
}
