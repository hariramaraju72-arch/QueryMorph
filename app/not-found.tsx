"use client";

import { useRouter } from "next/navigation";
import { Bot, HelpCircle, ArrowLeft } from "lucide-react";
import { motion } from "motion/react";

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-6 selection:bg-foreground selection:text-background">
      <div className="max-w-md w-full text-center space-y-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="inline-flex w-14 h-14 rounded-2xl bg-secondary/80 items-center justify-center border border-border/80 text-muted-foreground shadow-sm"
        >
          <HelpCircle className="h-7 w-7" />
        </motion.div>

        <div className="space-y-2">
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
            Page Not Found
          </h1>
          <p className="text-xs text-muted-foreground leading-relaxed">
            The page you are looking for does not exist, has been removed, or is temporarily unavailable.
          </p>
        </div>

        <div className="pt-4 flex justify-center">
          <button
            onClick={() => router.push("/")}
            className="px-5 py-2.5 bg-foreground text-background font-bold text-xs rounded-xl hover:bg-foreground/90 transition-all flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back Home
          </button>
        </div>
      </div>
    </div>
  );
}
