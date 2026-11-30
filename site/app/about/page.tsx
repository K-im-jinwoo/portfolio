import { CapabilityLinks } from '@/components/capability-links';
import { CareerTimeline } from '@/components/career-timeline';
import { ProfilePortrait } from '@/components/profile-portrait';
import { SkillGroups } from '@/components/skill-groups';
import { capabilities, profile } from '@/content/profile';

export default function AboutPage() {
  return (
    <main className="site-container pb-14 sm:pb-20">
      <section className="mobile-stack grid items-center gap-6 py-10 sm:py-14 md:grid-cols-[minmax(0,1fr)_200px] md:gap-12 lg:py-16">
        <div>
          <p className="text-sm font-semibold text-[var(--secondary-ink)]">
            {profile.nameKo} · {profile.nameEn}
          </p>
          <h1 className="page-title mt-3">경력과 기술</h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-[var(--secondary-ink)]">
            {profile.intro}
          </p>
        </div>
        <div className="hidden md:block">
          <ProfilePortrait />
        </div>
      </section>

      <section
        className="border-t border-[var(--line)] py-9 sm:py-12"
        aria-label="경력 및 학력"
      >
        <CareerTimeline
          experience={profile.experience}
          education={profile.education}
        />
      </section>

      <section
        className="border-t border-[var(--line)] py-9 sm:py-12"
        aria-labelledby="capabilities-title"
      >
        <h2 id="capabilities-title" className="section-title mb-5">
          주요 경험
        </h2>
        <CapabilityLinks items={capabilities} />
      </section>

      <section
        className="border-t border-[var(--line)] py-9 sm:py-12"
        aria-labelledby="skills-title"
      >
        <h2 id="skills-title" className="section-title mb-5">
          기술 스택
        </h2>
        <SkillGroups skills={profile.skills} />
      </section>
    </main>
  );
}
