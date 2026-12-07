import type { StepEvent } from "./api";
import { getDemoJobEvents } from "./demoFallback";

/**
 * Live feed over the sidecar's WebSocket: send {"job_id": ...}, receive events.
 * Streams simulated deterministic steps when running in standalone web demo mode.
 */
export function connectJobEvents(
  jobId: string,
  onEvent: (event: StepEvent) => void,
  onDone?: () => void,
): () => void {
  if (jobId.startsWith("demo-job-")) {
    const events = getDemoJobEvents(jobId);
    const timers: ReturnType<typeof setTimeout>[] = [];
    let cancelled = false;

    events.forEach((event, index) => {
      const timer = setTimeout(() => {
        if (cancelled) return;
        onEvent(event);
        if (index === events.length - 1) {
          onDone?.();
        }
      }, 280 * (index + 1));
      timers.push(timer);
    });

    return () => {
      cancelled = true;
      timers.forEach((t) => clearTimeout(t));
    };
  }

  const socket = new WebSocket(`ws://127.0.0.1:8642/ws`);
  let closed = false;

  socket.onopen = () => {
    socket.send(JSON.stringify({ job_id: jobId }));
  };
  socket.onmessage = (message) => {
    const data = JSON.parse(message.data as string) as { kind: string } & StepEvent;
    if (data.kind === "hello") return;
    if (data.kind === "stream_complete") {
      closed = true;
      socket.close();
      onDone?.();
      return;
    }
    onEvent(data);
  };
  socket.onclose = () => {
    if (closed) return;
    closed = true;
    onEvent({
      kind: "error",
      step: 0,
      title: "Feed disconnected",
      detail: "Check the backend terminal.",
      ts: new Date().toISOString(),
    });
    onDone?.();
  };
  socket.onerror = () => {
    if (!closed) socket.close();
  };

  return () => {
    if (closed) return;
    socket.close();
  };
}
