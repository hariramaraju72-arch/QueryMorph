"use client";

import { useState, useCallback } from "react";
import { AIServiceOptions } from "@/types/ai";

export function useStreaming() {
  const [isStreaming, setIsStreaming] = useState(false);
  const [currentStream, setCurrentStream] = useState("");
  const [error, setError] = useState<string | null>(null);

  const stream = useCallback(async (prompt: string, options: AIServiceOptions) => {
    setIsStreaming(true);
    setCurrentStream("");
    setError(null);

    try {
      const response = await fetch("/api/chat/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, options }),
      });

      if (!response.ok) throw new Error("Failed to start stream");

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error("No reader available");

      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") break;
            
            try {
              const parsed = JSON.parse(data);
              accumulated += parsed.chunk;
              setCurrentStream(accumulated);
            } catch (e) {
              console.error("Parse error in stream:", e);
            }
          }
        }
      }

      setIsStreaming(false);
      return accumulated;
    } catch (err: any) {
      setError(err.message);
      setIsStreaming(false);
      return null;
    }
  }, []);

  return { stream, isStreaming, currentStream, error };
}
