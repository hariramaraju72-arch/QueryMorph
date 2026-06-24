"use client";

import { Sidebar } from "@/components/sidebar/sidebar";
import { createChat } from "@/actions/chat";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Bot, Database, Sparkles, Zap, ShieldCheck, HelpCircle } from "lucide-react";
import { isSupabaseConfigured, createOfflineChat } from "@/lib/offline-storage";
import { motion } from "motion/react";

export default function WorkspaceEmptyStatePage() {
  const router = useRouter();
  const [isCreating, setIsCreating] = useState(false);

  const handleTemplateClick = async (promptText: string) => {
    setIsCreating(true);
    try {
      if (!isSupabaseConfigured()) {
        const chat = createOfflineChat("generate", "postgresql");
        router.push(`/chat/${chat.id}?prompt=${encodeURIComponent(promptText)}`);
        return;
      }

      const chat = await createChat({
        mode: "generate",
        dialect: "postgresql",
      });
      router.push(`/chat/${chat.id}?prompt=${encodeURIComponent(promptText)}`);
    } catch (error) {
      console.warn("Failed to create chat on server, falling back to offline mode:", error);
      try {
        const chat = createOfflineChat("generate", "postgresql");
        router.push(`/chat/${chat.id}?prompt=${encodeURIComponent(promptText)}`);
      } catch (err) {
        console.error("Failed to create offline chat:", err);
        setIsCreating(false);
      }
    }
  };

  const starterTemplates = [
    { title: "Top 10 Customers", prompt: "Write a query to find our top 10 customers based on total order revenue in the past year.", desc: "Revenue analyzer" },
    { title: "No Orders", prompt: "Write a query to identify all customers who have not placed any orders since their account creation.", desc: "Orphaned accounts" },
    { title: "Monthly Revenue", prompt: "Write a query calculating the monthly recurring revenue (MRR) grouped by product category.", desc: "Sales reporting" },
    { title: "Best Sellers", prompt: "Write an optimized query displaying the best selling products by total quantity sold, including supplier details.", desc: "Inventory insights" },
    { title: "Duplicate Records", prompt: "Write a query to find and list all duplicate records in our users table based on email addresses.", desc: "Data hygiene" },
    { title: "Orphan Records", prompt: "Write a query to find orphan records in the order_items table where the associated order_id no longer exists.", desc: "Integrity check" },
  ];

  const features = [
    { icon: <Sparkles className="h-4 w-4 text-amber-400" />, name: "AI Generation", text: "Convert complex descriptions to optimized SQL queries instantly." },
    { icon: <Database className="h-4 w-4 text-blue-400" />, name: "Schema Awareness", text: "Parse table columns, types, and relations for precision queries." },
    { icon: <ShieldCheck className="h-4 w-4 text-green-400" />, name: "SQL Auditing", text: "Scan queries for syntax issues, security vulnerabilities, or bugs." },
    { icon: <Zap className="h-4 w-4 text-purple-400" />, name: "Performance Review", text: "Compare and optimize complex query executions side by side." },
  ];

  return (
    <main className="flex h-screen w-full selection:bg-foreground selection:text-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-12 overflow-y-auto relative bg-background">
        {isCreating && (
          <div className="absolute inset-0 bg-background/50 backdrop-blur-sm z-50 flex items-center justify-center">
            <div className="flex flex-col items-center space-y-3">
              <Loader2 className="h-8 w-8 animate-spin text-foreground" />
              <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Initializing session...</p>
            </div>
          </div>
        )}

        <div className="max-w-3xl w-full mx-auto space-y-12">
          {/* Logo & Tagline */}
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-4"
          >
            <div className="inline-flex w-14 h-14 rounded-2xl bg-foreground items-center justify-center shadow-lg mb-2">
              <Bot className="h-7 w-7 text-background" />
            </div>
            <h1 className="font-display text-4xl font-bold tracking-tight text-foreground">
              QueryMorph Workspace
            </h1>
            <p className="text-muted-foreground text-sm max-w-md mx-auto leading-relaxed">
              Design, analyze, audit, and optimize your database queries with a schema-aware AI companion.
            </p>
          </motion.div>

          {/* Starter Templates */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-border/40 pb-2">
              <HelpCircle className="h-4 w-4 text-muted-foreground" />
              <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
                Starter templates
              </h2>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 w-full">
              {starterTemplates.map((item, idx) => (
                <motion.button
                  key={idx}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  onClick={() => handleTemplateClick(item.prompt)}
                  className="group p-4 bg-secondary/15 hover:bg-secondary/40 border border-border/60 hover:border-foreground/40 rounded-xl text-left transition-all flex flex-col justify-between h-28 cursor-pointer shadow-sm hover:shadow"
                >
                  <h3 className="font-bold text-xs text-foreground group-hover:translate-x-0.5 transition-transform">
                    {item.title}
                  </h3>
                  <p className="text-[10px] text-muted-foreground leading-snug line-clamp-2 mt-1">
                    {item.prompt}
                  </p>
                  <span className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground/60 mt-auto pt-2 block">
                    {item.desc}
                  </span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Highlights */}
          <div className="space-y-4 pt-4">
            <div className="flex items-center gap-2 border-b border-border/40 pb-2">
              <Zap className="h-4 w-4 text-muted-foreground" />
              <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
                Platform highlights
              </h2>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
              {features.map((feat, idx) => (
                <div 
                  key={idx} 
                  className="p-4 bg-card border border-border/60 rounded-xl flex gap-3.5 items-start text-left shadow-sm"
                >
                  <div className="p-2 rounded-lg bg-secondary/40 shrink-0">
                    {feat.icon}
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-foreground">{feat.name}</h4>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">{feat.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
