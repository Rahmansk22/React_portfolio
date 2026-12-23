import { lazy, Suspense, useEffect, useState } from "react";
import About from "./components/sections/About";
import Contact from "./components/sections/Contact";
import Education from "./components/sections/Education";
import Experience from "./components/sections/Experience";
import Hero from "./components/sections/Hero";
import PortfolioAI from "./components/layout/PortfolioAI";
import Projects from "./components/sections/Projects";
import Services from "./components/sections/Services";
import { Dock } from "./components/layout/extra";
import { CustomCursor, Interactive3DStage, Preloader, ScrollProgressBar } from "./components/ui/motion3d";

const GameMode = lazy(() => import("./game/GameMode"));

export default function App() {
  const [theme, setTheme] = useState("dark");
  const [gameMode, setGameMode] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "light") {
      root.classList.add("light");
      root.classList.remove("dark");
    } else {
      root.classList.add("dark");
      root.classList.remove("light");
    }
  }, [theme]);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background text-foreground transition-colors duration-300">
      <Preloader />
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <Interactive3DStage />
      <CustomCursor />
      <ScrollProgressBar />

      <Dock
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
        onOpenGame={() => setGameMode(true)}
      />

      <main id="main" className="relative z-10">
        <Hero />
        <About />
        <Projects />
        <Services />
        <Experience />
        <Education />
        <Contact />
      </main>

      <PortfolioAI />
      {gameMode && (
        <Suspense
          fallback={
            <div
              className="fixed inset-0 z-[60] grid place-items-center bg-[#100d18] text-sm font-semibold tracking-[0.16em] text-white uppercase"
              role="status"
              aria-live="polite"
            >
              Loading Rahman City…
            </div>
          }
        >
          <GameMode onExit={() => setGameMode(false)} />
        </Suspense>
      )}
    </div>
  );
}
