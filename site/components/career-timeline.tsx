type TimelineItem = {
  description: string;
  organization: string;
  period: string;
};

type CareerTimelineProps = {
  education: readonly TimelineItem[];
  experience: readonly TimelineItem[];
};

function TimelineGroup({
  items,
  title,
}: {
  items: readonly TimelineItem[];
  title: string;
}) {
  return (
    <section>
      <h2 className="section-title">
        {title}
      </h2>
      <ol className="mt-5">
        {items.map((item) => (
          <li
            key={`${item.period}-${item.organization}`}
            className="panel grid gap-2 p-5"
          >
            <span className="text-sm text-[var(--secondary-ink)]">
              {item.period}
            </span>
            <div>
              <strong className="text-lg text-[var(--ink)]">
                {item.organization}
              </strong>
              <p className="mt-2 text-sm leading-7 text-[var(--secondary-ink)]">
                {item.description}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function CareerTimeline({
  education,
  experience,
}: CareerTimelineProps) {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <TimelineGroup title="경력" items={experience} />
      <TimelineGroup title="학력" items={education} />
    </div>
  );
}
