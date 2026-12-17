import type { Project } from '@/content/projects';

export function ProjectMeta({ project }: { project: Project }) {
  const items = [
    ['기간', project.period],
    ...(project.implementationMode ? [['구현', project.implementationMode]] : []),
    ['역할', project.role],
    ['환경', project.context],
    ['기술', project.stack.join(' · ')],
  ];

  return (
    <dl className="panel mobile-stack grid px-5 py-1 sm:px-6">
      {items.map(([label, value]) => (
        <div
          key={label}
          className="grid grid-cols-[3rem_minmax(0,1fr)] gap-3 border-b border-[var(--line)] py-3.5 text-sm leading-6 last:border-b-0"
        >
          <dt className="font-semibold text-[var(--secondary-ink)]">
            {label}
          </dt>
          <dd className="text-[var(--ink)]">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
