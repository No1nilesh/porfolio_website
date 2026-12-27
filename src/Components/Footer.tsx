import { ArrowUpIcon } from "@phosphor-icons/react";

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const navLinks = [
    { label: "About", href: "#about" },
    { label: "Experience", href: "#experience" },
    { label: "Projects", href: "#projects" },
    { label: "Skills", href: "#skills" },
    { label: "Creative Lab", href: "#lab" },
    { label: "Contact", href: "#contact" },
  ];

  return (
    <footer className="w-full border-t border-border/80 bg-surface/50 backdrop-blur-sm transition-colors duration-300 py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          {/* Brand Info */}
          <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
            <span className="brand-text text-lg font-extrabold tracking-tight text-text">
              Nilesh Gautam
            </span>
            <p className="text-xs text-text-muted mt-0.5">
              Frontend Developer based in Goa, India · Crafting fast, delightful web apps
            </p>
          </div>

          {/* Nav Quick Links */}
          <nav className="flex flex-wrap justify-center gap-4 text-xs font-semibold text-text-muted">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="hover:text-primary transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Back To Top Button */}
          <button
            onClick={scrollToTop}
            className="p-2.5 border border-border bg-surface text-text hover:border-primary hover:text-primary transition-all cursor-pointer shadow-xs flex items-center gap-1.5 text-xs font-semibold font-mono uppercase tracking-wider"
            title="Back to Top"
          >
            <span>Back to top</span>
            <ArrowUpIcon size={14} weight="bold" />
          </button>
        </div>

        {/* Bottom Strip */}
        <div className="pt-6 border-t border-border-subtle flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-muted">
          <p className="flex items-center gap-1.5 text-center sm:text-left">
            <span>© {new Date().getFullYear()} Nilesh Gautam. Built with React 19, TypeScript & Tailwind CSS.</span>
          </p>

          <div className="flex items-center gap-4">
            <a
              href="https://github.com/No1nilesh"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-text transition-colors"
            >
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/nilesh-gautam"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-blue-500 transition-colors"
            >
              LinkedIn
            </a>
            <a
              href="mailto:gautamnilesh03@gmail.com"
              className="hover:text-red-500 transition-colors"
            >
              Email
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
