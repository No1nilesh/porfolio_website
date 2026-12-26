import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";

const TEXT =
  "Most software lives on a screen. Mine decides whether a door opens. That changes how I build: every state accounted for, every error explained, every edge case expected, because the person using it is standing at a reader waiting.";
const HIGHLIGHT = new Set(["door", "opens.", "reader", "waiting."]);

function Word({ w, range, p }: { w: string; range: [number, number]; p: MotionValue<number> }) {
  const opacity = useTransform(p, range, [0.12, 1]);
  return (
    <span className="relative mr-[0.25em] inline-block">
      <motion.span style={{ opacity }} className={HIGHLIGHT.has(w) ? "serif-i text-ember" : ""}>
        {w}
      </motion.span>
    </span>
  );
}

export default function Statement() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = TEXT.split(" ");

  return (
    <section className="mx-auto max-w-[1600px] px-5 py-24 sm:px-10 sm:py-36">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="eyebrow lg:col-span-3">(Approach)</div>
        <p ref={ref} className="text-[clamp(1.75rem,3.6vw,3.6rem)] font-medium leading-[1.12] tracking-[-0.03em] lg:col-span-9">
          {words.map((w, i) => (
            <Word key={i} w={w} p={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />
          ))}
        </p>
      </div>
    </section>
  );
}
