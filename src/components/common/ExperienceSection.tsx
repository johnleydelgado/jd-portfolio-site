"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Download, MapPin } from "lucide-react";
import { SectionHeading } from "@/components/common/SectionHeading";

interface Experience {
  period: string;
  company: string;
  location: string;
  role: string;
  /** A paragraph, or a list of "Project: what I did" lines. */
  description: string | string[];
  tags: string[];
}

// Taken from public/resume.pdf (December 2026). Keep the two in step when either changes.
const experiences: Experience[] = [
  {
    period: "Aug 2025 – Present",
    company: "Chowaco",
    location: "Remote",
    role: "Full-Stack Developer",
    description: [
      "AI Research Platform: Core developer on a Next.js platform with multi-model chat (Claude, GPT, Gemini), RAG over uploaded documents and generated Office files, on Google Cloud (Cloud Run, Cloud SQL, Terraform).",
      "Grant Management Platform: Built program setup, application and review workflow features for state and local agencies with React, Express, Prisma and PostgreSQL on Azure.",
      "Education Data System: Built features for a government student enrollment and funding system (React, Express, PostgreSQL) and fixed a production white-screen error.",
      "Report Analytics Dashboard: Built a Next.js and Express dashboard with a staged document pipeline on Azure Blob Storage and Databricks SQL, plus an AI document extractor (OpenAI, OCR).",
      "Xuan (xuan-stg.chowaco-dev.com): Contributed to a product management platform with task boards, messaging and activity feeds on React and Supabase.",
    ],
    tags: ["Next.js", "React", "Express", "PostgreSQL", "Google Cloud", "Azure", "Supabase"],
  },
  {
    period: "2023 – Present",
    company: "Freelance",
    location: "Remote",
    role: "Freelance Full-Stack and Mobile Developer",
    description: [
      "Church Giving Sync (SaaS): Built and maintain a React and Node.js product on Cloud Run that syncs donations between Planning Center, QuickBooks Online and Stripe; found and closed eight unauthenticated API routes in 2026.",
      "Community Groups Mobile App: Core developer on an Expo and React Native app on Supabase (auth, row-level security) with chat and push notifications, covered by Maestro end-to-end tests.",
      "Lead Intelligence Engine: Built a lead engine and SEO dashboard for an advisory firm (TypeScript, Prisma, Next.js) that scores leads with OpenAI; cut reply-classifier false opt-outs from 56 of 95 emails to 3.",
      "Senior Accessibility Phone Platform: Developed the React and Supabase web configurator (Stripe, Twilio), worked on the Android app (Kotlin, Jetpack Compose, Firebase), and tightened server-side access checks.",
      "Campaign and Print Studio: Built a multi-company campaign workspace in Laravel, Inertia and React with print-ready PDF generation and Playwright website-audit workers.",
      "MDRecords V3: Contributed to the Laravel 11 multi-tenant rebuild of the MDRecords EHR (Livewire, PHPUnit, Larastan, Docker).",
      "Other contract work: Production order and shipping management (EasyPost) for an order system on Next.js, NestJS and AWS, and scheduling and caption tools for a media agency's Next.js content platform.",
    ],
    tags: ["React", "Node.js", "React Native", "Expo", "Supabase", "Laravel", "Next.js"],
  },
  {
    period: "Feb 2024 – Present",
    company: "Simple Cloudology",
    location: "Remote",
    role: "Mobile Developer",
    description: [
      "Developed Volanta App (volanta.app), a high-performance cross-platform mobile application for iOS and Android with seamless user experiences.",
      "Built Project Cacti, a recipe and cooking app featuring offline access, creator content, and premium culinary experiences.",
      "Developed ParkSpot, a smart parking lot finder app with search functionality, maps integration, and rating system.",
      "Increased app store ratings through UI/UX optimizations and performance improvements.",
      "Integrated complex third-party APIs including payment systems, maps, and real-time features.",
      "Collaborated with cross-functional teams using Agile methodologies to deliver high-quality mobile applications.",
    ],
    tags: ["React Native", "iOS", "Android", "API Integration", "Agile"],
  },
  {
    period: "Jan 2022 – Dec 2024",
    company: "Indra Philippines, Inc",
    location: "Philippines",
    role: "Software Engineer",
    description: [
      "Flight Booking Platform: Backend development for airline booking, checkout and add-on services in Go and Python on Google Cloud, integrated with the Navitaire reservation system, plus the Angular booking app.",
      "Enterprise Middleware Project: Backend development using Node.js, Airflow, Cloud Run, BigQuery, and Load Balancers.",
      "Crew Commission: Frontend development utilizing Firebase and React.js for seamless user interfaces.",
      "Corporate IT Portal: Full Stack development implementing Next.js and Prisma for robust internal tools.",
    ],
    tags: ["Go", "Python", "Node.js", "Angular", "React.js", "Next.js", "Google Cloud"],
  },
  {
    period: "Jan 2020 – Nov 2021",
    company: "Simple Cloudology",
    location: "Remote",
    role: "Lead Developer",
    description: [
      "EHR System: Built offline and online electronic medical records app with e-prescription functionality using React Native and Expo.",
      "Therapute: Created therapist scheduling app with Google Meet and Zoom integration for virtual sessions.",
      "Mad Man Media: Led a team of 5 junior engineers in mobile development using Android Studio.",
      "Conducted code reviews, enforced coding standards, and mentored junior developers.",
    ],
    tags: ["React Native", "Expo", "Android Studio", "Team Leadership"],
  },
  {
    period: "Nov 2016 – Apr 2022",
    company: "CHINET",
    location: "Makati City",
    role: "Full Stack Developer",
    description: [
      "MDRecords (mdrecords.org): Full Stack development of Electronic Health Records system using Laravel, jQuery, AWS, Digital Ocean.",
      "Personalized Bible App: Mobile application development using Android Studio with Node.js backend.",
      "Built mobile applications and websites using React.js, React Native, Spring Framework, and PostgreSQL.",
    ],
    tags: ["Laravel", "AWS", "Android Studio", "React.js", "PostgreSQL"],
  },
];

/** "Project: what I did" with the project name set in bold. */
function ProjectLine({ text }: { text: string }) {
  const colon = text.indexOf(":");
  // Only a short lead-in counts as a project name; a colon deep in a sentence does not.
  if (colon === -1 || colon > 48) return <>{text}</>;
  return (
    <>
      <strong className="font-semibold text-slate-100">{text.slice(0, colon + 1)}</strong>
      {text.slice(colon + 1)}
    </>
  );
}

export function ExperienceSection() {
  const listRef = useRef<HTMLOListElement>(null);

  // The rail fills, and each job's marker lights up, as the list scrolls past the middle of the window.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const entries = Array.from(list.querySelectorAll<HTMLElement>(".timeline-entry"));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      entries.forEach((entry) => (entry.dataset.reached = "true"));
      return;
    }

    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.62;
      const rect = list.getBoundingClientRect();
      const fill = Math.min(1, Math.max(0, (line - rect.top) / rect.height));
      list.parentElement?.style.setProperty("--fill", fill.toFixed(4));
      entries.forEach((entry) => {
        entry.dataset.reached = String(entry.getBoundingClientRect().top + 14 < line);
      });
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
    };
  }, []);

  return (
    <section id="experience" className="border-t border-border bg-card py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading title="Experience">
          Where I&apos;ve worked and what I built there, current roles first.
        </SectionHeading>

        <div className="relative">
          {/* Rail: a faint track with a brighter fill that follows the scroll */}
          <div className="absolute bottom-0 left-[5px] top-2 w-px bg-border lg:left-[calc(25%+5px)]" aria-hidden>
            <div className="timeline-fill h-full w-px bg-gradient-to-b from-sky via-sky to-ember" />
          </div>

          <ol ref={listRef}>
          {experiences.map((exp) => (
            <li
              key={`${exp.company}-${exp.period}`}
              className="timeline-entry relative grid grid-cols-1 gap-x-10 gap-y-3 pb-16 pl-9 last:pb-0 lg:grid-cols-4 lg:pl-0"
            >
              <span
                className="timeline-node absolute left-0 top-2 h-[11px] w-[11px] rounded-full border border-slate-500 bg-card lg:left-1/4"
                aria-hidden
              />

              <p className="font-display text-lg font-medium tracking-wide text-slate-300 lg:pr-10 lg:text-right">
                {exp.period}
              </p>

              <div className="lg:col-span-3 lg:pl-12">
                <h3 className="font-display text-2xl font-bold text-white">{exp.role}</h3>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-300">
                  <span className="font-semibold">{exp.company}</span>
                  <span className="flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" aria-hidden />
                    {exp.location}
                  </span>
                </p>

                {Array.isArray(exp.description) ? (
                  <ul className="mt-5 max-w-3xl list-disc space-y-2 pl-5 leading-relaxed text-slate-300 marker:text-slate-600">
                    {exp.description.map((item) => (
                      <li key={item}>
                        <ProjectLine text={item} />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-5 max-w-3xl leading-relaxed text-slate-300">
                    <ProjectLine text={exp.description} />
                  </p>
                )}

                <ul className="mt-5 flex flex-wrap gap-2" aria-label="Skills used">
                  {exp.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full border border-border bg-white/[0.03] px-3 py-1 text-xs text-slate-300"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
          </ol>
        </div>

        <div className="mt-20 flex flex-col items-start justify-between gap-5 border-t border-border pt-10 sm:flex-row sm:items-center">
          <p className="text-slate-300">Detailed project history is available on request.</p>
          <Link
            href="/resume.pdf"
            target="_blank"
            download
            className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 font-display font-medium tracking-wide text-black transition-colors duration-300 hover:bg-gray-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Download className="h-4 w-4" aria-hidden />
            Download full résumé
          </Link>
        </div>
      </div>
    </section>
  );
}
