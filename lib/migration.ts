import { getOfflineChats, getOfflineMessages, saveOfflineChats } from "@/lib/offline-storage";
import { migrateOfflineChats } from "@/actions/chat";
import { Chat } from "@/types";

const MIGRATION_COMPLETED_KEY = "querymorph_migration_completed";

export interface MigrationStatus {
  isMigrating: boolean;
  success: boolean;
  error?: string;
  migratedCount: number;
}

/**
 * Validates whether the local storage has guest data that needs to be migrated.
 */
export function hasGuestDataToMigrate(): boolean {
  if (typeof window === "undefined") return false;
  
  // If migration was already fully completed and no new guest chats exist, skip
  const chats = getOfflineChats();
  const unmigratedChats = chats.filter((c: any) => !c.migrated_to_server_at);
  
  return unmigratedChats.length > 0;
}

/**
 * Performs guest to authenticated user migration.
 * Reads localStorage chats and messages, prepares them, sends them to Supabase via server action,
 * and marks them as migrated locally (with a 7-day backup retention).
 */
export async function performGuestMigration(userId: string): Promise<MigrationStatus> {
  if (typeof window === "undefined") {
    return { isMigrating: false, success: false, error: "Not in browser environment", migratedCount: 0 };
  }

  try {
    const chats = getOfflineChats();
    // Only migrate chats that haven't been migrated yet
    const unmigratedChats = chats.filter((c: any) => !c.migrated_to_server_at);

    if (unmigratedChats.length === 0) {
      localStorage.setItem(MIGRATION_COMPLETED_KEY, "true");
      return { isMigrating: false, success: true, migratedCount: 0 };
    }

    // Prepare import payload
    const payload = unmigratedChats.map(chat => {
      const messages = getOfflineMessages(chat.id);
      return {
        localId: chat.id,
        title: chat.title,
        primary_mode: chat.primary_mode,
        dialect: chat.dialect,
        is_starred: chat.is_starred,
        archived: chat.archived,
        schema_raw: chat.schema_raw || null,
        schema_parsed: chat.schema_parsed || null,
        created_at: chat.created_at,
        updated_at: chat.updated_at,
        messages: messages.map(msg => ({
          role: msg.role,
          content: msg.content,
          metadata: msg.metadata || { contractType: "", contractVersion: "v1", payload: {} },
          created_at: msg.created_at,
        })),
      };
    });

    // Send payload to Supabase server action
    const migrationResults = await migrateOfflineChats(payload);

    if (!migrationResults || migrationResults.length === 0) {
      throw new Error("No chats were migrated successfully.");
    }

    // Mark successfully migrated chats locally with migrated_to_server_at timestamp (7-day backup)
    const migratedLocalIds = migrationResults.map(r => r.localId);
    
    // Retrieve all chats again to make sure we don't overwrite concurrent changes
    const allChats = getOfflineChats();
    
    // Since getOfflineChats() filters out migrated_to_server_at, we have to read the raw list to preserve backups
    const rawStorage = localStorage.getItem("querymorph_chats");
    let rawChats: any[] = [];
    if (rawStorage) {
      try {
        rawChats = JSON.parse(rawStorage);
      } catch (e) {
        rawChats = allChats;
      }
    }

    const updatedRawChats = rawChats.map(c => {
      if (migratedLocalIds.includes(c.id)) {
        return {
          ...c,
          migrated_to_server_at: new Date().toISOString(),
          server_chat_id: migrationResults.find(r => r.localId === c.id)?.serverId
        };
      }
      return c;
    });

    localStorage.setItem("querymorph_chats", JSON.stringify(updatedRawChats));
    localStorage.setItem(MIGRATION_COMPLETED_KEY, "true");

    return {
      isMigrating: false,
      success: true,
      migratedCount: migrationResults.length
    };
  } catch (error: any) {
    console.error("Guest migration failed:", error);
    return {
      isMigrating: false,
      success: false,
      error: error?.message || "An unknown error occurred during migration",
      migratedCount: 0
    };
  }
}
