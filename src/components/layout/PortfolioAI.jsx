import { useEffect, useRef, useState } from "react";
import { downloadResume } from "./extra";

const PROFILE = {
  name: "Shaik Abdul Rahman",
  role: "Full-Stack, Mobile & AI Developer",
  location: "Hyderabad, Telangana, India",
  email: "rahmansk22066@gmail.com",
  github: "https://github.com/Rahmansk22",
  linkedin: "https://www.linkedin.com/in/rahman-sk-3409973a1/",
  education:
    "B.Tech in Computer Science & Engineering (AI & ML) from Malla Reddy College of Engineering and Technology (Nov 2022 – Jun 2025).",
  stats: {
    projects: "25+ live & open-source builds",
    cnn: "90% accuracy on 10K+ images (Intel Unnati CNN)",
    leetcode: "250+ LeetCode problems solved",
    ranks: "ECET State Rank 858 · POLYCET State Rank 237",
  },
};

const PROJECT_KB = [
  {
    id: "devx",
    name: "DEVX",
    keywords: ["devx", "no-code", "nocode", "app builder", "codegen", "saas", "ai"],
    category: "AI / SaaS",
    summary:
      "**DEVX** is a no-code AI app builder that generates full-stack Next.js frontends, backend routes, and database schemas from natural-language prompts with static validation gates.",
    stack: "TypeScript · Next.js · AI · SaaS",
    liveUrl: "https://dev-x-ai.vercel.app/",
    repoUrl: "https://github.com/Rahmansk22/Dev-X",
  },
  {
    id: "dragon-gpt",
    name: "Dragon GPT",
    keywords: ["dragon", "dragongpt", "gpt", "image generation", "streaming", "sse", "llm", "ai"],
    category: "AI / LLM",
    summary:
      "**Dragon GPT** is a streaming LLM chat and AI image generation platform featuring Server-Sent Events (SSE), multi-user session management, and prompt-refinement pipelines.",
    stack: "TypeScript · Next.js · LLM APIs · SSE Streaming",
    liveUrl: "https://dragongpt.vercel.app/",
    repoUrl: "https://github.com/Rahmansk22/dragonai-frontend",
  },
  {
    id: "aura-cart",
    name: "Aura Cart",
    keywords: ["aura", "auracart", "cart", "ecommerce", "e-commerce", "shop", "java", "spring", "mysql", "jwt", "payment"],
    category: "Full-Stack / Java",
    summary:
      "**Aura Cart** is a full-stack e-commerce platform built with Java & Spring Boot REST APIs, stateless JWT authentication, normalized MySQL + JPA/Hibernate, and payment gateway integration.",
    stack: "Java · Spring Boot · React.js · MySQL · JWT",
    liveUrl: "https://aura-cart.vercel.app/",
    repoUrl: "https://github.com/Rahmansk22/Ecom-Frontend",
  },
  {
    id: "private-gpt",
    name: "private-gpt",
    keywords: ["private", "privategpt", "rag", "pdf", "local", "offline", "document", "ai", "python"],
    category: "AI / Local RAG",
    summary:
      "**private-gpt** lets users query private PDFs and documents using local LLM embeddings with zero cloud data leaks.",
    stack: "Python · Local LLM · Vector Embeddings",
    repoUrl: "https://github.com/Rahmansk22/private-gpt",
  },
  {
    id: "college-chatbot",
    name: "College-ChatBot",
    keywords: ["college", "chatbot", "campus", "nlp", "student", "bot", "ai", "python"],
    category: "AI / NLP",
    summary:
      "**College-ChatBot** is an NLP campus assistant automating student queries on admissions, schedules, and exams.",
    stack: "Python · NLP · Jupyter · Vercel",
    liveUrl: "https://college-chat-bot-phi.vercel.app",
    repoUrl: "https://github.com/Rahmansk22/College-ChatBot",
  },
  {
    id: "detect-pixelated",
    name: "DetectPixelatedImage_and_Correct_It-",
    keywords: ["pixel", "pixelated", "image", "vision", "opencv", "restoration", "cv", "ai"],
    category: "Computer Vision",
    summary:
      "**DetectPixelatedImage_and_Correct_It-** detects degraded/pixelated image regions and reconstructs visual clarity with automated restoration filters.",
    stack: "Python · Computer Vision · Image Processing",
    repoUrl: "https://github.com/Rahmansk22/DetectPixelatedImage_and_Correct_It-",
  },
  {
    id: "expense-tracker",
    name: "Expense Tracker",
    keywords: ["expense", "finance", "budget", "income", "tracker", "java", "react", "mysql"],
    category: "Full-Stack",
    summary:
      "**Expense Tracker** is a personal finance & analytics app with income/expense breakdowns, category insights, and interactive charts.",
    stack: "React.js · Java · MySQL · Charts",
    repoUrl: "https://github.com/Rahmansk22?tab=repositories",
  },
  {
    id: "timetable-generator",
    name: "Timetable Generator",
    keywords: ["timetable", "schedule", "classroom", "academic", "python", "algorithm"],
    category: "Full-Stack",
    summary:
      "**Timetable Generator** automates classroom & faculty scheduling while resolving room and period conflicts.",
    stack: "Python · Scheduling Algorithms · Web App",
    repoUrl: "https://github.com/Rahmansk22?tab=repositories",
  },
  {
    id: "music-player",
    name: "Music Player & Visualizer",
    keywords: ["music", "audio", "visualizer", "equalizer", "player", "javascript"],
    category: "Frontend / Audio",
    summary:
      "**Music Player & Visualizer** delivers real-time frequency equalizer bars, playlists, and responsive audio playback controls.",
    stack: "JavaScript · Web Audio API · UI/UX",
    repoUrl: "https://github.com/Rahmansk22?tab=repositories",
  },
  {
    id: "digital-library",
    name: "Digital Library & Book Explorer",
    keywords: ["library", "book", "books", "reading", "explorer", "react", "ai"],
    category: "AI / Full-Stack",
    summary:
      "**Digital Library & Book Explorer** lets readers discover books, authors, and AI-assisted reading summaries.",
    stack: "React.js · REST APIs · AI Search",
    repoUrl: "https://github.com/Rahmansk22?tab=repositories",
  },
  {
    id: "wexo-fullstack",
    name: "wexo-fullstack",
    keywords: ["wexo", "typescript", "dashboard", "fullstack"],
    category: "Full-Stack / TypeScript",
    summary:
      "**wexo-fullstack** is a full-stack TypeScript web platform featuring dashboard and explorer workflows deployed on Vercel.",
    stack: "TypeScript · Full-Stack · Vercel",
    liveUrl: "https://wexo-fullstack.vercel.app",
    repoUrl: "https://github.com/Rahmansk22/wexo-fullstack",
  },
  {
    id: "chat-app",
    name: "chat-frontend / chat-backend",
    keywords: ["chat", "websocket", "websockets", "realtime", "messaging"],
    category: "Full-Stack",
    summary:
      "**chat-frontend / chat-backend** is a real-time WebSocket messaging application pairing a React client with a dedicated backend server.",
    stack: "JavaScript · WebSockets · Full-Stack",
    liveUrl: "https://chat-frontend-eosin-six.vercel.app",
    repoUrl: "https://github.com/Rahmansk22/chat-frontend",
  },
];

const QUICK_PROMPTS = [
  "Spill the dev gossip ☕",
  "Why hire Rahman?",
  "Best AI projects",
  "Tech stack & skills",
  "Download Resume",
];

const GOSSIP_DROPS = [
  {
    text: `**Insider Gossip #1 — The 2 AM Builder Syndrome ☕**\n\nWord around Hyderabad is that most grads stop at 2–3 basic clones. Rahman? He casually built **DEVX** (an AI that literally builds *other* full-stack apps), **Dragon GPT**, and **private-gpt** because he can't let a wild idea stay in his notes app overnight.`,
    actions: [
      { label: "See DEVX Live", type: "link", url: "https://dev-x-ai.vercel.app/" },
      { label: "More gossip 👀", type: "prompt", prompt: "More gossip" },
    ],
  },
  {
    text: `**Insider Gossip #2 — The Intel Unnati Speedrun 🔥**\n\nDuring his **Intel Unnati ML Internship**, while people were still fighting environment errors, Rahman fed **10,000+ images** into a PyTorch + OpenCV CNN and walked out with **90% accuracy** — then casually stacked **250+ LeetCode** solves on top.`,
    actions: [
      { label: "Check Experience", type: "scroll", target: "experience" },
      { label: "More gossip 👀", type: "prompt", prompt: "More gossip" },
    ],
  },
  {
    text: `**Insider Gossip #3 — Dual-Threat Rare Breed ⚡**\n\nHere's the real tea: most devs pick a lane. Rahman writes strict **Java + Spring Boot + JWT + MySQL** enterprise APIs *and* crafts **3D Three.js + React** UIs that look like an Apple keynote. Clients at **SAB Digital Technologies** basically get a whole squad in one person.`,
    actions: [
      { label: "See Aura Cart", type: "link", url: "https://aura-cart.vercel.app/" },
      { label: "More gossip 👀", type: "prompt", prompt: "More gossip" },
    ],
  },
  {
    text: `**Insider Gossip #4 — Rank Lore Unlocked 🏆**\n\nBefore shipping **25+ builds**, Rahman was already top-tier under pressure: **POLYCET State Rank 237** and **ECET State Rank 858** out of thousands of state-wide test takers. Safe to say he doesn't blink at hard problems.`,
    actions: [
      { label: "View Credentials", type: "scroll", target: "certifications" },
      { label: "Download Resume", type: "resume" },
    ],
  },
];

function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

function generateSmartReply(rawQuery, context) {
  const q = rawQuery.toLowerCase().trim();
  const tokens = q.replace(/[^a-z0-9\s+.-]/g, " ").split(/\s+/).filter(Boolean);

  // Polite Small-Talk / Thanks / Bye
  if (/^(thanks|thank you|thx|ty|nice|awesome|great|good job|cool|bye|goodbye|see ya)\b/.test(q) && tokens.length <= 5) {
    return {
      text: `Anytime! Glad I could help. If you'd like to collaborate with Rahman, feel free to grab his **Resume** or drop a quick note in **Contact**!`,
      actions: [
        { label: "Open Contact Form", type: "scroll", target: "contact" },
        { label: "Download Resume", type: "resume" },
      ],
      topic: null,
    };
  }

  // Strict Off-Topic / General Coding / Homework Guard (e.g. "write java code", "solve leetcode", "weather", "joke")
  const asksToWriteOrSolve = /\b(write|generate|create|solve|debug|fix|explain|code|program|script|algorithm|homework|assignment|essay|poem|joke|recipe|weather|news|movie|song|calculate|translate)\b/.test(q);
  const mentionsPortfolioEntity = /\b(rahman|portfolio|devx|dragon|aura|private|chatbot|wexo|sab|intel|unnati|resume|cv|experience|project|projects|his|him|he)\b/.test(q);
  if (asksToWriteOrSolve && !mentionsPortfolioEntity) {
    return {
      text: `I'm Rahman's portfolio companion — I can only help you with **portfolio info** (his projects, tech stack, experience, resume, and dev gossip), not general coding tasks or outside topics.\n\nWant to see what **Java, Python, or AI** projects Rahman has built?`,
      actions: [
        { label: "Spill the Gossip ☕", type: "prompt", prompt: "Spill the dev gossip" },
        { label: "Best AI Projects", type: "prompt", prompt: "Best AI projects" },
        { label: "Tech Stack", type: "prompt", prompt: "Tech stack & skills" },
      ],
      topic: null,
    };
  }

  // Gossip / Tea / Secrets / Fun facts / Impress me
  if (/\b(gossip|gossips|tea|secret|secrets|spill|fun fact|facts|impress|story|stories|lore)\b/.test(q)) {
    const idx = (context?.gossipIndex ?? 0) % GOSSIP_DROPS.length;
    const drop = GOSSIP_DROPS[idx];
    return {
      text: drop.text,
      actions: drop.actions,
      topic: "gossip",
      gossipIndex: idx + 1,
    };
  }

  // Greeting
  if (/^(hi|hello|hey|yo|hola|namaste|sup|good morning|good evening)\b/.test(q) && tokens.length <= 4) {
    return {
      text: `Psst… welcome inside! I'm Rahman's **portfolio guide**, with prepared answers about his work.\n\nWant the recruiter summary, or should I **spill the behind-the-scenes dev gossip** first? ☕`,
      actions: [
        { label: "Spill the Gossip ☕", type: "prompt", prompt: "Spill the dev gossip" },
        { label: "View Projects", type: "scroll", target: "projects" },
        { label: "Download Resume", type: "resume" },
      ],
      topic: null,
    };
  }

  // Resume / CV
  if (/\b(resume|cv|pdf|biodata|download)\b/.test(q)) {
    return {
      text: `You can download Rahman's latest 1-page ATS-ready **PDF Resume** right here.\n\nIt covers his **SAB Digital Technologies** role, **Intel Unnati ML Internship (90% CNN accuracy on 10K+ images)**, **DEVX**, **Dragon GPT**, **Aura Cart**, and **250+ LeetCode** milestone.`,
      actions: [
        { label: "Download Resume PDF", type: "resume" },
        { label: "Go to Contact", type: "scroll", target: "contact" },
      ],
      topic: "resume",
    };
  }

  // Why hire / Value / "whats the use of him" / "what can he do" / About Rahman
  if (/\b(why|use of|worth|value|benefit|what can he|how can he|who|about|summary|intro|yourself|rahman|strength|special|good at|proudest|biggest)\b/.test(q)) {
    return {
      text: `**${PROFILE.name}** is a **${PROFILE.role}** based in ${PROFILE.location}.\n\n**Why teams hire him (and what he brings):**\n• **End-to-end ownership:** Ships complete products from React/Next.js & Mobile UIs to Spring Boot/MySQL APIs and LLM streaming backends.\n• **Proven output:** ${PROFILE.stats.projects}, ${PROFILE.stats.cnn}, and ${PROFILE.stats.leetcode}.\n• **Real client delivery:** Currently building production web & mobile apps at **SAB Digital Technologies**.`,
      actions: [
        { label: "Explore Projects", type: "scroll", target: "projects" },
        { label: "Download Resume", type: "resume" },
        { label: "Open Contact Form", type: "scroll", target: "contact" },
      ],
      topic: "about",
    };
  }

  // Services / Freelance / Mobile Apps / Pricing
  if (/\b(service|services|freelance|mobile app|mobile apps|android|ios|rate|rates|cost|charge|pricing|consulting)\b/.test(q)) {
    return {
      text: `**Services Rahman Offers:**\n\n• **Full-Stack Web Apps** (React.js, Next.js, TypeScript, Tailwind CSS)\n• **Mobile App Development** (cross-platform responsive apps)\n• **Backend & REST APIs** (Java, Spring Boot, JWT Auth, MySQL / PostgreSQL)\n• **AI & LLM Integrations** (streaming chat, custom GPT/RAG workflows)\n\nSend your project scope in **Contact** to discuss timelines and availability!`,
      actions: [
        { label: "Open Contact Form", type: "scroll", target: "contact" },
        { label: "View Services", type: "scroll", target: "services" },
      ],
      topic: "services",
    };
  }

  // Contact / Availability / Location / Remote / Relocation
  if (/\b(contact|email|mail|reach|available|availability|remote|relocate|relocation|location|hyderabad|notice|join|hire|job|role|work together|message)\b/.test(q)) {
    return {
      text: `Rahman is **available** for Full-Stack, Mobile & AI Engineering roles (onsite in **Hyderabad**, **remote**, or open to relocation) as well as freelance product builds.\n\n• **Email:** ${PROFILE.email}\n• **Direct Form:** Submits straight to his inbox from the Contact section.`,
      actions: [
        { label: "Open Contact Form", type: "scroll", target: "contact" },
        { label: "GitHub", type: "link", url: PROFILE.github },
        { label: "LinkedIn", type: "link", url: PROFILE.linkedin },
      ],
      topic: "contact",
    };
  }

  // Experience / Internships / Work
  if (/\b(experience|work|sab|intel|unnati|intern|internship|company|career|cnn)\b/.test(q)) {
    return {
      text: `**Work Experience:**\n\n1. **SAB Digital Technologies** — *Web & App Developer (Present)*\nBuilds and maintains responsive web & mobile apps for business clients, handling full-stack features, debugging, and Git release workflows.\n\n2. **Intel Unnati** — *Machine Learning Intern (Apr 2024 – Jun 2024)*\nTrained a PyTorch + OpenCV + NumPy CNN model achieving **90% accuracy on 10K+ images** across a full ingestion-to-evaluation pipeline.`,
      actions: [
        { label: "Jump to Experience", type: "scroll", target: "experience" },
        { label: "Download Resume", type: "resume" },
      ],
      topic: "experience",
    };
  }

  // Education / Certifications / LeetCode / Ranks
  if (/\b(education|degree|btech|college|malla|cert|certificate|certification|aws|azure|hackerrank|leetcode|rank|ecet|polycet|achievement)\b/.test(q)) {
    return {
      text: `**Education & Credentials:**\n\n• **Degree:** ${PROFILE.education}\n• **Certifications:** AWS Academy Cloud Foundations, Microsoft Azure Fundamentals, HackerRank Java, HackerRank SQL.\n• **Problem Solving & Ranks:** **250+ LeetCode** solved, **ECET State Rank 858**, **POLYCET State Rank 237**.`,
      actions: [
        { label: "View Credentials", type: "scroll", target: "certifications" },
      ],
      topic: "education",
    };
  }

  // Skills / Tech stack / Mobile
  if (/\b(skill|skills|stack|tech|technology|technologies|language|languages|react|next|spring|boot|java|python|mysql|postgres|docker|aws|mobile|app|three)\b/.test(q) && !/\b(project|projects|built|build|show)\b/.test(q)) {
    return {
      text: `**Core Technical Stack:**\n\n• **Languages:** TypeScript, JavaScript, Java, Python, SQL\n• **Frontend & Mobile:** React.js, Next.js, Mobile App Development, Tailwind CSS, Three.js\n• **Backend & APIs:** Spring Boot, REST APIs, JWT Auth, JPA/Hibernate, WebSockets\n• **AI & ML:** LLM APIs & SSE Streaming, Local RAG, PyTorch, OpenCV, NumPy\n• **Databases & Cloud:** MySQL, PostgreSQL, AWS, Docker, Vercel, Git`,
      actions: [
        { label: "View 3D Skills Orbit", type: "scroll", target: "skills" },
      ],
      topic: "skills",
    };
  }

  // Specific project matching or project category queries
  const scoredProjects = PROJECT_KB.map((p) => {
    let score = 0;
    for (const kw of p.keywords) {
      if (q.includes(kw)) score += kw.length > 3 ? 3 : 2;
    }
    if (q.includes(p.name.toLowerCase())) score += 6;
    return { project: p, score };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scoredProjects.length > 0) {
    const top = scoredProjects.slice(0, 3).map((s) => s.project);
    if (top.length === 1 || scoredProjects[0].score >= 5) {
      const p = top[0];
      const actions = [];
      if (p.liveUrl) actions.push({ label: "Live Demo", type: "link", url: p.liveUrl });
      if (p.repoUrl) actions.push({ label: "GitHub", type: "link", url: p.repoUrl });
      actions.push({ label: "See All Projects", type: "scroll", target: "projects" });
      return {
        text: `${p.summary}\n\n• **Category:** ${p.category}\n• **Stack:** ${p.stack}`,
        actions,
        topic: p.id,
      };
    }

    const listText = top
      .map((p) => `• **${p.name}** (${p.stack}) — ${p.summary.replace(/\*\*/g, "")}`)
      .join("\n\n");
    const actions = top
      .filter((p) => p.liveUrl)
      .slice(0, 2)
      .map((p) => ({ label: p.name, type: "link", url: p.liveUrl }));
    actions.push({ label: "Explore All 12 Projects", type: "scroll", target: "projects" });

    return {
      text: `Here are the top matching builds from Rahman's portfolio:\n\n${listText}`,
      actions,
      topic: "projects",
    };
  }

  // General "projects" query
  if (/\b(project|projects|portfolio|built|builds|work|demo|live|github)\b/.test(q)) {
    return {
      text: `Rahman has shipped **12 curated portfolio projects** (25+ total builds). Flagship highlights:\n\n1. **DEVX** — No-code AI app builder (Next.js, TypeScript, AI)\n2. **Dragon GPT** — Streaming LLM chat & AI image generation\n3. **Aura Cart** — Full-stack e-commerce (Java, Spring Boot, React, MySQL, JWT)\n4. **private-gpt**, **College-ChatBot**, **DetectPixelatedImage**, **Expense Tracker**, **Timetable Generator**, **Music Player**, and **Digital Library**.`,
      actions: [
        { label: "DEVX Live", type: "link", url: "https://dev-x-ai.vercel.app/" },
        { label: "Dragon GPT", type: "link", url: "https://dragongpt.vercel.app/" },
        { label: "Aura Cart", type: "link", url: "https://aura-cart.vercel.app/" },
        { label: "View Projects Section", type: "scroll", target: "projects" },
      ],
      topic: "projects",
    };
  }

  // Follow-up context handling ("more", "another", "next", "link", "stack", "tell me more")
  if (context?.topic === "gossip" && /\b(more|another|next|again|keep going)\b/.test(q)) {
    const idx = (context?.gossipIndex ?? 0) % GOSSIP_DROPS.length;
    const drop = GOSSIP_DROPS[idx];
    return {
      text: drop.text,
      actions: drop.actions,
      topic: "gossip",
      gossipIndex: idx + 1,
    };
  }

  if (context?.topic && /\b(more|details|link|demo|tech|stack|tell me)\b/.test(q)) {
    const prevProj = PROJECT_KB.find((p) => p.id === context.topic);
    if (prevProj) {
      const actions = [];
      if (prevProj.liveUrl) actions.push({ label: "Open Live Demo", type: "link", url: prevProj.liveUrl });
      if (prevProj.repoUrl) actions.push({ label: "View Source", type: "link", url: prevProj.repoUrl });
      return {
        text: `Here are the full details for **${prevProj.name}**:\n\n${prevProj.summary}\n• **Stack:** ${prevProj.stack}`,
        actions,
        topic: prevProj.id,
      };
    }
  }

  // Intelligent off-topic / irrelevant query guard
  return {
    text: `I'm Rahman's portfolio companion — I can only help you with **portfolio info** (his projects, tech stack, experience, resume, and dev gossip).\n\nWant to see **DEVX**, **Dragon GPT**, **Aura Cart**, or hear some **insider dev gossip**?`,
    actions: [
      { label: "Spill the Gossip ☕", type: "prompt", prompt: "Spill the dev gossip" },
      { label: "Best AI Projects", type: "prompt", prompt: "Best AI projects" },
      { label: "Tech Stack", type: "prompt", prompt: "Tech stack & skills" },
      { label: "Download Resume", type: "resume" },
    ],
    topic: null,
  };
}

function CompanionCharacter({ size = 40, mood = "idle" }) {
  const isWaving = mood === "waving";
  const isThinking = mood === "thinking";
  const isHappy = mood === "happy";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 72 72"
      fill="none"
      className={isWaving ? "animate-companion-bob drop-shadow-[0_6px_16px_rgba(34,211,238,0.4)]" : ""}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="robo3d-head" cx="35%" cy="22%" r="75%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="48%" stopColor="#f1f5f9" />
          <stop offset="82%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#64748b" />
        </radialGradient>
        <radialGradient id="robo3d-torso" cx="36%" cy="24%" r="75%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#64748b" />
        </radialGradient>
        <linearGradient id="robo3d-visor" x1="16" y1="16" x2="54" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0b132b" />
          <stop offset="55%" stopColor="#030712" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="visor-sheen" x1="18" y1="16" x2="40" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="55%" stopColor="#38bdf8" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <filter id="cyan-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="1.6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Soft 3D Ground Shadow */}
      <ellipse cx="32" cy="70" rx="14" ry="2.5" fill="#0284c7" opacity="0.28" />

      {/* Dual Blue-Tipped Antennas */}
      <line x1="14" y1="16" x2="11" y2="9" stroke="#cbd5e1" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="10.5" cy="8" r="2.2" fill="#38bdf8" />
      <line x1="50" y1="16" x2="53" y2="9" stroke="#cbd5e1" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="53.5" cy="8" r="2.2" fill="#38bdf8" />

      {/* Side Headphone Ear-Pods */}
      <rect x="4" y="21" width="6.5" height="16" rx="3.2" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.4" />
      <rect x="53.5" y="21" width="6.5" height="16" rx="3.2" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.4" />

      {/* Glossy White Rounded Helmet Head */}
      <rect x="9" y="10" width="46" height="36" rx="17" fill="url(#robo3d-head)" />
      <path d="M19 13.5 Q32 10.8 45 13.5" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />

      {/* Deep Navy Curved OLED Visor */}
      <rect x="14" y="16" width="36" height="24" rx="11" fill="url(#robo3d-visor)" stroke="#38bdf8" strokeWidth="1.2" strokeOpacity="0.65" />
      <path d="M16 24 C16 18 20 16 26 16 H39 C33 22 25 27 16 29 Z" fill="url(#visor-sheen)" />

      {/* Dynamic Glowing Cyan Expressions */}
      {isThinking ? (
        <>
          <circle cx="24.5" cy="26.5" r="3" fill="#38bdf8" />
          <circle cx="39.5" cy="26" r="2.3" fill="#67e8f9" />
          <line x1="27.5" y1="33" x2="36.5" y2="33" stroke="#38bdf8" strokeWidth="2.2" strokeLinecap="round" />
          {/* Glowing thinking dots */}
          <circle cx="57" cy="14" r="2" fill="#67e8f9" />
          <circle cx="62" cy="9" r="2.5" fill="#38bdf8" />
        </>
      ) : isHappy || isWaving ? (
        <>
          {/* Iconic glowing cyan ^ ^ happy eyes & smile */}
          <path d="M20.5 27.5 Q24.5 22 28.5 27.5" stroke="#38bdf8" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <path d="M35.5 27.5 Q39.5 22 43.5 27.5" stroke="#38bdf8" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <path d="M28 32.5 Q32 36.5 36 32.5" stroke="#67e8f9" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          {/* Blinking glowing cyan eyes */}
          <ellipse cx="24.5" cy="26.5" rx="3" ry="3.8" fill="#38bdf8">
            <animate attributeName="ry" values="3.8;3.8;0.5;3.8;3.8" keyTimes="0;0.88;0.92;0.96;1" dur="4s" repeatCount="indefinite" />
          </ellipse>
          <ellipse cx="39.5" cy="26.5" rx="3" ry="3.8" fill="#38bdf8">
            <animate attributeName="ry" values="3.8;3.8;0.5;3.8;3.8" keyTimes="0;0.88;0.92;0.96;1" dur="4s" repeatCount="indefinite" />
          </ellipse>
          <path d="M28 32.5 Q32 36 36 32.5" stroke="#67e8f9" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </>
      )}

      {/* Mechanical Neck Joint & 3D Torso with Portfolio Guide Badge */}
      <rect x="27" y="45" width="10" height="3.5" rx="1.7" fill="#1e293b" />
      <rect x="19" y="48" width="26" height="17" rx="8" fill="url(#robo3d-torso)" />
      <rect x="25" y="51.5" width="14" height="9" rx="3" fill="#0f172a" stroke="#38bdf8" strokeWidth="1" />
      <text x="32" y="58.2" textAnchor="middle" fill="#67e8f9" fontFamily="sans-serif" fontSize="6.5" fontWeight="800" filter="url(#cyan-glow)">
        PG
      </text>

      {/* Left Articulated Shoulder & Arm */}
      <circle cx="17" cy="52" r="2.8" fill="#1e293b" />
      <path d="M16 53 Q11 56 13 62" stroke="url(#robo3d-torso)" strokeWidth="4.8" strokeLinecap="round" fill="none" />

      {/* Right Articulated Shoulder & Waving Hand */}
      <circle cx="47" cy="52" r="2.8" fill="#1e293b" />
      <g className={isWaving ? "animate-hand-wave" : ""} style={{ transformOrigin: "47px 52px" }}>
        <path d="M48 52 Q55 48 58 39" stroke="url(#robo3d-torso)" strokeWidth="4.8" strokeLinecap="round" fill="none" />
        <circle cx="55" cy="45" r="2" fill="#1e293b" />
        <circle cx="58.5" cy="37.5" r="3.8" fill="url(#robo3d-head)" stroke="#38bdf8" strokeWidth="1.1" />
        <line x1="57" y1="34" x2="56.5" y2="32" stroke="#e2e8f0" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="59" y1="33.5" x2="59.5" y2="31.5" stroke="#e2e8f0" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="61" y1="34.5" x2="62" y2="32.8" stroke="#e2e8f0" strokeWidth="1.4" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function FormattedText({ text }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5 text-[13px] leading-relaxed">
      {lines.map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-0.5" />;
        const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
        return (
          <p key={i}>
            {parts.map((part, idx) => {
              if (part.startsWith("**") && part.endsWith("**")) {
                return (
                  <strong key={idx} className="font-semibold text-white">
                    {part.slice(2, -2)}
                  </strong>
                );
              }
              if (part.startsWith("*") && part.endsWith("*")) {
                return (
                  <em key={idx} className="text-zinc-300">
                    {part.slice(1, -1)}
                  </em>
                );
              }
              return <span key={idx}>{part}</span>;
            })}
          </p>
        );
      })}
    </div>
  );
}

const INITIAL_MESSAGE = {
  id: "welcome",
  role: "assistant",
  text: "Psst… I'm Rahman's **portfolio guide**. I use prepared answers about his work, so ask about his **projects**, **tech stack**, or hit **Spill the dev gossip ☕** to explore the site.",
  actions: [
    { label: "Spill the Gossip ☕", type: "prompt", prompt: "Spill the dev gossip" },
    { label: "Explore Projects", type: "scroll", target: "projects" },
    { label: "Download Resume", type: "resume" },
  ],
};

function ActionIcon({ action }) {
  if (action.url?.includes("github.com")) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-3 w-3 shrink-0" aria-hidden="true">
        <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
      </svg>
    );
  }
  if (action.url?.includes("linkedin.com")) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-3 w-3 shrink-0" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    );
  }
  if (action.type === "resume") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3 w-3 shrink-0" aria-hidden="true">
        <path d="M12 3v12m0 0-4-4m4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" strokeLinecap="round" />
      </svg>
    );
  }
  if (action.type === "link") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3 w-3 shrink-0" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" strokeLinecap="round" />
      </svg>
    );
  }
  return null;
}

export default function PortfolioAI() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [context, setContext] = useState({ topic: null, gossipIndex: 0 });
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);

  const scrollRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, typing, open]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const askQuestion = (questionText) => {
    const trimmed = questionText.trim();
    if (!trimmed || typing) return;

    const userMsg = { id: `u-${Date.now()}`, role: "user", text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setTyping(true);

    const reply = generateSmartReply(trimmed, context);
    setContext((prev) => ({
      topic: reply.topic !== undefined ? reply.topic : prev.topic,
      gossipIndex: reply.gossipIndex !== undefined ? reply.gossipIndex : prev.gossipIndex,
    }));

    const msgId = `a-${Date.now() + 1}`;
    const words = reply.text.split(" ");
    let cursor = 0;

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { id: msgId, role: "assistant", text: "", actions: [] },
      ]);

      timerRef.current = setInterval(() => {
        cursor += 3;
        const slice = words.slice(0, cursor).join(" ");
        const done = cursor >= words.length;

        setMessages((prev) =>
          prev.map((m) =>
            m.id === msgId
              ? { ...m, text: done ? reply.text : slice, actions: done ? reply.actions : [] }
              : m
          )
        );

        if (done) {
          clearInterval(timerRef.current);
          timerRef.current = null;
          setTyping(false);
        }
      }, 28);
    }, 260);
  };

  const handleAction = (action) => {
    if (action.type === "resume") {
      downloadResume();
    } else if (action.type === "scroll") {
      scrollToSection(action.target);
    } else if (action.type === "link") {
      window.open(action.url, "_blank", "noopener,noreferrer");
    } else if (action.type === "prompt") {
      askQuestion(action.prompt);
    }
  };

  const clearChat = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setTyping(false);
    setContext({ topic: null, gossipIndex: 0 });
    setMessages([INITIAL_MESSAGE]);
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 sm:bottom-6 sm:right-6">
      {/* Floating Chat Drawer */}
      {open && (
        <div
          className="relative mb-3 flex w-[calc(100vw-2rem)] max-w-[400px] flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#0a0a0e]/95 shadow-[0_28px_80px_rgba(0,0,0,0.9)] backdrop-blur-2xl"
          style={{ height: "min(550px, 76vh)" }}
          role="dialog"
          aria-label="Scripted portfolio guide"
        >
          {/* Ambient Top Crimson Glow */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[radial-gradient(ellipse_at_top,rgba(225,45,57,0.16),transparent_70%)]"
            aria-hidden="true"
          />

          {/* Sleek Header */}
          <div className="flex items-center justify-between border-b border-white/[0.08] bg-white/[0.02] px-4 py-3.5">
            <div className="flex items-center gap-3">
              <div className="relative grid h-10 w-10 place-items-center rounded-2xl border border-white/15 bg-white/[0.04] shadow-[0_0_20px_rgba(225,45,57,0.25)]">
                <CompanionCharacter
                  size={34}
                  mood={typing ? "thinking" : messages.length > 1 ? "happy" : "waving"}
                />
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0a0a0e] bg-emerald-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold tracking-wide text-white">Rahman</p>
                  <span className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-1.5 py-0.5 text-[9px] font-semibold tracking-wider text-emerald-300 uppercase">
                    Scripted
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400">Prepared portfolio answers</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                title="GitHub"
                className="grid h-7 w-7 place-items-center rounded-full border border-white/10 text-zinc-400 transition hover:border-red-500/40 hover:text-white"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
                  <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
                </svg>
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                title="LinkedIn"
                className="grid h-7 w-7 place-items-center rounded-full border border-white/10 text-zinc-400 transition hover:border-red-500/40 hover:text-white"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>
              <a
                href={`mailto:${PROFILE.email}`}
                aria-label="Email"
                title="Email"
                className="grid h-7 w-7 place-items-center rounded-full border border-white/10 text-zinc-400 transition hover:border-red-500/40 hover:text-white"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-3.5 w-3.5" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3 7 9 6 9-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
              <button
                type="button"
                onClick={clearChat}
                title="Reset conversation"
                aria-label="Clear chat"
                className="grid h-7 w-7 place-items-center rounded-full border border-white/10 text-xs text-zinc-400 transition hover:border-white/25 hover:text-white"
              >
                ↺
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close portfolio guide"
                className="grid h-7 w-7 place-items-center rounded-full border border-white/10 text-xs text-zinc-400 transition hover:border-white/25 hover:text-white"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Messages (scrollbar hidden) */}
          <div ref={scrollRef} className="no-scrollbar relative z-10 flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`flex max-w-[90%] items-end gap-2 ${
                    m.role === "user" ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  {m.role === "assistant" && (
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-white/15 bg-white/[0.05]">
                      <CompanionCharacter
                        size={24}
                        mood={!m.text ? "thinking" : m.id !== "welcome" ? "happy" : "idle"}
                      />
                    </span>
                  )}
                  <div
                    className={`px-3.5 py-2.5 ${
                      m.role === "user"
                        ? "rounded-2xl rounded-br-sm bg-gradient-to-br from-[#e12d39] to-[#be123c] text-white shadow-[0_6px_20px_rgba(225,45,57,0.28)]"
                        : "rounded-2xl rounded-bl-sm border border-white/10 bg-white/[0.05] text-zinc-200"
                    }`}
                  >
                    {m.role === "user" ? (
                      <p className="text-[13px] leading-snug">{m.text}</p>
                    ) : m.text ? (
                      <FormattedText text={m.text} />
                    ) : (
                      <div className="flex items-center gap-1.5 py-1">
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:-0.2s]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:-0.1s]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400" />
                      </div>
                    )}
                  </div>
                </div>

                {m.actions && m.actions.length > 0 && (
                  <div className="mt-2 ml-8 flex flex-wrap gap-1.5">
                    {m.actions.map((act, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleAction(act)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-red-500/35 bg-red-500/10 px-2.5 py-1 text-[11px] font-medium text-red-200 transition hover:border-red-400 hover:bg-[#e12d39] hover:text-white"
                      >
                        <ActionIcon action={act} />
                        <span>{act.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Quick Prompt Chips (scrollbar hidden) */}
          <div className="no-scrollbar relative z-10 flex gap-1.5 overflow-x-auto border-t border-white/[0.06] bg-white/[0.015] px-3 py-2.5">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => askQuestion(qp)}
                disabled={typing}
                className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-zinc-300 transition hover:border-red-500/45 hover:bg-red-500/10 hover:text-white disabled:opacity-50"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Modern Pill Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              askQuestion(input);
            }}
            className="border-t border-white/[0.08] p-3"
          >
            <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] py-1.5 pl-4 pr-1.5 transition focus-within:border-red-500/60 focus-within:bg-white/[0.06]">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about projects or skills..."
              aria-label="Ask about Rahman's portfolio"
                className="flex-1 bg-transparent text-xs text-white placeholder:text-zinc-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim() || typing}
                aria-label="Send message"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#e12d39] text-white shadow-[0_4px_14px_rgba(225,45,57,0.4)] transition hover:bg-red-500 disabled:opacity-40"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-3.5 w-3.5 -translate-x-0.5 translate-y-0.5"
                  aria-hidden="true"
                >
                  <path
                    d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Floating Companion Character Toggle */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Close portfolio guide" : "Open portfolio guide"}
          className="group inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#0e0e12]/90 py-1.5 pl-2 pr-4 text-xs font-semibold tracking-wider text-white shadow-[0_12px_36px_rgba(0,0,0,0.65)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-red-500/60 hover:shadow-[0_0_28px_rgba(225,45,57,0.38)]"
        >
          <span className="transition-transform duration-300 group-hover:scale-110">
            <CompanionCharacter size={36} mood="waving" />
          </span>
          <span>{open ? "Close" : "Guide"}</span>
        </button>
      </div>
    </div>
  );
}
