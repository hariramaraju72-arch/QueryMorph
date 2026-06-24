export interface ParsedColumn {
  name: string;
  type: string;
}

export interface ParsedTable {
  name: string;
  columns: ParsedColumn[];
}

export interface ParsedSchema {
  tables: ParsedTable[];
}

/**
 * Compact SQL DDL parser.
 * Extracts Table names, Column names, and Column types.
 */
export function parseSqlSchema(rawSchema: string): ParsedSchema {
  if (!rawSchema) return { tables: [] };

  // Remove comments
  const cleanSchema = rawSchema
    .replace(/--.*$/gm, "") // Remove single line comments
    .replace(/\/\*[\s\S]*?\*\//g, ""); // Remove block comments

  // Use balanced parenthesis detection to find CREATE TABLE blocks
  const tableStarts = [...cleanSchema.matchAll(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-zA-Z0-9_\`\"\[\]\.]+)\s*\(/gi)];
  const tables: ParsedTable[] = [];

  for (const startMatch of tableStarts) {
    const tableName = startMatch[1].replace(/[\`\"\[\]]/g, "").trim();
    const startIndex = startMatch.index! + startMatch[0].length;
    
    // Find balanced closing parenthesis for the current CREATE TABLE block
    let parenCount = 1;
    let endIndex = -1;
    for (let i = startIndex; i < cleanSchema.length; i++) {
      if (cleanSchema[i] === '(') parenCount++;
      else if (cleanSchema[i] === ')') parenCount--;
      
      if (parenCount === 0) {
        endIndex = i;
        break;
      }
    }

    if (endIndex === -1) continue;

    const columnBlock = cleanSchema.substring(startIndex, endIndex);
    
    // Split columns accurately tracking nested parenthesis (for VARCHAR(50) or NUMERIC(10,2))
    const columnLines: string[] = [];
    let currentLine = "";
    let columnParenCount = 0;
    for (let i = 0; i < columnBlock.length; i++) {
      const char = columnBlock[i];
      if (char === '(') columnParenCount++;
      else if (char === ')') columnParenCount--;
      
      if (char === ',' && columnParenCount === 0) {
        columnLines.push(currentLine.trim());
        currentLine = "";
      } else {
        currentLine += char;
      }
    }
    if (currentLine.trim()) {
      columnLines.push(currentLine.trim());
    }

    const columns: ParsedColumn[] = [];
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

  return { tables };
}
