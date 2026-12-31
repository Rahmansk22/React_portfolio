import HeroModel3D from "./HeroModel3D";
import { VelocityMarquee } from "../ui/motion3d";

const DEVICON = "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons";

const STACK_MARQUEE = [
  { label: "React.js", iconUrl: `${DEVICON}/react/react-original.svg` },
  { label: "Next.js", iconUrl: `${DEVICON}/nextjs/nextjs-original.svg`, invert: true },
  { label: "Spring Boot", iconUrl: `${DEVICON}/spring/spring-original.svg` },
  { label: "Java", iconUrl: `${DEVICON}/java/java-original.svg` },
  { label: "JavaScript", iconUrl: `${DEVICON}/javascript/javascript-original.svg` },
  { label: "TypeScript", iconUrl: `${DEVICON}/typescript/typescript-original.svg` },
  { label: "Python", iconUrl: `${DEVICON}/python/python-original.svg` },
  { label: "MySQL", iconUrl: `${DEVICON}/mysql/mysql-original.svg` },
  { label: "PostgreSQL", iconUrl: `${DEVICON}/postgresql/postgresql-original.svg` },
  { label: "Hibernate", iconUrl: `${DEVICON}/hibernate/hibernate-original.svg` },
  { label: "PyTorch", iconUrl: `${DEVICON}/pytorch/pytorch-original.svg` },
  { label: "Docker", iconUrl: `${DEVICON}/docker/docker-original.svg` },
  { label: "AWS", iconUrl: "/logos/aws.svg", invert: true },
  { label: "Tailwind CSS", iconUrl: `${DEVICON}/tailwindcss/tailwindcss-original.svg` },
  { label: "Git", iconUrl: `${DEVICON}/git/git-original.svg` },
];

export default function Hero() {
  return (
    <section
      id="home"
      className="relative z-10 flex min-h-[100svh] flex-col justify-between overflow-hidden pt-20"
    >
      {/* Architectural Square Grid */}
      <div className="poster-grid pointer-events-none absolute inset-0 z-0" aria-hidden="true" />

      {/* Name */}
      <div className="relative z-40 px-4 pt-2 text-center sm:pt-4">
        <h1 className="text-[10px] font-semibold tracking-[0.42em] text-zinc-200 uppercase sm:text-xs">
          SHAIK ABDUL RAHMAN
        </h1>
      </div>

      {/* Main Layered Poster Composition */}
      <div className="relative mx-auto flex w-full max-w-6xl flex-1 items-end justify-center px-4 pt-3 pb-0 sm:pt-4">
        {/* Background Display Typography (z-10, behind 3D model) */}
        <div
          className="poster-display pointer-events-none relative z-10 flex w-full select-none flex-col items-center justify-end pb-[125px] leading-[0.84] sm:pb-[135px] md:pb-[140px] lg:pb-[145px]"
          aria-hidden="true"
        >
          <div className="mb-10 text-[clamp(3.1rem,14vw,10.5rem)] tracking-[0.02em] text-[#dcd8d0] sm:mb-5 lg:mb-4">
            TURNING
          </div>

          <div className="flex w-full max-w-5xl items-center justify-between px-1 text-[clamp(2.9rem,13vw,10.5rem)] tracking-[0.02em] sm:px-2">
            <span className="poster-red-glow text-[#e12d39]">WILD</span>
            <span className="poster-red-glow text-[#e12d39]">IDEAS</span>
          </div>

          <div className="mt-3 flex w-full max-w-4xl items-start justify-start pl-2 text-[clamp(2.6rem,11vw,9.2rem)] tracking-[0.02em] text-[#dcd8d0] sm:mt-4 sm:pl-12">
            INTO
          </div>
        </div>

        {/* Centerpiece: Live Rotating 3D Model anchored flush to bottom baseline (z-20) */}
        <div className="pointer-events-auto absolute inset-x-0 bottom-0 top-0 z-20 flex items-end justify-center">
          <HeroModel3D />
        </div>

        {/* Foreground "CODE" Layered IN FRONT of the 3D Jacket — always bright ivory for crisp contrast */}
        <div
          className="poster-display poster-ai-text pointer-events-none absolute bottom-[4%] left-1/2 z-30 -translate-x-1/2 select-none text-[clamp(3.6rem,13.5vw,11.2rem)] leading-[0.85] tracking-[0.03em] text-[#f5f2eb] drop-shadow-[0_10px_28px_rgba(0,0,0,0.95)]"
          aria-hidden="true"
        >
          CODE
        </div>

        {/* Bottom-Left Social Icons Stack */}
        <div className="absolute bottom-6 left-4 z-30 flex flex-col gap-3 sm:left-8">
          <a
            href="https://www.linkedin.com/in/rahman-sk-3409973a1/"
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn"
            className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-white/[0.06] text-zinc-200 backdrop-blur-md transition hover:scale-105 hover:border-red-500/60 hover:bg-red-500/20 hover:text-white"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
            </svg>
          </a>
          <a
            href="https://github.com/Rahmansk22"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-white/[0.06] text-zinc-200 backdrop-blur-md transition hover:scale-105 hover:border-red-500/60 hover:bg-red-500/20 hover:text-white"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
              <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
            </svg>
          </a>
          <a
            href="mailto:rahmansk22066@gmail.com"
            aria-label="Email"
            className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-white/[0.06] text-zinc-200 backdrop-blur-md transition hover:scale-105 hover:border-red-500/60 hover:bg-red-500/20 hover:text-white"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-4 w-4" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3 7 9 6 9-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </div>

        {/* Animated Floating Arrow in Air (Bottom-Right Scroll Indicator) */}
        <a
          href="#about"
          aria-label="Scroll down"
          className="group absolute bottom-6 right-5 z-30 flex flex-col items-center gap-1.5 sm:right-8"
        >
          <span className="animate-bounce flex h-10 w-10 items-center justify-center rounded-full border border-red-500/40 bg-red-500/10 text-red-400 shadow-[0_0_20px_rgba(239,68,68,0.3)] backdrop-blur-md transition group-hover:border-red-400 group-hover:bg-red-500/25 group-hover:text-white">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
              <path d="M12 5v14M5 12l7 7 7-7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </a>
      </div>

      {/* Screen-reader accessible title */}
      <h1 className="sr-only">
        Shaik Abdul Rahman — Turning Wild Ideas Into Code.
      </h1>

      {/* Scroll-Velocity Kinetic Tech Marquee Base with Real Devicon Icons */}
      <div className="hero-marquee-bar relative z-30 border-t border-white/[0.08] bg-[#060608] py-3">
        <VelocityMarquee items={STACK_MARQUEE} />
      </div>
    </section>
  );
}
