import type { ReactNode } from "react";

interface SectionHeadingProps {
  title: string;
  /** One or two sentences that say what the section holds. */
  children?: ReactNode;
}

/** The heading every section below the hero opens with. */
export function SectionHeading({ title, children }: SectionHeadingProps) {
  return (
    <header className="mb-14 max-w-2xl">
      <h2 className="font-display text-4xl font-bold uppercase tracking-tight text-white md:text-6xl">
        {title}
      </h2>
      {children && <p className="mt-5 text-lg leading-relaxed text-slate-300">{children}</p>}
    </header>
  );
}
