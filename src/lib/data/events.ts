// A tiny change bus: repositories call emitDataChange() after writes,
// and data hooks re-fetch. A real backend can call it from realtime events.
type Listener = () => void;
const listeners = new Set<Listener>();

export function onDataChange(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function emitDataChange() {
  listeners.forEach((l) => l());
}
