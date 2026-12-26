import { motion, useScroll, useTransform } from "motion/react";
import { lazy, Suspense, useRef } from "react";
import { profile } from "../../data/content";
import { scrollToId } from "../../lib/scroll";
import DotField from "../ui/DotField";
import Magnetic from "../ui/Magnetic";

const ease = [0.16, 1, 0.3, 1] as const;

// three.js is loaded on demand so it never delays first paint
const ParticleField3D = lazy(() => import("../three/ParticleField3D"));

function SplitWord({ word, ready, delay }: { word: string; ready: boolean; delay: number }) {
  return (
    <span className="inline-flex overflow-hidden pb-[0.04em]" aria-hidden>
      {word.split("").map((ch, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={{ y: "110%", rotate: 6 }}
          animate={ready ? { y: "0%", rotate: 0 } : {}}
          transition={{ duration: 1.2, delay: delay + i * 0.045, ease }}
        >
          {ch}
        </motion.span>
      ))}
    </span>
  );
}

export default function Hero({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "28%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const fieldY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);

  const meta = [
    { k: "Currently", v: `${profile.role} at ${profile.company}` },
    { k: "Based in", v: profile.location },
    { k: "Focus", v: "React · TypeScript · Design systems" },
  ];

  return (
    <section ref={ref} id="top" className="relative flex min-h-[100svh] flex-col overflow-hidden">
      {/* 3D point terrain; the flat dot grid shows while three.js loads */}
      <motion.div
        className="absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent_0%,black_30%,black_80%,transparent_100%)]"
        style={{ y: fieldY }}
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : {}}
        transition={{ duration: 2, delay: 0.3 }}
      >
        <Suspense fallback={<DotField className="absolute inset-0 size-full opacity-60" />}>
          <ParticleField3D className="absolute inset-0" />
        </Suspense>
      </motion.div>

      <motion.div style={{ y, opacity: fade }} className="relative mx-auto flex w-full max-w-[1600px] flex-1 flex-col justify-end px-5 pb-10 pt-32 sm:px-10">
        <motion.div
          className="mb-6 flex items-center justify-between eyebrow"
          initial={{ opacity: 0 }}
          animate={ready ? { opacity: 1 } : {}}
          transition={{ duration: 1, delay: 0.9 }}
        >
          <span>(Portfolio — ©2026)</span>
          <span className="hidden sm:inline">{profile.coords}</span>
        </motion.div>

        <h1 className="display text-[19vw] text-paper sm:text-[17vw] lg:text-[15.5vw]" aria-label={`${profile.firstName} ${profile.lastName}, ${profile.role}`}>
          <span className="block">
            <SplitWord word={profile.firstName} ready={ready} delay={0.05} />
          </span>
          <span className="flex items-end justify-between gap-6">
            <motion.span
              className="serif-i mb-[0.12em] hidden max-w-[17ch] text-[clamp(1.25rem,2.1vw,2.25rem)] leading-[1.05] tracking-normal text-muted md:block"
              initial={{ opacity: 0, y: 20 }}
              animate={ready ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 1.2, delay: 0.8, ease }}
            >
              building software that opens <span className="text-ember">real doors</span>.
            </motion.span>
            <SplitWord word={profile.lastName} ready={ready} delay={0.2} />
          </span>
        </h1>

        <motion.div
          className="mt-10 grid grid-cols-1 gap-8 border-t border-line pt-6 sm:grid-cols-2 lg:grid-cols-12"
          initial={{ opacity: 0, y: 20 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1, delay: 1, ease }}
        >
          <p className="max-w-md text-[15px] leading-relaxed text-muted lg:col-span-4">
            I build the web side of physical security: licensing, live door events and building
            configuration for <span className="text-paper">Spintly</span>'s access-control platform.
            My work is to make complex systems feel calm.
          </p>
          {meta.map((m) => (
            <div key={m.k} className="lg:col-span-2">
              <div className="eyebrow mb-2">{m.k}</div>
              <div className="text-sm text-paper">{m.v}</div>
            </div>
          ))}
          <div className="flex items-end justify-start lg:col-span-2 lg:justify-end">
            <Magnetic>
              <button
                onClick={() => scrollToId("work")}
                data-cursor="Scroll"
                className="group flex size-24 items-center justify-center rounded-full border border-line-strong text-paper transition-colors hover:border-ember hover:bg-ember hover:text-ink"
                aria-label="Scroll to selected work"
              >
                <motion.span animate={{ y: [0, 5, 0] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }} className="text-xl">
                  ↓
                </motion.span>
              </button>
            </Magnetic>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
