import { motion } from "motion/react";
import {
  MapPinIcon,
  LaptopIcon,
  GraduationCapIcon,
  HeartIcon,
  SparkleIcon,
  CheckCircleIcon,
} from "@phosphor-icons/react";

export default function AboutSection() {
  const highlightCards = [
    {
      icon: MapPinIcon,
      label: "Location",
      title: "Vasco, Goa, India",
      desc: "Roots in Jaunpur, Uttar Pradesh",
      badge: "Relocated to Coastal Hub",
    },
    {
      icon: LaptopIcon,
      label: "Current Role",
      title: "Spintly India",
      desc: "Frontend Developer (Smart Access & IoT)",
      badge: "Full-Time",
    },
    {
      icon: GraduationCapIcon,
      label: "Education",
      title: "BCA Graduate",
      desc: "MES College of Arts & Commerce (2021–2024)",
      badge: "Distinction",
    },
    {
      icon: HeartIcon,
      label: "Passions",
      title: "Cricket & Tech",
      desc: "Kinetic animations, UI design, anime",
      badge: "Hobbies",
    },
  ];

  const principles = [
    {
      title: "Simplicity First",
      desc: "Complexity is easy; simplicity takes deliberate thought. I strive to design systems and user interfaces that feel effortless to navigate.",
    },
    {
      title: "Performance by Default",
      desc: "Fast load times, zero layout shifts, and responsive 60fps animations are core accessibility features, not afterthoughts.",
    },
    {
      title: "Clean, Maintainable Code",
      desc: "Writing code that future teammates love reading. Strong TypeScript types, modular components, and atomic design systems.",
    },
  ];

  return (
    <section id="about" className="py-16 sm:py-24 border-t border-border/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">
        {/* Section Header */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-bold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20">
            <SparkleIcon size={13} weight="fill" />
            <span>01 // WHO I AM</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-text tracking-tight">
            About Nilesh
          </h2>
          <p className="text-base sm:text-lg text-text-muted max-w-2xl">
            Passionate frontend developer, creative technologist, and problem solver based in Goa, India.
          </p>
        </div>

        {/* Story & Philosophy Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Narrative */}
          <div className="lg:col-span-7 space-y-5 text-base sm:text-lg leading-relaxed text-text-muted">
            <p>
              Originally from <span className="font-semibold text-text">Jaunpur, Uttar Pradesh</span>,
              my journey with computers started with a curiosity to understand how software works under the hood.
              That fascination led me to earn my <span className="font-semibold text-text">Bachelor of Computer Applications (BCA)</span> degree
              from MES College in Goa.
            </p>

            <p>
              Today, I work as a <span className="font-semibold text-text">Frontend Developer at Spintly</span>,
              building modern access control web applications. I spend my days turning complex IoT device telemetry,
              real-time WebSocket feeds, and enterprise workflows into clean, intuitive, and responsive interfaces that people love using.
            </p>

            <p>
              When I'm not in front of VS Code, you'll find me following cricket, exploring new web animation libraries,
              or dissecting interactive design patterns from the world's most innovative web studios.
            </p>

            {/* Core Values Strip (Sharp) */}
            <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {principles.map((p, idx) => (
                <div
                  key={idx}
                  className="p-4 bg-surface border border-border space-y-1.5 shadow-xs"
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-primary font-mono uppercase tracking-wider">
                    <CheckCircleIcon size={14} weight="fill" />
                    <span>{p.title}</span>
                  </div>
                  <p className="text-xs text-text-muted leading-relaxed">
                    {p.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: 4 Highlight Cards (Sharp) */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {highlightCards.map((item, idx) => {
              const IconComp = item.icon;
              return (
                <motion.div
                  key={idx}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.2 }}
                  className="bento-card p-5 flex flex-col justify-between gap-4 border border-border bg-surface hover:border-primary/50 transition-colors shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="p-2.5 bg-primary/10 text-primary border border-primary/20">
                      <IconComp size={22} weight="duotone" />
                    </div>
                    <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 bg-border-subtle text-text-muted border border-border">
                      {item.badge}
                    </span>
                  </div>

                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted">
                      {item.label}
                    </span>
                    <h4 className="text-base font-bold text-text mt-0.5">
                      {item.title}
                    </h4>
                    <p className="text-xs text-text-muted mt-1 leading-normal">
                      {item.desc}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
