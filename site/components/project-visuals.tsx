import type { ProjectVisual } from "@/content/projects";

/* oxlint-disable next/no-img-element */

export function ProjectVisualGallery({
  visuals,
}: {
  visuals: ProjectVisual[];
}) {
  const isSingle = visuals.length === 1;

  return (
    <section
      aria-labelledby="project-visuals-title"
      data-testid="project-visual-gallery"
      className="mt-12 border-t border-[var(--line)] pt-10"
    >
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-xs font-semibold tracking-[0.1em] text-[var(--secondary-ink)]">
          SCREENSHOTS &amp; DEMO
        </p>
        <h2
          id="project-visuals-title"
          className="text-lg font-semibold tracking-[-0.02em] text-[var(--ink)] sm:text-xl"
        >
          공개 가능한 샘플 화면
        </h2>
      </div>

      <div
        className={
          isSingle
            ? "grid gap-6"
            : "mobile-stack grid gap-6 sm:grid-cols-2"
        }
      >
        {visuals.map((visual) => (
          <figure
            key={visual.src}
            className="flex flex-col overflow-hidden rounded-[1.25rem] border border-[var(--line)] bg-[var(--canvas)]"
          >
            <div className="flex flex-1 items-center justify-center border-b border-[var(--line)] p-4 sm:p-6">
              <img
                src={visual.src}
                alt={visual.alt}
                className={
                  isSingle
                    ? "block h-auto w-full max-w-[380px] rounded-[0.875rem] border border-[var(--line)] object-contain"
                    : "block h-auto w-full max-w-[320px] rounded-[0.875rem] border border-[var(--line)] object-contain"
                }
              />
            </div>
            <figcaption className="p-4 sm:p-5">
              <p className="text-sm font-semibold text-[var(--ink)]">
                {visual.title}
              </p>
              <p className="mt-1.5 text-sm leading-6 text-[var(--secondary-ink)]">
                {visual.caption}
              </p>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
