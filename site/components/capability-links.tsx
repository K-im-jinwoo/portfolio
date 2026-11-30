import { ArrowUpRight } from 'lucide-react';

export type CapabilityLink = {
  title: string;
  description: string;
  href: string;
};

export function CapabilityLinks({ items }: { items: CapabilityLink[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item.href} className="min-w-0">
          <a
            href={item.href}
            className="project-card grid h-full grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-5"
          >
            <div>
              <h3 className="font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm leading-7 text-[var(--secondary-ink)]">
                {item.description}
              </p>
            </div>
            <span className="project-arrow" aria-hidden="true">
              <ArrowUpRight size={17} />
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
