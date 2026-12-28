import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { profile } from "../../data/content";
import { scrollToId } from "../../lib/scroll";
import { Icons } from "../Icons/Icons";
import LocalTime from "../ui/LocalTime";
import Magnetic from "../ui/Magnetic";
import LiquidGlass from "../ui/LiquidGlass";
import { LineReveal, SectionLabel } from "../ui/Reveal";
import { Toast } from "../ui/CommandPalette";

export default function Contact() {
  const [toast, setToast] = useState<string | null>(null);
  const foot = useRef<HTMLElement>(null);
  // the closing signature rises into place as the page ends
  const { scrollYProgress } = useScroll({ target: foot, offset: ["start end", "end end"] });
  const sigY = useTransform(scrollYProgress, [0.55, 1], ["70%", "8%"]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setToast("Email copied to clipboard");
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
    setTimeout(() => setToast(null), 2000);
  };

  return (
    <footer id="contact" ref={foot} className="relative overflow-hidden border-t border-line">
      <div className="mx-auto max-w-[1600px] px-5 pb-8 pt-20 sm:px-10 sm:pt-28">
        <SectionLabel index="03">Contact</SectionLabel>

        <h2 className="display mt-10 text-[clamp(3.5rem,13vw,14rem)]">
          <LineReveal>Let's build</LineReveal>
          <LineReveal delay={0.08}>
            <span className="serif-i text-ember">something</span> calm.
          </LineReveal>
        </h2>

        <div className="mt-16 grid grid-cols-1 items-center gap-10 border-t border-line pt-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="max-w-md text-[15px] leading-relaxed text-muted">
              Open to frontend roles and interesting product problems, especially where software meets the
              physical world. The fastest way to reach me is email.
            </p>
            <a href={`mailto:${profile.email}`} className="link-u mt-6 inline-block text-[clamp(1.25rem,2.6vw,2.25rem)] font-medium tracking-tight" data-cursor="Write">
              {profile.email}
            </a>
          </div>

          <div className="grid grid-cols-2 items-center gap-3 sm:flex sm:flex-wrap lg:col-span-6 lg:justify-end">
            <Magnetic strength={0.2} className="col-span-2">
              <button
                onClick={copy}
                data-cursor="Copy"
                className="flex h-14 w-full items-center justify-center gap-3 rounded-full bg-paper px-7 text-[15px] font-medium text-ink transition-colors duration-300 hover:bg-ember"
              >
                <Icons.Copy className="size-4" />
                Copy email
              </button>
            </Magnetic>
            {[
              { href: profile.github, label: "GitHub", Icon: Icons.Github },
              { href: profile.linkedin, label: "LinkedIn", Icon: Icons.LinkedIn },
            ].map(({ href, label, Icon }) => (
              <Magnetic key={label} strength={0.2}>
                <a href={href} target="_blank" rel="noopener noreferrer" className="group block rounded-full">
                  <LiquidGlass className="flex h-14 items-center justify-center gap-3 px-6 text-[15px]">
                    <Icon className="size-4" />
                    {label}
                    <span className="text-muted transition-[color,translate] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ember">↗</span>
                  </LiquidGlass>
                </a>
              </Magnetic>
            ))}
          </div>
        </div>

        <div className="mt-24 flex flex-col gap-4 border-t border-line pt-6 font-mono text-[11px] uppercase tracking-[0.12em] text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 {profile.firstName} {profile.lastName}</span>
          <span>
            Goa, IN — <LocalTime seconds /> IST
          </span>
          <span>React · Three.js · Motion · Tailwind</span>
          <button onClick={() => scrollToId("top")} className="link-u self-start text-paper sm:self-auto">
            Back to top ↑
          </button>
        </div>
      </div>
      {/* Signature: the name, edge to edge, sinking off the bottom of the page */}
      <div aria-hidden className="pointer-events-none select-none overflow-hidden">
        <motion.div style={{ y: sigY }} className="display whitespace-nowrap text-center text-[15vw] leading-[0.8] text-paper/[0.06]">
          Nilesh <span className="serif-i text-ember/25">Gautam</span>
        </motion.div>
      </div>
      <Toast msg={toast} />
    </footer>
  );
}
