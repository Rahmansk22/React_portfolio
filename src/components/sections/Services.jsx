import { HyperText, MagicCard, ScrollReveal3D } from "../ui/motion3d";

const SERVICES = [
  {
    index: "01",
    title: "Web Development",
    desc: "Responsive, high-performance web applications built with React.js, Next.js, and Tailwind CSS.",
    stack: "React · Next.js · Tailwind",
  },
  {
    index: "02",
    title: "Mobile App Development",
    desc: "Cross-platform mobile apps and responsive client applications with smooth native-feel UI and reliable API sync.",
    stack: "React Native · Mobile Apps",
  },
  {
    index: "03",
    title: "Full-Stack & API Integration",
    desc: "RESTful backend services, JWT authentication, payment gateway webhooks, and MySQL schema optimization.",
    stack: "Spring Boot · JPA · MySQL",
  },
  {
    index: "04",
    title: "AI & ML Engineering",
    desc: "Streaming LLM interfaces, RAG document chat, and PyTorch computer vision pipelines.",
    stack: "PyTorch · LLM APIs · Python",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "Consistently delivers responsive client websites and resolves full-stack issues on tight timelines with clean Git workflows.",
    author: "Engineering Team · SAB Digital Technologies",
    context: "Web & App Development",
  },
  {
    quote:
      "Built an end-to-end PyTorch CNN classification pipeline from ingestion to evaluation, achieving 90% accuracy across 10K+ images.",
    author: "Program Mentors · Intel Unnati",
    context: "Machine Learning Internship",
  },
];

export default function Services() {
  return (
    <section
      id="services"
      className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-6 py-24 md:py-28 lg:px-12"
    >
      <ScrollReveal3D>
        <p className="eyebrow text-red-400">
          <HyperText text="SERVICES & FEEDBACK" />
        </p>
        <h2 className="poster-display mt-3 text-4xl tracking-wide text-[#dcd8d0] md:text-6xl">
          HOW I <span className="poster-red-glow text-[#e12d39]">DELIVER</span>
        </h2>
      </ScrollReveal3D>

      {/* 4 Services Grid */}
      <div className="mt-12 grid gap-5 sm:grid-cols-2">
        {SERVICES.map((s, i) => (
          <ScrollReveal3D key={s.title} delay={i * 70}>
            <MagicCard maxTilt={3} className="h-full rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-red-400">{s.index}</span>
                <span className="font-mono text-[10px] tracking-wider text-zinc-500 uppercase">
                  {s.stack}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-bold text-white">{s.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400 sm:text-sm">{s.desc}</p>
            </MagicCard>
          </ScrollReveal3D>
        ))}
      </div>

      {/* Testimonials */}
      <div className="mt-16 border-t border-white/[0.08] pt-12">
        <p className="eyebrow mb-6">Testimonials &amp; Endorsements</p>
        <div className="grid gap-6 md:grid-cols-2">
          {TESTIMONIALS.map((t, i) => (
            <ScrollReveal3D key={t.author} delay={i * 80}>
              <MagicCard maxTilt={2.5} className="h-full rounded-2xl p-6 sm:p-7">
                <p className="text-sm leading-relaxed text-zinc-200 sm:text-base">
                  “{t.quote}”
                </p>
                <div className="mt-5 border-t border-white/10 pt-4">
                  <p className="text-xs font-semibold text-white">{t.author}</p>
                  <p className="mt-0.5 font-mono text-[10px] text-red-400 uppercase">{t.context}</p>
                </div>
              </MagicCard>
            </ScrollReveal3D>
          ))}
        </div>
      </div>
    </section>
  );
}
