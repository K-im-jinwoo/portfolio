import type { Project } from '@/content/projects';
import { ProjectRow } from '@/components/project-row';

export function ProjectList({
  id,
  projects,
  title,
}: {
  id: string;
  projects: Project[];
  title: string;
}) {
  return (
    <section aria-labelledby={id}>
      <h3
        id={id}
        className="mb-4 text-lg font-semibold tracking-tight sm:text-xl"
      >
        {title}
      </h3>
      <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        {projects.map((project) => (
          <ProjectRow key={project.slug} project={project} />
        ))}
      </ul>
    </section>
  );
}
