import type { ReactNode } from 'react';

export function CaseStudySection({
  children,
  id,
  title,
}: {
  children: ReactNode;
  id: string;
  title: string;
}) {
  return (
    <section
      aria-labelledby={id}
      className="grid gap-4 border-t border-[var(--line)] py-8 md:grid-cols-[220px_minmax(0,1fr)] md:gap-8 md:py-10"
    >
      <h2
        id={id}
        tabIndex={-1}
        className="scroll-mt-6 break-words text-xl font-semibold tracking-tight sm:text-2xl"
      >
        {title}
      </h2>
      <div className="min-w-0 text-base leading-8 text-[var(--secondary-ink)]">
        {children}
      </div>
    </section>
  );
}
