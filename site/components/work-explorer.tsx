"use client";

import { useState } from "react";
import { ProjectList } from "@/components/project-list";
import {
  additionalProjects,
  featuredProjects,
  getProjectsForTrack,
  roleTracks,
  type RoleTrackId,
} from "@/content/projects";

const trackOptions: Array<{ id: RoleTrackId; label: string }> = [
  { id: "all", label: "전체 보기" },
  ...roleTracks.map(({ id, label }) => ({ id, label })),
];

export function WorkExplorer() {
  const [selectedTrack, setSelectedTrack] = useState<RoleTrackId>("all");
  const activeTrack =
    selectedTrack === "all"
      ? undefined
      : roleTracks.find(({ id }) => id === selectedTrack);
  const trackProjects =
    selectedTrack === "all" ? [] : getProjectsForTrack(selectedTrack);

  return (
    <>
      <section
        id="work"
        aria-labelledby="featured-work-title"
        className="site-container scroll-mt-8 py-20 lg:pb-24 lg:pt-16"
      >
        <fieldset className="mb-12 border-y border-[var(--line)] py-6">
          <legend className="sr-only">지원 직무별 사례 보기</legend>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs font-semibold tracking-[0.08em] text-[var(--secondary-ink)]">
              ROLE FOCUS · 지원 직무별 추천 순서
            </p>
            <div className="flex flex-wrap gap-2">
              {trackOptions.map((option) => {
                const isSelected = selectedTrack === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedTrack(option.id)}
                    className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                      isSelected
                        ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--canvas)]"
                        : "border-[var(--line)] bg-[var(--canvas)] text-[var(--secondary-ink)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
          {activeTrack && (
            <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--secondary-ink)]">
              {activeTrack.description}
            </p>
          )}
        </fieldset>

        {activeTrack ? (
          <ProjectList
            id="featured-work-title"
            eyebrow="ROLE MATCHED WORK"
            title={`${activeTrack.label} 관련 사례`}
            projects={trackProjects}
          />
        ) : (
          <ProjectList
            id="featured-work-title"
            eyebrow="SELECTED WORK"
            title="주요 업무 시스템과 자동화 사례"
            projects={featuredProjects}
          />
        )}
      </section>

      {selectedTrack === "all" && (
        <section className="site-container pb-28">
          <ProjectList
            id="additional-work-title"
            eyebrow="MORE WORK"
            title="추가 업무·산학·개인 프로젝트"
            projects={additionalProjects}
          />
        </section>
      )}
    </>
  );
}
