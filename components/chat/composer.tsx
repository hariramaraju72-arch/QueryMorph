"use client";

import { useState, useEffect, useRef } from "react";
import { Send, Loader2 } from "lucide-react";
import { DatabaseMode, SQLDialect } from "@/types";
import { cn } from "@/lib/utils";

interface ComposerProps {
  onSend: (content: string) => void;
  isLoading: boolean;
  mode: DatabaseMode;
  dialect: SQLDialect;
  onModeChange: (mode: DatabaseMode) => void;
  onDialectChange: (dialect: SQLDialect) => void;
  isLocked?: boolean;
  prefilledPrompt?: string;
}

export function Composer({
  onSend,
  isLoading,
  mode,
  dialect,
  onModeChange,
  onDialectChange,
  isLocked,
  prefilledPrompt
}: ComposerProps) {
  const [content, setContent] = useState(prefilledPrompt || "");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (prefilledPrompt) {
      setContent(prefilledPrompt);
    }
  }, [prefilledPrompt]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, []);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!content.trim() || isLoading) return;
    onSend(content);
    setContent("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      handleSubmit();
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 bg-background border-t border-border sticky bottom-0">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {!isLocked && (
            <div className="flex bg-secondary/50 rounded-lg p-1 shrink-0">
              {(['generate', 'explain', 'review', 'optimize'] as DatabaseMode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => onModeChange(m)}
                  className={cn(
                    "px-3 py-1 text-xs font-medium rounded-md capitalize transition-all",
                    mode === m ? "bg-foreground text-background shadow-sm" : "hover:text-foreground text-muted-foreground"
                  )}
                >
                  {m}
                </button>
              ))}
            </div>
          )}
          
          <select 
            value={dialect}
            onChange={(e) => onDialectChange(e.target.value as SQLDialect)}
            className="bg-secondary/50 border-none rounded-lg px-3 py-1.5 text-xs font-medium focus:ring-0 cursor-pointer hover:bg-secondary transition-colors"
          >
            <option value="postgresql">PostgreSQL</option>
            <option value="mysql">MySQL</option>
            <option value="sqlite">SQLite</option>
          </select>
        </div>

        <form onSubmit={handleSubmit} className="relative group">
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isLocked ? "Send a follow-up..." : "Describe your query or paste SQL..."}
            className="w-full bg-secondary/30 border border-border rounded-xl py-4 pl-4 pr-14 text-sm min-h-[100px] max-h-[400px] focus:outline-none focus:ring-1 focus:ring-ring focus:border-transparent transition-all resize-none font-mono"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !content.trim()}
            className="absolute bottom-4 right-4 p-2 bg-foreground text-background rounded-lg hover:bg-foreground/90 disabled:opacity-50 disabled:hover:bg-foreground transition-all"
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </button>
          <div className="absolute bottom-4 left-4 text-[10px] text-muted-foreground pointer-events-none opacity-0 group-focus-within:opacity-100 transition-opacity">
            Press Cmd + Enter to send
          </div>
        </form>
      </div>
    </div>
  );
}
