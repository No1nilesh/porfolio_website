/**
 * One-shot signal: the hero scene has compiled and drawn its first frame.
 * The intro waits for it, so the curtain never lifts on an empty stage.
 */
let done = false;
const waiting = new Set<() => void>();

export function markHeroReady() {
  done = true;
  waiting.forEach((fn) => fn());
  waiting.clear();
}

export function onHeroReady(fn: () => void) {
  if (done) fn();
  else waiting.add(fn);
  return () => {
    waiting.delete(fn);
  };
}
