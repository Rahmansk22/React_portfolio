import { useEffect, useRef, useState } from "react";

/* ============ Magic UI–style primitives (zero-dep) ============ */

/* HyperText — letters scramble before resolving to the final text */
export function HyperText({ text, className = "" }) {
  const [display, setDisplay] = useState(text.replace(/./g, " "));
  useEffect(() => {
    const glyphs = "!<>-_\\/[]{}—=+*^?#";
    let frame = 0;
    const perChar = 3, startDelay = 10;
    const id = setInterval(() => {
      frame++;
      const solved = Math.max(0, Math.floor((frame - startDelay) / perChar));
      setDisplay(
        text
          .split("")
          .map((c, i) =>
            i < solved || c === " " ? c : glyphs[Math.floor(Math.random() * glyphs.length)]
          )
          .join("")
      );
      if (solved >= text.length) clearInterval(id);
    }, 30);
    return () => clearInterval(id);
  }, [text]);
  return <span className={className}>{display}</span>;
}

/* TypingAnimation — types characters out one at a time */
export function TypingAnimation({ text, speed = 60, startDelay = 0, className = "" }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (i >= text.length) return;
    const t = setTimeout(() => setI(i + 1), i === 0 ? startDelay : speed);
    return () => clearTimeout(t);
  }, [i, text, speed, startDelay]);
  return (
    <span className={className}>
      {text.slice(0, i)}
      <span className="animate-blink text-violet-400">▍</span>
    </span>
  );
}

/* WordRotate — rotates words vertically */
export function WordRotate({ words, className = "" }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % words.length), 2600);
    return () => clearInterval(id);
  }, [words.length]);
  return (
    <span className={`inline-block overflow-hidden align-bottom ${className}`}>
      <span key={i} className="inline-block animate-word-in">
        {words[i]}
      </span>
    </span>
  );
}

/* NumberTicker — counts up when it scrolls into view */
export function NumberTicker({ value, suffix = "", className = "" }) {
  const ref = useRef(null);
  const [started, setStarted] = useState(false);
  const [n, setN] = useState(0);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => e.isIntersecting && setStarted(true), {
      threshold: 0.4,
    });
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  useEffect(() => {
    if (!started) return;
    const t0 = performance.now(), dur = 1600;
    let raf;
    const tick = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [started, value]);
  return (
    <span ref={ref} className={className}>
      {n}
      {suffix}
    </span>
  );
}

/* MagicCard — spotlight follows your cursor */
export function MagicCard({ children, className = "" }) {
  const ref = useRef(null);
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--x", `${e.clientX - r.left}px`);
    ref.current.style.setProperty("--y", `${e.clientY - r.top}px`);
  };
  return (
    <div ref={ref} onMouseMove={onMove} className={`magic-card ${className}`}>
      {children}
    </div>
  );
}

/* NeonGradientCard — animated conic neon border */
export function NeonGradientCard({ children, className = "" }) {
  return (
    <div className={`neon-card ${className}`}>
      <div className="neon-inner">{children}</div>
    </div>
  );
}

/* BorderBeam — a beam of light travels along the border */
export function BorderBeam({ children, className = "" }) {
  return (
    <div className={`beam-wrap ${className}`}>
      <div className="beam" />
      <div className="beam-inner">{children}</div>
    </div>
  );
}

/* ShimmerButton — button with a sweeping light */
export function ShimmerButton({ children, className = "", as: Component = "button", ...props }) {
  return (
    <Component {...props} className={`shimmer-btn ${className}`}>
      {children}
    </Component>
  );
}

/* Meteors — meteor shower */
export function Meteors({ number = 16 }) {
  const meteors = Array.from({ length: number }, (_, i) => ({
    key: i,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 45}%`,
    animationDelay: `${Math.random() * 6}s`,
    animationDuration: `${2 + Math.random() * 3}s`,
  }));
  return (
    <>
      {meteors.map((m) => (
        <span key={m.key} className="meteor" style={m} />
      ))}
    </>
  );
}

/* RetroGrid — animated perspective grid */
export function RetroGrid({ className = "" }) {
  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden [perspective:240px] ${className}`}
      aria-hidden
    >
      <div className="retro-grid" />
    </div>
  );
}

/* BlurFade — fades + blurs content in on scroll */
export function BlurFade({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), {
      threshold: 0.15,
    });
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={`blur-fade ${visible ? "is-visible" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}
