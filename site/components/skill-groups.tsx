type SkillGroupsProps = {
  skills: Record<string, readonly string[]>;
};

export function SkillGroups({ skills }: SkillGroupsProps) {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {Object.entries(skills).map(([group, items]) => (
        <section key={group} className="panel min-w-0 p-5">
          <h3 className="font-semibold">{group}</h3>
          <p className="mt-3 text-sm leading-7 text-[var(--secondary-ink)]">
            {items.join(" · ")}
          </p>
        </section>
      ))}
    </div>
  );
}
