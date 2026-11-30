import { ArrowUpRight } from 'lucide-react';
import { ProjectStatus } from '@/components/project-status';
import type { Project } from '@/content/projects';

export function ProjectRow({ project }: { project: Project }) {
  const titleId = `title-${project.slug}`;
  const actionId = `action-${project.slug}`;

  return (
    <li className="min-w-0">
      <a
        href={`/projects/${project.slug}`}
        aria-labelledby={`${titleId} ${actionId}`}
        className="project-card mobile-stack mobile-scroll-safe group flex h-full flex-col gap-3 p-5 sm:p-6"
      >
        <ProjectStatus
          projectKind={project.projectKind}
          verificationScope={project.verificationScope}
        />
        <h4
          id={titleId}
          className="text-lg font-semibold leading-snug tracking-tight sm:text-xl"
        >
          {project.title}
        </h4>
        <p className="text-sm leading-7 text-[var(--secondary-ink)]">
          {project.summary}
        </p>
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-[var(--line)] pt-3">
          <p className="text-xs leading-5 text-[var(--secondary-ink)]">
            {project.stack.join(' · ')}
          </p>
          <span className="project-arrow" aria-hidden="true">
            <ArrowUpRight size={17} />
          </span>
          <span id={actionId} className="sr-only">
            프로젝트 보기
          </span>
        </div>
      </a>
    </li>
  );
}
