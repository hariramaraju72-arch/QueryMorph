"use client";

import { Bot } from "lucide-react";

export default function Loading() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center space-y-4">
      <div className="w-10 h-10 rounded-xl bg-foreground flex items-center justify-center animate-pulse">
        <Bot className="h-5 w-5 text-background" />
      </div>
      <p className="text-xs font-mono text-muted-foreground animate-pulse uppercase tracking-widest">
        Morphing Viewport...
      </p>
    </div>
  );
}
