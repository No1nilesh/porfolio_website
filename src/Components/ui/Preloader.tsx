import { useEffect, useState } from "react";
import { motion } from "motion/react";

/** Counter-driven intro. Shown once per session; skipped entirely with reduced motion. */
export default function Preloader({ onDone }: { onDone: () => void }) {
  const [n, setN] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const dur = 1500;
    let id = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      setN(Math.round((1 - Math.pow(1 - p, 3)) * 100));
      if (p < 1) id = requestAnimationFrame(tick);
      else setTimeout(onDone, 250);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-[90] flex flex-col justify-between bg-ink p-6 sm:p-10"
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
