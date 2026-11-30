import type { Project } from '@/content/projects';

export function ProjectMeta({ project }: { project: Project }) {
  const items = [
    ['기간', project.period],
    ['역할', project.role],
    ['환경', project.context],
    ['기술', project.stack.join(' · ')],
  ];

  return (
    <dl className="mobile-stack grid gap-x-5 border-y border-[var(--line)] sm:grid-cols-2 lg:grid-cols-4">
      {items.map(([label, value]) => (
        <div
          key={label}
          className="min-w-0 border-b border-[var(--line)] py-3.5 last:border-b-0 sm:[&:nth-child(3)]:border-b-0 lg:border-b-0"
        >
          <dt className="text-xs font-semibold text-[var(--secondary-ink)]">
            {label}
          </dt>
          <dd className="mt-1 text-sm leading-6 text-[var(--ink)]">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
