import { useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, useVelocity } from "motion/react";
import { work } from "../../data/content";
import PreviewUI from "../ui/Previews";
import { LineReveal, SectionLabel } from "../ui/Reveal";

export default function Work({ onOpen }: { onOpen: (id: string) => void }) {
  const [hover, setHover] = useState<number | null>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 160, damping: 22, mass: 0.6 });
  const y = useSpring(my, { stiffness: 160, damping: 22, mass: 0.6 });
  // The preview card leans into the direction of travel, like it has weight
  const vx = useVelocity(x);
  const vy = useVelocity(y);
  const rotateY = useTransform(vx, [-1500, 1500], [-28, 28], { clamp: true });
  const rotateX = useTransform(vy, [-1500, 1500], [22, -22], { clamp: true });
  const rotateZ = useTransform(vx, [-1500, 1500], [-6, 6], { clamp: true });

  return (
    <section id="work" className="relative mx-auto max-w-[1600px] px-5 py-24 sm:px-10 sm:py-36">
      <div className="mb-16 grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SectionLabel index="01">Selected work</SectionLabel>
          <h2 className="display mt-8 text-[clamp(3rem,8vw,8.5rem)]">
            <LineReveal>Work in</LineReveal>
            <LineReveal delay={0.08}>
              <span className="serif-i text-muted">production</span>
            </LineReveal>
          </h2>
        </div>
        <p className="max-w-md text-[15px] leading-relaxed text-muted lg:col-span-4 lg:col-start-9">
          Six areas of Spintly's access-control platform I've built or rebuilt, from first design to the
          last edge case. Open any of them for the full story.
        </p>
      </div>

      <ul
        className="relative border-t border-line"
        onPointerMove={(e) => {
          mx.set(e.clientX);
          my.set(e.clientY);
        }}
        onPointerLeave={() => setHover(null)}
      >
        {work.map((w, i) => (
          <li key={w.id} className="border-b border-line">
            <button
              onClick={() => onOpen(w.id)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setHover(i)}
              onFocus={() => setHover(null)}
              data-cursor="Open"
              className="group relative grid w-full grid-cols-12 items-center gap-4 py-7 text-left sm:py-9"
            >
              <span className="absolute inset-0 origin-bottom scale-y-0 bg-ink-2 transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-y-100" />
              <span className="relative col-span-2 font-mono text-xs text-muted sm:col-span-1">{w.index}</span>
              <span className="relative col-span-10 sm:col-span-6">
                <span className="block text-[clamp(1.6rem,3.6vw,3.4rem)] font-medium leading-none tracking-[-0.035em] transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-3">
                  {w.title}
                </span>
              </span>
              <span className="relative col-span-6 col-start-3 text-sm text-muted sm:col-span-3 sm:col-start-auto">{w.kicker}</span>
              <span className="relative col-span-2 hidden font-mono text-xs tabular-nums text-muted sm:block">{w.year}</span>
              <span className="relative col-span-4 flex justify-end sm:hidden">
                <span className="text-ember">↗</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {/* Floating preview follows the pointer on desktop */}
      <motion.div className="pointer-events-none fixed left-0 top-0 z-40 hidden lg:block" style={{ x, y, perspective: 900 }} aria-hidden>
        <AnimatePresence>
          {hover !== null && (
            <motion.div
              key="preview"
              className="h-[220px] w-[320px] -translate-x-1/2 -translate-y-[115%] [transform-style:preserve-3d]"
              style={{ rotateX, rotateY, rotateZ }}
              initial={{ opacity: 0, scale: 0.85, rotate: -4 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.85, rotate: 4 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={hover}
                  className="size-full"
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -30, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  <PreviewUI kind={work[hover].preview} />
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
