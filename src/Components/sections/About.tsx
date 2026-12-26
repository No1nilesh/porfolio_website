import { useRef } from "react";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import profileImg from "../../assets/profile.webp";
import { experience, profile, sideProject, stack } from "../../data/content";
import { FadeUp, LineReveal, SectionLabel } from "../ui/Reveal";

export default function About() {
  const imgWrap = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: imgWrap, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);
  const tiltX = useSpring(useMotionValue(0), { stiffness: 150, damping: 18 });
  const tiltY = useSpring(useMotionValue(0), { stiffness: 150, damping: 18 });
  const clip = useTransform(scrollYProgress, [0, 0.35], ["inset(18% 12% 18% 12% round 24px)", "inset(0% 0% 0% 0% round 16px)"]);

  return (
    <section id="about" className="mx-auto max-w-[1600px] px-5 py-20 sm:px-10 sm:py-28">
      <SectionLabel index="02">About</SectionLabel>

      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div
            className="lg:sticky lg:top-24"
            style={{ perspective: 1200 }}
            onPointerMove={(e) => {
              if (e.pointerType !== "mouse") return;
              const r = e.currentTarget.getBoundingClientRect();
              tiltY.set(((e.clientX - r.left) / r.width - 0.5) * 14);
              tiltX.set(-((e.clientY - r.top) / r.height - 0.5) * 14);
            }}
            onPointerLeave={() => {
              tiltX.set(0);
              tiltY.set(0);
            }}
          >
          <motion.div style={{ rotateX: tiltX, rotateY: tiltY }}>
          <motion.div ref={imgWrap} style={{ clipPath: clip }} className="relative aspect-[3/4] overflow-hidden bg-ink-2">
            <motion.img
              src={profileImg}
              alt="Nilesh Gautam on the Goa coastline at dusk"
              width={896}
              height={1200}
              decoding="async"
              style={{ y: imgY, scale: 1.25 }}
              className="size-full object-cover grayscale-[35%] transition-[filter] duration-700 hover:grayscale-0"
              loading="lazy"
            />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-ink/80 to-transparent p-5">
              <span className="eyebrow text-paper/80">{profile.location}</span>
              <span className="eyebrow text-paper/80">{profile.coords}</span>
            </div>
          </motion.div>
          </motion.div>
          </div>
        </div>

        <div className="flex flex-col lg:col-span-7">
          <h2 className="display text-[clamp(2.5rem,5.5vw,5.5rem)]">
            <LineReveal>Born in Jaunpur,</LineReveal>
            <LineReveal delay={0.06}>
              <span className="serif-i text-muted">shipping from</span> Goa.
            </LineReveal>
          </h2>

          <FadeUp className="mt-10 grid grid-cols-1 gap-6 text-[15px] leading-relaxed text-muted sm:grid-cols-2">
            <p>
              I got into software because I wanted to know how a screen could solve a real problem. At Spintly
              that problem is literal: the interfaces I build decide who gets through which door, when, and with
              which credential.
            </p>
            <p>
              I care about the unglamorous parts: error copy that tells you what to do next, timers that agree
              with the hardware, and dark mode that doesn't break. Away from the keyboard it's cricket, gadgets
              and the occasional anime binge.
            </p>
          </FadeUp>

          {/* Experience */}
          <div className="mt-16">
            <h3 className="eyebrow mb-4">Experience & education</h3>
            <FadeUp>
            <ul className="border-t border-line">
              {experience.map((e) => (
                  <li key={e.org} className="group grid grid-cols-12 gap-4 border-b border-line py-6">
                    <span className="col-span-12 font-mono text-xs text-muted sm:col-span-3">{e.period}</span>
                    <div className="col-span-12 sm:col-span-9">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-xl font-medium tracking-tight transition-colors group-hover:text-ember">{e.role}</span>
                        <span className="text-sm text-muted">
                          {e.org} · {e.place}
                        </span>
                      </div>
                      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">{e.note}</p>
                    </div>
                  </li>
              ))}
            </ul>
            </FadeUp>
          </div>

          {/* Stack */}
          <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-3">
            {stack.map((s, i) => (
              <FadeUp key={s.group} delay={i * 0.08}>
                <h3 className="eyebrow mb-4 border-b border-line pb-3">{s.group}</h3>
                <ul className="space-y-2">
                  {s.items.map((it) => (
                    <li key={it} className="text-[15px] text-paper/90 transition-transform duration-300 hover:translate-x-1 hover:text-ember">
                      {it}
                    </li>
                  ))}
                </ul>
              </FadeUp>
            ))}
          </div>

          {/* Side project */}
          <FadeUp className="mt-16">
            <a href={sideProject.href} target="_blank" rel="noopener noreferrer" data-cursor="GitHub" className="group block rounded-2xl border border-line p-6 transition-colors hover:border-ember/50 hover:bg-ink-2">
              <div className="flex items-baseline justify-between">
                <span className="eyebrow">Off the clock</span>
                <span className="text-muted transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-ember">↗</span>
              </div>
              <div className="mt-4 text-2xl font-medium tracking-tight">{sideProject.title}</div>
              <p className="mt-2 text-sm text-muted">{sideProject.note}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {sideProject.stack.map((s) => (
                  <span key={s} className="rounded-full border border-line-strong px-2.5 py-0.5 font-mono text-[10px] text-muted">
                    {s}
                  </span>
                ))}
              </div>
            </a>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}
