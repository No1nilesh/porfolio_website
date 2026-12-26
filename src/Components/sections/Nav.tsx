import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { nav, profile } from "../../data/content";
import { lockScroll, scrollToId } from "../../lib/scroll";
import { useFocusTrap } from "../../lib/useFocusTrap";
import ScrambleText from "../ui/ScrambleText";
import LiquidGlass from "../ui/LiquidGlass";
import LocalTime from "../ui/LocalTime";

const ease = [0.76, 0, 0.24, 1] as const;

/** Which section is currently under the middle of the viewport. */
function useActiveSection() {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ["top", ...nav.map((n) => n.id)].forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);
  return active;
}

export default function Nav({ ready, onPalette }: { ready: boolean; onPalette: () => void }) {
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState(false);
  const active = useActiveSection();
  const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
  const sheet = useRef<HTMLDivElement>(null);
  useFocusTrap(sheet, menu);

  // Hide while reading downward, return as soon as the visitor scrolls up
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    // only flip state on a clear direction change; tiny smooth-scroll tail steps are ignored
    if (y > 160 && y > prev + 2) setHidden(true);
    else if (y < prev - 2 || y <= 160) setHidden(false);
  });

  useEffect(() => {
    if (!menu) return;
    lockScroll(true);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", onKey);
    return () => {
      lockScroll(false);
      window.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  const go = (id: string) => {
    setMenu(false);
    setTimeout(() => scrollToId(id), menu ? 450 : 0);
  };

  return (
    <>
      <motion.div className="fixed left-0 right-0 top-0 z-[70] h-px origin-left bg-ember" style={{ scaleX: progress }} />
      <motion.header
        className="fixed inset-x-0 top-0 z-[65]"
        initial={{ y: -40, opacity: 0 }}
        animate={ready ? { y: hidden && !menu ? "-130%" : 0, opacity: 1 } : {}}
        transition={{ duration: hidden ? 0.5 : 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        <nav className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-4 sm:px-8" aria-label="Primary">
          <LiquidGlass className="flex h-11 items-center px-4">
            <button onClick={() => go("top")} className="flex items-baseline gap-2 text-paper" data-cursor="Top" aria-label="Back to top">
              <span className="serif-i text-2xl leading-none">ng</span>
              <span className="hidden eyebrow text-paper/60 sm:inline">/ {profile.role}</span>
            </button>
          </LiquidGlass>

          <LiquidGlass className="hidden h-11 items-center p-1 md:flex">
            <ul className="flex items-center">
              {nav.map((n, i) => {
                const on = active === n.id;
                return (
                  <li key={n.id} className="relative">
                    {on && (
                      <motion.span
                        layoutId="nav-bubble"
                        className="absolute inset-0 rounded-full bg-white/[0.09] shadow-[inset_0_1px_0.5px_rgb(255_255_255/0.45),inset_0_-1px_0.5px_rgb(255_255_255/0.1)]"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                    <a
                      href={`#${n.id}`}
                      aria-current={on ? "true" : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        go(n.id);
                      }}
                      className={`relative block rounded-full px-4 py-2 font-mono text-xs uppercase tracking-[0.12em] transition-colors ${on ? "text-paper" : "text-paper/55 hover:text-paper"}`}
                    >
                      <span className="mr-1.5 text-paper/35">0{i + 1}</span>
                      <ScrambleText text={n.label} />
                    </a>
                  </li>
                );
              })}
            </ul>
          </LiquidGlass>

          <LiquidGlass className="flex h-11 items-center gap-4 pl-4 pr-1.5 font-mono text-xs uppercase tracking-[0.12em] text-paper max-md:pl-1.5">
            <span className="hidden items-center gap-2 lg:flex">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#4ade80] opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-[#4ade80]" />
              </span>
              Goa <LocalTime />
            </span>
            <button
              onClick={onPalette}
              className="hidden rounded-full bg-white/[0.07] px-3 py-2 text-paper/85 shadow-[inset_0_1px_0.5px_rgb(255_255_255/0.35)] transition-colors hover:bg-white/[0.12] hover:text-paper md:inline-block"
              aria-label="Open command menu"
              data-cursor="Menu"
            >
              {isMac ? "⌘" : "Ctrl"} K
            </button>
            <button
              onClick={() => setMenu((m) => !m)}
              className="flex items-center gap-2 rounded-full px-3 py-2 text-paper md:hidden"
              aria-expanded={menu}
              aria-controls="mobile-menu"
            >
              {menu ? "Close" : "Menu"}
              <span className="relative block h-2 w-3.5" aria-hidden>
                <span className={`absolute left-0 h-px w-full bg-paper transition-transform duration-300 ${menu ? "top-1 rotate-45" : "top-0"}`} />
                <span className={`absolute left-0 h-px w-full bg-paper transition-transform duration-300 ${menu ? "top-1 -rotate-45" : "top-2"}`} />
              </span>
            </button>
          </LiquidGlass>
        </nav>
      </motion.header>

      {/* Full-screen mobile menu */}
      <AnimatePresence>
        {menu && (
          <motion.div
            id="mobile-menu"
            ref={sheet}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="fixed inset-0 z-[64] flex flex-col justify-between bg-ink px-5 pb-8 pt-28 md:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease }}
          >
            <ul className="space-y-1">
              {[{ id: "top", label: "Home" }, ...nav].map((n, i) => (
                <li key={n.id} className="overflow-hidden border-b border-line">
                  <motion.button
                    onClick={() => go(n.id)}
                    className="flex w-full items-baseline justify-between py-4 text-left"
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.7, delay: 0.15 + i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <span className={`display text-5xl ${active === n.id ? "text-ember" : "text-paper"}`}>{n.label}</span>
                    <span className="font-mono text-xs text-muted">0{i}</span>
                  </motion.button>
                </li>
              ))}
            </ul>
            <motion.div className="space-y-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
              <a href={`mailto:${profile.email}`} className="block text-lg text-paper">
                {profile.email}
              </a>
              <div className="flex gap-6 font-mono text-xs uppercase tracking-[0.12em] text-muted">
                <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
                <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
                <span className="ml-auto">Goa <LocalTime /></span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
