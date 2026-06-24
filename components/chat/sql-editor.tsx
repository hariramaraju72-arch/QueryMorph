"use client";

import { useState } from "react";
import Editor from "@monaco-editor/react";
import { Copy, Check, Download, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

interface SQLEditorProps {
  value: string;
  dialect?: string;
  height?: string | number;
  readOnly?: boolean;
  title?: string;
}

export function SQLEditor({
  value,
  dialect = "postgresql",
  height = "200px",
  readOnly = true,
  title = "SQL Output"
}: SQLEditorProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([value], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `querymorph_${dialect}_${Date.now()}.sql`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Map dialect to monaco supported languages
  const getLanguage = (dial: string) => {
    const d = dial.toLowerCase();
    if (d.includes("pg") || d.includes("postgres")) return "pgsql";
    if (d.includes("mysql")) return "mysql";
    return "sql";
  };

  return (
    <div className="rounded-xl border border-border overflow-hidden bg-zinc-950/90 shadow-sm flex flex-col w-full">
      {/* Editor Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-zinc-900 border-b border-border/60">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
          <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">{title}</span>
          <span className="text-[9px] font-mono text-zinc-500 bg-zinc-800 px-1.5 py-0.5 rounded uppercase">
            {dialect}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleDownload}
            className="text-[10px] text-zinc-400 hover:text-zinc-100 transition-colors flex items-center gap-1 bg-zinc-800/40 hover:bg-zinc-800 px-2 py-1 rounded"
          >
            <Download className="h-3 w-3" />
            Download
          </button>
          <button
            onClick={handleCopy}
            className="text-[10px] text-zinc-400 hover:text-zinc-100 transition-colors flex items-center gap-1 bg-zinc-800/40 hover:bg-zinc-800 px-2 py-1 rounded"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-green-400" />
                <span className="text-green-400 font-semibold">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                Copy SQL
              </>
            )}
          </button>
        </div>
      </div>

      {/* Editor Wrapper */}
      <div className="relative flex-1 min-h-[140px]" style={{ height }}>
        <Editor
          height={height}
          language={getLanguage(dialect)}
          theme="vs-dark"
          value={value}
          options={{
            readOnly,
            domReadOnly: readOnly,
            minimap: { enabled: false },
            fontSize: 12,
            fontFamily: "var(--font-mono), JetBrains Mono, monospace",
            lineNumbers: "on",
            glyphMargin: false,
            folding: false,
            lineDecorationsWidth: 10,
            lineNumbersMinChars: 3,
            scrollBeyondLastLine: false,
            automaticLayout: true,
            scrollbar: {
              vertical: "visible",
              horizontal: "auto",
              useShadows: false,
              verticalScrollbarSize: 8,
              horizontalScrollbarSize: 8
            },
            overviewRulerBorder: false,
            overviewRulerLanes: 0,
            hideCursorInOverviewRuler: true
          }}
          loading={
            <div className="absolute inset-0 flex items-center justify-center bg-zinc-950 text-zinc-500 text-xs font-mono">
              Initializing SQL editor...
            </div>
          }
        />
      </div>
    </div>
  );
}
