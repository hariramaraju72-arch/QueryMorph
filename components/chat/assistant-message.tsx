"use client";

import { MessageMetadata } from "@/types";
import { 
  Bot, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight, 
  Check, 
  Zap, 
  Plus, 
  FileText, 
  Activity,
  Maximize2,
  Share2,
  Loader2
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { SQLEditor } from "./sql-editor";
import { DiffViewerDrawer } from "./diff-viewer-drawer";
import { generateShareTokenAction } from "@/actions/share";

interface AssistantMessageProps {
  content: string;
  metadata?: MessageMetadata;
  isStreaming?: boolean;
  prompt?: string;
  dialect?: string;
}

// Regex utility to extract a field's partial value from a streaming JSON string
function extractStreamingField(jsonStr: string, fieldName: string): string {
  try {
    // Attempt standard parse first if string is fully closed
    const parsed = JSON.parse(jsonStr);
    if (parsed.payload && parsed.payload[fieldName]) {
      return typeof parsed.payload[fieldName] === 'string' 
        ? parsed.payload[fieldName] 
        : JSON.stringify(parsed.payload[fieldName]);
    }
  } catch (e) {
    // Fall back to regex parsing for open streaming JSON
  }

  const regex = new RegExp(`"${fieldName}"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"`);
  const match = jsonStr.match(regex);
  if (match && match[1]) {
    return match[1]
      .replace(/\\n/g, "\n")
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, '\\')
      .replace(/\\t/g, "\t");
  }

  // Handle arrays like assumptions, changes, issues, etc.
  if (["assumptions", "breakdown", "issues", "bestPractices", "changes"].includes(fieldName)) {
    try {
      // Find the start of the array
      const arrIndex = jsonStr.indexOf(`"${fieldName}"`);
      if (arrIndex !== -1) {
        let bracketCount = 0;
        let start = -1;
        let end = -1;
        for (let i = arrIndex; i < jsonStr.length; i++) {
          if (jsonStr[i] === '[') {
            if (bracketCount === 0) start = i;
            bracketCount++;
          } else if (jsonStr[i] === ']') {
            bracketCount--;
            if (bracketCount === 0) {
              end = i + 1;
              break;
            }
          }
        }
        if (start !== -1) {
          const rawArrStr = end !== -1 ? jsonStr.substring(start, end) : jsonStr.substring(start) + "]";
          return JSON.parse(rawArrStr);
        }
      }
    } catch (e) {
      // Partially streamed array, skip
    }
  }

  return "";
}

export function AssistantMessage({ content, metadata, isStreaming, prompt, dialect }: AssistantMessageProps) {
  const [isDiffOpen, setIsDiffOpen] = useState(false);
  const [shareStatus, setShareStatus] = useState<"idle" | "loading" | "copied">("idle");

  // Determine current active mode
  let mode: string = metadata?.contractType || "";
  if (isStreaming && !mode) {
    if (content.includes('"contractType"')) {
      const match = content.match(/"contractType"\s*:\s*"([^"]+)"/);
      if (match) mode = match[1];
    }
  }
  // Default fallback
  if (!mode) mode = "generate";

  // Parse payload (either fully parsed from metadata, or extracted from stream)
  let sql = metadata?.payload?.sql || extractStreamingField(content, "sql");
  let explanation = metadata?.payload?.explanation || extractStreamingField(content, "explanation");
  
  let assumptions: string[] = [];
  try {
    assumptions = metadata?.payload?.assumptions || extractStreamingField(content, "assumptions") || [];
  } catch (e) {}

  let summary = metadata?.payload?.summary || extractStreamingField(content, "summary");
  let resultDescription = metadata?.payload?.resultDescription || extractStreamingField(content, "resultDescription");
  
  let breakdown: Array<{ clause: string; explanation: string }> = [];
  try {
    breakdown = metadata?.payload?.breakdown || extractStreamingField(content, "breakdown") || [];
  } catch (e) {}

  let issues: Array<{ item: string; issue: string; fix: string }> = [];
  try {
    issues = metadata?.payload?.issues || extractStreamingField(content, "issues") || [];
  } catch (e) {}

  let bestPractices: Array<{ item: string; recommendation: string }> = [];
  try {
    bestPractices = metadata?.payload?.bestPractices || extractStreamingField(content, "bestPractices") || [];
  } catch (e) {}

  let originalSql = metadata?.payload?.originalSql || extractStreamingField(content, "originalSql");
  let optimizedSql = metadata?.payload?.optimizedSql || extractStreamingField(content, "optimizedSql");
  
  let changes: Array<{ change: string; rationale: string; impact?: string }> = [];
  try {
    changes = metadata?.payload?.changes || extractStreamingField(content, "changes") || [];
  } catch (e) {}

  // If we can't extract JSON structured data (e.g. streaming fallback/error), show content directly
  const isPlainMarkdown = !content.trim().startsWith("{") && !metadata;

  const handleShare = async () => {
    if (shareStatus === "copied" || isStreaming) return;
    setShareStatus("loading");
    try {
      const shareData = {
        prompt: prompt || "Custom Query",
        sql: sql || optimizedSql || "",
        explanation: explanation || summary || resultDescription || "",
        mode,
        dialect: dialect || "postgresql",
        timestamp: new Date().toISOString(),
      };
      
      const token = await generateShareTokenAction(shareData);
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const shareUrl = `${origin}/share/${token}`;
      
      await navigator.clipboard.writeText(shareUrl);
      setShareStatus("copied");
      setTimeout(() => setShareStatus("idle"), 2500);
    } catch (e) {
      console.error("Failed to share", e);
      setShareStatus("idle");
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-4 group"
    >
      {/* Bot Avatar */}
      <div className="w-8 h-8 rounded-lg bg-foreground flex items-center justify-center shrink-0 shadow-sm border border-border/10">
        <Bot className="h-4 w-4 text-background" />
      </div>

      <div className="flex-1 space-y-4 overflow-hidden">
        {/* Name Header */}
        <div className="flex items-center justify-between">
          <div className="font-semibold text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
            QueryMorph
            {isStreaming && <Sparkles className="h-3 w-3 animate-pulse text-foreground" />}
          </div>

          {!isStreaming && !isPlainMarkdown && (
            <button
              onClick={handleShare}
              disabled={shareStatus === "loading"}
              className="text-[10px] text-muted-foreground hover:text-foreground flex items-center gap-1 bg-secondary/30 hover:bg-secondary px-2 py-1 rounded transition-colors"
            >
              {shareStatus === "loading" ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : shareStatus === "copied" ? (
                <Check className="h-3 w-3 text-green-500" />
              ) : (
                <Share2 className="h-3 w-3" />
              )}
              <span>{shareStatus === "copied" ? "Link Copied!" : "Share Result"}</span>
            </button>
          )}
        </div>

        {/* Dynamic Display Area */}
        {isPlainMarkdown ? (
          <div className="prose prose-invert max-w-none text-sm leading-relaxed text-foreground/90 whitespace-pre-wrap">
            {content}
          </div>
        ) : (
          <div className="space-y-6">
            
            {/* 1. GENERATE MODE */}
            {mode === "generate" && (
              <div className="space-y-5">
                {sql && (
                  <SQLEditor 
                    value={sql} 
                    title="Generated SQL Query" 
                    height="240px" 
                  />
                )}

                {explanation && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5" />
                      Explanation
                    </h4>
                    <div className="p-4 bg-secondary/10 border border-border/60 rounded-xl text-sm leading-relaxed text-foreground/80 whitespace-pre-wrap">
                      {explanation}
                    </div>
                  </div>
                )}

                {assumptions && assumptions.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Key Assumptions
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {assumptions.map((item, idx) => (
                        <div key={idx} className="flex items-start gap-2.5 p-3 bg-card border border-border/60 rounded-lg text-xs text-foreground/75 shadow-sm">
                          <Plus className="h-4 w-4 text-zinc-400 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 2. EXPLAIN MODE */}
            {mode === "explain" && (
              <div className="space-y-5">
                {summary && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
                      Query Summary
                    </h4>
                    <div className="text-base font-semibold text-foreground/90 leading-snug">
                      {summary}
                    </div>
                  </div>
                )}

                {breakdown && breakdown.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest flex items-center gap-1.5">
                      <Activity className="h-3.5 w-3.5" />
                      Structural Clause Breakdown
                    </h4>
                    <div className="space-y-2.5">
                      {breakdown.map((item, idx) => (
                        <div key={idx} className="flex flex-col md:flex-row gap-2 md:gap-4 p-3.5 bg-secondary/5 border border-border/40 rounded-xl shadow-sm">
                          <div className="md:w-32 shrink-0">
                            <span className="font-mono text-xs font-extrabold text-foreground bg-secondary px-2.5 py-1 rounded">
                              {item.clause}
                            </span>
                          </div>
                          <div className="text-xs text-foreground/85 leading-relaxed flex-1">
                            {item.explanation}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {resultDescription && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
                      Expected Output Set Description
                    </h4>
                    <div className="p-4 bg-secondary/10 border border-border/60 rounded-xl text-xs leading-relaxed text-foreground/80">
                      {resultDescription}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 3. REVIEW MODE */}
            {mode === "review" && (
              <div className="space-y-5">
                {issues && issues.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold text-red-500 uppercase tracking-widest flex items-center gap-1.5">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Identified Faults & Fixes
                    </h4>
                    <div className="space-y-3">
                      {issues.map((issue, idx) => (
                        <div key={idx} className="border border-red-500/20 bg-red-500/5 rounded-xl overflow-hidden">
                          {/* Issue Title Header */}
                          <div className="px-4 py-2.5 bg-red-500/10 border-b border-red-500/20 font-semibold text-xs text-red-400 flex items-center gap-2">
                            <span className="bg-red-500 text-background px-1.5 py-0.5 rounded text-[9px] font-bold">FAULT</span>
                            {issue.item}
                          </div>
                          {/* Details */}
                          <div className="p-4 space-y-3 text-xs">
                            <p className="text-foreground/80 leading-relaxed"><strong className="text-red-400 font-medium">Issue:</strong> {issue.issue}</p>
                            <div className="p-3 bg-zinc-950 rounded-lg font-mono text-[11px] text-green-400 border border-border/40">
                              <span className="text-[10px] text-zinc-500 block mb-1 uppercase tracking-wider">Suggested Fix:</span>
                              {issue.fix}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {bestPractices && bestPractices.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold text-green-500 uppercase tracking-widest flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Best Practice Recommendations
                    </h4>
                    <div className="grid grid-cols-1 gap-2.5">
                      {bestPractices.map((item, idx) => (
                        <div key={idx} className="p-3.5 bg-green-500/5 border border-green-500/15 rounded-xl text-xs space-y-1">
                          <h5 className="font-bold text-foreground flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                            {item.item}
                          </h5>
                          <p className="text-foreground/75 leading-relaxed pl-3">
                            {item.recommendation}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 4. OPTIMIZE MODE */}
            {mode === "optimize" && (
              <div className="space-y-5">
                {/* side-by-side prompt card */}
                {optimizedSql && originalSql && (
                  <div className="p-5 border border-green-500/25 bg-green-500/5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
                    <div className="space-y-1 text-center sm:text-left">
                      <h4 className="font-semibold text-sm text-foreground flex items-center justify-center sm:justify-start gap-1.5">
                        <Zap className="h-4 w-4 text-green-500" />
                        Performance Optimization Complete
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        Ready to view performance differences and index recommendations.
                      </p>
                    </div>
                    <button
                      onClick={() => setIsDiffOpen(true)}
                      className="px-4 py-2 bg-foreground text-background font-semibold text-xs rounded-lg hover:bg-foreground/90 transition-all flex items-center gap-2 shrink-0 shadow-sm"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                      Compare SQL Diff
                    </button>
                  </div>
                )}

                {optimizedSql && (
                  <SQLEditor 
                    value={optimizedSql} 
                    title="Optimized SQL Query" 
                    height="240px" 
                  />
                )}

                {changes && changes.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
                      Optimization Log
                    </h4>
                    <div className="space-y-2.5">
                      {changes.map((item, idx) => (
                        <div key={idx} className="p-3.5 bg-card border border-border/60 rounded-xl text-xs space-y-1 shadow-sm">
                          <div className="flex items-center justify-between font-bold">
                            <span className="text-foreground">{item.change}</span>
                            {item.impact && (
                              <span className="text-[10px] text-green-500 bg-green-500/10 px-2 py-0.5 rounded-full uppercase">
                                {item.impact}
                              </span>
                            )}
                          </div>
                          <p className="text-muted-foreground leading-relaxed">
                            {item.rationale}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Diff Viewer Drawer */}
                {originalSql && optimizedSql && (
                  <DiffViewerDrawer
                    isOpen={isDiffOpen}
                    onClose={() => setIsDiffOpen(false)}
                    originalSql={originalSql}
                    optimizedSql={optimizedSql}
                    changes={changes}
                  />
                )}
              </div>
            )}

          </div>
        )}
      </div>
    </motion.div>
  );
}
