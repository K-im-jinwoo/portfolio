import Link from 'next/link';
import { Intro } from '@/components/intro';
import { WorkExplorer } from '@/components/work-explorer';
import { profile } from '@/content/profile';
import { showcase } from '@/content/showcase';
import './home.css';

const milestones = [
  [
    '2024.07 ~ 2026.01',
    '학사·입학 시스템',
    '전과 신청과 승인, 학적 조회, 입학 전형을 담당하는 화면을 개발하고 유지보수했습니다.',
    'C# · ASP.NET · MSSQL',
  ],
  [
    '2025.08 ~ 2026.04',
    '품질관리 시스템',
    '검사 결과 입력과 승인 화면을 개발하고, 담당자 권한에 따라 처리할 수 있는 업무를 구분했습니다.',
    'React · TypeScript · Next.js',
  ],
  [
    '2026.02 ~ 현재',
    '생산·품질 모니터링과 MES',
    '태블릿에서 작업 지연과 불량 현황을 확인할 수 있게 하고, 검사표에 여러 장의 사진을 넣는 방식을 개선했습니다.',
    'React · Chart.js · C# · WinForms',
  ],
];

export default function HomePage() {
  const job = profile.experience[0];
  return (
    <main className="portfolio">
      <Intro />
      <section
        className="career home-width mobile-stack"
        id="career"
        aria-labelledby="career-title"
      >
        <div>
          <h2 className="home-heading" id="career-title">
            경력
          </h2>
          <p className="employer">{job.organization}</p>
          <p className="job-period">{job.period.replace(' — ', ' ~ ')}</p>
          <Link href="/about" prefetch={false} className="text-link">
            경력과 기술 더 보기
          </Link>
        </div>
        <ol className="timeline">
          {milestones.map(([date, title, description, stack]) => (
            <li key={title}>
              <p className="job-period">{date}</p>
              <h3>{title}</h3>
              <p className="text-[var(--secondary-ink)]">{description}</p>
              <p className="job-tools">{stack}</p>
            </li>
          ))}
        </ol>
      </section>
      <WorkExplorer items={showcase} />
    </main>
  );
}
