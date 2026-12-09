import { ArrowDown, Mail } from 'lucide-react';
import { StudioRoom } from '@/components/studio-room';
import { WorkExplorer } from '@/components/work-explorer';
import { profile } from '@/content/profile';

export default function HomePage() {
  return (
    <main>
      <section
        data-testid="home-hero"
        className="site-container mobile-stack space-y-3.5 py-4 sm:space-y-4 sm:py-5 lg:py-5"
      >
        {/* Fast-Track Bar */}
        <div className="flex flex-col gap-3.5 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--secondary-ink)]">
              {profile.nameKo} · {profile.role}
            </p>
            <h1 className="page-title mt-1.5 max-w-[26ch] text-balance !text-[clamp(1.5rem,2.45vw,2.15rem)]">
              {profile.headline}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[var(--secondary-ink)] sm:text-base sm:leading-6">
              학사·MES·QMS 운영 화면을 개발하고 유지보수합니다. 반복하는 Excel
              작업과 문서 검색은 자동화 도구로 개선합니다.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <a href="/#work" className="action-link action-primary">
              대표 사례 보기 <ArrowDown size={16} aria-hidden="true" />
            </a>
            <a href="#contact" className="action-link">
              <Mail size={16} aria-hidden="true" /> 연락하기
            </a>
          </div>
        </div>

        {/* Single-column Wide Interactive Studio Card */}
        <StudioRoom />
      </section>

      <WorkExplorer />
    </main>
  );
}
