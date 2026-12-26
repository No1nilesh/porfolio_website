// ─────────────────────────────────────────────────────────────
// All site copy lives here. Edit this file to update the site.
// ─────────────────────────────────────────────────────────────

export const profile = {
  firstName: "Nilesh",
  lastName: "Gautam",
  role: "Frontend Engineer",
  company: "Spintly",
  email: "gautamnilesh084@gmail.com",
  github: "https://github.com/No1nilesh",
  linkedin: "https://www.linkedin.com/in/nilesh-gautam",
  location: "Vasco da Gama, Goa",
  coords: "15.39° N, 73.81° E",
  timezone: "Asia/Kolkata",
  available: true,
};

export type Preview = "licenses" | "apb" | "floors" | "e2e" | "theme" | "history";

export interface CaseStudy {
  id: string;
  index: string;
  title: string;
  kicker: string;
  year: string;
  preview: Preview;
  summary: string;
  problem: string;
  built: string[];
  craft: string[];
  stack: string[];
}

export const work: CaseStudy[] = [
  {
    id: "licensing",
    index: "01",
    title: "User Limits & Licensing",
    kicker: "Platform · Monetisation",
    year: "2026",
    preview: "licenses",
    summary:
      "Made every way of adding a person to the platform aware of licence limits, so admins can see a limit coming before they hit it.",
    problem:
      "Spintly moved to licence-based plans. Every entry point that adds a user had to respect per-credential limits: single add, Excel bulk import, bulk edit, user details, visitor scheduling and attendance. When a limit was hit, the admin needed a clear way to request more.",
    built: [
      "Limit-aware flows for single add, bulk add (Excel), bulk edit and the user-details page",
      "Per-credential limits for mobile, QR (static ↔ dynamic), face and attendance",
      "Visitor-management limits for single, bulk and pass scheduling",
      "A new Licences page in organisation settings, with request-more flows",
      "Low and exhausted banners plus live count bars that update without flicker",
    ],
    craft: [
      "Rewrote error copy so admins know which users were affected and what to do next",
      "Kept site-level and all-sites views consistent across every module",
    ],
    stack: ["React", "TypeScript", "REST", "Excel import"],
  },
  {
    id: "anti-passback",
    index: "02",
    title: "Anti-Passback",
    kicker: "Security · Real-time",
    year: "2026",
    preview: "apb",
    summary:
      "A real-time violation console for physical access. It stops one badge from letting two people through a door.",
    problem:
      "When someone badges in without badging out, the door hardware raises a violation. Operators need to see it live, watch it count down and reset it. The web timer also has to stay in step with what the device enforces.",
    built: [
      "Live anti-passback events stream on the dashboard",
      "Violation timers kept in sync with device time, plus timed-expiry states",
      "Reset Events view with per-column reset and Reset All",
      "Strict-mode and violation-seconds settings, with offline banners across access-point pages",
      "Email deep links that open the correct organisation for multi-org admins",
    ],
    craft: [
      "Fixed a ~30 s timer drift between web and reader",
      "Handled mid-violation edge cases: mode changes, feature toggles and two phones resetting at the same moment",
    ],
    stack: ["React", "WebSockets", "TypeScript"],
  },
  {
    id: "dcs",
    index: "03",
    title: "Floors & Destination Control",
    kicker: "Enterprise · Configuration",
    year: "2026",
    preview: "floors",
    summary:
      "A guided setup for buildings, floors, lift banks, barriers and readers, the configuration behind destination-controlled elevators.",
    problem:
      "Destination control spans sites, buildings, floors and lift banks, each with its own readers. Admins had to set all of it up without ending in a half-configured state that breaks access.",
    built: [
      "Building creation with inline validation (duplicate names, port ranges, keyboard submit)",
      "Add/Edit Floors wizard: ordered levels, bank assignment, duplicate detection",
      "Set Barriers & Readers step with guarded deletes and contextual tooltips",
      "Assign Users with per-floor defaults",
    ],
    craft: [
      "Replaced raw backend errors with clear inline messages",
      "Matched empty states and labels to the design",
    ],
    stack: ["React", "TypeScript", "Figma handoff"],
  },
  {
    id: "e2e",
    index: "04",
    title: "Playwright E2E Suite",
    kicker: "Quality · Automation",
    year: "2026",
    preview: "e2e",
    summary:
      "A ten-phase UI automation suite covering the whole licensing surface, from first setup to visitor and attendance licences.",
    problem:
      "Licensing touches almost every module. Manual regression could not keep up, so the suite had to cover all of it without becoming flaky.",
    built: [
      "Phase 0 setup, then phases for plans, single add, bulk Excel, banners, bulk edit and roles",
      "Visitor (VMS) and attendance licence coverage",
      "Coverage sheet that maps every test case and bug to the suite",
      "Reusable orgs and duplicate-test cleanup to keep runs fast and repeatable",
    ],
    craft: ["Collected test cases from developers and QA into one coverage map"],
    stack: ["Playwright", "TypeScript"],
  },
  {
    id: "design-system",
    index: "05",
    title: "Dark Mode & Theming",
    kicker: "Design system · UI",
    year: "2026",
    preview: "theme",
    summary:
      "Brought a large portal to a reliable dark mode using design tokens, and made the OptiSpaces dashboard scale cleanly on any screen.",
    problem:
      "Hard-coded colours and shadows made dark mode inconsistent. Separately, the OptiSpaces dashboard broke at uncommon resolutions and OS display-scaling settings.",
    built: [
      "Shadow tokens that replace every hard-coded box-shadow",
      "Dark-mode fixes for skeletons, tables, banners and loaders",
      "One-time walkthrough introducing the theme switch",
      "Shared AlertBar component adopted across the portal",
      "Viewport-based scaling plus responsive KPI and chart layouts for OptiSpaces.ai",
    ],
    craft: ["Tested across browsers before release"],
    stack: ["CSS tokens", "React", "Responsive"],
  },
  {
    id: "history",
    index: "06",
    title: "Access History & Reports",
    kicker: "Data · Audit",
    year: "2026",
    preview: "history",
    summary:
      "Extended the audit trail with new access types (ANPR, geo-fence, selfie, keypad) and more report exports.",
    problem:
      "New ways of opening a door (number-plate recognition, geo-fenced mobile access, selfie verification) each had to show up clearly in the history that security teams audit.",
    built: [
      "ANPR access history",
      "Geo-fence access type and View Photo for selfie access",
      "Keypad indicators for unrecognised keypad entries",
      "Leave & regularisation report download, plus a .txt export for every report",
    ],
    craft: ["Deleted access points are labelled clearly in history"],
    stack: ["React", "TypeScript", "Reporting"],
  },
];

export const experience = [
  {
    period: "2025 — Now",
    role: "Frontend Engineer",
    org: "Spintly India",
    place: "Goa",
    note: "Web platform for smart access control: doors, credentials, visitors, attendance and destination-controlled lifts for enterprise workplaces.",
  },
  {
    period: "2021 — 2024",
    role: "Bachelor of Computer Applications",
    org: "MES College of Arts & Commerce",
    place: "Zuarinagar, Goa",
    note: "OOP, databases, data structures and web technologies. This is where I started building interfaces.",
  },
];

export const stack = [
  { group: "Daily", items: ["React 19", "TypeScript", "Tailwind CSS", "Motion", "Vite", "Playwright"] },
  { group: "Comfortable", items: ["Next.js", "Node.js", "REST & WebSockets", "MongoDB", "Redis", "Socket.io"] },
  { group: "Craft", items: ["Design tokens", "Dark mode", "Accessibility", "Figma handoff", "Responsive scaling", "Git"] },
];

export const sideProject = {
  title: "FitnessFlex",
  note: "A gym-operations side project: class scheduling, memberships and live check-ins over Socket.io.",
  stack: ["Next.js", "Node.js", "MongoDB", "Redis", "Socket.io"],
  href: "https://github.com/No1nilesh",
};

export const nav = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];
