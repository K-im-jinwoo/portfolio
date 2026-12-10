import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { StudioEntryCard } from '@/components/studio-entry-card';
import { WorkExplorer } from '@/components/work-explorer';
import { profile } from '@/content/profile';

export default function HomePage() {
  return (
    <main>
      <section data-testid="home-hero" className="site-container py-5 sm:py-7 lg:py-8">
        <div className="mobile-stack grid items-center gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-10">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--secondary-ink)]">{profile.role}</p>
            <h1 className="page-title mt-2 max-w-[21ch] text-balance !text-[clamp(1.65rem,2.75vw,2.4rem)]">
              {profile.headline}
            </h1>
            <p className="mt-3 max-w-[54ch] text-sm leading-6 text-[var(--secondary-ink)] sm:text-base sm:leading-7">
              학사·MES·QMS 운영 화면을 개발하고 유지보수합니다. 반복되는 Excel 코드 변환과
              문서 정리는 AI 도구로 자동화해 실제로 쓰면서 확인합니다.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <a href="/#work" className="action-link action-primary">
                대표 사례 보기 <ArrowDown size={16} aria-hidden="true" />
              </a>
              <a href="/studio" className="action-link">
                작업실 들어가기 <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
          <StudioEntryCard />
        </div>
      </section>
      <WorkExplorer />
    </main>
  );
}
