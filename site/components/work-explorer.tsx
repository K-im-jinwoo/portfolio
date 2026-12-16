'use client';

import Image from 'next/image';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from 'react';
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
} from 'lucide-react';
import type { ShowcaseItem } from '@/content/showcase';
import { animateHomeScroll } from '@/lib/home-scroll';

const desktop = '(min-width: 960px) and (min-height: 600px)';
const number = (n: number) => String(n).padStart(2, '0');

export function WorkExplorer({ items }: { items: ShowcaseItem[] }) {
  const root = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);
  const active = useRef(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const count = items.length;

  const select = useCallback(
    (next: number) => {
      if (next < 0 || next >= count || next === active.current) return;
      const panel = root.current;
      const old = active.current;
      active.current = next;
      setCurrent(next);
      if (!panel || !window.matchMedia?.(desktop).matches) return;
      const slides = panel.querySelectorAll<HTMLElement>('.work-slide');
      const dir = next > old ? 1 : -1;
      slides.forEach((slide) =>
        slide.getAnimations({ subtree: true }).forEach((a) => a.cancel()),
      );
      const before = slides[old],
        after = slides[next];
      const opts = { duration: 490, easing: 'cubic-bezier(.22,.72,.18,1)' };
      before.animate(
        [{ visibility: 'visible' }, { visibility: 'visible' }],
        opts,
      );
      const shift = (x: number) => ({ transform: 'translateX(' + x + '%)' });
      before.querySelector('img')?.animate([shift(0), shift(-105 * dir)], opts);
      after.querySelector('img')?.animate([shift(105 * dir), shift(0)], opts);
      before
        .querySelector('.work-copy')
        ?.animate(
          [{ opacity: 1 }, { opacity: 0, offset: 0.18 }, { opacity: 0 }],
          { duration: 490 },
        );
      after.querySelector('.work-copy')?.animate(
        [
          { opacity: 0, ...shift(dir * 7) },
          { opacity: 1, ...shift(0) },
        ],
        { ...opts, delay: 90, duration: 345, fill: 'backwards' },
      );
    },
    [count],
  );

  useEffect(() => {
    const panel = root.current;
    if (!panel || !window.matchMedia) return;
    const wide = window.matchMedia(desktop);
    const saved = history.state?.portfolioProject;
    const savedTop = history.state?.portfolioTop;
    let restore: number | undefined;
    if (saved) {
      const i = items.findIndex((item) => item.slug === saved);
      if (i >= 0) {
        restore = requestAnimationFrame(() => {
          active.current = i;
          setCurrent(i);
          // Native fragment restoration can reset the viewport to the start of #work.
          const card = panel.querySelectorAll<HTMLElement>('.work-slide')[i];
          if (
            card &&
            Number.isFinite(savedTop) &&
            performance
              .getEntriesByType('navigation')
              .some(
                (entry) =>
                  (entry as PerformanceNavigationTiming).type === 'back_forward',
              )
          ) {
            window.scrollTo({
              top: window.scrollY + card.getBoundingClientRect().top - savedTop,
              behavior: 'instant',
            });
          }
        });
      }
    }

    const intro = document.getElementById('intro');
    const career = document.getElementById('career');
    // Include the bottom of a tall section so a short screen never skips text.
    function sectionStep(dir: number) {
      if (!career || intro?.dataset.opening !== 'false') return;
      const { top, bottom, height } = career.getBoundingClientRect();
      if (bottom < -2) return; // Inside the project list or footer.
      const stops = [-scrollY];
      if (top + scrollY > innerHeight) stops.push(top - innerHeight);
      stops.push(top);
      if (height > innerHeight) stops.push(bottom - innerHeight);
      stops.push(bottom);
      if (dir < 0) stops.reverse();
      const step = stops.find((distance) => distance * dir > 2);
      if (step && Math.abs(step) <= innerHeight + 2) return step;
    }

    let cancelScroll: (() => void) | undefined;
    let landing = false;
    function stopScroll() {
      cancelScroll?.();
      cancelScroll = undefined;
      landing = false;
    }
    function moveSection(distance: number) {
      stopScroll();
      landing = true;
      const duration = Math.min(680, 340 + 340 * Math.abs(distance) / innerHeight);
      cancelScroll = animateHomeScroll(scrollY + distance, duration, () => {
        cancelScroll = undefined;
      });
    }

    let touch: Touch | undefined;
    let moved = false;
    function touchStart(event: TouchEvent) {
      moved = false;
      touch =
        event.touches.length === 1 &&
        intro?.dataset.opening === 'false' &&
        (window.visualViewport?.scale ?? 1) <= 1
          ? event.touches[0]
          : undefined;
    }
    function touchMove(event: TouchEvent) {
      if (!touch || !event.cancelable || event.touches.length !== 1) return;
      if (moved) {
        event.preventDefault();
        return;
      }
      const dx = touch.clientX - event.touches[0].clientX;
      const dy = touch.clientY - event.touches[0].clientY;
      const step = Math.abs(dy) > Math.abs(dx) && sectionStep(Math.sign(dy));
      if (!step) {
        touch = undefined;
        return;
      }
      event.preventDefault();
      if (Math.abs(dy) < 38) return;
      moved = true;
      moveSection(step);
    }

    let lockUntil = 0,
      lastWheel = 0,
      lastDirection = 0,
      total = 0;
    function wheel(event: WheelEvent) {
      if (
        !wide.matches ||
        !panel ||
        event.defaultPrevented ||
        intro?.dataset.opening === 'true' ||
        event.ctrlKey ||
        event.metaKey ||
        !event.cancelable
      )
        return;
      const { top, height } = panel.getBoundingClientRect();
      const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      const delta =
        (horizontal ? event.deltaX : event.deltaY) *
        (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
      if (!delta) return;
      const now = performance.now(),
        dir = Math.sign(delta);
      const continuing = now - lastWheel < 150 && lastDirection === dir;
      if (!continuing) total = 0;
      lastDirection = dir;
      lastWheel = now;
      if (landing) {
        // Swallow the trackpad tail so landing on #work keeps project 01.
        if (continuing || cancelScroll) {
          event.preventDefault();
          return;
        }
        landing = false;
      }
      if (now < lockUntil) {
        event.preventDefault();
        return;
      }
      if (!horizontal && (top > 2 || active.current === 0)) {
        const step = sectionStep(dir);
        if (step) {
          event.preventDefault();
          total += delta;
          if (Math.abs(total) < 35) return;
          total = 0;
          moveSection(step);
          return;
        }
      }
      if (horizontal) {
        if (!panel.contains(event.target as Node)) return;
      } else {
        if (height > innerHeight + 2) return;
        if (Math.abs(top) > 2) {
          if (
            Math.sign(delta) !== Math.sign(top) ||
            Math.abs(delta) < Math.abs(top)
          )
            return;
          event.preventDefault();
          moveSection(top);
          return;
        }
      }
      const next = active.current + dir;
      if (next < 0 || next >= count) return;
      event.preventDefault();
      total += delta;
      if (Math.abs(total) < 35) return;
      total = 0;
      lockUntil = now + 480;
      select(next);
    }
    function key(event: KeyboardEvent) {
      if (
        !panel ||
        !wide.matches ||
        event.altKey ||
        event.metaKey ||
        event.ctrlKey
      )
        return;
      const { top, bottom } = panel.getBoundingClientRect();
      if (
        !panel.contains(document.activeElement) &&
        (top > 100 || bottom < innerHeight / 2)
      )
        return;
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const focusThumb = panel.querySelector(
        '.work-thumbs :focus, .work-slide :focus',
      );
      select(active.current + (event.key === 'ArrowRight' ? 1 : -1));
      if (focusThumb)
        panel
          .querySelectorAll<HTMLButtonElement>('.work-thumbs button')
          [active.current].focus({ preventScroll: true });
    }
    window.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('pointerdown', stopScroll);
    window.addEventListener('keydown', stopScroll);
    window.addEventListener('touchstart', touchStart, { passive: true });
    window.addEventListener('touchmove', touchMove, { passive: false });
    window.addEventListener('keydown', key);
    return () => {
      stopScroll();
      window.removeEventListener('pointerdown', stopScroll);
      window.removeEventListener('keydown', stopScroll);
      if (restore !== undefined) cancelAnimationFrame(restore);
      window.removeEventListener('wheel', wheel);
      window.removeEventListener('touchstart', touchStart);
      window.removeEventListener('touchmove', touchMove);
      window.removeEventListener('keydown', key);
    };
  }, [items, count, select]);

  function dragStart(event: PointerEvent<HTMLDivElement>) {
    if (
      event.button !== 0 ||
      !event.isPrimary ||
      !window.matchMedia(desktop).matches ||
      (event.target as Element).closest('a')
    )
      return;
    start.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function dragEnd(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || !start.current) return;
    const dx = start.current.x - event.clientX,
      dy = start.current.y - event.clientY;
    start.current = null;
    if (Math.abs(dx) > Math.max(44, Math.abs(dy)))
      select(active.current + Math.sign(dx));
  }

  return (
    <section id="work" ref={root} tabIndex={-1} aria-labelledby="work-title">
      <div className="home-width gallery">
        <div className="work-bar">
          <h2 id="work-title" className="home-heading">
            프로젝트
          </h2>
          <div className="work-controls">
            <a href="#contact">
              프로젝트 건너뛰기 <ArrowDownToLine size={16} aria-hidden="true" />
            </a>
            <span aria-live="polite" aria-atomic="true">
              <b>{number(current + 1)}</b> / {count}
              <span className="sr-only"> {items[current].title}</span>
            </span>
            <button
              aria-label="이전 프로젝트"
              onClick={() => select((current + count - 1) % count)}
            >
              <ArrowLeft aria-hidden="true" />
            </button>
            <button
              aria-label="다음 프로젝트"
              onClick={() => select((current + 1) % count)}
            >
              <ArrowRight aria-hidden="true" />
            </button>
          </div>
        </div>
        <div
          className="work-stage"
          onPointerDown={dragStart}
          onPointerUp={dragEnd}
          onPointerCancel={() => {
            start.current = null;
          }}
        >
          {items.map((item, i) => (
            <article
              className="work-slide"
              key={item.slug}
              data-active={current === i}
            >
              <figure>
                <Image
                  unoptimized
                  loading="eager"
                  src={item.image}
                  width="1280"
                  height="820"
                  alt=""
                  draggable={false}
                />
                <figcaption>{item.caption}</figcaption>
              </figure>
              <div className="work-copy">
                <h3>{item.title}</h3>
                <p className="work-meta">
                  {item.kind} {item.note && '· ' + item.note}{' '}
                  <span>{item.period}</span>
                </p>
                <p className="work-reason">{item.reason}</p>
                <p className="work-change">{item.result}</p>
                <a
                  className="text-link"
                  aria-label={item.title + ' 자세히 보기'}
                  href={'/projects/' + item.slug}
                  onClick={(event) => {
                    history.replaceState(
                      {
                        ...history.state,
                        portfolioProject: item.slug,
                        portfolioTop: event.currentTarget
                          .closest('article')
                          ?.getBoundingClientRect().top,
                      },
                      '',
                    );
                  }}
                >
                  자세히 보기 <ArrowUpRight aria-hidden="true" size={19} />
                </a>
              </div>
            </article>
          ))}
        </div>
        <nav className="work-thumbs" aria-label="프로젝트 선택">
          {items.map((item, i) => (
            <button
              key={item.slug}
              aria-current={i === current ? 'true' : undefined}
              onClick={() => select(i)}
            >
              <Image
                unoptimized
                src={item.image}
                loading="eager"
                width="1280"
                height="820"
                alt=""
                draggable={false}
              />
              {item.short}
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
