"use server";

import { encodeShareToken, decodeShareToken, ShareData } from "@/lib/share";

/**
 * Server action to generate a share token.
 */
export async function generateShareTokenAction(data: ShareData): Promise<string> {
  return encodeShareToken(data);
}

/**
 * Server action to decode a share token.
 */
export async function decodeShareTokenAction(token: string): Promise<ShareData | null> {
  return decodeShareToken(token);
}
