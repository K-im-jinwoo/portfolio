import { ArrowDown, ArrowRight } from 'lucide-react';
import { ProfilePortrait } from '@/components/profile-portrait';
import { WorkExplorer } from '@/components/work-explorer';
import { profile } from '@/content/profile';

export default function HomePage() {
  return (
    <main>
      <section
        data-testid="home-hero"
        className="site-container mobile-stack grid items-center gap-5 py-8 sm:py-10 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-16 lg:py-12"
      >
        <div>
          <p className="text-sm font-semibold text-[var(--secondary-ink)]">
            {profile.role}
          </p>
          <h1 className="page-title mt-4 max-w-[19ch] text-balance">
            {profile.headline}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-[var(--secondary-ink)] sm:text-lg sm:leading-8">
            학사·MES·QMS 운영 화면을 개발하고 유지보수합니다. 반복하는 Excel
            작업과 문서 검색은 자동화 도구로 개선합니다.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:mt-8">
            <a href="/#work" className="action-link action-primary">
              대표 사례 보기 <ArrowDown size={16} aria-hidden="true" />
            </a>
            <a href="/about" className="action-link">
              경력 및 기술 <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="panel flex items-center gap-4 p-3 lg:flex-col lg:justify-center lg:gap-4 lg:p-7 lg:text-center">
          <div className="w-16 shrink-0 lg:w-40">
            <ProfilePortrait />
          </div>
          <div>
            <p className="text-lg font-semibold tracking-tight">
              {profile.nameKo}
            </p>
            <p className="mt-0.5 text-sm text-[var(--secondary-ink)]">
              {profile.nameEn}
            </p>
          </div>
        </div>
      </section>

      <WorkExplorer />
    </main>
  );
}
