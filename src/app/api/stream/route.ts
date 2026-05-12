// src/app/api/stream/route.ts
import { sseEmitter } from "@/lib/sseEmitter";

export const dynamic = "force-dynamic";
export const runtime = "nodejs"; // must NOT be edge

export async function GET() {
  let unsubscribe: (() => void) | undefined;

  const stream = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();

      const send = (data: object) => {
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
        } catch {}
      };

      // Immediate handshake
      send({ type: "connected", ts: Date.now() });

      // Heartbeat every 20s so connection stays alive
      const hb = setInterval(() => send({ type: "ping" }), 20000);

      unsubscribe = sseEmitter.subscribe(send);

      // Cleanup on client disconnect
      return () => {
        clearInterval(hb);
        unsubscribe?.();
      };
    },
    cancel() {
      unsubscribe?.();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      "Connection": "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}