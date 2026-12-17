import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { BeforeAfter } from '@/components/before-after';
import { CaseStudySection } from '@/components/case-study-section';
import { EvidenceCapture } from '@/components/evidence-capture';
import { EvidenceList } from '@/components/evidence-list';
import { ImpactMetrics } from '@/components/impact-metrics';
import { ProcessSteps } from '@/components/process-steps';
import { ProjectMeta } from '@/components/project-meta';
import { ProjectStatus } from '@/components/project-status';
import { ProjectSnapshotView } from '@/components/project-snapshot';
import { ProjectVisualGallery } from '@/components/project-visuals';
import { SampleExampleCard } from '@/components/sample-example-card';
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
    ...(project.comparison?.before.length && project.comparison.after.length
      ? [
          {
            id: 'comparison',
            title: '개선 전후',
            content: <BeforeAfter comparison={project.comparison} />,
          },
        ]
      : []),
    ...(project.discovery
      ? [
          {
            id: 'background',
            title: '업무 배경',
            content: <p>{project.discovery}</p>,
          },
        ]
      : []),
    ...(project.decisions?.length
      ? [
          {
            id: 'implementation',
            linkText: '구현',
            title: '구현 내용과 선택 배경',
            content: <EvidenceList items={project.decisions} />,
          },
        ]
      : []),
    ...(project.architecture
      ? [
          {
            id: 'system',
            linkText: '시스템 구조',
            title: project.architecture.title ?? '수집·정제·질의 구조',
            content: <SystemArchitecture architecture={project.architecture} />,
          },
        ]
      : project.system?.length
        ? [
            {
              id: 'system',
              title: '실제 시스템',
              content: <ProcessSteps steps={project.system} />,
            },
          ]
        : []),
    {
      id: 'verification',
      title: '확인 기록',
      content: (
        <div className="grid gap-10">
          <EvidenceList items={project.verification} />
          {project.evidence && <EvidenceCapture evidence={project.evidence} />}
        </div>
      ),
    },
    {
      id: 'scope',
      linkText: '적용 범위',
      title: '적용 범위와 한계',
      content: <EvidenceList items={project.limits} />,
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
          <a className="nav-link" href="#snapshot-title">
            요약
          </a>
          {!!project.visuals?.length && (
            <a className="nav-link" href="#project-visuals-title">
              샘플 화면
            </a>
          )}
          {project.sampleExample && (
            <a className="nav-link" href="#sample-example-title">
              변환 예시
            </a>
          )}
          {sections.map(({ id, title, linkText }) => (
            <a key={id} className="nav-link" href={`#${id}`}>
              {linkText ?? title}
            </a>
          ))}
        </nav>

        <section
          aria-labelledby="snapshot-title"
          data-testid="project-first-screen-summary"
          className="panel mt-5 p-5 sm:p-7"
        >
          <h2
            id="snapshot-title"
            tabIndex={-1}
            className="section-title mb-5 scroll-mt-6"
          >
            한눈에 보는 결과
          </h2>
          <ProjectSnapshotView snapshot={project.snapshot} />
        </section>

        {project.visuals && project.visuals.length > 0 && (
          <ProjectVisualGallery visuals={project.visuals} />
        )}

        {project.sampleExample && (
          <SampleExampleCard example={project.sampleExample} />
        )}

        {project.metrics.length > 0 && (
          <div className="mt-14">
            <ImpactMetrics metrics={project.metrics} />
          </div>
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
