export const personalInfo = {
  name: "Hasan Sheikh",
  description: "Co-Founder & CTO of Harvora",
  title: "Computer Science Student & Software Developer",
  bio: "Computer Science and Mathematics student at the University of Canterbury. Co-Founder & CTO of Harvora — Building horticulture's intelligence layer",
  email: "hasanalisheikh1@outlook.com",
  location: "Christchurch, New Zealand",
  avatar: "/profile.jpg",
  /** About section photo: on stage at the microphone (Sunday Event Pics-80). */
  aboutPhoto: "/about-stage.jpg",
  /** Keeps face and microphone in the wide About crop of this tall photo. */
  aboutPhotoPosition: "50% 36%",
  /** One-page résumé PDF served from public/. */
  resume: "/Hasan_Sheikh_Resume.pdf",
};

export const socialLinks = {
  github: "https://github.com/hasanalisheikh",
  linkedin: "https://www.linkedin.com/in/hasan-sheikh-737145348/",
  email: "mailto:hasanalisheikh1@outlook.com",
  x: "https://x.com/thehasansheikh1",
};

export const skills = [
  {
    category: "Languages",
    technologies: [
      { name: "Python" },
      { name: "Java" },
      { name: "TypeScript" },
      { name: "JavaScript" },
    ],
  },
  {
    category: "Frontend",
    technologies: [
      { name: "React" },
      { name: "Next.js" },
      { name: "Tailwind CSS" },
      { name: "MapLibre GL" },
    ],
  },
  {
    category: "Backend & Database",
    technologies: [
      { name: "FastAPI" },
      { name: "PostgreSQL" },
      { name: "PostGIS" },
      { name: "Supabase" },
      { name: "Redis" },
    ],
  },
  {
    category: "Data / ML",
    technologies: [
      { name: "pandas" },
      { name: "NumPy" },
      { name: "scikit-learn" },
      { name: "LightGBM" },
      { name: "OpenRouter" },
    ],
  },
  {
    category: "Tooling & Deployment",
    technologies: [
      { name: "Git/GitHub" },
      { name: "Vercel" },
      { name: "Docker" },
      { name: "Turborepo" },
      { name: "Clerk" },
      { name: "Vitest" },
      { name: "pytest" },
      { name: "Playwright" },
    ],
  },
];

export type Project = {
  id: number;
  title: string;
  year?: string;
  description: string;
  /** One-line card copy for the homepage project list. */
  summary: string;
  image?: string;
  /** Show the whole image instead of cropping to fill. */
  imageContain?: boolean;
  imageScale?: number;
  imageOffsetY?: number;
  /** Flat colour to remove from opaque tiles. Omit for transparent artwork. */
  imageBg?: string;
  tags: string[];
  github?: string;
  demo?: string;
  linkedin?: string;
  featured?: boolean;
};

export const projects: Project[] = [
  {
    id: 5,
    title: "Harvora — Co-Founder & CTO",
    year: "2026",
    description:
      "Co-founding Harvora — turning raw atmospheric and field data into calibrated weather and agronomic probabilities, then into block-level, dollar-denominated decisions. Built a gradient-boosted meta-model that blends multiple forecast providers (ECMWF, GFS, ICON, MetService) by learned per-provider skill, feeding an XGBoost bias-correction layer and a 1000-sample Monte Carlo engine that produces calibrated, empirically-validated probability distributions for frost, disease, yield, and irrigation risk across 13 NZ regions. Layered an AI reasoning system on top — powered by Gemma 4 — that plans the season, triages what threatens it, and compounds seasonal intelligence per block, with every LLM output backed by a deterministic fallback so the system stays correct even when the model isn't. Unified ingestion pipeline across Open-Meteo, MetService, LINZ, and Sentinel-2 satellite data, feeding a PostGIS observation schema.",
    summary:
      "The intelligence layer for horticulture. Proprietary prediction, machine learning and statistical models are orchestrated by an LLM reasoning engine. It tells growers what's coming, what it will cost and what to do. Its intelligence compounds season after season.",
    image: "/projects/logos/harvora-mark-tile.png",
    imageContain: true,
    imageBg: "#000000",
    tags: ["Next.js", "FastAPI", "PostgreSQL", "PostGIS", "MapLibre GL", "Clerk", "Docker", "Gemma 4"],
    demo: "https://harvora.co.nz/",
    featured: true,
  },
  {
    id: 2,
    title: "FactorLab",
    year: "2026",
    description:
      "Built a full-stack quantitative research platform for backtesting and comparing systematic equity/ETF strategies against benchmarks. Developed six built-in strategies, including machine learning models using Ridge regression and LightGBM with walk-forward validation, plus downloadable tearsheets, portfolio analytics, and a side-by-side comparison dashboard.",
    summary:
      "A quantitative research platform for backtesting and comparing systematic equity/ETF strategies, with walk-forward validation for Ridge regression and LightGBM models.",
    image: "/projects/logos/factorlab-tile.png",
    imageContain: true,
    imageBg: "#0b0c10",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase", "PostgreSQL", "Python", "scikit-learn"],
    github: "https://github.com/hasanalisheikh/factor-lab",
    demo: "https://factor-lab.vercel.app/login",
    featured: true,
  },
  {
    id: 3,
    title: "Monad",
    year: "2026",
    description:
      "Built a full-stack SaaS platform that helps freelancers and agencies protect against scope creep. Developed AI-powered request analysis using LLMs to evaluate client requests against project scope, automatically estimate costs and effort, and generate client approval workflows. Integrated with Slack for request capture and GitHub for issue creation and tracking. Built with Next.js App Router, TypeScript, React 19, Supabase (Auth, Postgres, RLS), OpenRouter AI, Slack OAuth, and GitHub App API. Created at SaaSathon 2026, placed 3rd.",
    summary:
      "An AI-powered SaaS that protects freelancers and agencies against scope creep. 3rd place at SaaSathon 2026.",
    image: "/projects/logos/monad-tile.png",
    imageContain: true,
    imageBg: "#0a0a0a",
    tags: ["AI", "GitHub", "SaaS", "Workflow Automation", "Scope Management"],
    github: "https://github.com/monad-saasathon/saasathon",
    demo: "https://monad-weld.vercel.app/",
    linkedin: "https://www.linkedin.com/feed/update/urn:li:activity:7460194275734138880/",
    featured: true,
  },
  {
    id: 6,
    title: "Upscale Otago",
    year: "2026",
    description:
      "Freelanced and built a responsive digital marketing website for a Dunedin client, shaping a cinematic brand experience around a clock-tower hero and visual storytelling. Added motion-led interactions, performance-minded media handling, and SEO optimisations across metadata, Open Graph, canonical URLs, keywords, and semantic page structure. Built with Next.js, React, TypeScript, Tailwind CSS, Lucide React, and Sharp.",
    summary:
      "Freelance digital marketing website for a Dunedin client. Built with Next.js, React, TypeScript, and Tailwind CSS.",
    image: "/projects/logos/upscaleotago-tile.png",
    imageContain: true,
    imageBg: "#000000",
    tags: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Lucide React", "Sharp"],
    demo: "https://upscaleotago.com",
    featured: true,
  },
  {
    id: 1,
    title: "CampusGuard - Hackathon Winner",
    year: "2025",
    description:
      "Built an AI-powered, community-driven platform for reporting campus hazards, enabling faster delivery of critical information to security staff and centralizing safety data to support university decision-making. Awarded 1st place at the Deloitte × ServiceNow × University of Canterbury Hackathon during Tech Week NZ 2025.",
    summary:
      "An AI-powered platform for reporting campus hazards. 1st place at the Deloitte × ServiceNow × University of Canterbury Hackathon 2025.",
    image: "/projects/logos/campusguard.png",
    imageContain: true,
    imageScale: 0.74,
    tags: ["ServiceNow", "GenAI", "AI", "Security", "Data Analytics"],
    github: "",
    demo: "",
    linkedin: "https://www.linkedin.com/feed/update/urn:li:activity:7331568331897954304/",
    featured: true,
  },
  {
    id: 4,
    title: "Portfolio Website",
    year: "2026",
    description:
      "Developed a responsive portfolio website using Next.js, TypeScript, and Tailwind CSS, implementing Framer Motion animations, dark/light mode functionality, and performance and SEO optimizations.",
    summary:
      "This site. Built with Next.js, React, and TypeScript.",
    image: "/projects/portfolio-site-tile.jpg",
    imageContain: true,
    imageBg: "#000000",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"],
    github: "https://github.com/hasanalisheikh/hasan-sheikh-portfolio",
    demo: "https://hasan-sheikh-portfolio.vercel.app",
    featured: true,
  },
];

export const experiences = [
  {
    title: "Hackathon 3rd Place",
    company: "SaaSathon",
    period: "2026",
    description:
      "Placed 3rd building Monad, an AI-powered SaaS that protects freelancers and agencies against scope creep.",
  },
  {
    title: "Hackathon Winner",
    company: "Deloitte X ServiceNow X UC Hackathon",
    period: "2025",
    description:
      "Won 1st place developing CampusGuard, an AI-powered campus safety platform, collaborating with a team of 4 during Tech Week NZ 2025.",
  },
  {
    title: "Computer Science & Mathematics Double Major",
    company: "University of Canterbury",
    period: "2025 - Present",
  },
];

/** Work history, newest first (matches LinkedIn). Shown in the right-hand Experience column. */
export const workExperience = [
  { role: "Software R&D Intern", company: "Agora NZ Limited", period: "Nov 2026 - Present" },
  { role: "AI Engineer", company: "Webbased AI", period: "Jul 2026 - Present" },
  { role: "Co-Founder & CTO", company: "Harvora", period: "May 2026 - Present" },
  { role: "Software Engineer", company: "DataAnnotation", period: "Feb 2026 - Jul 2026" },
  { role: "Fast Food Team Member", company: "KFC", period: "Nov 2025 - Feb 2026" },
  { role: "Fast Food Team Member", company: "McDonald's", period: "Aug 2023 - Sep 2024" },
  { role: "Checkout Operator", company: "PAK'nSAVE", period: "Jan 2022 - Jun 2022" },
];
