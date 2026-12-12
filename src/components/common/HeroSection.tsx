"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { Download, Github, Linkedin } from "lucide-react";
import { HeroBackdrop } from "@/components/common/HeroBackdrop";
import { heroScreens, type HeroScreen } from "@/lib/hero-screens";

// three.js only loads in the browser, and only for this section.
const PhoneScene = dynamic(() => import("@/components/three/PhoneScene"), {
  ssr: false,
  loading: () => null,
});

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(REDUCED_MOTION);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false
  );
}

/** Flat phone shown if the browser cannot start WebGL. */
function StaticPhone({ screen }: { screen: HeroScreen }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="relative aspect-[15/32] h-[72%] -rotate-3 overflow-hidden rounded-[2.2rem] border-[6px] border-[#23262f] bg-black shadow-2xl">
        <Image
          src={screen.src}
          alt={`${screen.app}: ${screen.screen}`}
          fill
          sizes="320px"
          className="object-cover object-top"
        />
      </div>
    </div>
  );
}

class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const [inView, setInView] = useState(true);
  const reducedMotion = usePrefersReducedMotion();

  const advance = useCallback(() => setIndex((current) => (current + 1) % heroScreens.length), []);

  // Stop rendering the 3D scene once the hero has scrolled away.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.02,
    });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const current = heroScreens[index];

  return (
    <section
      ref={sectionRef}
      className="relative isolate flex min-h-[calc(100svh-5rem)] items-center overflow-hidden"
    >
      <HeroBackdrop containerRef={sectionRef} />

      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-2 px-4 pt-14 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:pt-0">
        {/* Copy */}
        <div className="relative z-10 lg:col-span-6">
          <Image
            src="/hero-portrait.jpg"
            alt="Johnley Mark D. Delgado"
            width={64}
            height={64}
            priority
            className="mb-6 h-16 w-16 rounded-full object-cover ring-2 ring-white/25"
          />

          <h1 className="font-display text-5xl font-bold leading-[1.04] tracking-tight text-white sm:text-6xl xl:text-7xl">
            Johnley Mark
            <br />
            D. Delgado
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-relaxed text-gray-200">
            Mobile and full-stack developer. I build React Native apps for iOS and Android,
            and the Node.js, Laravel and cloud back ends behind them.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="#projects"
              className="rounded-full bg-white px-7 py-3 font-display font-medium tracking-wide text-black transition-colors duration-300 hover:bg-gray-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              View projects
            </Link>
            <Link
              href="/resume.pdf"
              target="_blank"
              download
              className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-black/20 px-7 py-3 font-display font-medium tracking-wide text-white backdrop-blur-sm transition-colors duration-300 hover:border-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Download className="h-4 w-4" aria-hidden />
              Download résumé
            </Link>

            <div className="ml-1 flex items-center gap-1">
              <Link
                href="https://github.com/johnleydelgado"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                className="rounded-full p-3 text-gray-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-white"
              >
                <Github className="h-5 w-5" />
              </Link>
              <Link
                href="https://www.linkedin.com/in/johnley-delgado-698348262/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
                className="rounded-full p-3 text-gray-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-white"
              >
                <Linkedin className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </div>

        {/* 3D phone */}
        <div className="relative h-[36rem] lg:col-span-6 lg:h-[calc(100svh-5rem)] lg:max-h-[56rem]">
          {/* The scene stops above the caption so the two never overlap */}
          <div className="absolute inset-x-0 top-0 bottom-24">
            <SceneBoundary fallback={<StaticPhone screen={current} />}>
              <PhoneScene
                screens={heroScreens}
                index={index}
                onAdvance={advance}
                active={inView}
                reducedMotion={reducedMotion}
              />
            </SceneBoundary>
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-5 z-10 flex flex-col items-center gap-2.5 text-center">
            <p className="text-sm text-white">
              <span className="font-semibold">{current.app}</span>
              <span className="ml-2 text-white/65">{current.screen}</span>
            </p>

            <div className="pointer-events-auto flex items-center">
              {heroScreens.map((screen, i) => (
                <button
                  key={screen.src}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Show ${screen.app}: ${screen.screen}`}
                  aria-current={i === index}
                  className="group px-1 py-3 focus-visible:outline-2 focus-visible:outline-white"
                >
                  <span
                    className={`block h-1 rounded-full transition-all duration-300 ${
                      i === index ? "w-8 bg-white" : "w-4 bg-white/35 group-hover:bg-white/70"
                    }`}
                  />
                </button>
              ))}
            </div>

            <p className="px-4 text-xs text-white/60">
              Real screens from apps I built. Tap the phone for the next one.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
