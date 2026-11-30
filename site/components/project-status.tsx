import type { Project } from '@/content/projects';

export function ProjectStatus({
  projectKind,
  verificationScope,
}: Pick<Project, 'projectKind' | 'verificationScope'>) {
  return (
    <span className="flex flex-wrap items-center gap-2 text-xs font-medium">
      <span className="project-kind">{projectKind}</span>
      <span
        data-testid="verification-scope-badge"
        className="text-[var(--secondary-ink)]"
      >
        {verificationScope}
      </span>
    </span>
  );
}
