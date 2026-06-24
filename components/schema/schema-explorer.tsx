"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, Columns, Search, Database, HardDrive, Filter } from "lucide-react";
import { ParsedSchema, ParsedTable } from "@/lib/schema-parser";
import { motion, AnimatePresence } from "motion/react";

interface SchemaExplorerProps {
  parsedSchema: ParsedSchema | null;
  onAttachClick: () => void;
}

export function SchemaExplorer({ parsedSchema, onAttachClick }: SchemaExplorerProps) {
  const [expandedTables, setExpandedTables] = useState<Record<string, boolean>>({});
  const [filterQuery, setFilterQuery] = useState("");

  const toggleTable = (tableName: string) => {
    setExpandedTables(prev => ({
      ...prev,
      [tableName]: !prev[tableName]
    }));
  };

  const handleExpandAll = () => {
    if (!parsedSchema) return;
    const allExpanded: Record<string, boolean> = {};
    parsedSchema.tables.forEach(table => {
      allExpanded[table.name] = true;
    });
    setExpandedTables(allExpanded);
  };

  const handleCollapseAll = () => {
    setExpandedTables({});
  };

  const tables = parsedSchema?.tables || [];

  const filteredTables = tables.filter(table => {
    const tableMatch = table.name.toLowerCase().includes(filterQuery.toLowerCase());
    const columnMatch = table.columns.some(col => 
      col.name.toLowerCase().includes(filterQuery.toLowerCase()) || 
      col.type.toLowerCase().includes(filterQuery.toLowerCase())
    );
    return tableMatch || columnMatch;
  });

  return (
    <div className="space-y-3 flex flex-col h-full max-h-[300px]">
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-muted-foreground font-semibold">
          {tables.length} {tables.length === 1 ? "Table" : "Tables"} Active
        </span>
        {tables.length > 0 && (
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleExpandAll}
              className="text-[9px] text-muted-foreground hover:text-foreground transition-colors font-medium hover:underline"
            >
              Expand All
            </button>
            <span className="text-[9px] text-muted-foreground/40">|</span>
            <button
              onClick={handleCollapseAll}
              className="text-[9px] text-muted-foreground hover:text-foreground transition-colors font-medium hover:underline"
            >
              Collapse
            </button>
          </div>
        )}
      </div>

      {tables.length > 0 ? (
        <div className="space-y-2 flex flex-col flex-1 min-h-0">
          {/* Quick Search */}
          <div className="relative">
            <Search className="absolute left-2 top-2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Filter schema..."
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              className="w-full bg-secondary/30 border border-border rounded-lg pl-7 pr-2 py-1 text-[11px] placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-ring transition-all"
            />
          </div>

          {/* Table List Scroll Area */}
          <div className="flex-1 overflow-y-auto space-y-1.5 pr-0.5 custom-scrollbar">
            {filteredTables.length > 0 ? (
              filteredTables.map((table) => {
                const isExpanded = !!expandedTables[table.name];
                return (
                  <div key={table.name} className="border border-border/40 rounded-lg overflow-hidden bg-secondary/5">
                    {/* Table Header Row */}
                    <button
                      onClick={() => toggleTable(table.name)}
                      className="w-full flex items-center justify-between py-1.5 px-2.5 hover:bg-secondary/20 transition-all font-mono text-[11px] font-bold text-foreground"
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        {isExpanded ? (
                          <ChevronDown className="h-3 w-3 text-muted-foreground shrink-0" />
                        ) : (
                          <ChevronRight className="h-3 w-3 text-muted-foreground shrink-0" />
                        )}
                        <HardDrive className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <span className="truncate">{table.name}</span>
                      </div>
                      <span className="text-[9px] font-normal text-muted-foreground bg-secondary/40 px-1.5 py-0.5 rounded shrink-0">
                        {table.columns.length}
                      </span>
                    </button>

                    {/* Table Columns Dropdown */}
                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.15 }}
                          className="border-t border-border/30 overflow-hidden"
                        >
                          <div className="p-2 space-y-1 bg-secondary/5 font-mono text-[10px]">
                            {table.columns.map((col) => (
                              <div
                                key={col.name}
                                className="flex items-center justify-between py-0.5 px-1.5 hover:bg-secondary/10 rounded transition-colors group"
                              >
                                <div className="flex items-center gap-1.5 min-w-0 text-foreground/80">
                                  <Columns className="h-3 w-3 text-muted-foreground/50 shrink-0" />
                                  <span className="truncate">{col.name}</span>
                                </div>
                                <span className="text-muted-foreground/50 text-[9px] font-medium uppercase shrink-0">
                                  {col.type}
                                </span>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })
            ) : (
              <p className="text-[10px] text-muted-foreground/60 italic text-center py-4">No matching schema elements</p>
            )}
          </div>
        </div>
      ) : (
        <div className="text-center py-6 px-4 border border-dashed border-border rounded-xl bg-secondary/5">
          <Database className="h-6 w-6 text-muted-foreground/40 mx-auto mb-2" />
          <p className="text-[11px] text-muted-foreground mb-3">No schema attached to this chat yet.</p>
          <button
            onClick={onAttachClick}
            className="w-full bg-foreground text-background hover:bg-foreground/90 transition-colors py-1 px-3 rounded-md text-[10px] font-semibold"
          >
            Attach Schema SQL
          </button>
        </div>
      )}
    </div>
  );
}
