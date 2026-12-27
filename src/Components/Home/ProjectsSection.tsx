import { motion } from "motion/react";
import FitnessFlexMockup from "../FitnessFlexMockup";
import {
  ArrowSquareOutIcon,
  CheckCircleIcon,
  GithubLogoIcon,
  SparkleIcon,
  StarIcon,
  CodeIcon,
  DeviceMobileIcon,
  ShieldCheckIcon,
} from "@phosphor-icons/react";

export default function ProjectsSection() {
  const fitnessFlexTags = [
    "Next.js 14",
    "TypeScript",
    "Node.js",
    "Tailwind CSS",
    "Redis",
    "Socket.io",
    "MongoDB",
  ];

  const fitnessFlexFeatures = [
    "Real-time live workout session synchronization across all active devices",
    "Comprehensive member portal with automated subscription and tier management",
    "Trainer scheduling board with instant push notification reminders",
    "High-throughput event streaming architecture buffered with Redis pub/sub",
    "Fully accessible, mobile-first design with responsive dark/light themes",
  ];

  const otherProjects = [
    {
      title: "Smart Access & IoT Platform",
      category: "Enterprise Software · Spintly",
      description:
        "Real-time physical security and door access web control center. Integrates with smart locks, biometrics, and attendance hardware via WebSockets.",
      tags: ["React 19", "TypeScript", "Tailwind CSS", "WebSockets", "REST APIs"],
      icon: ShieldCheckIcon,
      github: "https://github.com/No1nilesh",
    },
    {
      title: "Kinetic Motion Engine & Audio Core",
      category: "Creative Engineering · Open Source",
      description:
        "High-performance interactive SVG physics canvas with multi-stage orbit mechanics, meteor trails, and Web Audio API synthesized sonic effects.",
      tags: ["React", "Framer Motion", "SVG Geometry", "Web Audio API"],
      icon: CodeIcon,
      github: "https://github.com/No1nilesh",
    },
    {
      title: "Omnitrix Dial Simulator",
      category: "Interactive UI · Fan Project",
      description:
        "Tactile digital replica of the Ben 10 Omnitrix featuring alien dial selection, physical rotation physics, shockwave animation, and sound design.",
      tags: ["React", "Motion", "Tailwind CSS", "CSS Canvas"],
      icon: DeviceMobileIcon,
      github: "https://github.com/No1nilesh",
    },
  ];

  return (
    <section id="projects" className="py-16 sm:py-24 border-t border-border/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-bold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20">
              <SparkleIcon size={13} weight="fill" />
              <span>03 // FEATURED WORK</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-text tracking-tight">
              Featured Projects & Case Studies
            </h2>
            <p className="text-base sm:text-lg text-text-muted max-w-2xl">
              Real-world web applications crafted with a focus on UI polish, real-time interactivity, and rock-solid architecture.
            </p>
          </div>

          <a
            href="https://github.com/No1nilesh"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-semibold text-primary hover:underline self-start sm:self-auto font-mono"
          >
            <GithubLogoIcon size={16} weight="bold" />
            <span>View All Repositories on GitHub</span>
          </a>
        </div>

        {/* ── FLAGSHIP FEATURED PROJECT: FitnessFlex 2.0 (Sharp) ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="bento-card p-6 sm:p-10 bg-surface border border-border space-y-8 hover:border-primary/50 transition-colors shadow-xs relative overflow-hidden"
        >
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border-subtle">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-bold uppercase tracking-wider bg-amber-500/10 text-amber-500 border border-amber-500/30">
                <StarIcon size={14} weight="fill" />
                <span>Featured Case Study</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-text mt-2">
                FitnessFlex 2.0
              </h3>
              <p className="text-sm sm:text-base font-semibold text-primary">
                Next-Generation Gym & Fitness Facility Management Platform
              </p>
            </div>

            {/* Action Buttons (Sharp) */}
            <div className="flex items-center gap-3">
              <a
                href="https://github.com/No1nilesh"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-theme-primary !py-2.5 !px-5 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 shadow-xs"
              >
                <GithubLogoIcon size={16} weight="bold" />
                <span>Source Code</span>
              </a>

              <a
                href="https://github.com/No1nilesh"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 text-xs sm:text-sm font-semibold border border-border bg-bg text-text hover:border-primary hover:text-primary transition-all inline-flex items-center gap-1.5 shadow-xs font-mono"
              >
                <span>Live Demo</span>
                <ArrowSquareOutIcon size={14} />
              </a>
            </div>
          </div>

          {/* Two-Column Showcase: Details + Visual Mockup */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left: Project Narrative & Features */}
            <div className="lg:col-span-7 space-y-5">
              <p className="text-sm sm:text-base text-text-muted leading-relaxed">
                FitnessFlex 2.0 simplifies daily fitness facility operations by combining
                member subscription management, attendance tracking, trainer schedules, and live class feeds
                into a single, unified web application.
              </p>

              <div className="space-y-2">
                <h4 className="text-xs font-mono uppercase tracking-wider text-text-muted font-bold">
                  Core Innovations:
                </h4>
                <ul className="space-y-2">
                  {fitnessFlexFeatures.map((feat, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-text-muted"
                    >
                      <CheckCircleIcon
                        size={16}
                        weight="fill"
                        className="text-primary shrink-0 mt-0.5"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Stack Pills (Sharp) */}
              <div className="pt-2 flex flex-wrap gap-1.5 sm:gap-2">
                {fitnessFlexTags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 text-xs font-mono font-semibold bg-bg border border-border text-text"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Right: Visual Mockup */}
            <div className="lg:col-span-5 flex justify-center py-4">
              <FitnessFlexMockup />
            </div>
          </div>
        </motion.div>

        {/* ── ADDITIONAL PROJECTS GRID (Sharp) ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {otherProjects.map((p, idx) => {
            const IconComp = p.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="bento-card p-6 bg-surface border border-border flex flex-col justify-between gap-5 hover:border-primary/50 transition-colors shadow-xs group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="p-2.5 bg-primary/10 text-primary border border-primary/20">
                      <IconComp size={22} weight="duotone" />
                    </div>
                    <a
                      href={p.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-text-muted hover:text-text transition-colors p-1"
                      title="View GitHub"
                    >
                      <ArrowSquareOutIcon size={16} />
                    </a>
                  </div>

                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-primary font-semibold">
                      {p.category}
                    </span>
                    <h4 className="text-lg font-bold text-text mt-0.5 group-hover:text-primary transition-colors">
                      {p.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-text-muted mt-2 leading-relaxed">
                      {p.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-3 border-t border-border-subtle">
                  {p.tags.map((t) => (
                    <span
                      key={t}
                      className="px-2 py-0.5 text-[11px] font-mono bg-bg text-text-muted border border-border"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
