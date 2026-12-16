import {
  ArrowUpRight,
  BookOpen,
  ChartNoAxesCombined,
  ClipboardCheck,
  Files,
  FileSpreadsheet,
  GraduationCap,
  ImageDown,
  MonitorDot,
  PanelsTopLeft,
  Smartphone,
  MessagesSquare,
  type LucideIcon,
} from 'lucide-react';
import { ProjectStatus } from '@/components/project-status';
import type { Project } from '@/content/projects';

const projectIcons: Record<string, LucideIcon> = {
  'academic-transfer-workflow': GraduationCap,
  'qms-approval-system': ClipboardCheck,
  'excel-data-converter': FileSpreadsheet,
  'wiki-knowledge-system': BookOpen,
  'production-quality-dashboard': PanelsTopLeft,
  'excel-export-optimization': ImageDown,
  'consumer-review-dashboard': MessagesSquare,
  'toki-status-tray': MonitorDot,
  'porta-mobile-remote': Smartphone,
  'market-research-agent': ChartNoAxesCombined,
};

export function ProjectRow({ project }: { project: Project }) {
  const titleId = `title-${project.slug}`;
  const actionId = `action-${project.slug}`;
  const Icon = projectIcons[project.slug] ?? Files;

  return (
    <li className="min-w-0">
      <a
        href={`/projects/${project.slug}`}
        aria-labelledby={`${titleId} ${actionId}`}
        className="project-card mobile-stack mobile-scroll-safe group flex h-full flex-col p-5 sm:p-7"
      >
        <div className="flex items-center gap-3">
          <Icon
            size={24}
            strokeWidth={1.75}
            className="shrink-0"
            aria-hidden="true"
          />
          <ProjectStatus
            projectKind={project.projectKind}
            verificationScope={project.verificationScope}
          />
          <ArrowUpRight
            aria-hidden="true"
            size={21}
            className="ml-auto shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </div>
        <h4
          id={titleId}
          className="mt-5 text-balance text-xl font-bold leading-snug tracking-[-0.035em] lg:text-[22px]"
        >
          {project.title.split(/(\S+·\S+)/).map((part, index) =>
            part.includes('·') ? (
              <span key={index} className="inline-block">
                {part}
              </span>
            ) : (
              part
            ),
          )}
        </h4>
        <p className="mt-2 mb-5 text-pretty text-sm leading-[1.8] tracking-tight text-[var(--secondary-ink)] sm:text-[15px]">
          {project.summary}
        </p>
        <p className="mt-auto border-t border-[var(--line)] pt-4 text-xs leading-5 text-[var(--secondary-ink)]">
          {project.stack.join(' · ')}
        </p>
        <span id={actionId} className="sr-only">
          프로젝트 보기
        </span>
      </a>
    </li>
  );
}
