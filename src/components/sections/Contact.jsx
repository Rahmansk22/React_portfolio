import { useState } from "react";
import { downloadResume, fireConfetti, fireHeartCelebration } from "../layout/extra";
import { BorderBeam, HyperText, MagneticButton, ScrollReveal3D, ShimmerButton, SpotlightBeam } from "../ui/motion3d";

const EMAIL = "rahmansk22066@gmail.com";
const FORMSPREE_ENDPOINT = "https://formspree.io/f/xeogvqqn";

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [liked, setLiked] = useState(false);

  const handleHeartClick = () => {
    setLiked(true);
    fireHeartCelebration();
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      fireConfetti();
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return;
    setLoading(true);
    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(e.target),
      });
      if (response.ok) {
        setSent(true);
        fireConfetti();
        setForm({ name: "", email: "", message: "" });
        setTimeout(() => setSent(false), 6500);
      } else {
        setError("Failed to send message. Please try again.");
      }
    } catch {
      setError("Failed to send message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col justify-between overflow-hidden px-6 pb-8 pt-24 md:pb-10 md:pt-28 lg:px-12"
      aria-labelledby="contact-title"
    >

      <ScrollReveal3D>
        <div className="relative z-10 border-t border-white/[0.08] pt-16">
          <p className="eyebrow text-red-400">
            <HyperText text="05 · GET IN TOUCH" />
          </p>
          <h2 id="contact-title" className="poster-display mt-4 text-5xl tracking-wide text-[#dcd8d0] sm:text-7xl">
            LET’S BUILD <span className="poster-red-glow text-[#e12d39]">TOGETHER</span>
          </h2>

          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:items-start">
            {/* Left: Editorial Intro, Resume & Social Media Icons */}
            <div>
              <p className="text-base leading-relaxed text-zinc-400 sm:text-lg">
                Available for full-stack engineering roles, backend API architecture, and AI-powered
                product development.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <ShimmerButton as="a" href={`mailto:${EMAIL}`}>
                  Email Me
                </ShimmerButton>

                <MagneticButton
                  type="button"
                  strength={0.2}
                  onClick={downloadResume}
                  className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-5 py-3 text-xs font-semibold tracking-[0.14em] text-white uppercase shadow-[0_0_22px_rgba(225,45,57,0.14)] backdrop-blur-md transition-all duration-300 hover:border-red-500/60 hover:bg-[#e12d39] hover:shadow-[0_0_28px_rgba(225,45,57,0.45)]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="h-4 w-4 text-red-400 transition-transform duration-300 group-hover:translate-y-0.5 group-hover:text-white"
                    aria-hidden="true"
                  >
                    <path d="M12 3v12m0 0-4-4m4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" strokeLinecap="round" />
                  </svg>
                  <span>Download Resume</span>
                </MagneticButton>
              </div>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={copyEmail}
                  className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-300 transition hover:border-red-500/45 hover:text-white"
                >
                  {copied ? "✓ Email copied to clipboard" : EMAIL}
                </button>
              </div>

              {/* Clean Social Media Icon Buttons (No Phone Numbers) */}
              <div className="mt-8 flex items-center gap-3.5">
                <a
                  href="https://github.com/Rahmansk22"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub"
                  className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/[0.04] text-zinc-200 transition hover:-translate-y-0.5 hover:border-red-500/50 hover:bg-red-500/15 hover:text-white"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                    />
                  </svg>
                </a>

                <a
                  href="https://www.linkedin.com/in/rahman-sk-3409973a1/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/[0.04] text-zinc-200 transition hover:-translate-y-0.5 hover:border-red-500/50 hover:bg-red-500/15 hover:text-white"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
                  </svg>
                </a>

                <a
                  href={`mailto:${EMAIL}`}
                  aria-label="Email"
                  className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/[0.04] text-zinc-200 transition hover:-translate-y-0.5 hover:border-red-500/50 hover:bg-red-500/15 hover:text-white"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m3 7 9 6 9-6" />
                  </svg>
                </a>
              </div>
            </div>

            {/* Right: Sleek BorderBeam Contact Form matching the site aesthetic */}
            <BorderBeam>
              <div className="p-6 sm:p-8">
                {sent ? (
                  <div role="status" aria-live="polite" className="flex min-h-[290px] flex-col items-center justify-center py-4 text-center">
                    <div className="relative flex h-44 w-44 items-center justify-center">
                      {/* Soft outer mint/emerald aura + pulsing ring */}
                      <span
                        className="animate-success-ring pointer-events-none absolute inset-4 rounded-full border-2 border-emerald-400/50 bg-emerald-400/10"
                        aria-hidden="true"
                      />
                      <span
                        className="pointer-events-none absolute inset-3 rounded-full border border-emerald-400/25 bg-emerald-500/[0.08]"
                        aria-hidden="true"
                      />

                      {/* Bursting colorful confetti shapes & ribbons around the checkmark */}
                      <svg
                        viewBox="0 0 180 180"
                        className="animate-confetti-piece pointer-events-none absolute inset-0 h-full w-full"
                        style={{ "--cx": "0px", "--cy": "0px", "--cr": "0deg" }}
                        aria-hidden="true"
                      >
                        <rect x="26" y="34" width="8" height="8" rx="1.5" fill="#ef4444" transform="rotate(-18 30 38)" />
                        <rect x="140" y="36" width="7" height="7" rx="1.5" fill="#3b82f6" transform="rotate(24 143 39)" />
                        <circle cx="52" cy="22" r="4" fill="#f59e0b" />
                        <circle cx="122" cy="22" r="4.5" fill="#ef4444" />
                        <circle cx="24" cy="108" r="4" fill="#3b82f6" />
                        <circle cx="154" cy="110" r="4.5" fill="#22c55e" />
                        <polygon points="44,142 52,138 50,148" fill="#f59e0b" />
                        <polygon points="134,142 142,146 132,150" fill="#ef4444" />
                        <rect x="128" y="132" width="7" height="7" rx="1.5" fill="#22c55e" transform="rotate(15 131 135)" />
                        <path d="M24 62 Q14 82 28 102" fill="none" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
                        <path d="M142 96 Q156 106 130 112" fill="none" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
                        <path d="M58 154 Q76 164 88 150" fill="none" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
                        <path d="M92 28 Q106 16 104 34" fill="none" stroke="#22c55e" strokeWidth="2.8" strokeLinecap="round" />
                      </svg>

                      {/* Solid green circle with animated white checkmark */}
                      <div className="animate-success-pop relative z-10 flex h-24 w-24 items-center justify-center rounded-full bg-emerald-500 shadow-[0_14px_34px_rgba(16,185,129,0.45)]">
                        <svg viewBox="0 0 36 36" fill="none" className="h-12 w-12" aria-hidden="true">
                          <path
                            d="M9 18.5 15.2 24.5 27.5 12"
                            stroke="#ffffff"
                            strokeWidth="4.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="animate-check-draw"
                          />
                        </svg>
                      </div>
                    </div>

                    <h3 className="mt-3 text-xl font-bold text-white">Message Sent!</h3>
                    <p className="mt-1.5 max-w-xs text-sm text-zinc-400">
                      Thanks for reaching out — your email is on its way and I&apos;ll reply soon.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSent(false)}
                      className="mt-5 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-medium text-zinc-200 transition hover:border-emerald-400/50 hover:text-white"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <>
                    <p className="eyebrow text-red-400">Direct Inquiry</p>
                    <form
                      onSubmit={handleSubmit}
                      action={FORMSPREE_ENDPOINT}
                      method="POST"
                      className="mt-5 space-y-5"
                    >
                      <div>
                        <label htmlFor="contact-name" className="sr-only">Your name</label>
                        <input
                          id="contact-name"
                          type="text"
                          name="name"
                          placeholder="Your Name"
                          autoComplete="name"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          required
                          className="w-full border-b border-white/15 bg-transparent pb-3 text-sm text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="contact-email" className="sr-only">Your email</label>
                        <input
                          id="contact-email"
                          type="email"
                          name="email"
                          placeholder="Your Email"
                          autoComplete="email"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          required
                          className="w-full border-b border-white/15 bg-transparent pb-3 text-sm text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="contact-message" className="sr-only">Project idea or opportunity</label>
                        <textarea
                          id="contact-message"
                          name="message"
                          placeholder="Project idea or opportunity..."
                          rows={3}
                          value={form.message}
                          onChange={(e) => setForm({ ...form, message: e.target.value })}
                          required
                          className="w-full resize-none border-b border-white/15 bg-transparent pb-3 text-sm text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
                        />
                      </div>
                      <ShimmerButton type="submit" disabled={loading} className="w-full">
                        {loading ? (
                          "Sending..."
                        ) : (
                          <span className="inline-flex items-center justify-center gap-2">
                            <span>Send Message</span>
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              className="h-4 w-4"
                              aria-hidden="true"
                            >
                              <path
                                d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </span>
                        )}
                      </ShimmerButton>
                      {error && <p role="alert" className="text-center text-xs text-red-400">{error}</p>}
                    </form>
                  </>
                )}
              </div>
            </BorderBeam>
          </div>
        </div>
      </ScrollReveal3D>

      {/* Thin Centered Copyright Footer with Inline Heart Icon */}
      <footer className="relative z-10 mt-14 flex flex-wrap items-center justify-center gap-2.5 border-t border-white/[0.08] py-5 text-center text-xs text-zinc-500">
        <p>© {new Date().getFullYear()} Shaik Abdul Rahman. All rights reserved.</p>

        <button
          type="button"
          onClick={handleHeartClick}
          aria-label="Like this portfolio"
          className={`inline-flex items-center gap-1.5 transition-all ${
            liked
              ? "text-red-500"
              : "text-zinc-400 hover:scale-110 hover:text-red-500"
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            fill={liked ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
            className={`h-4 w-4 ${liked ? "animate-bounce text-red-500" : ""}`}
            aria-hidden="true"
          >
            <path
              d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {liked && <span className="text-red-400">Thanks for liking it! ❤️ Made my day!</span>}
        </button>
      </footer>
    </section>
  );
}
