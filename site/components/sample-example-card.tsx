import type { ProjectSampleExample } from '@/content/projects';

export function SampleExampleCard({
  example,
}: {
  example: ProjectSampleExample;
}) {
  return (
    <section
      aria-labelledby="sample-example-title"
      data-testid="project-sample-example"
      className="mt-9 border-t border-[var(--line)] pt-8 sm:mt-12"
    >
      <h2
        id="sample-example-title"
        tabIndex={-1}
        className="section-title mb-3 scroll-mt-6"
      >
        {example.title}
      </h2>

      <p className="mb-6 max-w-3xl text-sm leading-7 text-[var(--secondary-ink)]">
        {example.note}
      </p>

      <div className="mobile-stack grid gap-4 md:grid-cols-3">
        {example.stages.map((stage, index) => (
          <div key={stage.label} className="panel min-w-0 p-5">
            <p className="text-xs font-semibold tracking-[0.08em] text-[var(--secondary-ink)]">
              {String(index + 1).padStart(2, '0')} · {stage.label}
            </p>
            <p className="mt-2 text-base font-semibold text-[var(--ink)]">
              {stage.heading}
            </p>
            <dl className="mt-4 grid gap-2.5 border-t border-[var(--line)] pt-3">
              {stage.rows.map((row) => (
                <div
                  key={`${stage.label}-${row.key}`}
                  className="grid gap-0.5 text-sm"
                >
                  <dt className="text-xs font-semibold text-[var(--secondary-ink)]">
                    {row.key}
                  </dt>
                  <dd className="leading-6 text-[var(--ink)]">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}
