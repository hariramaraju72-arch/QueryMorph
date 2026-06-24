import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/20">
      <div className="max-w-3xl mx-auto px-6 py-20">
        <Link 
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-12 group"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          Back to QueryMorph
        </Link>

        <header className="mb-16">
          <h1 className="text-4xl font-bold tracking-tight mb-4">Privacy Policy</h1>
          <p className="text-muted-foreground">Last Updated: June 24, 2026</p>
        </header>

        <div className="prose prose-sm prose-invert max-w-none space-y-8 text-muted-foreground leading-relaxed">
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-4">1. Information We Collect</h2>
            <p>
              QueryMorph collects information you provide directly, including database schemas, SQL queries, and session data. 
              If you sign in using Google, we collect your basic profile information (email and name) provided by Supabase Auth.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-4">2. AI Processing</h2>
            <p>
              We use <strong>Gemini AI</strong> to process your SQL queries and database schemas to provide explanations, 
              optimizations, and transformations. By using the service, you acknowledge that your input data is processed by 
              Google&apos;s AI models. Avoid providing sensitive or personally identifiable information within your database schemas.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-4">3. Data Storage</h2>
            <p>
              QueryMorph uses <strong>Supabase</strong> for persistent cloud storage of your chats and account information. 
              If you are not signed in, your data is stored locally in your browser&apos;s <strong>localStorage</strong> and is 
              not transmitted to our servers except for AI processing.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-4">4. Usage Data</h2>
            <p>
              We may collect anonymous usage statistics to improve the application&apos;s performance and user experience. 
              This includes feature usage patterns and error logs.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-4">5. Contact</h2>
            <p>
              For any questions regarding this Privacy Policy, please contact us at 
              <span className="text-foreground ml-1">privacy@querymorph.com</span>.
            </p>
          </section>
        </div>

        <footer className="mt-20 pt-8 border-t border-border/40 text-center">
          <p className="text-xs text-muted-foreground">
            &copy; 2026 QueryMorph. All rights reserved.
          </p>
        </footer>
      </div>
    </div>
  );
}
