import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { onHeroReady } from "../../lib/heroReady";

const MIN = 1.4; // seconds the counter always takes
const MAX = 5; // give up waiting for the 3D scene after this

/**
 * Intro counter. It runs to 90 on time, then waits for the hero scene to be drawn.
 * Shown once per session; skipped entirely with reduced motion.
 */
export default function Preloader({ onDone }: { onDone: () => void }) {
  const [n, setN] = useState(0);

  useEffect(() => {
    let ready = false;
    let id = 0;
    let timer = 0;
    let shown = 0;
    const start = performance.now();
    let last = start;
    const off = onHeroReady(() => (ready = true));

    const tick = (t: number) => {
      const s = (t - start) / 1000;
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const go = s > MIN && (ready || s > MAX);
      const target = go ? 100 : 90 * (1 - Math.pow(1 - Math.min(1, s / MIN), 3));
      shown += (target - shown) * (1 - Math.exp(-dt * 9));
      if (go && shown > 99.3) {
        setN(100);
        timer = window.setTimeout(onDone, 200);
        return;
      }
      setN(Math.floor(shown));
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => {
      off();
      cancelAnimationFrame(id);
      clearTimeout(timer);
    };
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-90 flex flex-col justify-between bg-ink p-6 sm:p-10"
      exit={{ clipPath: "inset(0 0 100% 0)" }}
      initial={{ clipPath: "inset(0 0 0% 0)" }}
      transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
    >
      <div className="flex justify-between eyebrow">
        <span>Nilesh Gautam</span>
        <span>Portfolio — 2026</span>
      </div>
      <div className="flex items-end justify-between gap-6">
        <p className="serif-i text-2xl sm:text-4xl text-muted max-w-md leading-tight">
          Interfaces for the physical world.
        </p>
        <span className="display text-[22vw] sm:text-[14vw] tabular-nums text-paper leading-none">
          {String(n).padStart(3, "0")}
        </span>
      </div>
      <div className="absolute left-0 bottom-0 h-px bg-ember" style={{ width: `${n}%` }} />
    </motion.div>
  );
}
