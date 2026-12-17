import type { ProjectComparison } from "@/content/projects";

export function BeforeAfter({
  comparison,
}: {
  comparison: ProjectComparison;
}) {
  const columns = [
    { label: "기존 문제", items: comparison.before },
    { label: "변경 후", items: comparison.after },
  ];

  return (
    <div className="mt-5 grid border-t border-[var(--line)] md:grid-cols-2">
      {columns.map((column) => (
        <div
          key={column.label}
          className="min-w-0 border-[var(--line)] pt-5 first:border-b first:pb-5 md:first:border-r md:first:border-b-0 md:first:pr-7 md:first:pb-0 md:last:pl-7"
        >
          <h3 className="text-sm font-semibold text-[var(--ink)]">
            {column.label}
          </h3>
          <ul className="mt-4 space-y-3">
            {column.items.map((item) => (
              <li key={item} className="flex gap-3 text-base leading-7">
                <span aria-hidden="true" className="text-[var(--secondary-ink)]">
                  —
                </span>
                <span className="min-w-0">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
