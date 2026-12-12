import { SectionHeading } from "@/components/common/SectionHeading";

const skills = [
  {
    title: "Mobile development",
    items: ["React Native", "Flutter", "iOS (Swift)", "Android (Kotlin)", "Expo", "Mobile UI/UX principles"],
  },
  {
    title: "Front-end web",
    items: ["HTML5", "CSS3", "React.js", "Next.js", "TypeScript", "Tailwind CSS", "Bootstrap", "Material UI"],
  },
  {
    title: "Back end and cloud",
    items: ["Node.js", "Express", "Python", "Django", "PostgreSQL", "MongoDB", "Firebase", "AWS", "Docker"],
  },
  {
    title: "Tools and workflow",
    items: ["Git", "GitHub/GitLab", "Jira", "Figma", "Agile/Scrum", "CI/CD pipelines", "Unit testing"],
  },
];

const facts = [
  { label: "Experience", value: "8+ years" },
  { label: "Nationality", value: "Filipino" },
  { label: "Works", value: "Remotely, worldwide" },
];

export function AboutSection() {
  return (
    <section id="about" className="border-t border-border bg-background py-24 lg:py-32">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-x-16 gap-y-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-5">
          <SectionHeading title="About" />

          <p className="-mt-6 text-xl leading-relaxed text-slate-200">
            I&apos;m Johnley Mark, a mobile and full-stack developer. I specialize in
            high-performance mobile apps and the web systems behind them, and I keep
            learning so each product ships better than the last.
          </p>

          <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-border pt-8">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt className="text-sm text-muted-foreground">{fact.label}</dt>
                <dd className="mt-1 font-display text-xl font-medium text-white">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <dl className="grid grid-cols-1 gap-x-12 sm:grid-cols-2 lg:col-span-7 lg:pt-3">
          {skills.map((skill) => (
            <div key={skill.title} className="border-t border-border py-7">
              <dt className="font-display text-xl font-medium text-white">{skill.title}</dt>
              <dd className="mt-3 leading-relaxed text-slate-300">{skill.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
