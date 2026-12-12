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

const experiences: Experience[] = [
  {
    period: "Feb 2024 - Jul 2025",
    company: "Simple Cloudology",
    location: "Remote",
    role: "Mobile Developer",
    description:
      "Collaborated with cross-functional teams to conceptualize and launch high-performance mobile applications. Successfully increased app store ratings through UI/UX optimizations and streamlined development processes using agile methodologies. Maintained strict project budgets while integrating complex third-party APIs.",
    tags: ["Agile", "API Integration", "Mobile Optimization", "Budget Management"],
  },
  {
    period: "Jan 2022 - Aug 2023",
    company: "Indra Philippines, Inc",
    location: "Philippines",
    role: "Software Engineer",
    description: [
      "Enterprise Middleware Project: Backend development using Node.js, Airflow, Cloud Run, BigQuery, and Load Balancers.",
      "Crew Commission: Frontend development utilizing Firebase and React.js for seamless user interfaces.",
      "Corporate IT Portal: Full Stack development implementing Next.js and Prisma for robust internal tools.",
    ],
    tags: ["Node.js", "React.js", "Next.js", "Google Cloud", "Python"],
  },
  {
    period: "2016 - Apr 2022",
    company: "CHINET",
    location: "Makati City",
    role: "Full Stack Developer",
    description: [
      "MDRecords: Full Stack development leveraging Laravel, jQuery, AWS, and Digital Ocean for scalable deployment.",
      "Personalized Bible App: Mobile application development using Android Studio, Node.js backend, and optimized SQL/No-SQL database structures.",
    ],
    tags: ["Laravel", "AWS", "Android Studio", "SQL/No-SQL"],
  },
  {
    period: "Jan 2021 - Nov 2021",
    company: "Simple Cloudology",
    location: "Remote",
    role: "Lead Developer",
    description: [
      "EHR: Spearheaded development using React.js, Expo, and React Native for electronic health records systems.",
      "Mad Man Media: Led a team of 5 junior engineers in mobile development using Android Studio, ensuring code quality and timely delivery.",
    ],
    tags: ["React Native", "Expo", "Android Studio", "Team Leadership"],
  },
  {
    period: "Jan 2020 - Nov 2021",
    company: "Simple Cloudology",
    location: "Remote",
    role: "Lead Developer",
    description:
      "Project Therapute: Designed and developed a comprehensive solution using React Native, Xcode, Android Studio, and Node.js. Focused on creating a scalable architecture for mobile health applications.",
    tags: ["React Native", "Node.js", "Xcode"],
  },
];

/** "Project: what I did" with the project name set in bold. */
function ProjectLine({ text }: { text: string }) {
  const colon = text.indexOf(":");
  if (colon === -1) return <>{text}</>;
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
          Where I&apos;ve worked and what I built there, most recent first.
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
