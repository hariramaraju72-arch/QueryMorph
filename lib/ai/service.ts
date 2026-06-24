import { GoogleGenAI } from "@google/genai";
import { AIServiceOptions, ArchitectureContractSchema } from '@/types/ai';

export class AIService {
  /**
   * Compact SQL DDL summarizer.
   * Extracts only Table names, Column names, and Column types.
   * Strips all constraints, keys, defaults, and comments to provide a clean context.
   */
  public static summarizeSchema(rawSchema?: string): string {
    if (!rawSchema) return "No schema provided.";

    // Remove comments
    const cleanSchema = rawSchema
      .replace(/--.*$/gm, "") // Remove single line comments
      .replace(/\/\*[\s\S]*?\*\//g, ""); // Remove block comments

    // Match CREATE TABLE blocks
    const createTableRegex = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-zA-Z0-9_\`\"\[\]\.]+)\s*\(([\s\S]*?)\);/gi;
    let match;
    const tables: { name: string; columns: { name: string; type: string }[] }[] = [];

    while ((match = createTableRegex.exec(cleanSchema)) !== null) {
      const tableName = match[1].replace(/[\`\"\[\]]/g, "").trim();
      const columnBlock = match[2];
      
      // Split columns accurately tracking nested parenthesis (for VARCHAR(50) or NUMERIC(10,2))
      const columnLines: string[] = [];
      let currentLine = "";
      let parenCount = 0;
      for (let i = 0; i < columnBlock.length; i++) {
        const char = columnBlock[i];
        if (char === '(') parenCount++;
        else if (char === ')') parenCount--;
        
        if (char === ',' && parenCount === 0) {
          columnLines.push(currentLine.trim());
          currentLine = "";
        } else {
          currentLine += char;
        }
      }
      if (currentLine.trim()) {
        columnLines.push(currentLine.trim());
      }

      const columns: { name: string; type: string }[] = [];
      for (const line of columnLines) {
        const parts = line.split(/\s+/).filter(Boolean);
        if (parts.length === 0) continue;

        // Skip table constraints like PRIMARY KEY, FOREIGN KEY, etc.
        const firstToken = parts[0].toUpperCase();
        if (["CONSTRAINT", "PRIMARY", "FOREIGN", "UNIQUE", "CHECK", "KEY"].includes(firstToken)) {
          continue;
        }

        const columnName = parts[0].replace(/[\`\"\[\]]/g, "");
        const typeParts: string[] = [];
        for (let j = 1; j < parts.length; j++) {
          const tokenUpper = parts[j].toUpperCase();
          if ([
            "PRIMARY", "FOREIGN", "REFERENCES", "KEY", "DEFAULT", "NULL", "NOT", "UNIQUE", "CHECK", "AUTO_INCREMENT", "GENERATED", "SERIAL"
          ].includes(tokenUpper)) {
            break;
          }
          typeParts.push(parts[j]);
        }

        const columnType = typeParts.length > 0 ? typeParts.join(" ") : "UNKNOWN";
        columns.push({ name: columnName, type: columnType });
      }

      tables.push({ name: tableName, columns });
    }

    if (tables.length === 0) {
      // Fallback: if we couldn't parse structured CREATE TABLE statements, return simplified cleanSchema
      return cleanSchema.replace(/\s+/g, " ").trim();
    }

    return tables
      .map(table => {
        const cols = table.columns
          .map(col => `  - ${col.name}: ${col.type}`)
          .join("\n");
        return `Table: ${table.name}\nColumns:\n${cols}`;
      })
      .join("\n\n");
  }

  static buildSystemPrompt(options: AIServiceOptions): string {
    const { mode, dialect, schemaContext } = options;
    const summarizedSchema = this.summarizeSchema(schemaContext);

    return `You are QueryMorph, an expert SQL assistant.
Current Mode: ${mode.toUpperCase()}
Target Dialect: ${dialect}

Database Schema Context (Summarized):
${summarizedSchema}

Output Requirements:
1. You MUST return a JSON object following the QueryMorph Architecture Contract.
2. Structure:
{
  "contractType": "${mode}",
  "contractVersion": "v1",
  "payload": <ModeSpecificPayload>
}

3. Mode Specific Payloads:
- GENERATE: { "sql": string, "explanation": string, "assumptions": string[] }
- EXPLAIN: { "summary": string, "breakdown": [{ "clause": string, "explanation": string }], "resultDescription": string }
- REVIEW: { "issues": [{ "item": string, "issue": string, "fix": string }], "bestPractices": [{ "item": string, "recommendation": string }] }
- OPTIMIZE: { "originalSql": string, "optimizedSql": string, "changes": [{ "change": string, "rationale": string, "impact": string }] }

SQL Rules:
- Format SQL for readability.
- Strictly use tables and columns from the provided schema context.
- Use ${dialect} specific syntax.
`;
  }

  static async *streamResponse(options: AIServiceOptions, userPrompt: string): AsyncGenerator<string> {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }

    // Lazy initialization of GoogleGenAI SDK
    const ai = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    const modelName = process.env.GEMINI_MODEL || "gemini-3.5-flash";
    const systemPrompt = this.buildSystemPrompt(options);

    const history = (options.history || []).map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    }));

    const chat = ai.chats.create({
      model: modelName,
      history: history,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
      }
    });

    let accumulatedText = "";

    try {
      const responseStream = await chat.sendMessageStream({ message: userPrompt });
      for await (const chunk of responseStream) {
        const chunkText = chunk.text;
        if (chunkText) {
          accumulatedText += chunkText;
          yield chunkText;
        }
      }

      // Once generation completes, validate JSON response and contract structure
      let parsed;
      try {
        parsed = JSON.parse(accumulatedText);
      } catch (jsonError) {
        throw new Error(`AI generated invalid JSON payload: ${accumulatedText}`);
      }

      const validationResult = ArchitectureContractSchema.safeParse(parsed);
      if (!validationResult.success) {
        console.error("Zod Validation Failed on AI Contract:", validationResult.error.format());
        throw new Error("AI response did not match the required architecture contract.");
      }
    } catch (error) {
      console.error("Gemini Stream Error:", error);
      throw error;
    }
  }
}
