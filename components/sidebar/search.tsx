"use client";

import { useState } from "react";
import { Search as SearchIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ConversationSearchProps {
  onSearch: (query: string) => void;
  className?: string;
}

export function ConversationSearch({ onSearch, className }: ConversationSearchProps) {
  const [query, setQuery] = useState("");

  const handleClear = () => {
    setQuery("");
    onSearch("");
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    onSearch(val);
  };

  return (
    <div className={cn("relative group", className)}>
      <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-muted-foreground transition-colors group-focus-within:text-foreground">
        <SearchIcon className="h-4 w-4" />
      </div>
      <input
        type="text"
        value={query}
        onChange={handleChange}
        suppressHydrationWarning
        placeholder="Search conversations..."
        className="w-full bg-secondary/50 border border-border rounded-lg py-2 pl-10 pr-10 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring focus:bg-secondary transition-all"
      />
      {query && (
        <button
          onClick={handleClear}
          suppressHydrationWarning
          className="absolute inset-y-0 right-3 flex items-center text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
