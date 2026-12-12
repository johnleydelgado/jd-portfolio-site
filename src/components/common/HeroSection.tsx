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
import { ArrowDown, Download, Github, Linkedin } from "lucide-react";
import { HeroBackdrop } from "@/components/common/HeroBackdrop";
import { heroScreens, tourPanels, type HeroScreen } from "@/lib/hero-screens";

// three.js only loads in the browser, and only for this section.
const PhoneScene = dynamic(() => import("@/components/three/PhoneScene"), {
  ssr: false,
  loading: () => null,
});

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const WIDE_SCREEN = "(min-width: 1024px)";
/** Height of the fixed navbar, in px (h-20). */
const NAV_HEIGHT = 80;

function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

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

/** The two apps the scroll tour walks through, after the intro. */
const tourApps = [
  {
    name: "Project Cacti",
    summary:
      "A recipe and cooking app. Creators publish recipes, and cooks save them to follow step by step, even with no connection.",
    stack: "React Native for iOS and Android",
  },
  {
    name: "ParkSpot",
    summary:
      "A parking finder. Search the lots near you, compare rates and opening hours, and leave a review after you park.",
    stack: "React Native for iOS and Android, with maps",
  },
];

const panelLabels = ["Introduction", ...tourApps.map((app) => app.name)];

export function HeroSection() {
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const markerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const progress = useRef(0);

  const [index, setIndex] = useState(0);
  const [inView, setInView] = useState(true);
  const reducedMotion = useMediaQuery(REDUCED_MOTION);
  const wideScreen = useMediaQuery(WIDE_SCREEN);
  // Wide screens get the pinned scroll tour; phones and reduced motion get the simple hero.
  const tour = wideScreen && !reducedMotion;

  const advance = useCallback(() => setIndex((current) => (current + 1) % heroScreens.length), []);

  // Stop rendering the 3D scene once the hero has scrolled away.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0,
    });
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  // Scroll tour: turn the page scroll into a 0..1 progress and move the copy with it.
  useEffect(() => {
    if (!tour) return;
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;
    const panels = panelRefs.current;
    const markers = markerRefs.current;
    let frame = 0;

    const update = () => {
      frame = 0;
      const rect = track.getBoundingClientRect();
      const travel = rect.height - (window.innerHeight - NAV_HEIGHT);
      const p = travel > 0 ? clamp01((NAV_HEIGHT - rect.top) / travel) : 0;
      progress.current = p;
      stage.style.setProperty("--zoom", (1 + p * 0.24).toFixed(4));

      let active = 0;
      tourPanels.forEach((panel, i) => {
        const element = panels[i];
        if (!element) return;
        const fadeIn = clamp01((p - panel.in[0]) / (panel.in[1] - panel.in[0]));
        const fadeOut = clamp01((p - panel.out[0]) / (panel.out[1] - panel.out[0]));
        const opacity = fadeIn * (1 - fadeOut);
        element.style.opacity = opacity.toFixed(3);
        element.style.transform = `translate3d(0, ${((1 - fadeIn) * 28 - fadeOut * 28).toFixed(1)}px, 0)`;
        // Hidden panels must not take clicks or keyboard focus.
        element.inert = opacity < 0.5;
        if (p >= panel.in[0]) active = i;
      });
      markers.forEach((marker, i) => marker?.setAttribute("aria-current", String(i === active)));
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
      progress.current = 0;
      stage.style.removeProperty("--zoom");
      panels.forEach((element) => {
        if (!element) return;
        element.style.opacity = "";
        element.style.transform = "";
        element.inert = false;
      });
    };
  }, [tour]);

  const scrollToPanel = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const travel = track.offsetHeight - (window.innerHeight - NAV_HEIGHT);
    const top = track.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT;
    window.scrollTo({ top: top + travel * tourPanels[i].anchor, behavior: "smooth" });
  };

  const current = heroScreens[index];

  return (
    <section ref={trackRef} className={tour ? "relative h-[440vh]" : "relative"}>
      <div
        ref={stageRef}
        className={`relative isolate flex items-center overflow-hidden ${
          tour ? "sticky top-20 h-[calc(100svh-5rem)]" : "min-h-[calc(100svh-5rem)]"
        }`}
      >
        <HeroBackdrop containerRef={stageRef} priority />

        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-2 px-4 pt-14 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:pt-0">
          {/* Copy: the intro, and on wide screens one panel per app in the tour */}
          <div className="relative z-10 lg:col-span-6">
            <div
              ref={(element) => {
                panelRefs.current[0] = element;
              }}
            >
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

              {tour && (
                <p className="mt-12 flex items-center gap-2 text-sm text-white/65">
                  <ArrowDown className="h-4 w-4 animate-bounce" aria-hidden />
                  Scroll to tour two apps I built
                </p>
              )}
            </div>

            {tour &&
              tourApps.map((app, i) => (
                <div
                  key={app.name}
                  ref={(element) => {
                    panelRefs.current[i + 1] = element;
                  }}
                  className="absolute inset-0 flex flex-col justify-center opacity-0"
                >
                  <h2 className="font-display text-5xl font-bold leading-[1.04] tracking-tight text-white xl:text-7xl">
                    {app.name}
                  </h2>
                  <p className="mt-6 max-w-lg text-lg leading-relaxed text-gray-200">{app.summary}</p>
                  <p className="mt-4 text-sm text-white/65">{app.stack}</p>
                  <div className="mt-8">
                    <Link
                      href="#projects"
                      className="inline-block rounded-full border border-white/40 bg-black/20 px-7 py-3 font-display font-medium tracking-wide text-white backdrop-blur-sm transition-colors duration-300 hover:border-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      See every screen
                    </Link>
                  </div>
                </div>
              ))}
          </div>

          {/* 3D phone */}
          <div className="relative h-[36rem] lg:col-span-6 lg:h-[calc(100svh-5rem)] lg:max-h-[56rem]">
            {/* The scene stops above the caption so the two never overlap */}
            <div className={`absolute inset-x-0 top-0 ${tour ? "bottom-0" : "bottom-24"}`}>
              <SceneBoundary fallback={<StaticPhone screen={current} />}>
                <PhoneScene
                  screens={heroScreens}
                  index={index}
                  onAdvance={advance}
                  active={inView}
                  reducedMotion={reducedMotion}
                  progress={tour ? progress : undefined}
                />
              </SceneBoundary>
            </div>

            {!tour && (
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
            )}
          </div>
        </div>

        {/* Where you are in the tour */}
        {tour && (
          <nav
            aria-label="App tour"
            className="absolute bottom-8 left-1/2 z-10 flex w-full max-w-7xl -translate-x-1/2 items-center px-4 sm:px-6 lg:px-8"
          >
            {panelLabels.map((label, i) => (
              <button
                key={label}
                type="button"
                ref={(element) => {
                  markerRefs.current[i] = element;
                }}
                onClick={() => scrollToPanel(i)}
                aria-current={i === 0}
                className="tour-marker group flex items-center gap-2 py-3 pr-5 text-sm focus-visible:outline-2 focus-visible:outline-white"
              >
                <span className="tour-marker-bar block h-1 rounded-full" />
                <span className="tour-marker-label">{label}</span>
              </button>
            ))}
          </nav>
        )}
      </div>
    </section>
  );
}
