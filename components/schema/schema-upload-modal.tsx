"use client";

import { useState, useRef } from "react";
import { Upload, X, Code, FileText, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { parseSqlSchema, ParsedSchema } from "@/lib/schema-parser";

interface SchemaUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (rawSchema: string, parsedSchema: ParsedSchema) => Promise<void>;
  initialRawSchema?: string;
}

export function SchemaUploadModal({
  isOpen,
  onClose,
  onSave,
  initialRawSchema = ""
}: SchemaUploadModalProps) {
  const [activeTab, setActiveTab] = useState<"upload" | "paste">("upload");
  const [rawSchema, setRawSchema] = useState(initialRawSchema);
  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsedPreview, setParsedPreview] = useState<ParsedSchema | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = async (file: File) => {
    if (!file.name.endsWith(".sql") && !file.name.endsWith(".txt")) {
      setError("Please upload a .sql database schema file.");
      return;
    }
    
    setError(null);
    setFileName(file.name);
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      setRawSchema(text);
      try {
        const parsed = parseSqlSchema(text);
        setParsedPreview(parsed);
      } catch (err) {
        console.error("Failed parsing uploaded schema", err);
      }
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handlePasteChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setRawSchema(val);
    if (val.trim()) {
      try {
        const parsed = parseSqlSchema(val);
        setParsedPreview(parsed);
      } catch (err) {
        // Safe ignore
      }
    } else {
      setParsedPreview(null);
    }
  };

  const handleSave = async () => {
    if (!rawSchema.trim()) {
      setError("Please provide a valid SQL schema.");
      return;
    }

    const parsed = parseSqlSchema(rawSchema);
    if (parsed.tables.length === 0) {
      setError("Could not parse any tables. Ensure your SQL contains CREATE TABLE statements.");
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      await onSave(rawSchema, parsed);
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to attach schema");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: "spring", duration: 0.4 }}
            className="relative w-full max-w-2xl bg-card border border-border rounded-xl shadow-lg flex flex-col max-h-[85vh] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-border">
              <div>
                <h3 className="font-display font-semibold text-lg text-foreground">Attach Database Schema</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Provide DDL CREATE TABLE statements to customize your QueryMorph context.
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-secondary rounded-lg text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Content Tabs */}
            <div className="flex border-b border-border bg-secondary/20 px-4">
              <button
                onClick={() => setActiveTab("upload")}
                className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all ${
                  activeTab === "upload"
                    ? "border-foreground text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                <Upload className="h-3.5 w-3.5" />
                Upload File
              </button>
              <button
                onClick={() => setActiveTab("paste")}
                className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all ${
                  activeTab === "paste"
                    ? "border-foreground text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                <Code className="h-3.5 w-3.5" />
                Paste SQL
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {error && (
                <div className="flex items-start gap-2 p-3.5 bg-red-500/10 border border-red-500/20 rounded-lg text-xs text-red-400">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <div>{error}</div>
                </div>
              )}

              {activeTab === "upload" ? (
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[180px] ${
                    dragActive
                      ? "border-foreground bg-secondary/40 scale-[0.99]"
                      : "border-border hover:border-foreground/40 hover:bg-secondary/20"
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".sql,.txt"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center mb-4">
                    <Upload className="h-5 w-5 text-muted-foreground" />
                  </div>
                  {fileName ? (
                    <div className="flex items-center gap-2 text-sm text-foreground font-medium">
                      <FileText className="h-4 w-4 text-blue-500" />
                      {fileName}
                    </div>
                  ) : (
                    <>
                      <p className="text-sm font-medium text-foreground">
                        Drag & drop your .sql file, or <span className="underline text-blue-500">browse</span>
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Supports DDL schema definitions in ANSI SQL formats.
                      </p>
                    </>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
                    SQL DDL Statements
                  </label>
                  <textarea
                    value={rawSchema}
                    onChange={handlePasteChange}
                    placeholder="CREATE TABLE users (&#10;  id SERIAL PRIMARY KEY,&#10;  email VARCHAR(255) NOT NULL,&#10;  created_at TIMESTAMP DEFAULT now()&#10;);"
                    className="w-full bg-secondary/20 border border-border rounded-xl p-4 text-xs font-mono min-h-[180px] focus:outline-none focus:ring-1 focus:ring-ring focus:border-transparent transition-all resize-y"
                  />
                </div>
              )}

              {/* Parsed Preview Section */}
              {parsedPreview && parsedPreview.tables.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      Parsed Schema Preview
                    </h4>
                    <span className="text-[10px] bg-secondary px-2 py-0.5 rounded-full font-semibold">
                      {parsedPreview.tables.length} {parsedPreview.tables.length === 1 ? "Table" : "Tables"} detected
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[180px] overflow-y-auto pr-1">
                    {parsedPreview.tables.map((table, i) => (
                      <div key={i} className="p-3 bg-secondary/10 border border-border/60 rounded-lg space-y-1.5">
                        <div className="font-mono text-xs font-bold text-foreground flex items-center gap-1">
                          <span className="text-[10px] text-muted-foreground bg-secondary px-1.5 py-0.5 rounded font-normal">TBL</span>
                          {table.name}
                        </div>
                        <div className="space-y-0.5 font-mono text-[10px] text-muted-foreground">
                          {table.columns.length > 0 ? (
                            table.columns.map((col, cIdx) => (
                              <div key={cIdx} className="flex justify-between">
                                <span className="text-foreground/80">{col.name}</span>
                                <span className="text-muted-foreground/50 text-[9px] uppercase">{col.type}</span>
                              </div>
                            ))
                          ) : (
                            <span className="italic">No columns detected</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-end gap-3 p-5 border-t border-border bg-secondary/10">
              <button
                onClick={onClose}
                disabled={isSaving}
                className="px-4 py-2 border border-border rounded-lg text-xs font-semibold hover:bg-secondary transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving || !rawSchema.trim()}
                className="px-4 py-2 bg-foreground text-background rounded-lg hover:bg-foreground/90 disabled:opacity-50 transition-colors text-xs font-semibold flex items-center gap-2"
              >
                {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Attach Schema
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
