"use client";

import { useState } from "react";
import { DiffEditor } from "@monaco-editor/react";
import { X, Copy, Check, Info, ArrowLeftRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface DiffViewerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  originalSql: string;
  optimizedSql: string;
  dialect?: string;
  changes?: Array<{ change: string; rationale: string; impact?: string }>;
}

export function DiffViewerDrawer({
  isOpen,
  onClose,
  originalSql,
  optimizedSql,
  dialect = "postgresql",
  changes = []
}: DiffViewerDrawerProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyOptimized = () => {
    navigator.clipboard.writeText(optimizedSql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getLanguage = (dial: string) => {
    const d = dial.toLowerCase();
    if (d.includes("pg") || d.includes("postgres")) return "pgsql";
    if (d.includes("mysql")) return "mysql";
    return "sql";
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end overflow-hidden">
          {/* Backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-background/60 backdrop-blur-sm"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="relative w-full max-w-4xl bg-card border-l border-border shadow-2xl h-full flex flex-col z-10"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-border bg-secondary/10">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-green-500/15 text-green-500 flex items-center justify-center">
                  <ArrowLeftRight className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-base text-foreground flex items-center gap-2">
                    SQL Performance Diff
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Compare original (left) and optimized (right) queries side-by-side.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyOptimized}
                  className="px-3.5 py-1.5 bg-foreground text-background rounded-lg hover:bg-foreground/90 transition-colors text-xs font-semibold flex items-center gap-1.5"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-green-400" />
                      <span className="text-green-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Optimized SQL
                    </>
                  )}
                </button>
                <button
                  onClick={onClose}
                  className="p-1.5 hover:bg-secondary rounded-lg text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>

            {/* Split Screen Work Area */}
            <div className="flex-1 min-h-0 flex flex-col md:flex-row border-b border-border">
              {/* Diff Editor Panel (70%) */}
              <div className="flex-1 h-full min-h-[300px] flex flex-col border-r border-border bg-zinc-950">
                <div className="flex items-center justify-between px-4 py-2 bg-zinc-900/80 border-b border-border/40 font-mono text-[10px]">
                  <span className="text-red-400 font-bold uppercase tracking-wider">Before (Original)</span>
                  <span className="text-green-400 font-bold uppercase tracking-wider">After (Optimized)</span>
                </div>
                <div className="flex-1 relative min-h-0">
                  <DiffEditor
                    original={originalSql}
                    modified={optimizedSql}
                    language={getLanguage(dialect)}
                    theme="vs-dark"
                    options={{
                      readOnly: true,
                      originalEditable: false,
                      renderSideBySide: true,
                      minimap: { enabled: false },
                      fontSize: 12,
                      fontFamily: "var(--font-mono), JetBrains Mono, monospace",
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                      scrollbar: {
                        verticalScrollbarSize: 8,
                        horizontalScrollbarSize: 8
                      }
                    }}
                    loading={
                      <div className="absolute inset-0 flex items-center justify-center text-zinc-500 text-xs font-mono">
                        Comparing SQL versions...
                      </div>
                    }
                  />
                </div>
              </div>

              {/* Rationale & Changes Panel (30%) */}
              <div className="w-full md:w-80 h-full flex flex-col overflow-y-auto p-5 bg-secondary/10 space-y-4 shrink-0">
                <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1.5">
                  <Info className="h-3.5 w-3.5" />
                  Optimization Log
                </h4>

                {changes.length > 0 ? (
                  <div className="space-y-3.5">
                    {changes.map((change, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 bg-card border border-border/80 rounded-xl space-y-2 relative shadow-sm"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] bg-green-500/10 text-green-500 font-semibold px-2 py-0.5 rounded-full uppercase">
                            Opt #{idx + 1}
                          </span>
                          {change.impact && (
                            <span className="text-[9px] text-muted-foreground font-semibold">
                              {change.impact}
                            </span>
                          )}
                        </div>
                        <h5 className="font-semibold text-xs text-foreground leading-tight">
                          {change.change}
                        </h5>
                        <p className="text-[11px] text-muted-foreground leading-relaxed">
                          {change.rationale}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10">
                    <p className="text-xs text-muted-foreground italic">No detailed changes specified.</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
