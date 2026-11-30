import type { ProjectSnapshot } from '@/content/projects';

export function ProjectSnapshotView({
  snapshot,
}: {
  snapshot: ProjectSnapshot;
}) {
  const items = [
    ['문제', snapshot.problem],
    ['내 역할', snapshot.role],
    ['핵심 변화', snapshot.change],
    ['확인된 범위', snapshot.scope],
  ] as const;

  return (
    <dl className="grid gap-x-7 gap-y-5 sm:grid-cols-2">
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0 border-t border-[var(--line)] pt-3">
          <dt className="text-sm font-semibold">{label}</dt>
          <dd className="mt-2 text-sm leading-7 text-[var(--secondary-ink)] sm:text-base">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
