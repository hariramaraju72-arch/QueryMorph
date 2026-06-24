import { NextRequest } from "next/server";
import { AIService } from "@/lib/ai/service";
import { AIServiceOptions } from "@/types/ai";

export async function POST(req: NextRequest) {
  const { prompt, options } = await req.json() as { prompt: string; options: AIServiceOptions };

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        const responseStream = AIService.streamResponse(options, prompt);
        for await (const chunk of responseStream) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ chunk })}\n\n`));
        }
        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        controller.close();
      } catch (error) {
        controller.error(error);
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    },
  });
}
