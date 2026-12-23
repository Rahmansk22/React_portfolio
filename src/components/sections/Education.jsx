import { BorderBeam, HyperText, MagicCard, ScrollReveal3D } from "../ui/motion3d";

const EDUCATION = [
  {
    degree: "B.Tech, Computer Science & Engineering (AI & ML)",
    school: "Malla Reddy College of Engineering and Technology",
    period: "Nov 2022 — Jun 2025",
  },
];

const CERTIFICATIONS = [
  "AWS Academy Cloud Foundations",
  "Microsoft Azure Fundamentals",
  "HackerRank Java",
  "HackerRank SQL",
];

const ACHIEVEMENTS = [
  "ECET state rank: 858",
  "POLYCET state rank: 237",
  "Solved 250+ LeetCode problems",
];

export default function Education() {
  return (
    <section
      id="certifications"
      className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-6 py-24 md:py-28 lg:px-12"
      aria-labelledby="education-title"
    >
      <ScrollReveal3D>
        <p className="eyebrow text-red-400">
          <HyperText text="04 · CERTIFICATIONS & EDUCATION" />
        </p>
        <h2 id="education-title" className="poster-display mt-3 text-4xl tracking-wide text-[#dcd8d0] md:text-6xl">
          CREDENTIALS <span className="poster-red-glow text-[#e12d39]">&amp; HONORS</span>
        </h2>
      </ScrollReveal3D>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <ScrollReveal3D delay={80}>
          <MagicCard maxTilt={3} className="h-full rounded-2xl p-6 sm:p-7">
            <h3 className="eyebrow">Certifications</h3>
            <ul className="mt-5 divide-y divide-white/[0.08]">
              {CERTIFICATIONS.map((cert) => (
                <li key={cert} className="flex items-center justify-between py-3.5 text-sm text-zinc-200">
                  <span>{cert}</span>
                  <span className="font-mono text-[10px] tracking-wider text-red-400 uppercase">
                    Verified
                  </span>
                </li>
              ))}
            </ul>
          </MagicCard>
        </ScrollReveal3D>

        <ScrollReveal3D delay={140}>
          <MagicCard maxTilt={3} className="h-full rounded-2xl p-6 sm:p-7">
            <h3 className="eyebrow">Achievements</h3>
            <ul className="mt-5 divide-y divide-white/[0.08]">
              {ACHIEVEMENTS.map((achievement) => (
                <li key={achievement} className="flex items-center justify-between py-3.5 text-sm text-zinc-200">
                  <span>{achievement}</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                </li>
              ))}
            </ul>
          </MagicCard>
        </ScrollReveal3D>
      </div>

      <div className="mt-8">
        {EDUCATION.map((item) => (
          <ScrollReveal3D key={item.school}>
            <BorderBeam>
              <div className="grid gap-3 p-6 sm:p-8 md:grid-cols-[12rem_1fr] md:items-baseline md:gap-8">
                <p className="font-mono text-xs text-red-400">{item.period}</p>
                <div>
                  <h3 className="text-lg font-bold tracking-tight text-white sm:text-xl">
                    {item.degree}
                  </h3>
                  <p className="mt-1 text-sm text-zinc-400">{item.school}</p>
                </div>
              </div>
            </BorderBeam>
          </ScrollReveal3D>
        ))}
      </div>
    </section>
  );
}
