"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function signInWithGoogle() {
  const supabase = await createClient();
  if (!supabase) {
    return { error: "SUPABASE_NOT_CONFIGURED" };
  }
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
    },
  });

  if (error) {
    return { error: error.message };
  }
  if (data.url) {
    redirect(data.url);
  }
  return { success: true };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/");
  redirect("/");
}

export async function migrateGuestChats(guestSessionId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return;

  const { error } = await supabase
    .from("chats")
    .update({ user_id: user.id, guest_session_id: null })
    .eq("guest_session_id", guestSessionId);

  if (error) {
    console.error("Migration error:", error);
    throw new Error("Failed to migrate guest chats");
  }

  revalidatePath("/");
}

export async function getSession() {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  return session;
}
