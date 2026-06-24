"use server";

import { createClient } from "@/lib/supabase/server";
import { parseSqlSchema, ParsedSchema } from "@/lib/schema-parser";

export async function attachSchema(chatId: string, rawSchema: string) {
  const supabase = await createClient();
  
  const schemaParsed = parseSqlSchema(rawSchema);

  if (!supabase) {
    console.warn("Supabase not configured, cannot persist to db.");
    return { success: true, schemaParsed };
  }

  const { error } = await supabase
    .from("chats")
    .update({
      schema_raw: rawSchema,
      schema_parsed: schemaParsed,
      updated_at: new Date().toISOString()
    })
    .eq("id", chatId);

  if (error) throw new Error(error.message);
  
  return { success: true, schemaParsed };
}

export async function getSchema(chatId: string) {
  const supabase = await createClient();
  if (!supabase) {
    return { schema_raw: null, schema_parsed: null };
  }
  
  const { data, error } = await supabase
    .from("chats")
    .select("schema_raw, schema_parsed")
    .eq("id", chatId)
    .single();

  if (error) throw new Error(error.message);
  return data;
}
