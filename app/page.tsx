"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  Bot, 
  ArrowRight, 
  Sparkles, 
  Database, 
  Cpu, 
  Code, 
  Share2, 
  ShieldCheck, 
  Zap, 
  Terminal, 
  Layers, 
  ArrowUpRight,
  Split
} from "lucide-react";
import { motion } from "motion/react";

export default function LandingPage() {
  const router = useRouter();

  const handleLaunch = () => {
    router.push("/workspace");
  };

  const features = [
    {
      icon: <Sparkles className="h-5 w-5 text-amber-400" />,
      title: "AI SQL Generation",
      desc: "Convert natural language descriptions into pristine, complex SQL statements in sub-seconds. Supporting nested joins, window functions, and advanced aggregation.",
    },
    {
      icon: <ShieldCheck className="h-5 w-5 text-green-400" />,
      title: "SQL Review & Auditing",
      desc: "Identify potential bugs, security flaws, performance gotchas, and style guidelines. Get clear, actionable suggestions on how to improve your database queries.",
    },
    {
      icon: <Zap className="h-5 w-5 text-purple-400" />,
      title: "SQL Performance Optimization",
      desc: "Analyze and optimize slow or non-indexed queries. Provide high-performance alternative layouts side-by-side with clear algorithmic rationales.",
    },
    {
      icon: <Database className="h-5 w-5 text-blue-400" />,
      title: "Schema Awareness",
      desc: "Upload or paste your database schemas (table columns, primitive types, relationships) to generate highly accurate queries tailored to your structural architecture.",
    },
    {
      icon: <Code className="h-5 w-5 text-zinc-400" />,
      title: "Integrated Monaco Editor",
      desc: "Experience high-performance, syntax-highlighted SQL display with a built-in Monaco editor layout, providing familiar tab completions and search controls.",
    },
    {
      icon: <Split className="h-5 w-5 text-pink-400" />,
      title: "Interactive Diff Viewer",
      desc: "Compare original queries with optimized queries instantly. Highlights precise changes, code lines added, or blocks removed using high-contrast color indicators.",
    },
    {
      icon: <Share2 className="h-5 w-5 text-cyan-400" />,
      title: "Secure Shareable Results",
      desc: "Generate highly unique, stateless shared links for your generated queries. Perfect for team code reviews or collaborative analysis — without exposing private user metadata.",
    },
  ];

  const steps = [
    {
      num: "01",
      title: "Connect Database Schema",
      desc: "Paste or drop raw database definitions. QueryMorph automatically parses relationships, keys, and column datatypes.",
    },
    {
      num: "02",
      title: "Describe in Plain Language",
      desc: "Enter your request in standard natural language. Specify filters, group boundaries, or desired data metrics.",
    },
    {
      num: "03",
      title: "Generate, Audit, and Optimize",
      desc: "Let QueryMorph produce clean SQL, review it for flaws, and display parallel structural performance alternatives.",
    },
    {
      num: "04",
      title: "Share Insights or Copy Code",
      desc: "Instantly copy optimized queries or generate a secure, public share link to collaborate with other developers.",
    },
  ];

  const techStack = [
    { name: "Next.js", desc: "React Framework" },
    { name: "Gemini 3.5 Flash", desc: "Primary Generative Core" },
    { name: "Tailwind CSS", desc: "Utility-First Design" },
    { name: "Monaco Editor", desc: "High-Performance Editor" },
    { name: "Supabase / PG", desc: "Storage & Authentication" },
    { name: "Motion", desc: "Performant Fluid Animations" },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-foreground selection:text-background overflow-x-hidden">
      {/* Landing Header */}
      <header className="border-b border-border/40 bg-background/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-foreground flex items-center justify-center">
              <Bot className="h-4.5 w-4.5 text-background" />
            </div>
            <span className="font-display font-bold text-base tracking-tight">QueryMorph</span>
          </div>
          <button
            onClick={handleLaunch}
            className="px-4 py-2 bg-foreground text-background font-bold text-xs rounded-lg hover:bg-foreground/90 transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            Launch App
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 md:pt-32 md:pb-28 max-w-6xl mx-auto px-6 text-center space-y-8">
        <div className="absolute inset-0 bg-radial-gradient from-zinc-500/5 to-transparent -z-10 pointer-events-none" />
        
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="inline-flex items-center gap-1.5 bg-secondary/40 border border-border/80 px-3.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            <span>Introducing Version 1.0</span>
          </div>
          
          <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-foreground max-w-4xl mx-auto leading-tight md:leading-[1.05]">
            The Schema-Aware <br />
            <span className="text-muted-foreground">AI SQL Workspace</span>
          </h1>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-muted-foreground text-sm sm:text-base md:text-lg max-w-xl mx-auto leading-relaxed"
        >
          Generate, audit, explain, and optimize database queries tailored precisely to your schema definitions. Absolute safety. Instant execution.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
        >
          <button
            onClick={handleLaunch}
            className="w-full sm:w-auto px-7 py-3 bg-foreground text-background font-bold text-xs rounded-xl hover:bg-foreground/90 transition-all flex items-center justify-center gap-2 shadow-lg cursor-pointer"
          >
            Launch QueryMorph Workspace
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              const el = document.getElementById("features");
              el?.scrollIntoView({ behavior: "smooth" });
            }}
            className="w-full sm:w-auto px-7 py-3 bg-secondary/30 border border-border/80 hover:border-foreground/30 font-bold text-xs rounded-xl hover:bg-secondary/50 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            Explore Features
          </button>
        </motion.div>
      </section>

      {/* Feature Highlights Grid */}
      <section id="features" className="py-20 border-t border-border/30 bg-secondary/5 scroll-mt-16">
        <div className="max-w-6xl mx-auto px-6 space-y-12">
          <div className="text-center space-y-3">
            <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-foreground">
              Production-Grade SQL Tooling
            </h2>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
              Durable, stateless algorithms optimized to elevate daily data operations and software engineering velocity.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feat, idx) => (
              <div 
                key={idx} 
                className="p-6 bg-card border border-border/60 hover:border-foreground/20 rounded-2xl space-y-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-secondary/50 flex items-center justify-center">
                    {feat.icon}
                  </div>
                  <h3 className="font-display font-bold text-sm text-foreground">{feat.title}</h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 border-t border-border/30 bg-background">
        <div className="max-w-6xl mx-auto px-6 space-y-16">
          <div className="text-center space-y-3">
            <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-foreground">
              How QueryMorph Works
            </h2>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
              Four streamlined structural steps from description to clean SQL.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, idx) => (
              <div key={idx} className="space-y-4 relative">
                <div className="font-mono text-3xl font-extrabold text-muted-foreground/20 select-none leading-none">
                  {step.num}
                </div>
                <h3 className="font-display font-bold text-sm text-foreground">{step.title}</h3>
                <p className="text-xs leading-relaxed text-muted-foreground">{step.desc}</p>
                {idx < 3 && (
                  <div className="hidden lg:block absolute top-2 right-[-20%] w-[15%] h-[1px] border-t border-dashed border-border/80" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Technology Stack Grid */}
      <section className="py-20 border-t border-border/30 bg-secondary/5">
        <div className="max-w-4xl mx-auto px-6 space-y-12">
          <div className="text-center space-y-3">
            <h2 className="font-display font-bold text-xl sm:text-2xl tracking-tight text-foreground">
              Architectural Tech Stack
            </h2>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
              Powered by high-performance technologies to provide real-time, sandboxed analytical generation.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {techStack.map((tech, idx) => (
              <div 
                key={idx} 
                className="p-4 bg-card border border-border/60 rounded-xl flex flex-col justify-center items-center text-center space-y-1 shadow-sm"
              >
                <span className="font-display font-bold text-xs text-foreground">{tech.name}</span>
                <span className="text-[10px] text-muted-foreground font-mono uppercase tracking-wide">{tech.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call To Action */}
      <section className="py-24 border-t border-border/30 bg-background text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-radial-gradient from-zinc-500/5 to-transparent pointer-events-none -z-10" />
        <div className="max-w-2xl mx-auto px-6 space-y-8">
          <div className="space-y-3">
            <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-foreground leading-tight">
              Ready to write better SQL?
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-md mx-auto">
              Get clean, optimized, and reviewed SQL structures in seconds. Free offline guest session. No credit card required.
            </p>
          </div>

          <button
            onClick={handleLaunch}
            className="px-8 py-3.5 bg-foreground text-background font-bold text-xs rounded-xl hover:bg-foreground/90 transition-all inline-flex items-center gap-2 shadow-lg cursor-pointer"
          >
            Launch QueryMorph Workspace
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/30 bg-card py-8 text-center mt-auto">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between text-xs text-muted-foreground gap-4">
          <p>© 2026 QueryMorph. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-foreground cursor-pointer">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-foreground cursor-pointer">Terms of Service</Link>
            <span className="hover:text-foreground cursor-pointer" onClick={handleLaunch}>App Workspace</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
