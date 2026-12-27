import { motion } from "motion/react";
import {
  BriefcaseIcon,
  CalendarIcon,
  CheckCircleIcon,
  GraduationCapIcon,
  MapPinIcon,
  SparkleIcon,
  ArrowUpRightIcon,
} from "@phosphor-icons/react";

export default function ExperienceSection() {
  const experiences = [
    {
      role: "Frontend Developer",
      company: "Spintly India Private Limited",
      location: "Goa, India",
      period: "2025 – Present",
      type: "Full-Time · Current Position",
      description:
        "Developing mission-critical access control web applications. Responsible for creating responsive, accessible user interfaces that enable organizations to manage IoT door controllers, biometric access points, attendance records, and visitor management seamlessly.",
      achievements: [
        "Architected reusable, high-performance UI components in React and TypeScript with zero runtime overhead.",
        "Integrated real-time WebSocket event streams to deliver live device health updates and access telemetry.",
        "Collaborated closely with firmware, backend, and product design teams to ship intuitive enterprise features.",
        "Implemented performance tuning strategies, eliminating unnecessary re-renders and optimizing bundle sizes.",
      ],
      skills: ["React", "TypeScript", "Tailwind CSS", "WebSockets", "REST APIs", "Vite", "Git"],
      link: "https://www.linkedin.com/in/nilesh-gautam",
    },
    {
      role: "Bachelor of Computer Applications (BCA)",
      company: "MES College of Arts and Commerce",
      location: "Zuarinagar, Goa",
      period: "2021 – 2024",
      type: "Undergraduate Degree · Graduated with Distinction",
      description:
        "Comprehensive 3-year degree curriculum covering software engineering fundamentals, algorithms, database systems, object-oriented programming, and modern web application development.",
      achievements: [
        "Built numerous full-stack academic projects utilizing JavaScript, React, Node.js, and SQL/NoSQL databases.",
        "Graduated with deep knowledge in Data Structures, Object-Oriented Programming, and Web Standards.",
        "Active participant in technical symposiums, hackathons, and developer coding challenges.",
      ],
      skills: ["Data Structures", "Algorithms", "Web Development", "DBMS", "Software Engineering"],
      link: "https://www.linkedin.com/in/nilesh-gautam",
    },
  ];

  return (
    <section id="experience" className="py-16 sm:py-24 border-t border-border/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-bold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20">
              <SparkleIcon size={13} weight="fill" />
              <span>02 // CAREER & EDUCATION</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-text tracking-tight">
              Work Experience & Journey
            </h2>
            <p className="text-base sm:text-lg text-text-muted max-w-2xl">
              A track record of engineering production-grade software and continuous technical growth.
            </p>
          </div>

          <a
            href="https://www.linkedin.com/in/nilesh-gautam"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline self-start sm:self-auto font-mono"
          >
            <span>View Full LinkedIn Profile</span>
            <ArrowUpRightIcon size={14} weight="bold" />
          </a>
        </div>

        {/* Timeline Items */}
        <div className="space-y-8 relative before:absolute before:left-3 sm:before:left-4 before:top-4 before:bottom-4 before:w-0.5 before:bg-border">
          {experiences.map((exp, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="relative pl-8 sm:pl-12"
            >
              {/* Timeline Indicator Dot (Sharp Square) */}
              <div className="absolute left-1 sm:left-2 top-2 size-3.5 sm:size-4 bg-primary border-2 border-surface -translate-x-1/2" />

              {/* Experience Card (Sharp) */}
              <div className="bento-card p-6 sm:p-8 bg-surface border border-border space-y-5 hover:border-primary/50 transition-colors shadow-xs">
                {/* Header row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="inline-flex items-center gap-2 px-2.5 py-0.5 text-xs font-mono font-bold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20 mb-2">
                      {idx === 0 ? (
                        <BriefcaseIcon size={13} weight="duotone" />
                      ) : (
                        <GraduationCapIcon size={13} weight="duotone" />
                      )}
                      <span>{exp.type}</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-text">
                      {exp.role}
                    </h3>
                    <p className="text-sm font-semibold text-primary mt-0.5">
                      {exp.company}
                    </p>
                  </div>

                  <div className="flex sm:flex-col sm:items-end gap-2 sm:gap-1 text-xs text-text-muted font-mono">
                    <span className="inline-flex items-center gap-1 font-medium px-2 py-0.5 bg-border-subtle border border-border">
                      <CalendarIcon size={13} />
                      <span>{exp.period}</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPinIcon size={13} />
                      <span>{exp.location}</span>
                    </span>
                  </div>
                </div>

                {/* Narrative */}
                <p className="text-sm sm:text-base text-text-muted leading-relaxed">
                  {exp.description}
                </p>

                {/* Key Contributions */}
                <div className="space-y-2 pt-1">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-text-muted font-bold">
                    Key Highlights & Contributions:
                  </h4>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {exp.achievements.map((item, aIdx) => (
                      <li
                        key={aIdx}
                        className="flex items-start gap-2 text-xs sm:text-sm text-text-muted"
                      >
                        <CheckCircleIcon
                          size={16}
                          weight="fill"
                          className="text-primary shrink-0 mt-0.5"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Tech Pills (Sharp) */}
                <div className="pt-2 flex flex-wrap gap-1.5 sm:gap-2">
                  {exp.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 text-xs font-mono font-medium border bg-bg text-text border-border"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
