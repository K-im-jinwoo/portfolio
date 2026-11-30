'use client';

import { useState } from 'react';
import { ProjectList } from '@/components/project-list';
import {
  additionalProjects,
  featuredProjects,
  getProjectsForTrack,
  roleTracks,
  type RoleTrackId,
} from '@/content/projects';

const trackOptions = [
  { id: 'all' as const, label: '전체 보기' },
  ...roleTracks,
];

export function WorkExplorer() {
  const [selectedTrack, setSelectedTrack] = useState<RoleTrackId>('all');
  const activeTrack = roleTracks.find(({ id }) => id === selectedTrack);
  const trackProjects = activeTrack ? getProjectsForTrack(activeTrack.id) : [];
  const projectCount = activeTrack
    ? trackProjects.length
    : featuredProjects.length + additionalProjects.length;

  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className="work-section scroll-mt-4 border-y border-[var(--line)] py-9 sm:py-12 lg:py-14"
    >
      <div className="site-container">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h2 id="work-title" className="section-title">
            프로젝트
          </h2>
          <p
            role="status"
            aria-atomic="true"
            className="text-sm font-medium text-[var(--secondary-ink)]"
          >
            {activeTrack?.label ?? '전체'} 사례 {projectCount}개
          </p>
        </div>

        <fieldset className="mb-7 mt-5 min-w-0 sm:mb-8">
          <legend className="sr-only">지원 직무별 사례 보기</legend>
          <div className="flex flex-wrap gap-2">
            {trackOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={selectedTrack === option.id}
                onClick={() => setSelectedTrack(option.id)}
                className="filter-button"
              >
                {option.label}
              </button>
            ))}
          </div>
          {activeTrack && (
            <p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--secondary-ink)]">
              {activeTrack.description}
            </p>
          )}
        </fieldset>

        {activeTrack ? (
          <ProjectList
            id="track-work-title"
            title="추천 사례"
            projects={trackProjects}
          />
        ) : (
          <div className="grid gap-9 sm:gap-12">
            <ProjectList
              id="featured-work-title"
              title="대표 사례"
              projects={featuredProjects}
            />
            <ProjectList
              id="additional-work-title"
              title="다른 프로젝트"
              projects={additionalProjects}
            />
          </div>
        )}
      </div>
    </section>
  );
}
