import type { Metadata } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-display" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: {
    default: "QueryMorph — Schema-Aware AI SQL Workspace",
    template: "%s | QueryMorph"
  },
  description: "Generate, explain, audit, and optimize database queries tailored precisely to your schema definitions using schema-aware AI companion models.",
  keywords: ["SQL", "AI SQL Generator", "Database query optimizer", "Database DDL Parser", "Schema Explorer", "Monaco Editor", "QueryMorph", "PostgreSQL", "SQL Dialects"],
  authors: [{ name: "QueryMorph Team" }],
  creator: "QueryMorph",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://querymorph.com",
    title: "QueryMorph — Schema-Aware AI SQL Workspace",
    description: "Generate, explain, audit, and optimize database queries tailored precisely to your schema definitions using schema-aware AI companion models.",
    siteName: "QueryMorph",
  },
  twitter: {
    card: "summary_large_image",
    title: "QueryMorph — Schema-Aware AI SQL Workspace",
    description: "Convert natural language descriptions into clean, production-grade, schema-aware SQL code with instant performance evaluations.",
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} font-sans antialiased bg-background text-foreground`}
      >
        {children}
      </body>
    </html>
  );
}
