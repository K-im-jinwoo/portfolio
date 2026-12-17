import { Bot, ChartColumn, MonitorCog } from 'lucide-react';
import { ScrollReveal } from '@/components/scroll-reveal';
import { Intro } from '@/components/intro';
import { WorkExplorer } from '@/components/work-explorer';
import { profile } from '@/content/profile';
import { showcase } from '@/content/showcase';
import './home.css';

const milestones = [
  [
    '2024.07 ~ 2026.01',
    '대학 학사·입학 시스템',
    '전과 신청 상태에 따라 수정과 결과 입력을 구분하고, 최종 승인 때 학적 반영 서비스를 호출하도록 연결했습니다.',
    'C# · ASP.NET WebForms · DevExpress · MSSQL',
  ],
  [
    '2025.08 ~ 2026.04',
    '품질관리 시스템 (QMS)',
    '검사·승인 화면을 개발했습니다. 설비 점검계획에서는 값을 고쳤다가 원래대로 돌리면 저장 대상에서 제외하도록 바꿨습니다.',
    'Next.js · React · TypeScript · DevExtreme · ExcelJS',
  ],
  [
    '2026.02 ~ 현재',
    '생산·품질 모니터링과 MES',
    '3월부터 AI와 개발 중인 웹의 현장 요구사항을 정리하고 조회값을 확인했습니다. WinForms MES에서는 검사 사진 수에 맞춰 Excel 셀 안의 공간을 나눴습니다.',
    'Next.js · React · Chart.js · C# · WinForms',
  ],
];

const expertise = [
  {
    title: '실무 사용',
    icon: MonitorCog,
    description:
      '대학 학사 시스템과 품질 검사·승인 화면을 개발하고 유지보수했습니다. MES에서는 검사 사진의 Excel 출력 방식을 개선했습니다.',
  },
  {
    title: '활용 경험',
    icon: ChartColumn,
    description:
      '산학 프로젝트에서 리뷰 차트 구현에 참여했습니다. 업무 화면에서는 기존 API와 저장 프로시저를 연동해 데이터를 조회했습니다.',
  },
  {
    title: 'AI 협업',
    icon: Bot,
    description:
      '생산 대시보드의 표시 기준과 개인 도구의 모바일 승인 절차를 정했습니다. AI가 구현한 화면의 수치와 iPhone에서 보낸 승인 응답을 확인했습니다.',
  },
] as const;

export default function HomePage() {
  const job = profile.experience[0];
  const edu = profile.education[0];
  return (
    <main className="portfolio">
      <Intro />
      <section
        className="career home-width mobile-stack"
        id="career"
        aria-labelledby="career-title"
      >
        <ScrollReveal>
          <h2 className="home-heading" id="career-title">
            경력
          </h2>
          <p className="employer">{job.organization}</p>
          <p className="job-period">{job.period.replace(' — ', ' ~ ')}</p>
          <div className="career-edu">
            <p className="career-edu-org">{edu.organization}</p>
            <p className="job-period">
              {edu.description} · {edu.period.replace(' — ', ' ~ ')}
            </p>
          </div>
        </ScrollReveal>
        <ol className="timeline">
          {milestones.map(([date, title, description, stack], index) => (
            <ScrollReveal as="li" key={title} delay={index * 90}>
              <p className="job-period">{date}</p>
              <h3>{title}</h3>
              <p className="text-[var(--secondary-ink)]">{description}</p>
              <p className="job-tools">{stack}</p>
            </ScrollReveal>
          ))}
        </ol>
      </section>
      <section className="skills" id="skills" aria-labelledby="skills-title">
        <div className="home-width">
          <ScrollReveal>
            <h2 className="home-heading" id="skills-title">기술 스택</h2>
          </ScrollReveal>
          <div className="skills-grid">
            {expertise.map(({ title, icon: Icon, description }, index) => (
              <ScrollReveal key={title} className="skill-group" delay={index * 90}>
                <h3>
                  <Icon aria-hidden="true" strokeWidth={1.6} />
                  <span>{title}</span>
                </h3>
                <p>{description}</p>
                <ul aria-label={`${title} 사용 기술`}>
                  {profile.skills[title].map((tool) => <li key={tool}>{tool}</li>)}
                </ul>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
      <WorkExplorer items={showcase} />
    </main>
  );
}
