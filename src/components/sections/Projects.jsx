import { useEffect, useRef, useState } from "react";
import { BorderBeam, HyperText, MagneticButton, ScrollReveal3D } from "../ui/motion3d";

/**
 * Bespoke, high-craft SVG visual banners tailored to each exact GitHub project.
 */
function makeProjectVisual(kind) {
  let inner = "";

  if (kind === "private-gpt") {
    inner = `
      <defs>
        <linearGradient id="pg-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#09090d"/><stop offset="100%" stop-color="#170d12"/>
        </linearGradient>
        <radialGradient id="pg-glow" cx="50%" cy="48%" r="50%">
          <stop offset="0%" stop-color="#e12d39" stop-opacity="0.35"/><stop offset="100%" stop-color="#e12d39" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="440" height="224" fill="url(#pg-bg)"/>
      <rect width="440" height="224" fill="url(#pg-glow)"/>
      <rect x="64" y="42" width="112" height="140" rx="12" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.14)"/>
      <rect x="80" y="64" width="60" height="8" rx="4" fill="#e12d39"/>
      <rect x="80" y="84" width="80" height="6" rx="3" fill="rgba(255,255,255,0.28)"/>
      <rect x="80" y="98" width="68" height="6" rx="3" fill="rgba(255,255,255,0.18)"/>
      <rect x="80" y="112" width="76" height="6" rx="3" fill="rgba(255,255,255,0.18)"/>
      <rect x="80" y="148" width="78" height="18" rx="9" fill="rgba(225,45,57,0.2)" stroke="#e12d39"/>
      <text x="119" y="160" text-anchor="middle" fill="#fca5a5" font-family="monospace" font-size="9">LOCAL PDF</text>
      <circle cx="290" cy="112" r="56" fill="rgba(255,255,255,0.03)" stroke="rgba(225,45,57,0.45)" stroke-width="1.5"/>
      <rect x="266" y="106" width="48" height="38" rx="8" fill="#18181f" stroke="#f5f5f7" stroke-width="2.5"/>
      <path d="M276 106v-12a14 14 0 0 1 28 0v12" fill="none" stroke="#e12d39" stroke-width="3" stroke-linecap="round"/>
      <circle cx="290" cy="124" r="4.5" fill="#e12d39"/>
      <text x="290" y="192" text-anchor="middle" fill="#a1a1aa" font-family="monospace" font-size="10" letter-spacing="2">100% PRIVATE · NO DATA LEAKS</text>`;
  } else if (kind === "college-chatbot") {
    inner = `
      <defs>
        <linearGradient id="cb-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#09090d"/><stop offset="100%" stop-color="#111524"/>
        </linearGradient>
        <radialGradient id="cb-glow" cx="30%" cy="40%" r="55%">
          <stop offset="0%" stop-color="#e12d39" stop-opacity="0.28"/><stop offset="100%" stop-color="#e12d39" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="440" height="224" fill="url(#cb-bg)"/>
      <rect width="440" height="224" fill="url(#cb-glow)"/>
      <polygon points="105,68 155,48 205,68 155,88" fill="rgba(255,255,255,0.12)" stroke="#f5f5f7" stroke-width="2"/>
      <path d="M124 76v18c0 8 14 14 31 14s31-6 31-14V76" fill="none" stroke="#e12d39" stroke-width="2.5"/>
      <text x="155" y="132" text-anchor="middle" fill="#f5f5f7" font-family="sans-serif" font-size="14" font-weight="700">CAMPUS AI</text>
      <rect x="225" y="48" width="160" height="30" rx="12" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.14)"/>
      <text x="240" y="67" fill="#e4e4e7" font-family="sans-serif" font-size="11">Exam schedule?</text>
      <rect x="205" y="90" width="180" height="44" rx="12" fill="rgba(225,45,57,0.22)" stroke="#e12d39"/>
      <text x="220" y="109" fill="#ffffff" font-family="sans-serif" font-size="11" font-weight="600">Finals start May 12.</text>
      <text x="220" y="124" fill="#fca5a5" font-family="monospace" font-size="9">CSE · AI &amp; ML Portal</text>
      <rect x="225" y="148" width="160" height="28" rx="14" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.12)"/>
      <circle cx="368" cy="162" r="8" fill="#e12d39"/>`;
  } else if (kind === "pixelated") {
    // Left half: pixelated mosaic blocks | Right half: smooth crisp HD restoration
    const colors = ["#27272a", "#3f3f46", "#52525b", "#71717a", "#991b1b", "#dc2626", "#b91c1c", "#52525b"];
    let blocks = "";
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const col = colors[(r * 3 + c * 5) % colors.length];
        blocks += `<rect x="${42 + c * 24}" y="${30 + r * 24}" width="23" height="23" fill="${col}" opacity="0.85"/>`;
      }
    }
    inner = `
      <defs>
        <linearGradient id="px-hd" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#18181b"/><stop offset="50%" stop-color="#991b1b"/><stop offset="100%" stop-color="#e12d39"/>
        </linearGradient>
      </defs>
      <rect width="440" height="224" fill="#09090d"/>
      ${blocks}
      <rect x="220" y="30" width="178" height="168" rx="6" fill="url(#px-hd)"/>
      <circle cx="309" cy="114" r="42" fill="rgba(255,255,255,0.14)" stroke="#ffffff" stroke-width="2"/>
      <path d="M292 114l11 11 24-24" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="220" y1="18" x2="220" y2="206" stroke="#ef4444" stroke-width="3"/>
      <circle cx="220" cy="112" r="11" fill="#ef4444" stroke="#ffffff" stroke-width="2"/>
      <text x="128" y="212" text-anchor="middle" fill="#a1a1aa" font-family="monospace" font-size="9">PIXELATED INPUT</text>
      <text x="310" y="212" text-anchor="middle" fill="#fca5a5" font-family="monospace" font-size="9">RESTORED HD OUTPUT</text>`;
  } else if (kind === "chat") {
    inner = `
      <defs>
        <linearGradient id="ch-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#09090d"/><stop offset="100%" stop-color="#131622"/>
        </linearGradient>
      </defs>
      <rect width="440" height="224" fill="url(#ch-bg)"/>
      <rect x="52" y="32" width="336" height="160" rx="16" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.12)"/>
      <circle cx="78" cy="54" r="5" fill="#22c55e"/>
      <text x="92" y="58" fill="#a1a1aa" font-family="monospace" font-size="10">WS · LIVE SESSION</text>
      <rect x="74" y="76" width="180" height="28" rx="12" fill="rgba(255,255,255,0.08)"/>
      <text x="88" y="94" fill="#e4e4e7" font-family="sans-serif" font-size="11">Hey! Build deployed?</text>
      <rect x="186" y="114" width="180" height="28" rx="12" fill="rgba(225,45,57,0.26)" stroke="#e12d39"/>
      <text x="200" y="132" fill="#ffffff" font-family="sans-serif" font-size="11">Yes, live on Vercel ⚡</text>
      <rect x="74" y="152" width="66" height="22" rx="11" fill="rgba(255,255,255,0.06)"/>
      <circle cx="94" cy="163" r="3" fill="#e12d39"/><circle cx="107" cy="163" r="3" fill="#fca5a5"/><circle cx="120" cy="163" r="3" fill="#ffffff"/>`;
  } else {
    // wexo-fullstack SaaS dashboard visual
    inner = `
      <defs>
        <linearGradient id="wx-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#09090d"/><stop offset="100%" stop-color="#14111d"/>
        </linearGradient>
      </defs>
      <rect width="440" height="224" fill="url(#wx-bg)"/>
      <rect x="44" y="30" width="352" height="164" rx="16" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.12)"/>
      <rect x="64" y="50" width="94" height="44" rx="10" fill="rgba(225,45,57,0.18)" stroke="rgba(225,45,57,0.5)"/>
      <rect x="172" y="50" width="94" height="44" rx="10" fill="rgba(255,255,255,0.05)"/>
      <rect x="280" y="50" width="96" height="44" rx="10" fill="rgba(255,255,255,0.05)"/>
      <polyline points="68,166 124,142 180,152 236,118 292,128 368,104" fill="none" stroke="#e12d39" stroke-width="3.5"/>
      <circle cx="236" cy="118" r="5" fill="#ffffff"/><circle cx="368" cy="104" r="5" fill="#e12d39"/>`;
  }

  return `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 224">${inner}</svg>`)}`;
}

const PROJECTS = [
  {
    id: "devx",
    index: "01",
    techFilter: ["AI", "TypeScript / Next.js"],
    title: "DEVX",
    type: "No-code AI app builder",
    desc: "Automated frontend, backend, and database generation with code validation and deployment workflows.",
    objective: "Enable developers and founders to generate full-stack web applications from natural-language prompts with automated validation.",
    challenges: "Ensuring generated frontend, backend, and database schemas stay consistent and pass syntax validation before deployment.",
    solution: "Built a structured codegen pipeline with schema validation gates and modular Next.js templates.",
    tags: ["TypeScript", "Next.js", "AI", "SaaS"],
    logo: "/logos/devx.svg",
    logoBg: "#222323",
    logoFit: "contain",
    liveUrl: "https://dev-x-ai.vercel.app/",
    frontendUrl: "https://github.com/Rahmansk22/Dev-X",
    backendUrl: "https://github.com/Rahmansk22/devx-website",
    architecture: ["Prompt Spec", "Codegen Engine", "Schema Validator", "Deploy Pipeline"],
    highlights: [
      "Automated full-stack scaffolding across UI, API routes, and DB schemas",
      "Static validation checks before packaging generated codebases",
      "Streamlined SaaS workflow from natural-language prompt to deployable app",
    ],
  },
  {
    id: "dragon-gpt",
    index: "02",
    techFilter: ["AI", "TypeScript / Next.js"],
    title: "Dragon GPT",
    type: "AI chat & image generation",
    desc: "Streaming LLM chat and image generation platform with multi-user session management.",
    objective: "Deliver a low-latency multi-user AI assistant supporting both real-time streaming text and image generation.",
    challenges: "Managing concurrent user sessions while streaming partial LLM tokens smoothly without UI jank.",
    solution: "Implemented Server-Sent Events (SSE) streaming with persistent session state and prompt-refinement pipelines.",
    tags: ["TypeScript", "Next.js", "LLM APIs", "Streaming"],
    logo: "/logos/dragongpt.jpg",
    liveUrl: "https://dragongpt.vercel.app/",
    frontendUrl: "https://github.com/Rahmansk22/dragonai-frontend",
    backendUrl: "https://github.com/Rahmansk22/dragonai-backend",
    architecture: ["Next.js UI", "Streaming SSE", "Session Store", "LLM & Image APIs"],
    highlights: [
      "Real-time token streaming for low-latency conversational responses",
      "Unified frontend & backend session architecture",
      "Prompt refinement pipeline for sharper text and image generation",
    ],
  },
  {
    id: "aura-cart",
    index: "03",
    techFilter: ["Full-Stack", "Java / Spring Boot"],
    title: "Aura Cart",
    type: "Full-stack e-commerce",
    desc: "REST APIs, JWT auth, payment gateway integration, and normalized MySQL schema with JPA/Hibernate.",
    objective: "Build a secure, scalable e-commerce platform with role-based authentication, relational inventory, and checkout.",
    challenges: "Preventing race conditions during checkout and securing stateless REST endpoints across React and Spring Boot.",
    solution: "Designed a normalized MySQL schema via JPA/Hibernate, stateless JWT filters, and idempotent payment webhooks.",
    tags: ["Java", "Spring Boot", "React.js", "MySQL"],
    logo: "/projects/aura-cart.jpg",
    logoBg: "#ffffff",
    logoFit: "contain",
    liveUrl: "https://aura-cart.vercel.app/",
    frontendUrl: "https://github.com/Rahmansk22/Ecom-Frontend",
    backendUrl: "https://github.com/Rahmansk22/Ecom-backend",
    architecture: ["React.js Client", "JWT Auth Filter", "Spring Boot REST", "JPA / Hibernate", "MySQL + Payments"],
    highlights: [
      "Stateless JWT authentication & role-protected checkout endpoints",
      "Normalized relational MySQL schema with JPA/Hibernate entity mapping",
      "End-to-end payment gateway integration and transactional order CRUD",
    ],
  },
  {
    id: "private-gpt",
    index: "04",
    techFilter: ["AI"],
    title: "private-gpt",
    type: "Private local document AI",
    desc: "Interact with your documents using the power of GPT, 100% privately with zero data leaks.",
    objective: "Query private PDFs and documents using local LLM inference without sending sensitive data to external clouds.",
    challenges: "Balancing local embedding retrieval speed with accurate context windows.",
    solution: "Used local vector embeddings and chunked document ingestion for fast, offline-first RAG.",
    tags: ["Python", "LLM", "Local AI", "Privacy"],
    logo: "/projects/private-gpt.jpg",
    liveUrl: "https://privategpt.dev",
    frontendUrl: "https://github.com/Rahmansk22/private-gpt",
  },
  {
    id: "college-chatbot",
    index: "05",
    techFilter: ["AI"],
    title: "College-ChatBot",
    type: "AI campus assistant",
    desc: "Conversational AI chatbot built to answer college queries, schedules, and student information.",
    objective: "Automate student support for admissions, timetables, and exam FAQs.",
    challenges: "Handling varied student phrasing for domain-specific campus queries.",
    solution: "Trained an NLP intent-matching pipeline and deployed a responsive web interface.",
    tags: ["Python", "NLP", "Jupyter", "Vercel"],
    logo: "/projects/college-chatbot.jpg",
    liveUrl: "https://college-chat-bot-phi.vercel.app",
    frontendUrl: "https://github.com/Rahmansk22/College-ChatBot",
  },
  {
    id: "detect-pixelated",
    index: "06",
    techFilter: ["AI"],
    title: "DetectPixelatedImage_and_Correct_It-",
    type: "Computer vision restoration",
    desc: "Detects pixelated regions in images and restores visual clarity through automated correction.",
    objective: "Identify degraded/pixelated image regions and reconstruct sharper visual output.",
    challenges: "Distinguishing intentional textures from compression/pixelation artifacts.",
    solution: "Applied gradient/edge variance detection paired with automated image restoration filters.",
    tags: ["Computer Vision", "Image Processing"],
    logo: "/projects/detect-pixelated.webp",
    frontendUrl: "https://github.com/Rahmansk22/DetectPixelatedImage_and_Correct_It-",
  },
  {
    id: "expense-tracker",
    index: "07",
    techFilter: ["Full-Stack", "Java / Spring Boot"],
    title: "Expense Tracker",
    type: "Personal finance & analytics",
    desc: "Interactive income and expense tracker with category breakdowns, monthly charts, and budget insights.",
    tags: ["React.js", "Java", "MySQL", "Charts"],
    logo: "/projects/expense-tracker.jpg",
    frontendUrl: "https://github.com/Rahmansk22?tab=repositories",
  },
  {
    id: "timetable-generator",
    index: "08",
    techFilter: ["Full-Stack"],
    title: "Timetable Generator",
    type: "Academic scheduling system",
    desc: "Automated college & classroom timetable scheduler resolving faculty, room, and period conflicts.",
    tags: ["Python", "Algorithms", "Web App"],
    logo: "/projects/timetable-generator.jpg",
    frontendUrl: "https://github.com/Rahmansk22?tab=repositories",
  },
  {
    id: "music-player",
    index: "09",
    techFilter: ["Full-Stack"],
    title: "Music Player & Visualizer",
    type: "Audio streaming & visualizer",
    desc: "Modern audio player featuring real-time frequency equalizer bars, playlists, and smooth playback controls.",
    tags: ["JavaScript", "Web Audio API", "UI/UX"],
    logo: "/projects/music-player.jpg",
    frontendUrl: "https://github.com/Rahmansk22?tab=repositories",
  },
  {
    id: "digital-library",
    index: "10",
    techFilter: ["AI", "Full-Stack"],
    title: "Digital Library & Book Explorer",
    type: "Smart book & knowledge hub",
    desc: "Interactive digital library for discovering books, authors, and AI-assisted reading summaries.",
    tags: ["React.js", "REST APIs", "AI Search"],
    logo: "/projects/digital-library.jpg",
    frontendUrl: "https://github.com/Rahmansk22?tab=repositories",
  },
  {
    id: "wexo-fullstack",
    index: "11",
    techFilter: ["Full-Stack", "TypeScript / Next.js"],
    title: "wexo-fullstack",
    type: "Full-stack TypeScript app",
    desc: "Full-stack TypeScript web platform with dashboard and explorer workflows deployed on Vercel.",
    tags: ["TypeScript", "Full-Stack", "Vercel"],
    logo: "/logos/wexo-ui.jpg",
    liveUrl: "https://wexo-fullstack.vercel.app",
    frontendUrl: "https://github.com/Rahmansk22/wexo-fullstack",
  },
  {
    id: "chat-app",
    index: "12",
    techFilter: ["Full-Stack", "Java / Spring Boot"],
    title: "chat-frontend / chat-backend",
    type: "Real-time chat platform",
    desc: "Full-stack real-time messaging app combining the React chat client and dedicated backend server.",
    tags: ["JavaScript", "WebSockets", "Full-Stack"],
    logo: "/logos/chat-ui.jpg",
    liveUrl: "https://chat-frontend-eosin-six.vercel.app",
    frontendUrl: "https://github.com/Rahmansk22/chat-frontend",
    backendUrl: "https://github.com/Rahmansk22/chat-backend",
  },
  {
    id: "github-archive",
    index: "ALL",
    title: "Explore GitHub",
    type: "All repositories",
    desc: "Browse all remaining Java, Python, Django, and frontend repositories on GitHub.",
    tags: ["GitHub", "Open Source"],
    isGithubCard: true,
    frontendUrl: "https://github.com/Rahmansk22?tab=repositories",
  },
];

function GitHubMark({ className = "h-12 w-12 text-white" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

const TECH_FILTERS = ["All", "AI", "Full-Stack", "TypeScript / Next.js", "Java / Spring Boot"];

export default function Projects({ customProjects = [] }) {
  const [viewMode, setViewMode] = useState("deck");
  const [techFilter, setTechFilter] = useState("All");
  const [dismissedIds, setDismissedIds] = useState([]);
  const [selected, setSelected] = useState(null);
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const returnFocusRef = useRef(null);

  const dragRef = useRef({ active: false, startX: 0, startY: 0 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0, dragging: false });

  const mergedProjects = [
    ...customProjects.map((cp) => ({
      ...cp,
      logo: cp.logo || makeProjectVisual("wexo"),
      techFilter: cp.techFilter || ["Full-Stack"],
    })),
    ...PROJECTS,
  ];
  const featuredProjectCount = mergedProjects.filter((project) => !project.isGithubCard).length;

  const filteredProjects =
    techFilter === "All"
      ? mergedProjects
      : mergedProjects.filter(
          (p) =>
            p.isGithubCard ||
            (Array.isArray(p.techFilter)
              ? p.techFilter.includes(techFilter)
              : p.techFilter === techFilter)
        );

  const deck = filteredProjects.filter((p) => !dismissedIds.includes(p.id));
  const visibleDeck = deck.slice(0, 4);

  const dismissTop = () => {
    if (deck.length === 0) return;
    const top = deck[0];
    setDragOffset({ x: 0, y: 0, dragging: false });
    setDismissedIds((prev) => [...prev, top.id]);
  };

  const resetDeck = () => {
    setDragOffset({ x: 0, y: 0, dragging: false });
    setDismissedIds([]);
  };

  const onPointerDown = (e) => {
    if (e.target.closest("a, button")) return;
    if (e.currentTarget.setPointerCapture) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported
      }
    }
    dragRef.current = { active: true, startX: e.clientX, startY: e.clientY };
    setDragOffset({ x: 0, y: 0, dragging: true });
  };

  const onPointerMove = (e) => {
    if (!dragRef.current.active) return;
    setDragOffset({
      x: e.clientX - dragRef.current.startX,
      y: e.clientY - dragRef.current.startY,
      dragging: true,
    });
  };

  const onPointerUp = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    const dist = Math.hypot(dragOffset.x, dragOffset.y);
    if (Math.abs(dragOffset.x) > 65 || dist > 80) {
      dismissTop();
    } else {
      setDragOffset({ x: 0, y: 0, dragging: false });
    }
  };

  const onPointerCancel = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setDragOffset({ x: 0, y: 0, dragging: false });
  };

  useEffect(() => {
    if (!selected) return;

    returnFocusRef.current = document.activeElement;
    closeButtonRef.current?.focus();

    const onKey = (e) => {
      if (e.key === "Escape") {
        setSelected(null);
        return;
      }
      if (e.key !== "Tab") return;

      const focusable = dialogRef.current?.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable?.length) {
        e.preventDefault();
        dialogRef.current?.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (!dialogRef.current?.contains(active)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (returnFocusRef.current instanceof HTMLElement) returnFocusRef.current.focus();
      returnFocusRef.current = null;
    };
  }, [selected]);

  return (
    <section
      id="projects"
      className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-6 py-24 md:py-28 lg:px-12"
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
    >
      <ScrollReveal3D>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow text-red-400">
              <HyperText text="02 · SELECTED WORK" />
            </p>
            <h2 className="poster-display mt-3 text-4xl tracking-wide text-[#dcd8d0] md:text-6xl">
              FEATURED <span className="poster-red-glow text-[#e12d39]">PROJECTS</span>
            </h2>
            <p className="mt-4 max-w-xl text-zinc-400">
              {featuredProjectCount} featured projects plus a GitHub directory card. Drag cards off
              the 3D pack or switch to grid view.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 self-start rounded-full border border-white/10 bg-white/[0.03] p-1">
            <button
              type="button"
              onClick={() => setViewMode("deck")}
              className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                viewMode === "deck" ? "bg-[#e12d39] text-white" : "text-zinc-400 hover:text-white"
              }`}
            >
              3D Card Pack
            </button>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                viewMode === "grid" ? "bg-[#e12d39] text-white" : "text-zinc-400 hover:text-white"
              }`}
            >
              Grid View ({featuredProjectCount})
            </button>
          </div>
        </div>

        {/* Technology Filter Tabs */}
        <div className="mt-7 flex flex-wrap gap-1.5" role="tablist" aria-label="Filter projects by technology">
          {TECH_FILTERS.map((tf) => (
            <button
              key={tf}
              type="button"
              role="tab"
              aria-selected={techFilter === tf}
              onClick={() => {
                setTechFilter(tf);
                setDismissedIds([]);
                setDragOffset({ x: 0, y: 0, dragging: false });
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                techFilter === tf
                  ? "bg-[#e12d39] text-white shadow-[0_0_16px_rgba(225,45,57,0.45)]"
                  : "border border-white/10 bg-white/[0.02] text-zinc-400 hover:text-zinc-100"
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </ScrollReveal3D>

      {/* MODE 1: Compact Draggable 3D Card Pack */}
      {viewMode === "deck" && (
        <div className="mt-12">
          <div className="relative mx-auto h-[410px] w-full max-w-md select-none">
            {/* Realistic Animated Hand-Swipe Gesture + Floating Arrow in Air */}
            {dismissedIds.length === 0 && !dragOffset.dragging && visibleDeck.length > 0 && (
              <div
                className="pointer-events-none absolute right-2 top-1/2 z-30 -translate-y-1/2 sm:-right-12"
                aria-hidden="true"
              >
                <div className="animate-hand-swipe relative flex flex-col items-center gap-1.5">
                  <svg
                    viewBox="0 0 48 24"
                    fill="none"
                    className="h-6 w-11 text-red-400 drop-shadow-[0_0_10px_rgba(239,68,68,0.6)]"
                  >
                    <path
                      d="M4 12h36m0 0-7-7m7 7-7 7"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="animate-touch-ripple absolute top-6 left-2 h-6 w-6 rounded-full border border-red-400/80 bg-red-500/20" />
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-9 w-9 text-white drop-shadow-[0_6px_16px_rgba(0,0,0,0.85)]"
                  >
                    <path
                      d="M9 11.5V5.5a1.5 1.5 0 0 1 3 0V10m0-1.5a1.5 1.5 0 0 1 3 0V11m0-1a1.5 1.5 0 0 1 3 0v2.5m0-1a1.5 1.5 0 0 1 3 0v3.5a6 6 0 0 1-6 6h-2.2a5 5 0 0 1-4.16-2.23l-2.3-3.45a1.4 1.4 0 0 1 2.2-1.72L9 14.5Z"
                      fill="rgba(24,24,27,0.9)"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            )}
            {visibleDeck.length === 0 ? (
              <div className="apple-surface flex h-full flex-col items-center justify-center rounded-2xl p-6 text-center">
                <GitHubMark className="h-10 w-10 text-zinc-200" />
                <h3 className="mt-3 text-xl font-bold text-white">Explore GitHub to see all</h3>
                <p className="mt-1.5 max-w-xs text-xs text-zinc-400">
                  Browse all remaining Java, Python, Django, and frontend projects on GitHub.
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href="https://github.com/Rahmansk22?tab=repositories"
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full bg-[#e12d39] px-5 py-2 text-xs font-semibold text-white transition hover:bg-red-500"
                  >
                    Explore GitHub ↗
                  </a>
                  <button
                    type="button"
                    onClick={resetDeck}
                    className="rounded-full border border-white/15 px-4 py-2 text-xs font-medium text-zinc-300 transition hover:text-white"
                  >
                    Restore Pack ↺
                  </button>
                </div>
              </div>
            ) : (
              visibleDeck
                .slice()
                .reverse()
                .map((project, revIdx) => {
                  const stackIdx = visibleDeck.length - 1 - revIdx;
                  const isTop = stackIdx === 0;
                  const scale = 1 - stackIdx * 0.045;
                  const translateY = stackIdx * 13;
                  const tilt = isTop
                    ? dragOffset.x * 0.06
                    : (stackIdx % 2 === 0 ? 1 : -1) * stackIdx * 1.4;
                  const tx = isTop ? dragOffset.x : 0;
                  const ty = isTop ? dragOffset.y : translateY;

                  return (
                    <article
                      key={project.id}
                      onPointerDown={isTop ? onPointerDown : undefined}
                      onPointerMove={isTop ? onPointerMove : undefined}
                      onPointerUp={isTop ? onPointerUp : undefined}
                      onPointerCancel={isTop ? onPointerCancel : undefined}
                      style={{
                        position: "absolute",
                        inset: 0,
                        zIndex: visibleDeck.length - stackIdx,
                        touchAction: isTop ? "none" : "auto",
                        WebkitUserSelect: "none",
                        userSelect: "none",
                        transform: `translate3d(${tx}px, ${ty}px, 0) scale(${scale}) rotate(${tilt}deg)`,
                        opacity: Math.max(0.45, 1 - stackIdx * 0.18),
                        transition:
                          isTop && dragOffset.dragging
                            ? "none"
                            : "transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms ease",
                      }}
                      className={`apple-surface flex flex-col overflow-hidden rounded-2xl border border-white/15 ${
                        isTop ? "touch-none cursor-grab active:cursor-grabbing" : "pointer-events-none"
                      }`}
                    >
                      {/* Full-Bleed Logo / Visual Header */}
                      <div className="relative flex h-56 w-full shrink-0 items-center justify-center overflow-hidden border-b border-white/10 bg-[#09090d]">
                        {project.isGithubCard ? (
                          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#09090d] to-[#17171f]">
                            <GitHubMark className="h-20 w-20 text-white" />
                          </div>
                        ) : (
                          <img
                            src={project.logo}
                            alt={`${project.title} preview`}
                            draggable={false}
                            style={project.logoBg ? { backgroundColor: project.logoBg } : undefined}
                            className={`h-full w-full ${
                              project.logoFit === "contain" ? "object-contain p-2" : "object-cover"
                            }`}
                          />
                        )}
                        <span className="absolute left-3 top-3 rounded-full bg-black/75 px-2.5 py-0.5 font-mono text-[10px] text-zinc-200 backdrop-blur-md">
                          {project.index}
                        </span>
                        {isTop && (
                          <span className="absolute right-3 top-3 rounded-full border border-red-500/40 bg-black/70 px-2.5 py-0.5 font-mono text-[10px] text-red-300 backdrop-blur-md">
                            Drag
                          </span>
                        )}
                      </div>

                      {/* Compact Card Body */}
                      <div className="flex flex-1 flex-col justify-between px-5 py-4">
                        <div className="min-w-0">
                          <div className="flex items-baseline justify-between gap-2">
                            <h3 className="truncate text-base font-bold tracking-tight text-white">
                              {project.title}
                            </h3>
                            <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-red-400">
                              {project.type}
                            </span>
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                            {project.desc}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-2.5 text-[11px] font-medium">
                          {project.isGithubCard ? (
                            <a
                              href={project.frontendUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#e12d39] px-4 py-1.5 text-white transition hover:bg-red-500"
                            >
                              <GitHubMark className="h-3.5 w-3.5" />
                              Explore GitHub ↗
                            </a>
                          ) : (
                            <>
                              {project.liveUrl && (
                                <a
                                  href={project.liveUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="rounded-full bg-[#e12d39] px-3.5 py-1 text-white transition hover:bg-red-500"
                                >
                                  Live ↗
                                </a>
                              )}
                              <a
                                href={project.frontendUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1 text-zinc-200 transition hover:text-white"
                              >
                                <GitHubMark className="h-3 w-3" />
                                {project.backendUrl ? "Frontend ↗" : "GitHub ↗"}
                              </a>
                              {project.backendUrl && (
                                <a
                                  href={project.backendUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1 text-zinc-200 transition hover:text-white"
                                >
                                  <GitHubMark className="h-3 w-3" />
                                  Backend ↗
                                </a>
                              )}
                              {(project.architecture || project.objective) && (
                                <button
                                  type="button"
                                  onClick={() => setSelected(project)}
                                  aria-label={`Open ${project.title} case study`}
                                  className="ml-auto text-zinc-400 transition hover:text-white"
                                >
                                  Case Study
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })
            )}
          </div>

          {/* Deck Controls */}
          <div className="mx-auto mt-6 flex max-w-md flex-wrap items-center justify-between gap-4">
            <span className="font-mono text-xs text-zinc-400">
              {deck.length} of {filteredProjects.length} cards left
            </span>

            <div className="flex items-center gap-2.5">
              {dismissedIds.length > 0 && (
                <button
                  type="button"
                  onClick={resetDeck}
                  className="rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:text-white"
                >
                  Reset ↺
                </button>
              )}
              {deck.length > 0 && (
                <MagneticButton
                  type="button"
                  strength={0.2}
                  onClick={dismissTop}
                  className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black transition hover:bg-zinc-200"
                >
                  Next Card →
                </MagneticButton>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: Compact 3-Column Grid View */}
      {viewMode === "grid" && (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <article
              key={project.id}
              className="apple-surface group flex flex-col overflow-hidden rounded-2xl border border-white/10 transition-all hover:-translate-y-1 hover:border-red-500/40"
            >
              <div className="relative flex h-48 w-full shrink-0 items-center justify-center overflow-hidden border-b border-white/10 bg-[#09090d]">
                {project.isGithubCard ? (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#09090d] to-[#17171f]">
                    <GitHubMark className="h-16 w-16 text-white" />
                  </div>
                ) : (
                  <img
                    src={project.logo}
                    alt={`${project.title} preview`}
                    style={project.logoBg ? { backgroundColor: project.logoBg } : undefined}
                    className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
                      project.logoFit === "contain" ? "object-contain p-2" : "object-cover"
                    }`}
                  />
                )}
                <span className="absolute left-2.5 top-2.5 rounded-full bg-black/75 px-2 py-0.5 font-mono text-[10px] text-zinc-300">
                  {project.index}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-red-400">
                    {project.type}
                  </p>
                  <h3 className="mt-1 truncate text-base font-bold text-white">{project.title}</h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                    {project.desc}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3 text-[11px] font-medium">
                  {project.isGithubCard ? (
                    <a
                      href={project.frontendUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#e12d39] px-3.5 py-1 text-white transition hover:bg-red-500"
                    >
                      <GitHubMark className="h-3 w-3" />
                      Explore GitHub ↗
                    </a>
                  ) : (
                    <>
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-full bg-[#e12d39] px-3 py-1 text-white transition hover:bg-red-500"
                        >
                          Live ↗
                        </a>
                      )}
                      <a
                        href={project.frontendUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-zinc-300 transition hover:text-white"
                      >
                        <GitHubMark className="h-3 w-3" />
                        {project.backendUrl ? "FE ↗" : "Code ↗"}
                      </a>
                      {project.backendUrl && (
                        <a
                          href={project.backendUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-zinc-300 transition hover:text-white"
                        >
                          <GitHubMark className="h-3 w-3" />
                          BE ↗
                        </a>
                      )}
                      {(project.architecture || project.objective) && (
                        <button
                          type="button"
                          onClick={() => setSelected(project)}
                          aria-label={`Open ${project.title} case study`}
                          className="ml-auto text-zinc-400 transition hover:text-white"
                        >
                          Case Study
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* BorderBeam Architecture Modal */}
      {selected && (
        <div
          ref={dialogRef}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xl"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-project-title"
          tabIndex={-1}
          onClick={() => setSelected(null)}
        >
          <div className="w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <BorderBeam>
              <div className="p-7 sm:p-9">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="eyebrow text-red-400">{selected.type}</p>
                    <h3 id="modal-project-title" className="mt-1 text-2xl font-bold text-white sm:text-3xl">
                      {selected.title}
                    </h3>
                  </div>
                  <button
                    ref={closeButtonRef}
                    type="button"
                    onClick={() => setSelected(null)}
                    aria-label="Close project details"
                    className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-white/[0.05] text-xs text-zinc-300 transition hover:bg-white/15 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                <p className="mt-4 leading-relaxed text-zinc-300">{selected.desc}</p>

                {selected.objective && (
                  <div className="mt-5 grid gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:grid-cols-3">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-red-400">Objective</p>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-300">{selected.objective}</p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-red-400">Challenges</p>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-300">{selected.challenges}</p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-red-400">Solution</p>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-300">{selected.solution}</p>
                    </div>
                  </div>
                )}

                {selected.highlights && (
                  <div className="mt-6">
                    <p className="eyebrow">Engineering Highlights</p>
                    <ul className="mt-3 space-y-2.5">
                      {selected.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-sm text-zinc-300">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-red-400" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {selected.architecture && (
                  <div className="mt-6 border-t border-white/10 pt-5">
                    <p className="eyebrow">Architecture Flow</p>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {selected.architecture.map((step, i) => (
                        <div
                          key={step}
                          className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 font-mono text-xs text-zinc-200"
                        >
                          <span className="text-red-400">0{i + 1}</span>
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </BorderBeam>
          </div>
        </div>
      )}
    </section>
  );
}
