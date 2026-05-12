// src/lib/sseEmitter.ts
type Listener = (data: object) => void;
const listeners = new Set<Listener>();

export const sseEmitter = {
  broadcast(data: object) {
    listeners.forEach((fn) => { try { fn(data); } catch {} });
  },
  subscribe(fn: Listener): () => void {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  count() { return listeners.size; },
};