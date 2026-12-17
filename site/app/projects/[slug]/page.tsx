import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { BeforeAfter } from '@/components/before-after';
import { CaseStudySection } from '@/components/case-study-section';
import { EvidenceList } from '@/components/evidence-list';
import { ProcessSteps } from '@/components/process-steps';
import { ProjectMeta } from '@/components/project-meta';
import { ProjectStatus } from '@/components/project-status';
import { ProjectSnapshotView } from '@/components/project-snapshot';
import { ProjectVisualGallery } from '@/components/project-visuals';
import { SystemArchitecture } from '@/components/system-architecture';
import { getProjectBySlug, projects } from '@/content/projects';

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const project = getProjectBySlug((await params).slug);

  if (!project) return {};

  return {
    title: `${project.title} | Jinwoo Kim`,
    description: project.summary,
    openGraph: { images: [] },
    twitter: { images: [] },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const project = getProjectBySlug((await params).slug);

  if (!project) notFound();

  const currentIndex = projects.findIndex(({ slug }) => slug === project.slug);
  const prevProject = projects[(currentIndex - 1 + projects.length) % projects.length];
  const nextProject = projects[(currentIndex + 1) % projects.length];
  const sections: Array<{
    id: string;
    linkText?: string;
    title: string;
    content: ReactNode;
  }> = [
    ...(project.discovery || project.decisions?.length
      ? [
          {
            id: 'approach',
            linkText: '원인과 판단',
            title: project.projectKind === '개인 프로젝트'
              ? '진행 기준과 판단'
              : '문제 원인과 설계 판단',
            content: (
              <div className="space-y-6">
                {project.discovery && <p>{project.discovery}</p>}
                {!!project.decisions?.length && <EvidenceList items={project.decisions} />}
              </div>
            ),
          },
        ]
      : []),
    ...(project.architecture
      ? [
          {
            id: 'system',
            linkText: '동작 구조',
            title: project.architecture.title ?? '동작 구조',
            content: <SystemArchitecture architecture={project.architecture} />,
          },
        ]
      : project.system?.length
        ? [
            {
              id: 'system',
              title: '동작 구조',
              content: <ProcessSteps steps={project.system} />,
            },
          ]
        : []),
    {
      id: 'verification',
      title: '확인 결과와 범위',
      content: (
        <div className="space-y-6">
          <div>
            <h3 className="mb-3 font-semibold text-[var(--ink)]">확인한 내용</h3>
            <EvidenceList items={project.verification} />
          </div>
          <div>
            <h3 className="mb-3 font-semibold text-[var(--ink)]">범위와 한계</h3>
            <EvidenceList items={project.limits} />
          </div>
        </div>
      ),
    },
  ];

  return (
    <main>
      <article className="site-container py-9 sm:py-14">
        <nav
          aria-label="경로"
          className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[var(--secondary-ink)]"
        >
          <a href="/#work" className="nav-link -ml-2 shrink-0">
            <ArrowLeft size={16} aria-hidden="true" /> 모든 프로젝트
          </a>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="min-w-0 break-words">{project.title}</span>
        </nav>

        <header className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)] lg:items-start">
          <div className="min-w-0">
            <ProjectStatus
              projectKind={project.projectKind}
              verificationScope={project.verificationScope}
            />
            <h1 className="page-title mt-4 text-balance">{project.title}</h1>
            <p className="mt-4 max-w-3xl text-base leading-8 text-[var(--secondary-ink)] sm:text-lg">
              {project.summary}
            </p>

            {project.links && project.links.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2.5">
                {project.links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target={link.external ? '_blank' : undefined}
                    rel={link.external ? 'noreferrer' : undefined}
                    className="action-link"
                  >
                    {link.label}
                    {link.external && <ArrowUpRight size={16} aria-hidden="true" />}
                  </a>
                ))}
              </div>
            )}
          </div>
          <ProjectMeta project={project} />
        </header>

        <nav
          aria-label="프로젝트 목차"
          className="mt-6 flex flex-wrap items-center gap-x-1 gap-y-0.5 border-t border-[var(--line)] pt-3"
        >
          <span className="mr-2 text-sm font-semibold">이 페이지</span>
          <a className="nav-link" href="#summary-title">
            핵심 변화
          </a>
          {!!project.visuals?.length && (
            <a className="nav-link" href="#project-visuals-title">
              화면 자료
            </a>
          )}
          {sections.map(({ id, title, linkText }) => (
            <a key={id} className="nav-link" href={`#${id}`}>
              {linkText ?? title}
            </a>
          ))}
        </nav>

        <section
          aria-labelledby="summary-title"
          data-testid="project-first-screen-summary"
          className="panel mt-5 p-5 sm:p-7"
        >
          <h2
            id="summary-title"
            tabIndex={-1}
            className="section-title mb-5 scroll-mt-6"
          >
            핵심 변화
          </h2>
          <ProjectSnapshotView snapshot={project.snapshot} />
          {!!project.comparison?.before.length && project.comparison.after.length > 0 && (
            <BeforeAfter comparison={project.comparison} />
          )}
        </section>

        {project.visuals && project.visuals.length > 0 && (
          <ProjectVisualGallery visuals={project.visuals} />
        )}

        <div className="mt-9 sm:mt-12">
          {sections.map(({ id, title, content }) => (
            <CaseStudySection key={id} id={id} title={title}>
              {content}
            </CaseStudySection>
          ))}
        </div>

        <nav
          aria-label="프로젝트 이동"
          className="grid gap-4 border-t border-[var(--line)] pt-7 sm:grid-cols-2"
        >
          <a
            href={`/projects/${prevProject.slug}`}
            className="project-card mobile-scroll-safe grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 p-5 sm:p-6"
          >
            <span className="project-arrow" aria-hidden="true">
              <ArrowLeft size={17} />
            </span>
            <div>
              <span className="text-sm font-semibold text-[var(--secondary-ink)]">
                이전 프로젝트
              </span>
              <strong className="mt-1 block text-lg tracking-tight sm:text-xl">
                {prevProject.title}
              </strong>
            </div>
          </a>
          <a
            href={`/projects/${nextProject.slug}`}
            className="project-card mobile-scroll-safe grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-5 sm:p-6"
          >
            <div className="text-right">
              <span className="text-sm font-semibold text-[var(--secondary-ink)]">
                다음 프로젝트
              </span>
              <strong className="mt-1 block text-lg tracking-tight sm:text-xl">
                {nextProject.title}
              </strong>
            </div>
            <span className="project-arrow" aria-hidden="true">
              <ArrowRight size={17} />
            </span>
          </a>
        </nav>
      </article>
    </main>
  );
}
