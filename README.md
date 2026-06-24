# QueryMorph — Schema-Aware AI SQL Workspace

QueryMorph is a professional, production-grade AI-powered workspace designed for software engineers, database administrators, and data analysts to generate, explain, audit, and optimize SQL through a conversational, schema-aware interface.

---

## 📸 Screenshots & Visuals

### [1. Professional Landing Page]
```text
+-------------------------------------------------------------------------+
| [QM] QueryMorph                                             [Launch App]|
|                                                                         |
|                     The Schema-Aware AI SQL Workspace                   |
|              Generate, audit, and optimize database queries             |
|                                                                         |
|   [ Launch QueryMorph Workspace ]       [ Explore Features ]            |
|                                                                         |
+-------------------------------------------------------------------------+
```

### [2. Workspace Dashboard Overview]
```text
+---------------------+---------------------------------------------------+
|  [QM] New Chat      |  [QM] QueryMorph Workspace                        |
|  (Search...)        |  Design database queries with a schema companion. |
|  [★ Starred]        |                                                   |
|   - Top Customers   |  [Starter Templates]                              |
|  [🕒 Recent]        |   - Top 10 Customers                              |
|   - Order Sync      |   - Customers with No Orders                      |
|  [📁 Schema]        |   - Monthly Revenue                               |
|   - Users (id, name)|  [Platform Highlights]                            |
|   - Orders (id, rev)|   - AI Generation    - Schema Awareness           |
+---------------------+---------------------------------------------------+
```

---

## 🏛️ System Architecture

The following block diagram represents the end-to-end data flow and architectural modules of the QueryMorph engine:

```text
+------------------------------------------------------------------------+
|                            CLIENT BROWSER                              |
+------------------------------------------------------------------------+
       |                         |                        |
(Client Data)              (Schema DDL)             (SQL Query Prompt)
       v                         v                        v
+--------------+          +---------------+        +---------------------+
| LocalStorage |          | Schema Parser |        |    Monaco Editor    |
| (Offline)    |          | (AST Parsing) |        |   & Diff Viewer     |
+--------------+          +---------------+        +---------------------+
       |                         |                        |
       +------------+------------+------------------------+
                    |
                    v (Authenticated API Gateway)
+------------------------------------------------------------------------+
|                         NEXT.JS APP SERVER                             |
+------------------------------------------------------------------------+
  | (Server Actions)       | (Google GenAI)          | (REST Clients)
  v                        v                         v
+----------------+      +-------------------+      +---------------------+
| Supabase Auth  |      | Gemini 3.5 Flash  |      | Public Share Token  |
| & PostgreSQL   |      | Structured Outputs|      | Encoder/Decoder     |
+----------------+      +-------------------+      +---------------------+
```

---

## ✨ Feature Overview

1. **AI SQL Generation**: Translate natural language commands into correct, production-grade SQL matching your target dialect.
2. **Interactive Clause Explanation**: High-fidelity, clause-by-clause logical breakdowns of nested database queries.
3. **Automated Audit Reviews**: Highlight security issues (SQL injection, unsafe defaults), syntax mistakes, and architectural suggestions.
4. **Side-by-Side Optimizations**: Parallel display of original vs. high-performance query configurations, with a full impact rationale.
5. **AST Schema Explorer**: Paste raw DDL definitions to let the workspace automatically detect keys, column constraints, and foreign relationships.
6. **Stateless Share System**: Generate secure, anonymous shared links representing specific queries. Exposes results safely without user metadata leaks.
7. **Offline Mode Fallback**: Full local state storage when Supabase is unconfigured, supporting seamless operations and future migrations.

---

## 🚀 Setup & Installation Guide

### Prerequisites
- Node.js >= 18.x
- NPM or PNPM package manager
- Optional: Supabase project coordinates (for online persistence)

### Step-by-Step Guide

1. **Clone and Install Dependencies**:
   ```bash
   git clone https://github.com/your-username/querymorph.git
   cd querymorph
   npm install
   ```

2. **Configure Environment Variables**:
   Create a `.env` or `.env.local` file in your root workspace:
   ```bash
   cp .env.example .env
   ```

3. **Spin up Dev Server**:
   ```bash
   npm run dev
   ```
   Open your browser to [http://localhost:3000](http://localhost:3000) to view the workspace.

4. **Production Build Compilation**:
   ```bash
   npm run build
   npm run start
   ```

---

## ⚙️ Environment Variables

The application relies on the following configurations:

```env
# Google GenAI Core Keys (Required for Server-Side Generation)
GEMINI_API_KEY=your_gemini_api_key_here

# Supabase Configurations (Optional fallback, triggers Local Mode when missing)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

---

## 🚢 Deployment Guide

QueryMorph is fully production-ready for automated container or serverless platforms (e.g. Cloud Run, Vercel, AWS):

### 1. Vercel / Netlify (Serverless)
- Add `GEMINI_API_KEY` in settings.
- Build command: `npm run build`
- Output directory: `.next`

### 2. Docker / Cloud Run (Containerized)
Build and run the standard workspace container:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production=false
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

---

## 🗺️ Future Roadmap

- [ ] **Interactive ERD Visualization**: Draw structural schema maps directly inside the Schema Explorer.
- [ ] **DB Connection Tunneling**: Connect securely to Postgres or MySQL instances to pull schemas directly.
- [ ] **AI-Powered Query Execution Plans**: Generate visual index recommendations by analyzing `EXPLAIN ANALYZE` output.
- [ ] **Multi-Dialect AST Translator**: Translate Postgres SQL queries to Snowflake, BigQuery, or SQLite instantly.

---
*QueryMorph — Created with Google AI Studio Build.*
