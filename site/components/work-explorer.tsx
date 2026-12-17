'use client';

import Image from 'next/image';
import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ScrollReveal } from '@/components/scroll-reveal';
import type { ShowcaseItem } from '@/content/showcase';

const categories = [
  { label: '전체', kind: null },
  { label: '업무', kind: '업무 프로젝트' },
  { label: 'AI·개인', kind: '개인 프로젝트' },
  { label: '산학', kind: '산학 프로젝트' },
] as const;

type Filter = (typeof categories)[number]['kind'];

export function WorkExplorer({ items }: { items: ShowcaseItem[] }) {
  const [filter, setFilter] = useState<Filter>(null);
  const restoreY = useRef<number | null>(null);

  useLayoutEffect(() => {
    const saved = history.state;
    const category = categories.find(({ kind }) => kind === saved?.portfolioFilter);
    if (category && Number.isFinite(saved.portfolioY)) {
      restoreY.current = saved.portfolioY;
      setFilter(category.kind);
      return;
    }
    if (window.location.hash !== '#work' || !document.fonts?.ready) return;
    const controller = new AbortController();
    const { signal } = controller;
    const cancel = () => controller.abort();
    window.addEventListener('wheel', cancel, { signal, passive: true });
    window.addEventListener('touchstart', cancel, { signal, passive: true });
    window.addEventListener('keydown', cancel, { signal });
    document.fonts.ready.then(() => {
      if (signal.aborted) return;
      cancel();
      // Retarget the native fragment scroll after font reflow without interrupting it.
      if (window.location.hash === '#work') {
        document.getElementById('work')?.scrollIntoView();
      }
    });
    return cancel;
  }, []);

  useLayoutEffect(() => {
    // Wait for the filtered grid to lay out before overriding fragment scrolling.
    const top = restoreY.current;
    if (top === null) return;
    const frame = requestAnimationFrame(() => {
      window.scrollTo({ top, behavior: 'instant' });
      restoreY.current = null;
    });
    return () => cancelAnimationFrame(frame);
  }, [filter]);

  const byKind = (kind: Filter) =>
    kind ? items.filter((item) => item.kind === kind) : items;

  return (
    <section id="work" tabIndex={-1} aria-labelledby="work-title">
      <div className="home-width gallery">
        <div className="work-bar">
          <h2 id="work-title" className="home-heading">프로젝트</h2>
          <div className="work-filters" role="group" aria-label="프로젝트 분류">
            {categories.map(({ label, kind }) => (
              <button
                key={label}
                type="button"
                aria-pressed={filter === kind}
                onClick={() => setFilter(kind)}
              >
                {label}<sup>{String(byKind(kind).length).padStart(2, '0')}</sup>
              </button>
            ))}
          </div>
        </div>
        <div className="work-grid" data-featured={filter === null}>
          {byKind(filter).map((item, index) => (
            <ScrollReveal
              as="article"
              key={item.slug}
              delay={(index % 2) * 90}
              className={item.wide ? 'wide' : ''}
            >
              <a
                className="work-card"
                href={'/projects/' + item.slug}
                aria-label={item.title + ' 자세히 보기'}
                onClick={() => {
                  history.replaceState(
                    { ...history.state, portfolioFilter: filter, portfolioY: window.scrollY },
                    '',
                  );
                }}
              >
                <figure>
                  <Image
                    unoptimized
                    loading="eager"
                    src={item.image}
                    width="1280"
                    height="820"
                    alt=""
                  />
                  <figcaption>{item.caption}</figcaption>
                </figure>
                <div className="work-copy">
                  <p className="work-meta">
                    {[item.kind, item.note, item.period].filter(Boolean).join(' · ')}
                  </p>
                  <h3>{item.title}</h3>
                  <p className="work-change">{item.result}</p>
                  <span className="text-link">
                    자세히 보기 <ArrowUpRight aria-hidden="true" size={19} />
                  </span>
                </div>
              </a>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
