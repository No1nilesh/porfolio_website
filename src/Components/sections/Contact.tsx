import { useState } from "react";
import { profile } from "../../data/content";
import { scrollToId } from "../../lib/scroll";
import { Icons } from "../Icons/Icons";
import LocalTime from "../ui/LocalTime";
import Magnetic from "../ui/Magnetic";
import { LineReveal, SectionLabel } from "../ui/Reveal";
import { Toast } from "../ui/CommandPalette";

export default function Contact() {
  const [toast, setToast] = useState<string | null>(null);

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
    <footer id="contact" className="relative overflow-hidden border-t border-line">
      <div className="mx-auto max-w-[1600px] px-5 pb-8 pt-24 sm:px-10 sm:pt-36">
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

          <div className="flex flex-wrap items-center gap-4 lg:col-span-6 lg:justify-end">
            <Magnetic strength={0.4}>
              <button
                onClick={copy}
                data-cursor="Copy"
                className="flex size-36 items-center justify-center rounded-full bg-ember text-center text-sm font-medium text-ink transition-transform duration-500 hover:scale-105 sm:size-44"
              >
                Copy
                <br />
                email
              </button>
            </Magnetic>
            <div className="flex flex-col gap-3">
              {[
                { href: profile.github, label: "GitHub", Icon: Icons.Github },
                { href: profile.linkedin, label: "LinkedIn", Icon: Icons.LinkedIn },
              ].map(({ href, label, Icon }) => (
                <Magnetic key={label} strength={0.25}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 rounded-full border border-line-strong px-5 py-3 text-sm transition-colors hover:border-paper"
                  >
                    <Icon className="size-4" />
                    {label}
                    <span className="text-muted">↗</span>
                  </a>
                </Magnetic>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-24 flex flex-col gap-4 border-t border-line pt-6 font-mono text-[11px] uppercase tracking-[0.12em] text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 {profile.firstName} {profile.lastName}</span>
          <span>
            Goa, IN — <LocalTime seconds /> IST
          </span>
          <span>React · Motion · Tailwind · Lenis</span>
          <button onClick={() => scrollToId("top")} className="link-u self-start text-paper sm:self-auto">
            Back to top ↑
          </button>
        </div>
      </div>
      <Toast msg={toast} />
    </footer>
  );
}
