import { motion, useScroll, useSpring } from "motion/react";
import { nav, profile } from "../../data/content";
import { scrollToId } from "../../lib/scroll";
import ScrambleText from "../ui/ScrambleText";
import LocalTime from "../ui/LocalTime";

export default function Nav({ ready, onPalette }: { ready: boolean; onPalette: () => void }) {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

  return (
    <>
      <motion.div className="fixed left-0 right-0 top-0 z-[70] h-px origin-left bg-ember" style={{ scaleX: progress }} />
      <motion.header
        className="fixed inset-x-0 top-0 z-[65] mix-blend-difference"
        initial={{ y: -40, opacity: 0 }}
        animate={ready ? { y: 0, opacity: 1 } : {}}
        transition={{ duration: 1, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <nav className="mx-auto flex max-w-[1600px] items-center justify-between px-5 py-5 sm:px-10" aria-label="Primary">
          <button onClick={() => scrollToId("top")} className="flex items-baseline gap-2 text-paper" data-cursor="Top">
            <span className="serif-i text-2xl leading-none">ng</span>
            <span className="hidden eyebrow text-paper/60 sm:inline">/ {profile.role}</span>
          </button>

          <ul className="hidden items-center gap-8 md:flex">
            {nav.map((n, i) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToId(n.id);
                  }}
                  className="font-mono text-xs uppercase tracking-[0.12em] text-paper"
                >
                  <span className="text-paper/40 mr-1.5">0{i + 1}</span>
                  <ScrambleText text={n.label} />
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-5 font-mono text-xs uppercase tracking-[0.12em] text-paper">
            <span className="hidden items-center gap-2 lg:flex">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#4ade80] opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-[#4ade80]" />
              </span>
              Goa <LocalTime />
            </span>
            <button
              onClick={onPalette}
              className="rounded-full border border-paper/25 px-3 py-1.5 text-paper/80 transition-colors hover:border-paper hover:text-paper"
              aria-label="Open command menu"
              data-cursor="Menu"
            >
              {isMac ? "⌘" : "Ctrl"} K
            </button>
          </div>
        </nav>
      </motion.header>
    </>
  );
}
