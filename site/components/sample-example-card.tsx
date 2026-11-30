import type { ProjectSampleExample } from "@/content/projects";

export function SampleExampleCard({
  example,
}: {
  example: ProjectSampleExample;
}) {
  return (
    <section
      aria-labelledby="sample-example-title"
      data-testid="project-sample-example"
      className="mt-12 border-t border-[var(--line)] pt-10"
    >
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-xs font-semibold tracking-[0.1em] text-[var(--secondary-ink)]">
          SAMPLE INPUT / OUTPUT
        </p>
        <h2
          id="sample-example-title"
          className="text-lg font-semibold tracking-[-0.02em] text-[var(--ink)] sm:text-xl"
        >
          {example.title}
        </h2>
      </div>

      <p className="mb-6 max-w-3xl text-sm leading-7 text-[var(--secondary-ink)]">
        {example.note}
      </p>

      <div className="mobile-stack grid gap-4 md:grid-cols-3">
        {example.stages.map((stage, index) => (
          <div
            key={stage.label}
            className="min-w-0 rounded-[1rem] border border-[var(--line)] p-5"
          >
            <p className="text-xs font-semibold tracking-[0.08em] text-[var(--secondary-ink)]">
              {String(index + 1).padStart(2, "0")} · {stage.label}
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
