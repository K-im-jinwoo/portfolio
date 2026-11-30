import { ArrowUpRight } from 'lucide-react';
import type { ProjectVisual } from '@/content/projects';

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
      className="mt-9 border-t border-[var(--line)] pt-8 sm:mt-12"
    >
      <h2
        id="project-visuals-title"
        tabIndex={-1}
        className="section-title mb-5 scroll-mt-6"
      >
        공개 가능한 샘플 화면
      </h2>
      <div
        className={
          isSingle ? 'grid gap-4' : 'mobile-stack grid gap-4 sm:grid-cols-2'
        }
      >
        {visuals.map((visual) => (
          <figure key={visual.src} className="panel flex min-w-0 flex-col">
            <div className="flex flex-1 items-center justify-center p-4 sm:p-6">
              <img
                src={visual.src}
                alt={visual.alt}
                className="block max-h-[30rem] w-auto max-w-full object-contain"
              />
            </div>
            <figcaption className="border-t border-[var(--line)] p-4 sm:p-5">
              <p className="font-semibold">{visual.title}</p>
              <p className="mt-1.5 text-sm leading-7 text-[var(--secondary-ink)]">
                {visual.caption}
              </p>
              <a
                href={visual.src}
                target="_blank"
                rel="noreferrer"
                aria-label={`${visual.title} 원본 이미지 보기 (새 탭)`}
                className="nav-link -ml-2 mt-1"
              >
                원본 이미지 보기 <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
