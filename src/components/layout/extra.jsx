import { useEffect, useState } from "react";
import { MagneticButton } from "../ui/motion3d";

const LINKS = [
  { id: "home", href: "#home", label: "HOME" },
  { id: "about", href: "#about", label: "ABOUT" },
  { id: "skills", href: "#skills", label: "SKILLS" },
  { id: "projects", href: "#projects", label: "PROJECTS" },
  { id: "experience", href: "#experience", label: "EXPERIENCE" },
  { id: "certifications", href: "#certifications", label: "CERTIFICATIONS" },
  { id: "contact", href: "#contact", label: "CONTACT" },
];

export function useHyderabadTime() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const update = () => {
      try {
        setTime(
          new Intl.DateTimeFormat("en-IN", {
            timeZone: "Asia/Kolkata",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          }).format(new Date())
        );
      } catch {
        setTime("");
      }
    };
    update();
    const id = setInterval(update, 30000);
    return () => clearInterval(id);
  }, []);

  return time;
}

export function downloadResume() {
  const a = document.createElement("a");
  a.href = "/Shaik_Abdul_Rahman_Resume.pdf";
  a.download = "Shaik_Abdul_Rahman_Resume.pdf";
  a.target = "_blank";
  a.rel = "noreferrer";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function Dock({ theme, onToggleTheme, onOpenGame }) {
  const [active, setActive] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const sections = LINKS.map((l) => document.getElementById(l.id)).filter(Boolean);
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0.01 }
    );
    sections.forEach((sec) => obs.observe(sec));

    return () => {
      window.removeEventListener("scroll", onScroll);
      obs.disconnect();
    };
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled || menuOpen
          ? "border-b border-white/[0.08] bg-black/85 py-3.5 backdrop-blur-xl sm:py-4"
          : "bg-transparent py-4 sm:py-6"
      }`}
    >
      <nav
        className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-12"
        aria-label="Primary"
      >
        <MagneticButton
          as="a"
          strength={0.2}
          href="#home"
          aria-label="Rahman, home"
          className="group/brand inline-flex items-center gap-1.5 text-xl font-bold tracking-tight text-white transition-all hover:tracking-normal sm:text-2xl"
        >
          <span className="relative inline-block transition-transform duration-300 group-hover/brand:-translate-y-0.5">
            Rahman
          </span>
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#ef4444]" />
          </span>
        </MagneticButton>

        <div className="hidden items-center gap-6 xl:flex">
          {LINKS.map((l) => {
            const isActive = active === l.id;
            return (
              <a
                key={l.href}
                href={l.href}
                className={`text-xs font-semibold tracking-[0.16em] transition-colors ${
                  isActive ? "text-[#ef4444]" : "text-zinc-400 hover:text-white"
                }`}
              >
                {l.label}
              </a>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={onOpenGame}
            title="Play 3D Portfolio Game Mode"
            className="group inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-cyan-400/35 bg-cyan-500/10 px-2.5 py-1.5 text-[10px] font-semibold tracking-[0.14em] text-cyan-200 uppercase backdrop-blur-md transition-all duration-300 hover:border-cyan-400 hover:bg-cyan-500 hover:text-black sm:px-3.5 sm:py-2 sm:text-[11px]"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-3.5 w-3.5" aria-hidden="true">
              <rect x="2" y="6" width="20" height="12" rx="5" />
              <path d="M6 12h4M8 10v4M15.5 11h.01M18 13h.01" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="hidden sm:inline">Game</span>
          </button>

          <button
            type="button"
            onClick={downloadResume}
            className="group relative inline-flex items-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] text-white uppercase shadow-[0_0_20px_rgba(225,45,57,0.12)] backdrop-blur-md transition-all duration-300 hover:border-red-500/60 hover:bg-[#e12d39] hover:shadow-[0_0_26px_rgba(225,45,57,0.45)] sm:px-4 sm:py-2 sm:text-[11px]"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-3.5 w-3.5 text-red-400 transition-transform duration-300 group-hover:translate-y-0.5 group-hover:text-white"
              aria-hidden="true"
            >
              <path d="M12 3v12m0 0-4-4m4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" strokeLinecap="round" />
            </svg>
            <span>Resume</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle dark or light mode"
            title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-white/[0.05] text-xs text-zinc-200 transition hover:border-white/35 sm:h-9 sm:w-9 sm:text-sm"
          >
            {theme === "dark" ? "☀" : "☾"}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-white/[0.05] text-xs text-zinc-200 transition hover:border-white/35 xl:hidden"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </nav>

      {/* Mobile / Tablet Navigation Drawer — clean vertical list */}
      {menuOpen && (
        <div className="border-t border-white/10 bg-black/95 px-4 pb-5 pt-3 backdrop-blur-2xl xl:hidden">
          <div className="mx-auto flex max-w-md flex-col divide-y divide-white/[0.06]">
            {LINKS.map((l) => {
              const isActive = active === l.id;
              return (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center justify-between px-3 py-3.5 text-xs font-semibold tracking-[0.18em] transition ${
                    isActive
                      ? "text-[#ef4444]"
                      : "text-zinc-300 hover:pl-4 hover:text-white"
                  }`}
                >
                  <span>{l.label}</span>
                  <span
                    className={`h-1.5 w-1.5 rounded-full transition-opacity ${
                      isActive ? "bg-[#ef4444] opacity-100" : "bg-zinc-600 opacity-40"
                    }`}
                  />
                </a>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}

export function fireConfetti(duration = 1200) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = document.createElement("canvas");
  canvas.style.cssText =
    "position:fixed;inset:0;pointer-events:none;z-index:100;width:100vw;height:100vh";
  document.body.appendChild(canvas);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);

  const colors = ["#ffffff", "#d4d4d8", "#ef4444", "#a5b4fc"];
  const parts = Array.from({ length: 85 }, () => ({
    x: window.innerWidth / 2 + (Math.random() - 0.5) * 200,
    y: window.innerHeight * 0.68,
    vx: (Math.random() - 0.5) * 11,
    vy: -(5 + Math.random() * 9),
    s: 2.5 + Math.random() * 4,
    c: colors[Math.floor(Math.random() * colors.length)],
    r: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.25,
  }));

  const t0 = performance.now();
  let raf = 0;
  const loop = (t) => {
    const el = t - t0;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (const p of parts) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.34;
      p.r += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6);
      ctx.restore();
    }
    if (el < duration) raf = requestAnimationFrame(loop);
    else canvas.remove();
  };
  raf = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(raf);
}

export function fireHeartCelebration(duration = 1900) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = document.createElement("canvas");
  canvas.style.cssText =
    "position:fixed;inset:0;pointer-events:none;z-index:100;width:100vw;height:100vh";
  document.body.appendChild(canvas);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);

  const colors = ["#ef4444", "#fb7185", "#f43f5e", "#fbbf24", "#ffffff"];
  const parts = Array.from({ length: 65 }, (_, idx) => ({
    x: window.innerWidth / 2 + (Math.random() - 0.5) * 260,
    y: window.innerHeight - 40,
    vx: (Math.random() - 0.5) * 9,
    vy: -(7 + Math.random() * 11),
    s: 7 + Math.random() * 9,
    c: colors[idx % colors.length],
    isHeart: idx % 2 === 0,
    r: (Math.random() - 0.5) * 0.6,
    vr: (Math.random() - 0.5) * 0.08,
  }));

  const drawHeart = (x, y, size, rot, color) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.beginPath();
    const s = size * 0.55;
    ctx.moveTo(0, s * 0.4);
    ctx.bezierCurveTo(-s, -s * 0.4, -s * 1.3, s * 0.7, 0, s * 1.4);
    ctx.bezierCurveTo(s * 1.3, s * 0.7, s, -s * 0.4, 0, s * 0.4);
    ctx.fill();
    ctx.restore();
  };

  const t0 = performance.now();
  let raf = 0;
  const loop = (t) => {
    const el = t - t0;
    const fade = Math.max(0, 1 - el / duration);
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.globalAlpha = fade;
    for (const p of parts) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.24;
      p.r += p.vr;
      if (p.isHeart) {
        drawHeart(p.x, p.y, p.s, p.r, p.c);
      } else {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.s * 0.3, -p.s * 0.3, p.s * 0.6, p.s * 0.35);
        ctx.restore();
      }
    }
    if (el < duration) raf = requestAnimationFrame(loop);
    else canvas.remove();
  };
  raf = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(raf);
}
