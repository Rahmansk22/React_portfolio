import { useEffect, useState } from "react";
import Lanyard from "../layout/Lanyard";
import { BorderBeam, HyperText, NumberTicker, ScrollReveal3D, ScrollTextReveal } from "../ui/motion3d";

const DEVICON = "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons";

const SKILL_ICONS = {
  JavaScript: `${DEVICON}/javascript/javascript-original.svg`,
  TypeScript: `${DEVICON}/typescript/typescript-original.svg`,
  Java: `${DEVICON}/java/java-original.svg`,
  Python: `${DEVICON}/python/python-original.svg`,
  SQL: `${DEVICON}/postgresql/postgresql-original.svg`,
  "React.js": `${DEVICON}/react/react-original.svg`,
  "Next.js": `${DEVICON}/nextjs/nextjs-original.svg`,
  "React Native": `${DEVICON}/react/react-original.svg`,
  "Mobile Apps": `${DEVICON}/android/android-original.svg`,
  "Tailwind CSS": `${DEVICON}/tailwindcss/tailwindcss-original.svg`,
  HTML5: `${DEVICON}/html5/html5-original.svg`,
  CSS3: `${DEVICON}/css3/css3-original.svg`,
  "Spring Boot": `${DEVICON}/spring/spring-original.svg`,
  JPA: `${DEVICON}/hibernate/hibernate-original.svg`,
  Hibernate: `${DEVICON}/hibernate/hibernate-original.svg`,
  Postman: `${DEVICON}/postman/postman-original.svg`,
  MySQL: `${DEVICON}/mysql/mysql-original.svg`,
  Git: `${DEVICON}/git/git-original.svg`,
  GitHub: `${DEVICON}/github/github-original.svg`,
  Docker: `${DEVICON}/docker/docker-original.svg`,
  AWS: "/logos/aws.svg",
  Vercel: `${DEVICON}/vercel/vercel-original.svg`,
};

const CUSTOM_SKILL_SVGS = {
  "Responsive design": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5 text-sky-400">
      <rect x="2" y="4" width="14" height="11" rx="2" />
      <rect x="15" y="9" width="7" height="11" rx="1.5" fill="#09090d" />
      <path d="M6 19h5" strokeLinecap="round" />
    </svg>
  ),
  "REST APIs": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5 text-emerald-400">
      <path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  JSON: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5 text-amber-400">
      <path d="M8 4C6 4 5 5 5 7v3c0 1.2-.8 2-2 2 1.2 0 2 .8 2 2v3c0 2 1 3 3 3M16 4c2 0 3 1 3 3v3c0 1.2.8 2 2 2-1.2 0-2 .8-2 2v3c0 2-1 3-3 3" strokeLinecap="round" />
    </svg>
  ),
  JWT: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5 text-rose-400">
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  ),
  "Third-party integrations": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5 text-violet-400">
      <path d="M9 7v4a3 3 0 0 0 6 0V7M12 14v6M9 3v4M15 3v4" strokeLinecap="round" />
    </svg>
  ),
  "Schema design": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5 text-cyan-400">
      <rect x="3" y="4" width="7" height="6" rx="1.5" />
      <rect x="14" y="14" width="7" height="6" rx="1.5" />
      <path d="M10 7h4v10" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  "Complex joins": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5 text-indigo-400">
      <circle cx="9.5" cy="12" r="5" />
      <circle cx="14.5" cy="12" r="5" />
    </svg>
  ),
  Indexing: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5 text-teal-400">
      <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" strokeLinecap="round" />
    </svg>
  ),
  "Query optimization": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5 text-yellow-400">
      <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" strokeLinejoin="round" />
    </svg>
  ),
  Render: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5 text-emerald-300">
      <rect x="3" y="4" width="18" height="6" rx="2" />
      <rect x="3" y="14" width="18" height="6" rx="2" />
      <circle cx="7" cy="7" r="1" fill="currentColor" />
      <circle cx="7" cy="17" r="1" fill="currentColor" />
    </svg>
  ),
};

const DEFAULT_SKILL_SVG = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5 text-zinc-300">
    <path d="m12 3 2.5 5.5L20 11l-5.5 2.5L12 19l-2.5-5.5L4 11l5.5-2.5L12 3Z" strokeLinejoin="round" />
  </svg>
);

const SKILL_GROUPS = [
  {
    label: "Languages",
    skills: ["JavaScript", "TypeScript", "Java", "Python", "SQL"],
  },
  {
    label: "Frontend & Mobile",
    skills: ["React.js", "Next.js", "React Native", "Mobile Apps", "Tailwind CSS", "HTML5", "CSS3", "Responsive design"],
  },
  {
    label: "Backend & APIs",
    skills: ["REST APIs", "JSON", "JWT", "Spring Boot", "JPA", "Hibernate", "Third-party integrations", "Postman"],
  },
  {
    label: "Database",
    skills: ["MySQL", "Schema design", "Complex joins", "Indexing", "Query optimization"],
  },
  {
    label: "Tools & cloud",
    skills: ["Git", "GitHub", "Docker", "AWS", "Vercel", "Render"],
  },
];

const ORBIT_RINGS = [
  {
    category: "Languages",
    radius: 78,
    duration: "20s",
    reverse: false,
    items: [
      { name: "JavaScript", icon: SKILL_ICONS.JavaScript },
      { name: "TypeScript", icon: SKILL_ICONS.TypeScript },
      { name: "Java", icon: SKILL_ICONS.Java },
      { name: "Python", icon: SKILL_ICONS.Python },
      { name: "SQL", icon: SKILL_ICONS.SQL },
    ],
  },
  {
    category: "Frontend & Mobile",
    radius: 136,
    duration: "30s",
    reverse: true,
    items: [
      { name: "React.js", icon: SKILL_ICONS["React.js"] },
      { name: "Next.js", icon: SKILL_ICONS["Next.js"], invertDark: true },
      { name: "Tailwind CSS", icon: SKILL_ICONS["Tailwind CSS"] },
      { name: "HTML5", icon: SKILL_ICONS.HTML5 },
      { name: "CSS3", icon: SKILL_ICONS.CSS3 },
      { name: "Mobile Apps", icon: SKILL_ICONS["Mobile Apps"] },
    ],
  },
  {
    category: "Backend, DB & Cloud",
    radius: 196,
    duration: "42s",
    reverse: false,
    items: [
      { name: "Spring Boot", icon: SKILL_ICONS["Spring Boot"] },
      { name: "MySQL", icon: SKILL_ICONS.MySQL },
      { name: "Hibernate", icon: SKILL_ICONS.Hibernate },
      { name: "Postman", icon: SKILL_ICONS.Postman },
      { name: "Docker", icon: SKILL_ICONS.Docker },
      { name: "AWS", icon: SKILL_ICONS.AWS, invertDark: true },
      { name: "Git", icon: SKILL_ICONS.Git },
    ],
  },
];

function SkillsOrbit({ activeCategory }) {
  const [hoveredSkill, setHoveredSkill] = useState("");

  return (
    <div className="relative flex h-[320px] w-full items-center justify-center overflow-hidden sm:h-[400px] md:h-[430px]">
      <div className="relative flex h-[430px] w-[430px] shrink-0 scale-[0.72] items-center justify-center sm:scale-90 md:scale-100">
      {/* Center Glowing Planet Core */}
      <div className="relative z-20 flex h-20 w-20 flex-col items-center justify-center rounded-full border border-red-500/50 bg-[#0d0d12] text-center shadow-[0_0_40px_rgba(225,45,57,0.35)]">
        <span className="font-mono text-[10px] font-bold tracking-widest text-red-400">
          {hoveredSkill ? "SKILL" : "STACK"}
        </span>
        <span className="mt-0.5 max-w-[68px] truncate px-1 text-[10px] font-semibold text-white">
          {hoveredSkill || "SAR"}
        </span>
      </div>

      {/* Concentric Orbital Rings */}
      {ORBIT_RINGS.map((ring) => {
        const size = ring.radius * 2;
        const isDimmed =
          activeCategory !== "All" &&
          !ring.category.toLowerCase().includes(activeCategory.split(" ")[0].toLowerCase()) &&
          !(activeCategory === "Database" && ring.category.includes("DB")) &&
          !(activeCategory === "Tools & cloud" && ring.category.includes("Cloud"));

        return (
          <div
            key={ring.category}
            style={{
              width: `${size}px`,
              height: `${size}px`,
              "--dur": ring.duration,
            }}
            className={`pointer-events-none absolute rounded-full border transition-opacity duration-300 ${
              isDimmed ? "border-white/[0.04] opacity-25" : "border-white/[0.12] opacity-100"
            } ${ring.reverse ? "orbit-ring-ccw" : "orbit-ring-cw"}`}
          >
            {ring.items.map((item, idx) => {
              const angle = (idx / ring.items.length) * Math.PI * 2;
              const x = ring.radius + Math.cos(angle) * ring.radius;
              const y = ring.radius + Math.sin(angle) * ring.radius;

              return (
                <div
                  key={item.name}
                  style={{ left: `${x}px`, top: `${y}px` }}
                  className="pointer-events-auto absolute -ml-4 -mt-4"
                  onMouseEnter={() => setHoveredSkill(item.name)}
                  onMouseLeave={() => setHoveredSkill("")}
                >
                  <div
                    title={item.name}
                    className={`grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-[#0e0e13] p-1.5 shadow-lg transition-transform hover:scale-125 hover:border-red-500 ${
                      ring.reverse ? "orbit-icon-ccw" : "orbit-icon-cw"
                    }`}
                  >
                    <img
                      src={item.icon}
                      alt={item.name}
                      className={`h-full w-full object-contain ${
                        item.invertDark ? "dark:invert" : ""
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}
      </div>
    </div>
  );
}

const STATS = [
  { value: 25, suffix: "+", label: "Public GitHub repositories" },
  { value: 10, suffix: "K+", label: "Images trained in ML pipeline" },
  { value: 250, suffix: "+", label: "LeetCode problems solved" },
];

/**
 * Generates crisp 1024px PNG data-URI textures for the React Bits 3D Lanyard
 * using the user's exact /portrait.jpg photo.
 */
function useLanyardTextures() {
  const [textures, setTextures] = useState({ front: "", back: "", strap: "" });

  useEffect(() => {
    // 1. Back card texture
    const bc = document.createElement("canvas");
    bc.width = 1024;
    bc.height = 1440;
    const bctx = bc.getContext("2d");
    const bGrad = bctx.createLinearGradient(0, 0, 1024, 1440);
    bGrad.addColorStop(0, "#09090d");
    bGrad.addColorStop(1, "#180b10");
    bctx.fillStyle = bGrad;
    bctx.fillRect(0, 0, 1024, 1440);

    bctx.strokeStyle = "rgba(225,45,57,0.5)";
    bctx.lineWidth = 6;
    bctx.strokeRect(48, 48, 928, 1344);

    bctx.fillStyle = "#f5f5f7";
    bctx.font = "800 130px Inter, sans-serif";
    bctx.textAlign = "center";
    bctx.fillText("Rahman.", 512, 660);

    bctx.fillStyle = "#ef4444";
    bctx.font = "600 34px monospace";
    bctx.fillText("BUILDING COOL STUFF WITH AI", 512, 745);

    bctx.fillStyle = "#a1a1aa";
    bctx.font = "500 28px monospace";
    bctx.fillText("REACT · SPRING BOOT · MYSQL", 512, 1260);
    const backUrl = bc.toDataURL("image/png");

    // 2. Strap band texture (red lines with bold repeating "Rahman." brand)
    const sc = document.createElement("canvas");
    sc.width = 256;
    sc.height = 1024;
    const sctx = sc.getContext("2d");
    sctx.fillStyle = "#0b0b0f";
    sctx.fillRect(0, 0, 256, 1024);
    sctx.fillStyle = "#e12d39";
    sctx.fillRect(0, 0, 16, 1024);
    sctx.fillRect(240, 0, 16, 1024);
    [180, 512, 844].forEach((yPos) => {
      sctx.save();
      sctx.translate(128, yPos);
      sctx.rotate(-Math.PI / 2);
      sctx.fillStyle = "#ffffff";
      sctx.font = "800 52px Inter, sans-serif";
      sctx.textAlign = "center";
      sctx.fillText("Rahman", -12, 16);
      sctx.fillStyle = "#ef4444";
      sctx.beginPath();
      sctx.arc(106, 8, 9, 0, Math.PI * 2);
      sctx.fill();
      sctx.restore();
    });
    const strapUrl = sc.toDataURL("image/png");

    // 3. Front card texture with /portrait.jpg
    const fc = document.createElement("canvas");
    fc.width = 1024;
    fc.height = 1440;
    const fctx = fc.getContext("2d");

    const drawFront = (img) => {
      const fGrad = fctx.createLinearGradient(0, 0, 1024, 1440);
      fGrad.addColorStop(0, "#0b0b10");
      fGrad.addColorStop(1, "#1a0c12");
      fctx.fillStyle = fGrad;
      fctx.fillRect(0, 0, 1024, 1440);

      // Top crimson accent bar
      fctx.fillStyle = "#e12d39";
      fctx.fillRect(0, 0, 1024, 24);

      if (img) {
        const targetW = 760;
        const targetH = 820;
        const scale = Math.max(targetW / img.width, targetH / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        fctx.save();
        fctx.beginPath();
        fctx.roundRect(132, 160, targetW, targetH, 40);
        fctx.clip();
        fctx.drawImage(img, 132 + (targetW - dw) / 2, 160 + (targetH - dh) / 2, dw, dh);
        fctx.restore();
      }

      fctx.fillStyle = "#ffffff";
      fctx.font = "800 84px Inter, sans-serif";
      fctx.textAlign = "center";
      fctx.fillText("Rahman.", 512, 1110);

      fctx.fillStyle = "#ef4444";
      fctx.font = "600 32px monospace";
      fctx.fillText("FULL-STACK, MOBILE & AI", 512, 1175);

      fctx.fillStyle = "#a1a1aa";
      fctx.font = "500 26px monospace";
      fctx.fillText("HYDERABAD, INDIA  ·  RAHMAN", 512, 1310);

      setTextures({ front: fc.toDataURL("image/png"), back: backUrl, strap: strapUrl });
    };

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => drawFront(img);
    img.onerror = () => drawFront(null);
    img.src = "/lanyard-photo.jpg";
  }, []);

  return textures;
}

export default function About({ customSkills = [] }) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const lanyard = useLanyardTextures();

  const allGroups =
    customSkills.length > 0
      ? [...SKILL_GROUPS, { label: "Custom", skills: customSkills }]
      : SKILL_GROUPS;

  const visibleGroups =
    selectedCategory === "All"
      ? allGroups
      : allGroups.filter((g) => g.label === selectedCategory);

  return (
    <section
      id="about"
      className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-6 py-24 md:py-28 lg:px-12"
      aria-labelledby="about-title"
    >
      <ScrollReveal3D>
        <p className="eyebrow text-red-400">
          <HyperText text="01 · ABOUT ME" />
        </p>
        <h2 id="about-title" className="poster-display mt-3 text-4xl tracking-wide text-[#dcd8d0] md:text-6xl">
          ENGINEERED ACROSS <span className="poster-red-glow text-[#e12d39]">THE STACK</span>
        </h2>
      </ScrollReveal3D>

      {/* Bio + Interactive 3D Physics Lanyard Badge */}
      <div className="mt-10 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <ScrollReveal3D delay={80}>
          <ScrollTextReveal
            className="text-xl leading-relaxed text-zinc-100 sm:text-2xl"
            text="Hi, I’m Shaik Abdul Rahman — a Full-Stack, Mobile & AI Developer from Hyderabad with a B.Tech in Computer Science & Engineering (AI & ML). I turn wild ideas into production web and mobile apps, REST APIs, and intelligent AI systems."
          />
          <p className="mt-6 leading-relaxed text-zinc-400">
            I specialize in React, Next.js, Spring Boot, MySQL, and PyTorch — building everything
            from payment-integrated e-commerce platforms and real-time chat systems to streaming
            LLM apps and computer vision pipelines.
          </p>

          <div className="mt-8">
            <BorderBeam>
              <div className="divide-y divide-white/[0.08] p-5">
                {STATS.map((stat) => (
                  <div key={stat.label} className="flex items-baseline justify-between gap-4 py-3 first:pt-1 last:pb-1">
                    <span className="text-xs text-zinc-400 sm:text-sm">{stat.label}</span>
                    <span className="font-mono text-2xl font-bold tracking-tight text-white md:text-3xl">
                      <NumberTicker value={stat.value} suffix={stat.suffix} />
                    </span>
                  </div>
                ))}
              </div>
            </BorderBeam>
          </div>
        </ScrollReveal3D>

        {/* React Bits 3D Physics Lanyard (hangs from top of section, borderless) */}
        <div className="relative h-[400px] w-full sm:h-[500px] lg:-mt-16 lg:h-[560px]">
          {lanyard.front && (
            <Lanyard
              frontImage={lanyard.front}
              backImage={lanyard.back}
              strapImage={lanyard.strap}
              finish="matte"
            />
          )}
        </div>
      </div>

      {/* Technical Skills Matrix (#skills) */}
      <ScrollReveal3D delay={180} className="mt-16">
        <div id="skills" className="flex flex-col justify-between gap-4 border-t border-white/[0.08] pt-12 md:flex-row md:items-center">
          <h3 className="eyebrow">Technical Skills &amp; Specialties</h3>
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Skill categories">
            {["All", ...allGroups.map((g) => g.label)].map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                  selectedCategory === cat
                    ? "bg-[#e12d39] text-white shadow-[0_0_16px_rgba(225,45,57,0.45)]"
                    : "text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-100"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {visibleGroups.map((group) => (
              <div
                key={group.label}
                className="grid gap-3 py-5 sm:grid-cols-[10rem_1fr] sm:items-center"
              >
                <div className="flex items-center gap-2.5">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                    {group.label}
                  </h4>
                  <span className="font-mono text-[11px] text-red-400">{group.skills.length}</span>
                </div>
                <ul className="flex flex-wrap gap-2">
                  {group.skills.map((skill) => {
                    const iconSrc = SKILL_ICONS[skill];
                    const invertDark =
                      skill === "Next.js" || skill === "GitHub" || skill === "Vercel" || skill === "AWS";
                    return (
                      <li
                        key={skill}
                        className="inline-flex items-center gap-2 rounded-full border border-white/[0.09] bg-white/[0.03] px-3 py-1 text-xs font-medium text-zinc-200 transition-colors hover:border-red-500/45 hover:text-white"
                      >
                        {iconSrc ? (
                          <img
                            src={iconSrc}
                            alt=""
                            className={`animate-skill-spin h-3.5 w-3.5 shrink-0 object-contain ${
                              invertDark ? "dark:invert" : ""
                            }`}
                          />
                        ) : (
                          <span className="animate-skill-spin inline-flex shrink-0 items-center justify-center">
                            {CUSTOM_SKILL_SVGS[skill] || DEFAULT_SKILL_SVG}
                          </span>
                        )}
                        <span>{skill}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>

          {/* Right Side: Creative Planet & Orbital Rings of Categorized Skills */}
          <SkillsOrbit activeCategory={selectedCategory} />
        </div>
      </ScrollReveal3D>
    </section>
  );
}
