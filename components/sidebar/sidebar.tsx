"use client";

import { 
  MessageSquarePlus, 
  Star, 
  Clock, 
  Database, 
  LogOut, 
  User, 
  Loader2, 
  Archive, 
  Trash2, 
  Edit2, 
  MoreVertical, 
  ChevronDown, 
  ChevronRight, 
  X, 
  Check, 
  ArchiveRestore,
  Search,
  AlertTriangle
} from "lucide-react";
import { ConversationSearch } from "./search";
import { cn } from "@/lib/utils";
import { useEffect, useState, useRef } from "react";
import { Chat } from "@/types";
import { getChats, createChat } from "@/actions/chat";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { SchemaExplorer } from "../schema/schema-explorer";
import { SchemaUploadModal } from "../schema/schema-upload-modal";
import { attachSchema } from "@/actions/schema";
import { 
  isSupabaseConfigured, 
  getOfflineChats, 
  createOfflineChat, 
  attachOfflineSchema,
  getStorageUsage
} from "@/lib/offline-storage";
import { signInWithGoogle, signOut } from "@/actions/auth";
import { createClient } from "@/lib/supabase/client";
import { hasGuestDataToMigrate, performGuestMigration } from "@/lib/migration";

export function Sidebar() {
  const router = useRouter();
  const { id: activeId } = useParams();
  const [chats, setChats] = useState<Chat[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isArchivedExpanded, setIsArchivedExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isMigrating, setIsMigrating] = useState(false);
  const [migrationMessage, setMigrationMessage] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [storageWarning, setStorageWarning] = useState(false);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      const res = await signInWithGoogle();
      if (res && res.error) {
        setAuthError("Authentication is currently unavailable.");
      }
    } catch (err: any) {
      if (err?.message?.includes("NEXT_REDIRECT")) {
        return;
      }
      console.error("Sign in failed:", err);
      setAuthError("Authentication is currently unavailable.");
    }
  };

  useEffect(() => {
    // Check storage usage
    const checkStorage = () => {
      const usage = getStorageUsage();
      if (usage.percentage > 80) {
        setStorageWarning(true);
      } else {
        setStorageWarning(false);
      }
    };
    
    checkStorage();
    // Re-check periodically or on mutations if needed
    const interval = setInterval(checkStorage, 30000); 
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    if (!supabase) return;

    supabase.auth.getUser().then(({ data: { user } }) => {
      setCurrentUser(user);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setCurrentUser(session?.user ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (currentUser && hasGuestDataToMigrate() && !isMigrating) {
      const runMigration = async () => {
        setIsMigrating(true);
        setMigrationMessage("Syncing local chats...");
        try {
          const status = await performGuestMigration(currentUser.id);
          if (status.success) {
            setMigrationMessage(`Migrated ${status.migratedCount} threads!`);
            setTimeout(() => {
              loadChatsList();
              setMigrationMessage("");
              setIsMigrating(false);
            }, 1500);
          } else {
            setMigrationMessage("Migration failed.");
            setTimeout(() => {
              setMigrationMessage("");
              setIsMigrating(false);
            }, 3000);
          }
        } catch (error) {
          console.error("Failed to run guest migration:", error);
          setMigrationMessage("Error migrating.");
          setTimeout(() => {
            setMigrationMessage("");
            setIsMigrating(false);
          }, 3000);
        }
      };
      runMigration();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const loadChatsList = async () => {
    try {
      if (!isSupabaseConfigured()) {
        setChats(getOfflineChats());
        return;
      }
      const data = await getChats();
      setChats(data);
    } catch (error) {
      console.warn("Failed to load chats from server, loading offline chats:", error);
      setChats(getOfflineChats());
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadChatsList();
  }, [activeId]);

  const handleNewChat = async () => {
    setIsCreating(true);
    try {
      if (!isSupabaseConfigured()) {
        const chat = createOfflineChat('generate', 'postgresql');
        await loadChatsList();
        router.push(`/chat/${chat.id}`);
        return;
      }
      const chat = await createChat({ mode: 'generate', dialect: 'postgresql' });
      router.push(`/chat/${chat.id}`);
    } catch (error) {
      console.warn("Failed to create chat on server, falling back to offline:", error);
      const chat = createOfflineChat('generate', 'postgresql');
      await loadChatsList();
      router.push(`/chat/${chat.id}`);
    } finally {
      setIsCreating(false);
    }
  };

  const handleRenameChat = async (chatId: string, newTitle: string) => {
    // 1. Optimistic Update
    setChats(prev => prev.map(c => c.id === chatId ? { ...c, title: newTitle } : c));
    
    // 2. Persist
    if (!isSupabaseConfigured() || chatId.startsWith('local_')) {
      const { renameOfflineChat } = await import("@/lib/offline-storage");
      renameOfflineChat(chatId, newTitle);
      return;
    }
    try {
      const { renameChat } = await import("@/actions/chat");
      await renameChat(chatId, newTitle);
    } catch (error) {
      console.error("Failed to rename chat on server:", error);
    }
  };

  const handleStarChat = async (chatId: string, isStarred: boolean) => {
    // 1. Optimistic Update
    setChats(prev => prev.map(c => c.id === chatId ? { ...c, is_starred: isStarred } : c));
    
    // 2. Persist
    if (!isSupabaseConfigured() || chatId.startsWith('local_')) {
      const { starOfflineChat } = await import("@/lib/offline-storage");
      starOfflineChat(chatId, isStarred);
      return;
    }
    try {
      const { starChat } = await import("@/actions/chat");
      await starChat(chatId, isStarred);
    } catch (error) {
      console.error("Failed to star chat on server:", error);
    }
  };

  const handleArchiveChat = async (chatId: string, isArchived: boolean) => {
    // 1. Optimistic Update
    setChats(prev => prev.map(c => c.id === chatId ? { ...c, archived: isArchived } : c));
    
    // If we are archiving the currently active chat, navigate to home
    if (isArchived && activeId === chatId) {
      router.push("/");
    }

    // 2. Persist
    if (!isSupabaseConfigured() || chatId.startsWith('local_')) {
      const { archiveOfflineChat } = await import("@/lib/offline-storage");
      archiveOfflineChat(chatId, isArchived);
      return;
    }
    try {
      const { archiveChat } = await import("@/actions/chat");
      await archiveChat(chatId, isArchived);
    } catch (error) {
      console.error("Failed to archive chat on server:", error);
    }
  };

  const handleDeleteChat = async (chatId: string) => {
    // 1. Optimistic Update
    setChats(prev => prev.filter(c => c.id !== chatId));
    
    // If we are deleting the active chat, navigate home
    if (activeId === chatId) {
      router.push("/");
    }

    // 2. Persist
    if (!isSupabaseConfigured() || chatId.startsWith('local_')) {
      const { deleteOfflineChat } = await import("@/lib/offline-storage");
      deleteOfflineChat(chatId);
      return;
    }
    try {
      const { deleteChat } = await import("@/actions/chat");
      await deleteChat(chatId);
    } catch (error) {
      console.error("Failed to delete chat on server:", error);
    }
  };

  const handleSaveSchema = async (rawSchema: string, parsedSchema: any) => {
    if (!activeId) return;
    const chatId = typeof activeId === 'string' ? activeId : activeId[0];
    
    if (!isSupabaseConfigured() || chatId.startsWith('local_')) {
      attachOfflineSchema(chatId, rawSchema, parsedSchema);
      setChats(getOfflineChats());
      return;
    }

    try {
      await attachSchema(chatId, rawSchema);
      setChats(prev => prev.map(c => c.id === chatId ? { ...c, schema_raw: rawSchema, schema_parsed: parsedSchema } : c));
    } catch (error) {
      console.warn("Failed to save schema to server, saving offline:", error);
      attachOfflineSchema(chatId, rawSchema, parsedSchema);
      setChats(getOfflineChats());
    }
  };

  // Filter based on search query
  const filteredChats = chats.filter(chat => 
    chat.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeChat = chats.find(c => c.id === activeId);
  const starredChats = filteredChats.filter(c => c.is_starred && !c.archived);
  const recentChats = filteredChats.filter(c => !c.is_starred && !c.archived);
  const archivedChats = filteredChats.filter(c => c.archived);

  return (
    <aside className="w-66 border-r border-border h-screen flex flex-col bg-background shrink-0 selection:bg-foreground selection:text-background">
      <div className="p-4 flex flex-col gap-3.5">
        <Link href="/" className="flex items-center gap-2.5 px-1 hover:opacity-80 transition-opacity">
          <div className="w-7.5 h-7.5 bg-foreground rounded-lg flex items-center justify-center text-background font-bold text-sm">QM</div>
          <span className="font-display font-bold text-lg tracking-tight">QueryMorph</span>
        </Link>

        <button 
          onClick={handleNewChat}
          disabled={isCreating}
          suppressHydrationWarning
          className="w-full flex items-center justify-center gap-2 bg-foreground text-background hover:bg-foreground/90 disabled:opacity-50 transition-colors py-2 px-4 rounded-lg font-semibold text-xs cursor-pointer"
        >
          {isCreating ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageSquarePlus className="h-4 w-4" />}
          New Chat
        </button>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search queries..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-secondary/30 hover:bg-secondary/50 focus:bg-secondary/50 text-xs rounded-lg border border-border focus:outline-none focus:ring-1 focus:ring-ring focus:border-transparent transition-all font-mono"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-2.5 hover:text-foreground text-muted-foreground"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-2 space-y-5">
        {/* Starred Section */}
        <section>
          <div className="flex items-center gap-2 px-3 text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1.5">
            <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500/20" />
            Starred
          </div>
          <div className="space-y-0.5">
            {starredChats.length > 0 ? starredChats.map(chat => (
              <ChatLink 
                key={chat.id} 
                chat={chat} 
                isActive={chat.id === activeId} 
                onRename={handleRenameChat}
                onStar={handleStarChat}
                onArchive={handleArchiveChat}
                onDelete={handleDeleteChat}
              />
            )) : (
              <p className="px-3 py-1.5 text-[10px] text-muted-foreground/50 italic">No starred chats</p>
            )}
          </div>
        </section>

        {/* Recent Section */}
        <section>
          <div className="flex items-center gap-2 px-3 text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1.5">
            <Clock className="h-3.5 w-3.5" />
            Recent
          </div>
          <div className="space-y-0.5">
            {isLoading ? (
              <div className="px-3 py-1.5"><Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /></div>
            ) : recentChats.length > 0 ? recentChats.map(chat => (
              <ChatLink 
                key={chat.id} 
                chat={chat} 
                isActive={chat.id === activeId} 
                onRename={handleRenameChat}
                onStar={handleStarChat}
                onArchive={handleArchiveChat}
                onDelete={handleDeleteChat}
              />
            )) : (
              <p className="px-3 py-1.5 text-[10px] text-muted-foreground/50 italic">No recent chats</p>
            )}
          </div>
        </section>

        {/* Archived Section */}
        <section>
          <button 
            onClick={() => setIsArchivedExpanded(!isArchivedExpanded)}
            className="w-full flex items-center justify-between px-3 text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1.5 hover:text-foreground transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Archive className="h-3.5 w-3.5 text-zinc-500" />
              Archived ({archivedChats.length})
            </div>
            {isArchivedExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
          </button>
          
          {isArchivedExpanded && (
            <div className="space-y-0.5 mt-1 border-l border-border/40 ml-4 pl-1">
              {archivedChats.length > 0 ? archivedChats.map(chat => (
                <ChatLink 
                  key={chat.id} 
                  chat={chat} 
                  isActive={chat.id === activeId} 
                  onRename={handleRenameChat}
                  onStar={handleStarChat}
                  onArchive={handleArchiveChat}
                  onDelete={handleDeleteChat}
                />
              )) : (
                <p className="px-3 py-1.5 text-[10px] text-muted-foreground/50 italic">No archived chats</p>
              )}
            </div>
          )}
        </section>

        {/* Schema Explorer */}
        <section>
          <div className="flex items-center gap-2 px-3 text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1.5">
            <Database className="h-3.5 w-3.5" />
            Schema Explorer
          </div>
          <div className="px-2 py-0.5">
            {activeChat ? (
              <SchemaExplorer 
                parsedSchema={activeChat.schema_parsed} 
                onAttachClick={() => setIsUploadOpen(true)} 
              />
            ) : (
              <div className="text-center py-4 text-[10px] text-muted-foreground/50 bg-secondary/10 rounded-lg p-2 border border-dashed border-border/80">
                Select or create a chat to explore schema
              </div>
            )}
          </div>
        </section>
      </div>

      {activeChat && (
        <SchemaUploadModal
          isOpen={isUploadOpen}
          onClose={() => setIsUploadOpen(false)}
          onSave={handleSaveSchema}
          initialRawSchema={activeChat.schema_raw || ""}
        />
      )}

      {/* Storage Warning */}
      {storageWarning && !currentUser && (
        <div className="px-4 py-2 mx-2 mb-2 bg-red-500/10 border border-red-500/20 rounded-lg animate-pulse">
          <div className="flex items-center gap-2 text-red-500">
            <AlertTriangle className="h-3.5 w-3.5" />
            <p className="text-[10px] font-bold uppercase tracking-wider">Storage Almost Full</p>
          </div>
          <p className="text-[9px] text-muted-foreground mt-1 leading-tight">
            Offline storage is nearly at capacity. Please sign in to sync chats or clear old threads.
          </p>
        </div>
      )}

      {/* Guest Session Status Indicator */}
      <div className="p-4 border-t border-border/60 space-y-2 bg-secondary/5">
        {isMigrating ? (
          <div className="flex items-center gap-3 px-3 py-2 text-xs font-medium bg-amber-500/10 text-amber-500 rounded-lg border border-amber-500/20 animate-pulse">
            <Loader2 className="h-4 w-4 animate-spin shrink-0" />
            <div className="flex-1 truncate">
              <p className="font-semibold text-[11px] leading-tight">{migrationMessage}</p>
              <p className="text-[9px] uppercase tracking-wide">Please do not close tab</p>
            </div>
          </div>
        ) : currentUser ? (
          <div className="space-y-2">
            <div className="flex items-center gap-3 px-3 py-2 text-xs font-medium bg-secondary/25 rounded-lg border border-border/30">
              {currentUser.user_metadata?.avatar_url ? (
                <img
                  src={currentUser.user_metadata.avatar_url}
                  alt={currentUser.user_metadata.full_name || "User avatar"}
                  className="w-5 h-5 rounded-full shrink-0"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-5 h-5 rounded-full bg-foreground/10 flex items-center justify-center shrink-0">
                  <User className="h-3 w-3 text-foreground" />
                </div>
              )}
              <div className="flex-1 truncate">
                <p className="font-semibold text-[11px] leading-tight text-foreground/90">
                  {currentUser.user_metadata?.full_name || currentUser.email}
                </p>
                <p className="text-[9px] font-mono text-muted-foreground truncate">
                  {currentUser.email}
                </p>
              </div>
            </div>
            <button
              onClick={() => signOut()}
              className="w-full flex items-center justify-center gap-2 bg-secondary/50 hover:bg-red-500/10 text-muted-foreground hover:text-red-500 transition-colors py-1.5 px-3 rounded-lg text-[10px] font-semibold cursor-pointer border border-border/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center gap-3 px-3 py-2 text-xs font-medium bg-secondary/25 rounded-lg border border-border/30">
              <div className="w-5 h-5 rounded-full bg-foreground/10 flex items-center justify-center shrink-0">
                <User className="h-3 w-3 text-foreground" />
              </div>
              <div className="flex-1 truncate">
                <p className="font-semibold text-[11px] leading-tight text-foreground/90">Guest Session</p>
                <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-wide">Offline Persistence</p>
              </div>
            </div>
            
            <button
              onClick={() => handleSignIn()}
              className="w-full flex items-center justify-center gap-2 bg-foreground text-background hover:bg-foreground/90 transition-colors py-2 px-3 rounded-lg text-xs font-bold cursor-pointer"
            >
              <svg className="h-3.5 w-3.5 fill-current shrink-0" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              Sign in with Google
            </button>

            {authError && (
              <p className="text-[10px] text-red-500 font-medium text-center bg-red-500/10 p-1.5 rounded-lg border border-red-500/20">
                {authError}
              </p>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}

interface ChatLinkProps {
  chat: Chat;
  isActive: boolean;
  onRename: (id: string, title: string) => void;
  onStar: (id: string, isStarred: boolean) => void;
  onArchive: (id: string, isArchived: boolean) => void;
  onDelete: (id: string) => void;
}

function ChatLink({ chat, isActive, onRename, onStar, onArchive, onDelete }: ChatLinkProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(chat.title);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync title when prop changes
  useEffect(() => {
    setEditTitle(chat.title);
  }, [chat.title]);

  // Click outside listener to close actions menu
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }
    if (isMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMenuOpen]);

  // Focus input on rename activation
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSaveRename = () => {
    if (editTitle.trim() && editTitle !== chat.title) {
      onRename(chat.id, editTitle.trim());
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSaveRename();
    } else if (e.key === "Escape") {
      setEditTitle(chat.title);
      setIsEditing(false);
    }
  };

  return (
    <div className="relative group/item" ref={menuRef}>
      {isEditing ? (
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary/50 rounded-lg">
          <input
            ref={inputRef}
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={handleSaveRename}
            onKeyDown={handleKeyDown}
            className="bg-transparent border-none text-xs w-full focus:outline-none focus:ring-0 p-0 font-medium"
          />
          <button onClick={handleSaveRename} className="hover:text-foreground text-muted-foreground shrink-0">
            <Check className="h-3 w-3 text-green-500" />
          </button>
        </div>
      ) : (
        <div className="flex items-center w-full">
          <Link 
            href={`/chat/${chat.id}`}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-all flex-1 min-w-0 relative pr-8 cursor-pointer",
              isActive ? "bg-secondary text-foreground font-semibold" : "text-muted-foreground hover:text-foreground hover:bg-secondary/40"
            )}
          >
            <span className={cn(
              "w-1.5 h-1.5 rounded-full shrink-0",
              chat.primary_mode === 'generate' ? "bg-blue-500" :
              chat.primary_mode === 'explain' ? "bg-green-500" :
              chat.primary_mode === 'review' ? "bg-red-500" : "bg-amber-500"
            )} />
            <span className="truncate flex-1">{chat.title}</span>
            {isActive && <div className="absolute left-0 top-2 bottom-2 w-0.75 bg-foreground rounded-r" />}
          </Link>

          {/* Action Trigger dot menu */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className={cn(
              "absolute right-2 p-1 rounded hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors cursor-pointer",
              isMenuOpen ? "opacity-100" : "opacity-100 lg:opacity-0 group-hover/item:lg:opacity-100 focus:lg:opacity-100"
            )}
          >
            <MoreVertical className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* Elegant dropdown dropdown */}
      {isMenuOpen && (
        <div className="absolute right-2 mt-1 w-40 bg-popover text-popover-foreground border border-border rounded-lg shadow-xl z-50 py-1.5 text-xs font-medium animate-in fade-in slide-in-from-top-1 duration-150">
          <button
            onClick={() => {
              setIsEditing(true);
              setIsMenuOpen(false);
            }}
            className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-secondary transition-colors text-left"
          >
            <Edit2 className="h-3.5 w-3.5 text-muted-foreground" />
            <span>Rename</span>
          </button>

          <button
            onClick={() => {
              onStar(chat.id, !chat.is_starred);
              setIsMenuOpen(false);
            }}
            className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-secondary transition-colors text-left"
          >
            <Star className={cn("h-3.5 w-3.5", chat.is_starred ? "text-amber-500 fill-amber-500/20" : "text-muted-foreground")} />
            <span>{chat.is_starred ? "Unstar" : "Star"}</span>
          </button>

          <button
            onClick={() => {
              onArchive(chat.id, !chat.archived);
              setIsMenuOpen(false);
            }}
            className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-secondary transition-colors text-left"
          >
            {chat.archived ? (
              <ArchiveRestore className="h-3.5 w-3.5 text-muted-foreground" />
            ) : (
              <Archive className="h-3.5 w-3.5 text-muted-foreground" />
            )}
            <span>{chat.archived ? "Restore" : "Archive"}</span>
          </button>

          <div className="border-t border-border/60 my-1" />

          <button
            onClick={() => {
              setIsDeleteOpen(true);
              setIsMenuOpen(false);
            }}
            className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-red-500/10 text-red-500 hover:text-red-400 transition-colors text-left"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete</span>
          </button>
        </div>
      )}

      {/* Confirmation modal for delete */}
      {isDeleteOpen && (
        <div className="fixed inset-0 bg-background/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-popover border border-border max-w-sm w-full rounded-2xl shadow-2xl p-6 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="space-y-2">
              <h3 className="font-display font-bold text-base text-foreground leading-tight">Delete Query Thread?</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Are you sure you want to delete <span className="font-semibold text-foreground">&ldquo;{chat.title}&rdquo;</span>? This action is permanent and cannot be undone.
              </p>
            </div>
            <div className="flex items-center gap-3 justify-end text-xs font-semibold">
              <button
                onClick={() => setIsDeleteOpen(false)}
                className="px-3.5 py-2 bg-secondary hover:bg-secondary/80 text-foreground rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onDelete(chat.id);
                  setIsDeleteOpen(false);
                }}
                className="px-3.5 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-colors cursor-pointer"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
