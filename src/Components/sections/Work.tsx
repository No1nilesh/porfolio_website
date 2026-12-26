import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";
import { work, type CaseStudy } from "../../data/content";
import PreviewUI from "../ui/Previews";
import { LineReveal, SectionLabel } from "../ui/Reveal";

const ease = [0.16, 1, 0.3, 1] as const;

function useIsDesktop() {
  const q = "(min-width: 1024px)";
  const [is, setIs] = useState(() => typeof window !== "undefined" && window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = () => setIs(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return is;
}

/** A case card whose live preview tilts toward the pointer. */
function Card({ c, onOpen, wide }: { c: CaseStudy; onOpen: (id: string) => void; wide: boolean }) {
  const rx = useSpring(useMotionValue(0), { stiffness: 150, damping: 18 });
  const ry = useSpring(useMotionValue(0), { stiffness: 150, damping: 18 });

  return (
    <button
      onClick={() => onOpen(c.id)}
      data-cursor="Open"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        ry.set(((e.clientX - r.left) / r.width - 0.5) * 16);
        rx.set(-((e.clientY - r.top) / r.height - 0.5) * 12);
      }}
      onPointerLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
      className={`group relative flex shrink-0 flex-col overflow-hidden rounded-3xl border border-line bg-ink-2/70 text-left transition-colors duration-500 hover:border-line-strong ${
        wide ? "h-[72vh] w-[min(64vw,1040px)] p-8 xl:p-10" : "w-full p-5 sm:p-7"
      }`}
    >
      {/* warm glow behind the preview */}
      <span className="pointer-events-none absolute -right-1/4 -top-1/3 size-[70%] rounded-full bg-ember/10 blur-3xl transition-opacity duration-700 group-hover:opacity-100 lg:opacity-60" />

      <div className="relative flex items-start justify-between gap-4">
        <span className="font-mono text-xs text-ember">{c.index}</span>
        <span className="eyebrow text-right">{c.kicker}</span>
      </div>

      <div className={`relative my-6 flex flex-1 items-center justify-center ${wide ? "" : "h-52 sm:h-60"}`} style={{ perspective: 1000 }}>
        <motion.div className={`w-full ${wide ? "h-[min(34vh,320px)] max-w-[560px]" : "h-full max-w-[520px]"}`} style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}>
          <PreviewUI kind={c.preview} />
        </motion.div>
      </div>

      <div className="relative">
        <h3 className={`font-medium leading-[0.95] tracking-[-0.04em] ${wide ? "text-[clamp(2.4rem,4vw,4.4rem)]" : "text-3xl sm:text-4xl"}`}>{c.title}</h3>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <p className="max-w-md text-sm leading-relaxed text-muted">{c.summary}</p>
          <span className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-paper">
            Read case
            <span className="inline-block transition-transform duration-500 group-hover:translate-x-1.5">→</span>
          </span>
        </div>
      </div>
    </button>
  );
}

function Intro() {
  return (
    <>
      <SectionLabel index="01">Selected work</SectionLabel>
      <h2 className="display mt-8 text-[clamp(3rem,7vw,7.5rem)]">
        <LineReveal>Work in</LineReveal>
        <LineReveal delay={0.08}>
          <span className="serif-i text-muted">production</span>
        </LineReveal>
      </h2>
      <p className="mt-8 max-w-sm text-[15px] leading-relaxed text-muted">
        Six areas of Spintly's access-control platform I've built or rebuilt, from first design to the last edge case.
      </p>
    </>
  );
}

/** Desktop: the section pins and vertical scroll drives a horizontal track. */
function Gallery({ onOpen }: { onOpen: (id: string) => void }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const [active, setActive] = useState(1);

  useEffect(() => {
    const measure = () => track.current && setDistance(Math.max(0, track.current.scrollWidth - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });
  const x = useTransform(smooth, [0, 1], [0, -distance]);
  const bar = useTransform(smooth, [0, 1], ["0%", "100%"]);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    // the intro panel occupies the first stretch of the track
    setActive(Math.min(work.length, Math.max(1, Math.round(p * work.length + 0.35))));
  });

  return (
    <section id="work" ref={section} className="relative" style={{ height: `calc(100vh + ${distance}px)` }}>
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        <motion.div ref={track} style={{ x }} className="flex w-max items-center gap-8 pl-10 pr-[10vw]">
          <div className="flex w-[min(34vw,520px)] shrink-0 flex-col justify-center pr-8">
            <Intro />
            <div className="mt-12 flex items-center gap-3 eyebrow text-faint">
              Scroll <span className="inline-block h-px w-10 bg-line-strong" /> →
            </div>
          </div>
          {work.map((c) => (
            <Card key={c.id} c={c} onOpen={onOpen} wide />
          ))}
        </motion.div>

        {/* counter + progress */}
        <div className="absolute inset-x-10 bottom-8 flex items-center gap-6">
          <span className="font-mono text-xs tabular-nums text-paper">
            <motion.span key={active} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.4, ease }} className="inline-block">
              {String(active).padStart(2, "0")}
            </motion.span>
            <span className="text-faint"> / {String(work.length).padStart(2, "0")}</span>
          </span>
          <div className="h-px flex-1 bg-line">
            <motion.div className="h-px bg-ember" style={{ width: bar }} />
          </div>
          <span className="eyebrow">{work[active - 1].title}</span>
        </div>
      </div>
    </section>
  );
}

/** Touch & smaller screens: stacked cards with live previews inline. */
function Stack({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <section id="work" className="mx-auto max-w-[1600px] px-5 py-20 sm:px-10 sm:py-28">
      <Intro />
      <div className="mt-12 space-y-5">
        {work.map((c, i) => (
          <motion.div key={c.id} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10% 0px" }} transition={{ duration: 0.9, delay: (i % 2) * 0.06, ease }}>
            <Card c={c} onOpen={onOpen} wide={false} />
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export default function Work({ onOpen }: { onOpen: (id: string) => void }) {
  const desktop = useIsDesktop();
  return desktop ? <Gallery onOpen={onOpen} /> : <Stack onOpen={onOpen} />;
}
