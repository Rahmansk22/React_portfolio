import { useEffect, useRef, useState } from "react";
import { HyperText, MagicCard, ScrollReveal3D } from "../ui/motion3d";

const JOBS = [
  {
    role: "Web & App Developer",
    company: "SAB Digital Technologies",
    period: "Present",
    tag: "Active Role",
    points: [
      "Design, develop, and maintain responsive websites and applications for business clients.",
      "Troubleshoot frontend and backend issues and deliver features to client timelines.",
      "Collaborate with the team using Git to launch and update client projects.",
    ],
  },
  {
    role: "Machine Learning Intern",
    company: "Intel Unnati",
    period: "Apr 2024 — Jun 2024",
    tag: "Computer Vision",
    points: [
      "Built a CNN image-classification model using PyTorch, OpenCV, and NumPy, achieving 90% accuracy on 10K+ images.",
      "Built an end-to-end pipeline for data ingestion, model training, and evaluation.",
    ],
  },
];

export default function Experience() {
  const listRef = useRef(null);
  const [lineProgress, setLineProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = listRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const total = rect.height + vh * 0.35;
      const passed = vh * 0.65 - rect.top;
      setLineProgress(Math.min(1, Math.max(0, passed / total)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section
      id="experience"
      className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-6 py-24 md:py-28 lg:px-12"
    >
      <ScrollReveal3D>
        <p className="eyebrow text-red-400">
          <HyperText text="03 · CAREER" />
        </p>
        <h2 className="poster-display mt-3 text-4xl tracking-wide text-[#dcd8d0] md:text-6xl">
          EXPERIENCE <span className="poster-red-glow text-[#e12d39]">TIMELINE</span>
        </h2>
      </ScrollReveal3D>

      {/* Aceternity UI Scroll-Driven Timeline + MagicCard Spotlight */}
      <div ref={listRef} className="relative mt-14 pl-8 sm:pl-12">
        <div
          className="absolute bottom-2 left-2.5 top-2 w-[2px] bg-white/[0.08] sm:left-4"
          aria-hidden="true"
        />
        <div
          className="absolute left-2.5 top-2 w-[2px] bg-gradient-to-b from-white via-red-400 to-red-600 shadow-[0_0_16px_rgba(239,68,68,0.85)] transition-[height] duration-75 ease-out sm:left-4"
          style={{ height: `${lineProgress * 100}%` }}
          aria-hidden="true"
        />

        <div className="space-y-6">
          {JOBS.map((j, i) => (
            <ScrollReveal3D key={j.company} delay={i * 100}>
              <div className="relative">
                <span
                  className="absolute -left-[29px] top-8 grid h-4 w-4 place-items-center rounded-full border border-red-500/70 bg-[#060608] shadow-[0_0_14px_rgba(239,68,68,0.7)] sm:-left-[39px]"
                  aria-hidden="true"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                </span>

                <MagicCard maxTilt={3} className="rounded-2xl p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="font-mono text-xs text-red-400">{j.period}</p>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-zinc-300">
                      {j.tag}
                    </span>
                  </div>

                  <h3 className="mt-3 text-xl font-bold tracking-tight text-white sm:text-2xl">
                    {j.role} <span className="text-zinc-400">at {j.company}</span>
                  </h3>

                  <ul className="mt-4 space-y-2.5">
                    {j.points.map((p) => (
                      <li key={p} className="flex items-start gap-2.5 text-sm leading-relaxed text-zinc-300">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500/80" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </MagicCard>
              </div>
            </ScrollReveal3D>
          ))}
        </div>
      </div>
    </section>
  );
}
