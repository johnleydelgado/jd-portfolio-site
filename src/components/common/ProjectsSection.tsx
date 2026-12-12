"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { GalleryModal } from "@/components/ui/gallery-modal";
import { TiltCard } from "@/components/ui/tilt-card";
import { ExternalLink, Github, Images } from "lucide-react";
import { SectionHeading } from "@/components/common/SectionHeading";

interface GalleryImage {
  src: string;
  title: string;
}

interface Project {
  title: string;
  description: string;
  type: "web" | "mobile";
  url?: string;
  image: string;
  tags: string[];
  featured?: boolean;
  gallery?: GalleryImage[];
  /** Up to three screens for the card: phones for a mobile app, the first one in a browser frame for web. */
  preview?: string[];
}

const projects: Project[] = [
  {
    title: "MDRecords",
    description:
      "A comprehensive Electronic Health Records (EHR) system designed to streamline medical documentation and patient management. Built with scalable architecture for healthcare providers.",
    type: "web",
    url: "https://mdrecords.org/",
    image: "/projects/mdrecords.png",
    tags: ["Laravel", "jQuery", "AWS", "Digital Ocean", "Full Stack"],
    featured: true,
  },
  {
    title: "Volanta",
    description:
      "A high-performance mobile application delivering seamless user experiences. Developed with modern mobile technologies focusing on UI/UX optimization and cross-platform compatibility.",
    type: "mobile",
    url: "https://volanta.app/",
    image: "/projects/volanta.png",
    tags: ["React Native", "Mobile", "iOS", "Android", "API Integration"],
    featured: true,
  },
  {
    title: "Project Cacti",
    description:
      "A beautifully designed recipe and cooking app featuring offline access, creator content, and an intuitive user experience. Focused on bringing premium culinary content to mobile users.",
    type: "mobile",
    image: "/projects/cacti/splash-screen.png",
    tags: ["React Native", "Mobile", "iOS", "Android", "UI/UX"],
    featured: true,
    preview: [
      "/projects/cacti/recipe-detail.png",
      "/projects/cacti/home-feed.png",
      "/projects/cacti/cooking-mode.png",
    ],
    gallery: [
      { src: "/projects/cacti/splash-screen.png", title: "Splash Screen" },
      { src: "/projects/cacti/sign-in.png", title: "Sign In / Create Account" },
      { src: "/projects/cacti/onboarding-creator.png", title: "Onboarding: Creator Content" },
      { src: "/projects/cacti/onboarding-recipes.png", title: "Onboarding: Exclusive Recipes" },
      { src: "/projects/cacti/onboarding-offline.png", title: "Onboarding: Offline Access" },
      { src: "/projects/cacti/home-feed.png", title: "Home Feed" },
      { src: "/projects/cacti/recipe-detail.png", title: "Recipe Detail" },
      { src: "/projects/cacti/cooking-mode.png", title: "Cooking Mode (Offline)" },
      { src: "/projects/cacti/search-filters.png", title: "Search & Filters" },
      { src: "/projects/cacti/downloads-library.png", title: "Downloads / Offline Library" },
    ],
  },
  {
    title: "ParkSpot",
    description:
      "A smart parking lot finder app that helps users discover, review, and manage parking spaces. Features include search functionality, detailed lot information, and a rating system.",
    type: "mobile",
    image: "/projects/parkspot/parking-list.png",
    tags: ["React Native", "Mobile", "iOS", "Android", "Maps"],
    featured: true,
    preview: [
      "/projects/parkspot/search-parking.png",
      "/projects/parkspot/parking-list.png",
      "/projects/parkspot/parking-details-1.png",
    ],
    gallery: [
      { src: "/projects/parkspot/parking-list.png", title: "Parking Lot List" },
      { src: "/projects/parkspot/search-parking.png", title: "Search Parking" },
      { src: "/projects/parkspot/parking-details-1.png", title: "Parking Details" },
      { src: "/projects/parkspot/parking-details-2.png", title: "Parking Details (More Info)" },
      { src: "/projects/parkspot/add-parking.png", title: "Add Parking Lot" },
      { src: "/projects/parkspot/submit-review.png", title: "Submit Review & Rating" },
    ],
  },
  {
    title: "Xuan",
    description:
      "A comprehensive product management platform featuring product HQ, task boards, messaging, and activity feeds. Built to streamline team collaboration and product lifecycle management.",
    type: "web",
    url: "https://xuan-stg.chowaco-dev.com/",
    image: "/projects/xuan/product-hq.png",
    tags: ["React", "TypeScript", "Web App", "Product Management", "Full Stack"],
    featured: true,
    preview: ["/projects/xuan/product-hq.png"],
    gallery: [
      { src: "/projects/xuan/login.png", title: "Login Page" },
      { src: "/projects/xuan/signup.png", title: "Sign Up Page" },
      { src: "/projects/xuan/product-hq.png", title: "Product HQ" },
      { src: "/projects/xuan/my-products.png", title: "My Products" },
      { src: "/projects/xuan/product-detail.png", title: "Product Detail" },
      { src: "/projects/xuan/product-planner.png", title: "Product Planner Panel" },
      { src: "/projects/xuan/tasks.png", title: "Tasks" },
      { src: "/projects/xuan/task-board.png", title: "Task Board" },
      { src: "/projects/xuan/messages.png", title: "Messages" },
      { src: "/projects/xuan/activity-feed.png", title: "Activity Feed" },
      { src: "/projects/xuan/account-settings.png", title: "Account Settings" },
    ],
  },
];

/** Three phones in a shallow 3D fan; the middle one sits forward. */
function PhoneFan({ shots, title }: { shots: string[]; title: string }) {
  return (
    <div className="device-fan flex h-full items-end justify-center pt-8">
      {shots.slice(0, 3).map((src, i) => (
        <div
          key={src}
          className={`relative aspect-[9/19] overflow-hidden rounded-[1.15rem] border-[3px] border-[#2b3154] bg-black shadow-[0_18px_40px_rgb(0_0_0/0.55)] ${
            i === 1 ? "z-10 h-[108%] translate-y-[14%]" : "h-[92%] translate-y-[14%]"
          }`}
        >
          <Image
            src={src}
            alt={i === 1 ? `${title} app screen` : ""}
            fill
            sizes="180px"
            className="object-cover object-top"
          />
        </div>
      ))}
    </div>
  );
}

/** A web app screenshot in a simple browser window. */
function BrowserFrame({ src, title }: { src: string; title: string }) {
  return (
    <div className="flex h-full items-end justify-center px-8 pt-10">
      <div className="w-full max-w-md translate-y-3 overflow-hidden rounded-t-lg border border-b-0 border-[#2b3154] bg-[#0d1124] shadow-[0_18px_40px_rgb(0_0_0/0.55)]">
        <div className="flex items-center gap-1.5 border-b border-[#2b3154] px-3 py-2" aria-hidden>
          <span className="h-2 w-2 rounded-full bg-slate-600" />
          <span className="h-2 w-2 rounded-full bg-slate-600" />
          <span className="h-2 w-2 rounded-full bg-slate-600" />
        </div>
        <div className="relative aspect-[16/9]">
          <Image
            src={src}
            alt={`${title} web app screen`}
            fill
            sizes="(min-width: 1024px) 448px, 90vw"
            className="object-cover object-top"
          />
        </div>
      </div>
    </div>
  );
}

/** Shown when a project has no screenshots yet: its name over a blueprint grid. */
function BlueprintPlaceholder({ title }: { title: string }) {
  return (
    <div className="relative flex h-full items-center justify-center">
      <div className="blueprint-grid absolute inset-0" aria-hidden />
      <span
        className="relative font-display text-6xl font-bold uppercase tracking-tight text-transparent sm:text-7xl"
        style={{ WebkitTextStroke: "1px rgb(156 192 255 / 0.55)" }}
        aria-hidden
      >
        {title}
      </span>
    </div>
  );
}

const outlineButton =
  "inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm font-medium text-white transition-colors duration-300 hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export function ProjectsSection() {
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [activeGallery, setActiveGallery] = useState<GalleryImage[]>([]);

  const openGallery = (gallery: GalleryImage[]) => {
    setActiveGallery(gallery);
    setCurrentImageIndex(0);
    setGalleryOpen(true);
  };

  const handleNext = () => {
    setCurrentImageIndex((prev) => (prev === activeGallery.length - 1 ? 0 : prev + 1));
  };

  const handlePrevious = () => {
    setCurrentImageIndex((prev) => (prev === 0 ? activeGallery.length - 1 : prev - 1));
  };

  return (
    <section id="projects" className="border-t border-border bg-background py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading title="Projects">
          Web and mobile apps I built or helped build. Open a gallery to see every screen.
        </SectionHeading>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {projects.map((project) => (
            <TiltCard
              key={project.title}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card hover:border-sky/40"
            >
              {/* Preview: device mockups over a dusk gradient */}
              <div className="relative h-72 overflow-hidden bg-gradient-to-b from-[#161c40] via-[#10142a] to-[#0a0d1c]">
                <div
                  className="absolute inset-x-0 bottom-0 h-24 bg-[radial-gradient(60%_100%_at_50%_100%,rgb(255_165_82/0.22),transparent)]"
                  aria-hidden
                />
                <div className="relative h-full">
                  {project.preview && project.type === "mobile" && (
                    <PhoneFan shots={project.preview} title={project.title} />
                  )}
                  {project.preview && project.type === "web" && (
                    <BrowserFrame src={project.preview[0]} title={project.title} />
                  )}
                  {!project.preview && <BlueprintPlaceholder title={project.title} />}
                </div>
              </div>

              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <p className="text-sm text-muted-foreground">
                  {project.type === "web" ? "Web app" : "Mobile app"}
                  {project.gallery && `, ${project.gallery.length} screens`}
                </p>
                <h3 className="mt-1 font-display text-3xl font-bold text-white">{project.title}</h3>

                <p className="mt-3 leading-relaxed text-slate-300">{project.description}</p>

                <ul className="mt-5 flex flex-wrap gap-2" aria-label="Built with">
                  {project.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full border border-border bg-white/[0.03] px-3 py-1 text-xs text-slate-300"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>

                <div className="mt-auto flex flex-col gap-3 pt-7 sm:flex-row">
                  {project.gallery && (
                    <button
                      type="button"
                      className={outlineButton}
                      onClick={() => openGallery(project.gallery!)}
                    >
                      <Images className="h-4 w-4" aria-hidden />
                      View gallery
                    </button>
                  )}
                  {project.url && (
                    <Link
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={outlineButton}
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden />
                      Open live site
                    </Link>
                  )}
                </div>
              </div>
            </TiltCard>
          ))}
        </div>

        <div className="mt-20 flex flex-col items-start justify-between gap-5 border-t border-border pt-10 sm:flex-row sm:items-center">
          <p className="text-slate-300">More of my work and open-source contributions are on GitHub.</p>
          <Link
            href="https://github.com/johnleydelgado"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 font-display font-medium tracking-wide text-black transition-colors duration-300 hover:bg-gray-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Github className="h-4 w-4" aria-hidden />
            View GitHub profile
          </Link>
        </div>
      </div>

      <GalleryModal
        images={activeGallery}
        currentIndex={currentImageIndex}
        isOpen={galleryOpen}
        onClose={() => setGalleryOpen(false)}
        onNext={handleNext}
        onPrevious={handlePrevious}
      />
    </section>
  );
}
