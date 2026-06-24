/**
 * Utility functions for generating and decoding stateless, secure share tokens.
 * This allows sharing from both online (Supabase) and offline (LocalStorage) modes
 * without needing additional database schema modifications.
 */

export interface ShareData {
  prompt: string;
  sql: string;
  explanation: string;
  mode: string;
  dialect: string;
  timestamp: string;
}

/**
 * Encodes query details into a URL-safe Base64 token.
 */
export function encodeShareToken(data: ShareData): string {
  try {
    const jsonStr = JSON.stringify(data);
    const bytes = new TextEncoder().encode(jsonStr);
    const binString = Array.from(bytes, (byte) => String.fromCharCode(byte)).join("");
    const base64 = btoa(binString);
    // Make base64 URL-safe
    return base64
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  } catch (error) {
    console.error("Failed to encode share token:", error);
    return "";
  }
}

/**
 * Decodes a URL-safe Base64 token back into query details.
 */
export function decodeShareToken(token: string): ShareData | null {
  try {
    // Restore base64 standard padding and chars
    let base64 = token.replace(/-/g, "+").replace(/_/g, "/");
    while (base64.length % 4) {
      base64 += "=";
    }
    const binString = atob(base64);
    const bytes = Uint8Array.from(binString, (char) => char.charCodeAt(0));
    const jsonStr = new TextDecoder().decode(bytes);
    return JSON.parse(jsonStr) as ShareData;
  } catch (error) {
    console.error("Failed to decode share token:", error);
    return null;
  }
}
