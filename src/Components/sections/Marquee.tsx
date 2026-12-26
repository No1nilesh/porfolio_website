import { useRef } from "react";
import { motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, useVelocity } from "motion/react";

const ITEMS = ["Access control", "Real-time events", "Design systems", "Licensing", "Playwright", "Dark mode", "TypeScript", "React 19"];

/** Drifts continuously; scroll speed and direction push it faster or reverse it. */
export default function Marquee() {
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const factor = useTransform(vel, [-2000, 0, 2000], [-4, 0, 4], { clamp: false });
  const dir = useRef(1);
  // Two identical halves → wrap translate within [-50%, 0%] for a seamless loop
  const x = useTransform(base, (v) => `${((((v % 50) + 50) % 50) - 50).toFixed(3)}%`);

  useAnimationFrame((_, delta) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let move = dir.current * -2.2 * (delta / 1000);
    const f = factor.get();
    if (f < 0) dir.current = -1;
    else if (f > 0) dir.current = 1;
    move += move * Math.abs(f);
    base.set(base.get() + move);
  });

  const row = [...ITEMS, ...ITEMS];
  return (
    <section aria-label="Areas of focus" className="overflow-hidden border-y border-line py-6 sm:py-8">
      <motion.div className="flex w-max whitespace-nowrap" style={{ x }}>
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center" aria-hidden={k === 1}>
            {row.map((t, i) => (
              <span key={i} className="flex items-center text-[clamp(2rem,5vw,4.5rem)] font-medium tracking-[-0.04em] text-paper">
                <span className={i % 2 ? "serif-i text-muted" : ""}>{t}</span>
                <span className="mx-8 inline-block size-2.5 rotate-45 bg-ember sm:mx-12" />
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </section>
  );
}
