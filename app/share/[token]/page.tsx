"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { decodeShareToken, ShareData } from "@/lib/share";
import { SQLEditor } from "@/components/chat/sql-editor";
import { Bot, Calendar, Database, Sparkles, Terminal, ArrowRight, Share2, AlertCircle } from "lucide-react";
import { motion } from "motion/react";

export default function SharePage() {
  const { token } = useParams() as { token: string };
  const router = useRouter();
  const [data, setData] = useState<ShareData | null>(null);
  const [error, setError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (token) {
      const decoded = decodeShareToken(token);
      if (decoded) {
        setData(decoded);
        if (typeof window !== "undefined") {
          document.title = `${decoded.prompt.slice(0, 30)}... | Shared QueryMorph Insight`;
        }
      } else {
        setError(true);
      }
      setIsLoading(false);
    }
  }, [token]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center space-y-4">
        <div className="w-10 h-10 rounded-xl bg-foreground flex items-center justify-center animate-pulse">
          <Bot className="h-5 w-5 text-background" />
        </div>
        <p className="text-xs font-mono text-muted-foreground animate-pulse uppercase tracking-widest">
          Loading Shared Query...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center space-y-6">
        <div className="w-12 h-12 rounded-full bg-red-500/10 text-red-400 flex items-center justify-center">
          <AlertCircle className="h-6 w-6" />
        </div>
        <div className="space-y-2 max-w-sm">
          <h1 className="font-display font-semibold text-lg">Invalid or Expired Link</h1>
          <p className="text-sm text-muted-foreground">
            This share link appears to be malformed or expired. Please check the URL and try again.
          </p>
        </div>
        <button
          onClick={() => router.push("/")}
          className="px-4 py-2 bg-foreground text-background font-semibold text-xs rounded-lg hover:bg-foreground/90 transition-all"
        >
          Go to QueryMorph
        </button>
      </div>
    );
  }

  const formattedDate = new Date(data.timestamp).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-foreground selection:text-background">
      {/* Top Navbar */}
      <header className="border-b border-border/60 bg-background/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => router.push("/")}>
            <div className="w-8 h-8 rounded-lg bg-foreground flex items-center justify-center">
              <Bot className="h-4.5 w-4.5 text-background" />
            </div>
            <span className="font-display font-bold text-sm tracking-tight">QueryMorph</span>
            <span className="text-[10px] bg-secondary px-2 py-0.5 rounded text-muted-foreground font-mono uppercase tracking-widest">
              Shared Insight
            </span>
          </div>
          <button
            onClick={() => router.push("/")}
            className="px-4 py-2 bg-foreground text-background font-semibold text-xs rounded-lg hover:bg-foreground/90 transition-all flex items-center gap-1.5 shadow-sm"
          >
            Try QueryMorph
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-10 space-y-8">
        {/* Metadata Badges & Title */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="bg-foreground text-background text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
              {data.mode} mode
            </span>
            <span className="bg-secondary text-foreground text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider font-mono">
              {data.dialect}
            </span>
            <div className="flex items-center gap-1 text-xs text-muted-foreground font-mono ml-auto">
              <Calendar className="h-3.5 w-3.5" />
              <span>{formattedDate}</span>
            </div>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground leading-tight">
            AI SQL Result Insight
          </h1>
        </motion.div>

        {/* Prompt Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-5 bg-secondary/10 border border-border/60 rounded-2xl space-y-2"
        >
          <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest flex items-center gap-1.5">
            <Terminal className="h-3.5 w-3.5" />
            Original User Request
          </div>
          <p className="text-sm font-mono text-foreground/90 leading-relaxed whitespace-pre-wrap">
            {data.prompt}
          </p>
        </motion.div>

        {/* SQL Output Editor */}
        {data.sql && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-2"
          >
            <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest flex items-center gap-1.5">
              <Database className="h-3.5 w-3.5" />
              Generated query code
            </div>
            <SQLEditor value={data.sql} dialect={data.dialect} title="Result Query" height="280px" />
          </motion.div>
        )}

        {/* Explanation Card */}
        {data.explanation && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-3"
          >
            <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-zinc-400" />
              Analytical breakdown & explanation
            </div>
            <div className="p-6 bg-card border border-border/80 rounded-2xl text-sm leading-relaxed text-foreground/80 whitespace-pre-wrap shadow-sm">
              {data.explanation}
            </div>
          </motion.div>
        )}

        {/* CTA Footer Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="pt-10 border-t border-border/60 text-center space-y-4"
        >
          <h2 className="font-display font-bold text-lg">Create and optimize your own database queries</h2>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            QueryMorph parses database schemas and converts natural language specifications to production-grade SQL with sub-second response times.
          </p>
          <button
            onClick={() => router.push("/")}
            className="px-6 py-2.5 bg-foreground text-background font-bold text-xs rounded-xl hover:bg-foreground/90 transition-all inline-flex items-center gap-2 shadow-sm"
          >
            Launch QueryMorph Workspace
            <ArrowRight className="h-4 w-4" />
          </button>
        </motion.div>
      </main>
    </div>
  );
}
