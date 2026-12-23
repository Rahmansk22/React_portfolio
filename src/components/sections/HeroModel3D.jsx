import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/**
 * HeroModel3D — Combines the user's portrait (/portrait.png) with real-time
 * 3D perspective tilt, crimson rim-lighting, and a live Three.js rotating
 * 3D orbital ring & particle field around the subject.
 * Falls back cleanly to a pure Three.js 3D rotating sculpture if /portrait.png
 * has not been added yet.
 */
export default function HeroModel3D() {
  const mountRef = useRef(null);
  const stageRef = useRef(null);
  const [hasPortrait, setHasPortrait] = useState(true);
  const [cutoutSrc, setCutoutSrc] = useState("/portrait.jpg");

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const c = document.createElement("canvas");
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const ctx = c.getContext("2d");
        ctx.drawImage(img, 0, 0);
        const frame = ctx.getImageData(0, 0, c.width, c.height);
        const d = frame.data;
        const w = c.width;
        const h = c.height;
        const visited = new Uint8Array(w * h);
        const queue = [];
        const isBg = (idx) => {
          const p = idx * 4;
          return Math.max(d[p], d[p + 1], d[p + 2]) < 9;
        };
        // Seed BFS flood-fill only from top edge and upper side edges so hair and jacket remain 100% solid
        for (let x = 0; x < w; x++) {
          if (isBg(x)) { visited[x] = 1; queue.push(x); }
        }
        const sideLimit = Math.floor(h * 0.7);
        for (let y = 0; y < sideLimit; y++) {
          const left = y * w;
          const right = y * w + (w - 1);
          if (!visited[left] && isBg(left)) { visited[left] = 1; queue.push(left); }
          if (!visited[right] && isBg(right)) { visited[right] = 1; queue.push(right); }
        }
        let head = 0;
        while (head < queue.length) {
          const idx = queue[head++];
          d[idx * 4 + 3] = 0;
          const x = idx % w;
          const y = (idx - x) / w;
          const neighbors = [
            x > 0 ? idx - 1 : -1,
            x < w - 1 ? idx + 1 : -1,
            y > 0 ? idx - w : -1,
            y < h - 1 ? idx + w : -1,
          ];
          for (const n of neighbors) {
            if (n >= 0 && !visited[n] && isBg(n)) {
              visited[n] = 1;
              queue.push(n);
            }
          }
        }
        // Soft 1px-2px edge feathering on boundary pixels adjacent to transparent background
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const idx = y * w + x;
            if (!visited[idx]) {
              const hasBgNeighbor =
                visited[idx - 1] || visited[idx + 1] || visited[idx - w] || visited[idx + w];
              if (hasBgNeighbor) {
                d[idx * 4 + 3] = 150;
              }
            }
          }
        }
        ctx.putImageData(frame, 0, 0);
        setCutoutSrc(c.toDataURL("image/png"));
      } catch {
        // Fallback to raw portrait if canvas read fails
      }
    };
    img.onerror = () => setHasPortrait(false);
    img.src = "/portrait.jpg";
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer;

    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const width = container.clientWidth || 540;
    const height = container.clientHeight || 580;

    const getPixelRatio = () =>
      Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);
    renderer.setPixelRatio(getPixelRatio());
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0, 5.4);

    // Rotating 3D orbital rings & floating particles around the portrait
    const group = new THREE.Group();
    scene.add(group);

    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.75, 0.012, 12, 110),
      new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.5 })
    );
    ring1.rotation.set(Math.PI / 2.5, 0.25, 0);
    group.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.48, 0.008, 12, 100),
      new THREE.MeshBasicMaterial({ color: 0xe4e4e7, transparent: true, opacity: 0.28 })
    );
    ring2.rotation.set(-Math.PI / 3.1, -0.3, 0.4);
    group.add(ring2);

    // 3D orbiting nodes
    const nodeGeo = new THREE.SphereGeometry(0.038, 16, 16);
    const nodeMat = new THREE.MeshBasicMaterial({ color: 0xf87171 });
    const nodes = Array.from({ length: 6 }, (_, idx) => {
      const m = new THREE.Mesh(nodeGeo, nodeMat);
      const a = (idx / 6) * Math.PI * 2;
      m.position.set(Math.cos(a) * 1.75, Math.sin(a) * 0.55, Math.sin(a) * 1.4);
      group.add(m);
      return { mesh: m, angle: a };
    });

    // If no portrait yet, show a sleek rotating 3D wireframe core
    let coreMesh = null;
    if (!hasPortrait) {
      const geo = new THREE.IcosahedronGeometry(1.05, 1);
      const wire = new THREE.WireframeGeometry(geo);
      coreMesh = new THREE.LineSegments(
        wire,
        new THREE.LineBasicMaterial({ color: 0xe4e4e7, transparent: true, opacity: 0.55 })
      );
      group.add(coreMesh);
    }

    let mouseX = 0;
    let mouseY = 0;

    const resetTilt = () => {
      mouseX = 0;
      mouseY = 0;
      if (stageRef.current) {
        stageRef.current.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)";
      }
    };

    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      // Ignore pointer tilt when hero is off-screen so scrolling never produces extreme/inverted angles
      if (rect.bottom <= 0 || rect.top >= window.innerHeight || rect.width === 0 || rect.height === 0) {
        resetTilt();
        return;
      }

      const rawX = (e.clientX - rect.left) / rect.width - 0.5;
      const rawY = (e.clientY - rect.top) / rect.height - 0.5;
      mouseX = Math.max(-0.5, Math.min(0.5, rawX));
      mouseY = Math.max(-0.5, Math.min(0.5, rawY));

      if (stageRef.current && !reduced) {
        const ry = (mouseX * 14).toFixed(2);
        const rx = (-mouseY * 10).toFixed(2);
        stageRef.current.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(18px)`;
      }
    };

    const onScroll = () => {
      const rect = container.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= window.innerHeight) {
        resetTilt();
      }
    };

    const onPointerLeave = () => {
      resetTilt();
    };

    const onResize = () => {
      const w = container.clientWidth || 540;
      const h = container.clientHeight || 580;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(getPixelRatio());
      renderer.setSize(w, h);
      if (reduced) renderer.render(scene, camera);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    let raf = 0;
    let inView = false;
    let visibilityObserver = null;
    const timer = new THREE.Timer();
    timer.connect(document);

    const animate = () => {
      raf = 0;
      if (!inView || document.hidden) return;

      timer.update();
      const t = timer.getElapsed();
      group.rotation.y += (mouseX * 0.45 + t * 0.12 - group.rotation.y) * 0.05;
      group.rotation.x += (mouseY * 0.25 - group.rotation.x) * 0.05;
      ring1.rotation.z = t * 0.35;
      ring2.rotation.z = -t * 0.25;
      nodes.forEach((n, idx) => {
        const a = n.angle + t * 0.45;
        n.mesh.position.set(Math.cos(a) * 1.75, Math.sin(a * 1.3 + idx) * 0.5, Math.sin(a) * 1.45);
      });
      if (coreMesh) {
        coreMesh.rotation.y = t * 0.35;
        coreMesh.rotation.x = t * 0.2;
      }
      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };

    const syncAnimation = () => {
      if (!inView || document.hidden) {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        return;
      }
      timer.reset();
      if (reduced) {
        renderer.render(scene, camera);
      } else if (!raf) {
        raf = requestAnimationFrame(animate);
      }
    };

    const onVisibilityChange = () => syncAnimation();
    document.addEventListener("visibilitychange", onVisibilityChange);

    if ("IntersectionObserver" in window) {
      visibilityObserver = new IntersectionObserver(([entry]) => {
        const nextInView = Boolean(entry?.isIntersecting);
        if (nextInView && !inView) timer.reset();
        inView = nextInView;
        syncAnimation();
      });
      visibilityObserver.observe(container);
    } else {
      inView = true;
      syncAnimation();
    }

    return () => {
      cancelAnimationFrame(raf);
      visibilityObserver?.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      timer.dispose();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      container.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [hasPortrait]);

  return (
    <div className="relative flex h-[380px] w-full max-w-[500px] items-end justify-center sm:h-[450px] md:h-[490px] lg:h-[530px]">
      {/* 3D Rotating Three.js Orbital Rings & Particles */}
      <div
        ref={mountRef}
        className="pointer-events-none absolute inset-0 z-10"
        aria-hidden="true"
      />

      {/* 3D Tilt Portrait Layer anchored cleanly to bottom baseline */}
      {hasPortrait && (
        <div
          ref={stageRef}
          className="relative z-20 flex h-full w-full items-end justify-center transition-transform duration-300 ease-out will-change-transform"
        >
          <img
            src={cutoutSrc}
            alt="Shaik Abdul Rahman"
            onError={() => setHasPortrait(false)}
            className="h-[95%] w-auto max-w-full object-contain object-bottom"
          />
        </div>
      )}
    </div>
  );
}
