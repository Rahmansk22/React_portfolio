import { useEffect, useRef, useState } from "react";

/* ============ 3D Interactive Physics, Magnetic UI & Scroll Engine ============ */

export function useScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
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

  return progress;
}

export function ScrollProgressBar() {
  const progress = useScrollProgress();
  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[1.5px] bg-white/[0.04]"
      aria-hidden="true"
    >
      <div
        className="h-full bg-gradient-to-r from-zinc-500 via-white to-indigo-300 transition-[width] duration-75 ease-out"
        style={{ width: `${progress * 100}%` }}
      />
    </div>
  );
}

/**
 * CustomCursor — Dennis Snellenberg-inspired fluid cursor + floating project label pill.
 * Automatically disables on touch/coarse-pointer devices and reduced-motion.
 */
export function CustomCursor() {
  const dotRef = useRef(null);
  const pillRef = useRef(null);
  const [label, setLabel] = useState("");

  useEffect(() => {
    if (
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let mx = -100;
    let my = -100;
    let cx = -100;
    let cy = -100;
    let raf = 0;

    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      const target = e.target?.closest?.("[data-cursor]");
      setLabel(target ? target.getAttribute("data-cursor") || "" : "");
    };

    const onLeave = () => {
      mx = -100;
      my = -100;
      setLabel("");
    };

    const tick = () => {
      cx += (mx - cx) * 0.18;
      cy += (my - cy) * 0.18;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      }
      if (pillRef.current) {
        pillRef.current.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <>
      <div
        ref={dotRef}
        className={`pointer-events-none fixed left-0 top-0 z-[60] -ml-2 -mt-2 hidden h-4 w-4 rounded-full border border-white/50 mix-blend-difference transition-opacity duration-200 md:block ${
          label ? "opacity-0" : "opacity-100"
        }`}
        aria-hidden="true"
      />
      <div
        ref={pillRef}
        className={`pointer-events-none fixed left-0 top-0 z-[60] -ml-10 -mt-10 hidden h-20 w-20 items-center justify-center rounded-full bg-white text-[11px] font-semibold tracking-wide text-black shadow-[0_12px_36px_rgba(255,255,255,0.28)] transition-[opacity,scale] duration-200 md:flex ${
          label ? "scale-100 opacity-100" : "scale-50 opacity-0"
        }`}
        aria-hidden="true"
      >
        {label}
      </div>
    </>
  );
}

/**
 * MagneticButton — Dennis Snellenberg-inspired magnetic pull toward cursor.
 */
export function MagneticButton({
  children,
  className = "",
  as: Component = "button",
  strength = 0.28,
  ...props
}) {
  const ref = useRef(null);

  const onMove = (e) => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = "translate3d(0, 0, 0)";
  };

  return (
    <Component
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`magnetic-el ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}

/**
 * Interactive3DStage — Bruno Simon-inspired interactive 3D wireframe polyhedron +
 * mouse-repelled 3D particle field with click shockwave & scroll-depth warp.
 */
export function Interactive3DStage() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Build an icosahedron-like 3D wireframe mesh (12 vertices + edges)
    const phi = (1 + Math.sqrt(5)) / 2;
    const rawVerts = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
    ].map(([x, y, z]) => {
      const len = Math.hypot(x, y, z);
      return [x / len, y / len, z / len];
    });

    const edges = [];
    for (let i = 0; i < rawVerts.length; i++) {
      for (let j = i + 1; j < rawVerts.length; j++) {
        const d = Math.hypot(
          rawVerts[i][0] - rawVerts[j][0],
          rawVerts[i][1] - rawVerts[j][1],
          rawVerts[i][2] - rawVerts[j][2]
        );
        if (d < 1.15) edges.push([i, j]);
      }
    }

    // 3D interactive particles
    const COUNT = width < 768 ? 45 : 85;
    const particles = Array.from({ length: COUNT }, (_, i) => ({
      x: (Math.random() - 0.5) * 2.4,
      y: (Math.random() - 0.5) * 2.2,
      z: Math.random() * 1.8 + 0.25,
      vx: 0,
      vy: 0,
      size: Math.random() * 1.6 + 0.6,
      hue: i % 4 === 0 ? "165, 180, 252" : "228, 228, 231",
      speed: 0.00028 + Math.random() * 0.0003,
      phase: Math.random() * Math.PI * 2,
    }));

    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;
    let rotVelX = 0;
    let rotVelY = 0;
    let impulse = 0;
    let scrollNorm = 0;

    const onMouseMove = (e) => {
      const nx = e.clientX / width - 0.5;
      const ny = e.clientY / height - 0.5;
      rotVelY += (nx - targetX) * 0.14;
      rotVelX += (ny - targetY) * 0.14;
      targetX = nx;
      targetY = ny;
    };

    const onClick = () => {
      if (!reduced) impulse = 1;
    };

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - height;
      scrollNorm = max > 0 ? window.scrollY / max : 0;
    };

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("click", onClick, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    let raf = 0;
    let time = 0;
    let angleY = 0.4;
    let angleX = 0.25;

    const render = () => {
      if (!reduced) time += 1;
      mouseX += (targetX - mouseX) * 0.05;
      mouseY += (targetY - mouseY) * 0.05;

      rotVelX *= 0.92;
      rotVelY *= 0.92;
      impulse *= 0.9;

      angleY += 0.0028 + rotVelY * 0.18 + scrollNorm * 0.004;
      angleX += 0.0016 + rotVelX * 0.18;

      ctx.clearRect(0, 0, width, height);

      // 1. Interactive 3D Polyhedron on the right side of the Hero (fades smoothly on scroll)
      const polyAlpha = Math.max(0, 1 - scrollNorm * 2.4);
      if (polyAlpha > 0.02) {
        const pcx = width >= 768 ? width * 0.76 : width * 0.5;
        const pcy = width >= 768 ? height * 0.46 : height * 0.34;
        const radius = Math.min(width, height) * (width >= 768 ? 0.22 : 0.18) * (1 + impulse * 0.16);

        const cY = Math.cos(angleY + mouseX * 1.2);
        const sY = Math.sin(angleY + mouseX * 1.2);
        const cX = Math.cos(angleX + mouseY * 1.2);
        const sX = Math.sin(angleX + mouseY * 1.2);

        const projVerts = rawVerts.map(([vx, vy, vz]) => {
          const rx = vx * cY - vz * sY;
          const rz1 = vx * sY + vz * cY;
          const ry = vy * cX - rz1 * sX;
          const rz = vy * sX + rz1 * cX;
          const perspective = 2.6 / (2.6 - rz);
          return {
            x: pcx + rx * radius * perspective,
            y: pcy + ry * radius * perspective,
            z: rz,
          };
        });

        // Draw wireframe edges
        for (const [a, b] of edges) {
          const va = projVerts[a];
          const vb = projVerts[b];
          const depth = ((va.z + vb.z) * 0.5 + 1) * 0.5;
          ctx.beginPath();
          ctx.moveTo(va.x, va.y);
          ctx.lineTo(vb.x, vb.y);
          ctx.strokeStyle = `rgba(165, 180, 252, ${(0.08 + depth * 0.22) * polyAlpha})`;
          ctx.lineWidth = 0.9 + depth * 0.6;
          ctx.stroke();
        }

        // Draw vertices
        for (const v of projVerts) {
          const depth = (v.z + 1) * 0.5;
          ctx.beginPath();
          ctx.arc(v.x, v.y, 1.5 + depth * 1.8, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(245, 245, 247, ${(0.2 + depth * 0.55) * polyAlpha})`;
          ctx.fill();
        }
      }

      // 2. Depth-projected ambient 3D particles
      const cx = width * 0.5;
      const cy = height * 0.48;
      const focal = Math.min(width, height) * 0.85;
      const cosY = Math.cos(mouseX * 0.6);
      const sinY = Math.sin(mouseX * 0.6);
      const cosX = Math.cos(mouseY * 0.6);
      const sinX = Math.sin(mouseY * 0.6);

      for (const p of particles) {
        let pz = p.z - (reduced ? 0 : (time * p.speed + scrollNorm * 0.85) % 1.8);
        if (pz < 0.15) pz += 1.8;

        const driftX = p.x + Math.sin(time * 0.006 + p.phase) * 0.03 + impulse * (p.x * 0.12);
        const driftY = p.y + Math.cos(time * 0.005 + p.phase) * 0.03 + impulse * (p.y * 0.12);

        const rx = driftX * cosY - pz * sinY;
        const rz1 = driftX * sinY + pz * cosY;
        const ry = driftY * cosX - rz1 * sinX;
        const rz = driftY * sinX + rz1 * cosX;

        if (rz <= 0.15) continue;
        const scale = focal / (rz * 420);
        const sx = cx + rx * 420 * scale;
        const sy = cy + ry * 420 * scale;

        if (sx < -30 || sx > width + 30 || sy < -30 || sy > height + 30) continue;
        const alpha = Math.min(0.55, Math.max(0.05, (1.8 - rz) * 0.28));
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(0.6, Math.min(2.6, p.size * scale * 0.65)), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.hue}, ${alpha})`;
        ctx.fill();
      }

      if (!reduced) {
        raf = requestAnimationFrame(render);
      }
    };

    render();
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("click", onClick);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      aria-hidden="true"
    />
  );
}

export function ScrollReveal3D({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px 80px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal-3d ${visible ? "is-visible" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

export function NumberTicker({ value, suffix = "", className = "" }) {
  const ref = useRef(null);
  const [started, setStarted] = useState(false);
  const [n, setN] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setStarted(true);
          obs.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(value);
      return;
    }
    const t0 = performance.now();
    const dur = 1400;
    let raf = 0;
    const tick = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [started, value]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {n}
      {suffix}
    </span>
  );
}

export function WordRotate({ words, className = "" }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % words.length), 2800);
    return () => clearInterval(id);
  }, [words.length]);

  return (
    <span className={`inline-flex overflow-hidden align-bottom ${className}`}>
      <span key={i} className="inline-block animate-word-in">
        {words[i]}
      </span>
    </span>
  );
}

export function MarqueeLoop({ items, className = "" }) {
  const row = [...items, ...items];
  return (
    <div className={`marquee-mask overflow-hidden ${className}`} aria-label="Technology stack">
      <div className="marquee-track flex w-max gap-8 py-2.5">
        {row.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="whitespace-nowrap text-xs font-medium tracking-wider text-zinc-500 uppercase transition-colors hover:text-zinc-200"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

export function ShimmerButton({ children, className = "", as: Component = "button", ...props }) {
  return (
    <MagneticButton as={Component} {...props} className={`apple-cta-btn ${className}`}>
      <span className="apple-cta-shine" aria-hidden="true" />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </MagneticButton>
  );
}

/**
 * Preloader — Dennis Snellenberg-inspired multilingual "Hello" curtain
 * cycling rapidly through world languages before sweeping upward cleanly.
 */
const GREETINGS = [
  "Hello",
  "Bonjour",
  "Ciao",
  "Olà",
  "नमस्ते",
  "నమస్కారం",
  "やあ",
  "Guten tag",
  "안녕하세요",
  "مرحبا",
  "Hola",
  "Привет",
  "你好",
  "Merhaba",
  "Hej",
  "Sawubona",
  "Cześć",
  "Γεια σας",
  "Salam",
  "Hallo",
];

export function Preloader({ onDone }) {
  const [wordIdx, setWordIdx] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDone(true);
      onDone?.();
      return;
    }

    let timer = 0;
    let current = 0;

    const step = () => {
      current += 1;
      if (current < GREETINGS.length) {
        setWordIdx(current);
        timer = setTimeout(step, 115);
      } else {
        timer = setTimeout(() => setExiting(true), 120);
        setTimeout(() => {
          setDone(true);
          onDone?.();
        }, 880);
      }
    };

    // Hold slightly longer on initial "Hello" like dennissnellenberg.com, then cycle fast
    timer = setTimeout(step, 420);

    return () => clearTimeout(timer);
  }, [onDone]);

  if (done) return null;

  const meteors = [
    { top: "14%", left: "22%", "--dur": "1.6s", animationDelay: "0s" },
    { top: "24%", left: "72%", "--dur": "1.9s", animationDelay: "0.25s" },
    { top: "48%", left: "84%", "--dur": "1.5s", animationDelay: "0.4s" },
    { top: "68%", left: "28%", "--dur": "1.8s", animationDelay: "0.15s" },
    { top: "36%", left: "46%", "--dur": "2.1s", animationDelay: "0.55s" },
    { top: "78%", left: "66%", "--dur": "1.7s", animationDelay: "0.3s" },
  ];

  return (
    <div
      className={`fixed inset-0 z-[80] flex items-center justify-center overflow-hidden bg-[#09090b] transition-all duration-[760ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
        exiting ? "-translate-y-full rounded-b-[40%]" : "translate-y-0 rounded-b-none"
      }`}
      aria-hidden="true"
    >
      {/* Dot Matrix + Concentric Pulse Rings + Shooting Meteors */}
      <div className="preloader-dot-grid pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute h-64 w-64 animate-ping rounded-full border border-red-500/20" />
      <div className="pointer-events-none absolute h-96 w-96 rounded-full border border-white/[0.06]" />
      {meteors.map((m, idx) => (
        <span key={idx} className="preloader-meteor pointer-events-none" style={m} />
      ))}

      <div className="relative z-10 flex items-center gap-3.5 px-6 text-center">
        <span className="h-2.5 w-2.5 rounded-full bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.85)]" />
        <span className="text-4xl font-medium tracking-tight text-white sm:text-5xl">
          {GREETINGS[wordIdx]}
        </span>
      </div>
    </div>
  );
}

/**
 * VelocityMarquee — React Bits / Snellenberg-inspired kinetic text marquee
 * whose speed reacts dynamically to vertical scroll velocity.
 */
export function VelocityMarquee({ items, className = "" }) {
  const trackRef = useRef(null);

  useEffect(() => {
    const el = trackRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let offset = 0;
    let lastY = window.scrollY;
    let velocity = 0;
    let direction = -1;
    let raf = 0;

    const onScroll = () => {
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      velocity += Math.min(18, Math.max(-18, dy * 0.35));
      if (dy !== 0) direction = dy > 0 ? -1 : 1;
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    const tick = () => {
      velocity *= 0.92;
      const baseSpeed = 0.65 * direction;
      offset += baseSpeed - velocity * 0.25;
      const half = el.scrollWidth / 2;
      if (half > 0) {
        if (offset <= -half) offset += half;
        if (offset >= 0) offset -= half;
        el.style.transform = `translate3d(${offset.toFixed(1)}px, 0, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const row = [...items, ...items];
  return (
    <div className={`marquee-mask overflow-hidden ${className}`} aria-label="Technology stack">
      <div ref={trackRef} className="flex w-max gap-10 py-2.5 will-change-transform">
        {row.map((item, idx) => {
          const isObj = typeof item === "object" && item !== null;
          const label = isObj ? item.label : item;
          const iconUrl = isObj ? item.iconUrl : null;
          const invert = isObj ? item.invert : false;
          return (
            <span
              key={`${label}-${idx}`}
              className="inline-flex items-center gap-2.5 whitespace-nowrap text-xs font-medium tracking-[0.18em] text-zinc-400 uppercase transition-colors hover:text-white"
            >
              {iconUrl && (
                <img
                  src={iconUrl}
                  alt={label}
                  className={`h-4 w-4 shrink-0 object-contain ${invert ? "invert dark:invert" : ""}`}
                />
              )}
              <span>{label}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

/**
 * ScrollTextReveal — Word-by-word scroll-scrubbed opacity reveal (Magic UI / Aceternity style).
 */
export function ScrollTextReveal({ text, className = "" }) {
  const containerRef = useRef(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setProgress(1);
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.88;
      const end = vh * 0.32;
      const p = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
      setProgress(p);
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

  const words = text.split(" ");
  return (
    <p ref={containerRef} className={className}>
      {words.map((word, idx) => {
        const threshold = idx / words.length;
        const active = progress >= threshold;
        return (
          <span
            key={`${word}-${idx}`}
            className="transition-opacity duration-200"
            style={{ opacity: active ? 1 : 0.22 }}
          >
            {word}{" "}
          </span>
        );
      })}
    </p>
  );
}

/**
 * HyperText — Matrix/cyber scramble-to-resolve text on scroll into view (Magic UI style).
 */
export function HyperText({ text, className = "" }) {
  const ref = useRef(null);
  const [display, setDisplay] = useState(text);
  const [triggered, setTriggered] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setTriggered(true);
          obs.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!triggered || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·";
    let frame = 0;
    const id = setInterval(() => {
      frame += 1;
      const solved = Math.floor(frame / 2);
      setDisplay(
        text
          .split("")
          .map((c, i) =>
            i < solved || c === " " || c === "·"
              ? c
              : glyphs[Math.floor(Math.random() * glyphs.length)]
          )
          .join("")
      );
      if (solved >= text.length) clearInterval(id);
    }, 28);
    return () => clearInterval(id);
  }, [triggered, text]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
}

/**
 * MagicCard — Magic UI / React Bits SpotlightCard with cursor-tracked radial glow
 * and subtle 3D perspective tilt.
 */
export function MagicCard({ children, className = "", maxTilt = 3.5 }) {
  const ref = useRef(null);

  const onMove = (e) => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = x / rect.width;
    const py = y / rect.height;
    el.style.setProperty("--mx", `${x.toFixed(1)}px`);
    el.style.setProperty("--my", `${y.toFixed(1)}px`);
    el.style.setProperty("--rx", `${((0.5 - py) * maxTilt * 2).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((px - 0.5) * maxTilt * 2).toFixed(2)}deg`);
    el.style.setProperty("--mop", "1");
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--mop", "0");
  };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`magic-spotlight-card ${className}`}
    >
      <div className="magic-spotlight-glow" aria-hidden="true" />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

/**
 * BorderBeam — Magic UI animated conic-gradient traveling border beam.
 */
export function BorderBeam({ children, className = "" }) {
  return (
    <div className={`border-beam-wrap ${className}`}>
      <div className="border-beam-track" aria-hidden="true" />
      <div className="border-beam-inner">{children}</div>
    </div>
  );
}

/**
 * SpotlightBeam — Aceternity UI dramatic diagonal stage spotlight.
 */
export function SpotlightBeam({ className = "" }) {
  return (
    <div
      className={`pointer-events-none absolute -top-28 left-1/2 h-[30rem] w-[48rem] -translate-x-1/2 opacity-50 blur-3xl ${className}`}
      style={{
        background:
          "conic-gradient(from 180deg at 50% 0%, rgba(239,68,68,0.28) 0deg, rgba(255,255,255,0.12) 45deg, transparent 110deg, transparent 250deg, rgba(239,68,68,0.22) 320deg, rgba(239,68,68,0.28) 360deg)",
      }}
      aria-hidden="true"
    />
  );
}
