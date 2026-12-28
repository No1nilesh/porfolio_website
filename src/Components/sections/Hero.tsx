import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { profile } from "../../data/content";
import { markHeroReady } from "../../lib/heroReady";
import { scrollToId } from "../../lib/scroll";
import type { GlassHero, StageLayout } from "../three/glass/engine";
import type { Glyph } from "../three/glass/nameTexture";

const ease = [0.16, 1, 0.3, 1] as const;

const facts = [
  { k: "Currently", v: `${profile.role} at ${profile.company}` },
  { k: "Based in", v: profile.location },
  { k: "Focus", v: "React · TypeScript · Design systems" },
];

/** Reads where the browser put every letter of the heading; the 3D letters are built to match. */
function measure(stage: HTMLElement, h1: HTMLElement): StageLayout {
  const s = stage.getBoundingClientRect();
  const em = parseFloat(getComputedStyle(h1).fontSize);
  const glyphs: Glyph[] = [];
  const range = document.createRange();
  const walk = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode() as Text | null; n; n = walk.nextNode() as Text | null) {
    for (let i = 0; i < n.data.length; i++) {
      if (!n.data[i].trim()) continue;
      range.setStart(n, i);
      range.setEnd(n, i + 1);
      const r = range.getBoundingClientRect();
      // Geist: ascent 1.005, descent 0.295 of the em
      glyphs.push({ ch: n.data[i], x: r.left - s.left, w: r.width, y: r.top - s.top + (r.height * 1.005) / 1.3 });
    }
  }
  const small = s.width < 768;
  // The leaves stop in the gaps between letters, so a frame never hides one
  const [middle, right] = small ? [glyphs[10], glyphs[11]] : [glyphs[8], glyphs[11]];
  return { w: s.width, h: s.height, name: { glyphs, em }, park: [middle.x + em * 0.012, right.x + em * (small ? 0.56 : 0.012)], small };
}

export default function Hero({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const h1 = useRef<HTMLHeadingElement>(null);
  const engine = useRef<GlassHero | null>(null);
  const [mode, setMode] = useState<"loading" | "live" | "flat">("loading");

  const { scrollYProgress } = useScroll({ target: root, offset: ["start start", "end end"] });
  // Explicit end stops: the browser's scroll timeline would otherwise ease back to the start value
  const copy = useTransform(scrollYProgress, [0, 0.1, 1], [1, 0, 0]);
  const copyY = useTransform(scrollYProgress, [0, 0.1, 1], [0, -28, -28]);
  useMotionValueEvent(scrollYProgress, "change", (p) => engine.current?.setProgress(p));

  useEffect(() => {
    const st = stage.current!;
    const name = h1.current!;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dead = false;
    let hero: GlassHero | null = null;
    let onScreen = true;
    const run = () => (onScreen && !document.hidden ? hero?.start() : hero?.stop());

    const boot = async () => {
      const [mod] = await Promise.all([
        import("../three/glass/engine"),
        Promise.race([document.fonts.load('500 100px "Geist"', "Nilesh Gautam"), new Promise((r) => setTimeout(r, 3000))]),
      ]);
      if (dead) return;
      hero = new mod.GlassHero(host.current!, calm);
      await hero.init(measure(st, name));
      if (dead) return;
      engine.current = hero;
      run();
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (dead) return;
          setMode("live");
          markHeroReady();
        }),
      );
    };
    boot().catch((e: unknown) => {
      if (dead) return;
      console.warn("[glass] falling back to the flat still:", e);
      hero?.dispose();
      hero = null;
      setMode("flat");
      markHeroReady();
    });

    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      run();
    });
    io.observe(st);
    let id = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(id);
      id = requestAnimationFrame(() => engine.current?.setLayout(measure(st, name)));
    });
    ro.observe(st);
    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse") engine.current?.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", run);
    return () => {
      dead = true;
      engine.current = null;
      cancelAnimationFrame(id);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", run);
      hero?.dispose();
    };
  }, []);

  const go = ready && mode !== "loading";
  useEffect(() => {
    if (go) engine.current?.intro();
  }, [go]);

  const show = (delay: number) => ({
    initial: { opacity: 0, y: 14 },
    animate: go ? { opacity: 1, y: 0 } : {},
    transition: { duration: 1.2, delay, ease },
  });

  return (
    <section ref={root} id="top" className="relative h-[280svh] bg-ink">
      {/* --line is where the floor meets the letters, --em the size of the type; the 3D camera is solved from both */}
      <div
        ref={stage}
        className="sticky top-0 h-svh overflow-hidden [--em:calc((100vw-40px)/3.36)] [--line:max(50svh,100svh-378px)] md:[--em:calc((min(100vw,1600px)-80px)/6.164)] md:[--line:70svh]"
      >
        <div ref={host} className="absolute inset-0" aria-hidden />

        <div className="absolute inset-0 mx-auto max-w-[1600px]">
          <h1
            ref={h1}
            className="absolute left-5 top-[calc(var(--line)-1.705em)] -ml-[0.085em] whitespace-nowrap text-(length:--em) font-medium leading-[0.9] tracking-[-0.045em] md:left-10 md:top-[calc(var(--line)-0.855em)] md:leading-none"
            style={{ fontFeatureSettings: "normal", color: mode === "flat" ? undefined : "transparent" }}
          >
            <span className="block md:inline">{profile.firstName}</span> <span className="block md:inline">{profile.lastName}</span>
          </h1>

          <motion.div
            className="absolute inset-x-5 bottom-6 flex flex-col gap-4 md:inset-x-10 md:bottom-9"
            style={{ opacity: copy, y: copyY }}
          >
            <motion.p
              className="serif-i text-[5.9vw] leading-none text-paper md:absolute md:bottom-[calc(100svh-var(--line)+var(--em)*0.71+0.5rem)] md:text-[clamp(1.75rem,2.9vw,3rem)] md:leading-[1.02]"
              {...show(2.1)}
            >
              building software <br className="hidden md:inline" />
              that opens <span className="text-ember">real doors</span>.
            </motion.p>

            <motion.div className="grid gap-4 lg:grid-cols-12 lg:items-end lg:gap-8" {...show(2.4)}>
              <p className="max-w-[46ch] text-sm max-lg:[@media(max-height:480px)]:hidden leading-normal text-paper/75 md:text-[15px] md:leading-relaxed lg:col-span-4">
                I build the web side of physical security: licensing, live door events and building configuration for{" "}
                <span className="text-paper">Spintly</span>'s access-control platform. My work is to make complex systems feel calm.
              </p>
              <dl className="grid gap-1.5 max-lg:[@media(max-height:600px)]:hidden md:grid-cols-3 md:gap-8 lg:col-span-6">
                {facts.map((f) => (
                  <div key={f.k} className="grid grid-cols-[6.75rem_1fr] items-baseline md:block">
                    <dt className="eyebrow text-paper/60 md:mb-2">{f.k}</dt>
                    <dd className="text-[13px] text-paper md:text-sm">{f.v}</dd>
                  </div>
                ))}
              </dl>
              <div className="flex items-center justify-between lg:col-span-2 lg:flex-col lg:items-end lg:gap-4">
                <span className="eyebrow whitespace-nowrap text-paper/60">{profile.coords}</span>
                <button
                  onClick={() => scrollToId("work")}
                  className="group flex items-center gap-3 font-mono text-xs uppercase tracking-[0.12em] text-paper"
                  aria-label="Scroll to selected work"
                >
                  Scroll
                  <span className="block h-px w-10 origin-left bg-paper/60 transition-transform duration-500 group-hover:scale-x-150" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
