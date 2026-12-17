'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { ArrowDown } from 'lucide-react';
import { profile } from '@/content/profile';
import { animateHomeScroll } from '@/lib/home-scroll';

export function Intro() {
  const [opening, setOpening] = useState(true);
  const cancelScroll = useRef<() => void>(() => {});

  useEffect(() => {
    const stop = () => cancelScroll.current();
    window.addEventListener('wheel', stop);
    window.addEventListener('touchstart', stop);
    window.addEventListener('keydown', stop);
    return () => {
      stop();
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('keydown', stop);
    };
  }, []);

  const hero = useRef<HTMLElement>(null);
  const skip = useRef<() => void>(() => {});
  useEffect(() => {
    const root = hero.current;
    if (!root) return;
    const controller = new AbortController();
    const { signal } = controller;
    let jump: (() => void) | undefined;
    const fallback = () => {
      controller.abort();
      root.querySelector('canvas')?.removeAttribute('data-live');
      setOpening(false);
    };
    if (!window.WebGL2RenderingContext || typeof IntersectionObserver !== 'function') {
      fallback();
      return;
    }
    let startAtProfile = Boolean(
      location.hash ||
      scrollY > 0 ||
      performance
        .getEntriesByType('navigation')
        .some(
          (entry) =>
            (entry as PerformanceNavigationTiming).type === 'back_forward',
        ),
    );
    const showProfile = () => setOpening(false);
    if (startAtProfile) showProfile();

    skip.current = () => {
      if (jump) jump();
      else if (!startAtProfile) {
        startAtProfile = true;
        showProfile();
      }
    };
    window.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'Escape') skip.current();
      },
      { signal },
    );
    window.addEventListener(
      'scroll',
      () => {
        if (scrollY > 1) skip.current();
      },
      { signal, passive: true },
    );
    const loadScene = () =>
      import('./intro-scene')
        .then(({ mountPerspective }) => {
          if (signal.aborted) return;
          jump = mountPerspective(
            root,
            setOpening,
            fallback,
            signal,
            startAtProfile,
          );
        })
        .catch(() => {
          if (!signal.aborted) fallback();
        });
    if (startAtProfile) {
      // Keep deep links lightweight until the visitor returns to the hero.
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting || signal.aborted) return;
        observer.disconnect();
        void loadScene();
      });
      observer.observe(root);
      signal.addEventListener('abort', () => observer.disconnect(), {
        once: true,
      });
    } else {
      void loadScene();
    }
    return () => controller.abort();
  }, []);

  function viewWork(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    )
      return;
    const target = document.getElementById('work');
    if (!target) return;
    event.preventDefault();
    cancelScroll.current();
    const top = scrollY + target.getBoundingClientRect().top;
    cancelScroll.current = animateHomeScroll(top, 800, () => {
      history.replaceState(history.state, '', '#work');
      target.focus({ preventScroll: true });
    });
  }

  return (
    <section
      ref={hero}
      data-testid="home-hero"
      id="intro"
      className="home-hero mobile-stack"
      data-opening={opening}
    >
      <picture>
        <source
          media="(max-width: 760px)"
          srcSet="/intro/portrait-still.webp"
        />
        <img
          className="intro-media"
          src="/intro/wide-still.webp"
          width="1440"
          height="900"
          alt="노트북 앞의 김진우 캐릭터"
        />
      </picture>
      <canvas data-intro="stage" aria-hidden="true" />
      <div className={opening ? 'opening' : undefined} hidden={!opening}>
        <div className="intro-bar">
          <span>JINWOO KIM</span>
          <button className="intro-skip" onClick={() => skip.current()}>
            프로필 바로 보기 ↘
          </button>
        </div>
        <div data-intro="tip">
          <span>아래로 스크롤해 다시 보기 ↓</span>
          <span>위로 밀어 다시 보기 ↑</span>
        </div>
      </div>
      <div className="hero-copy" inert={opening}>
        <h1>{profile.headline}</h1>
        <p className="hero-goal">
          처리 단계에 따라 <strong>수정과 승인을 제어</strong>하는 업무 화면을
          개발했습니다.
        </p>
        <p className="hero-work">
          운영 중인 학사·품질 시스템의 화면을 개발했고, 개인 AI 도구에서는 작업
          절차와 기준을 정해 AI 구현 결과를 직접 확인했습니다.
        </p>
        <a
          href="#work"
          className="action-link action-primary"
          onClick={viewWork}
        >
          프로젝트 보기 <ArrowDown size={18} aria-hidden="true" />
        </a>
      </div>
      {!opening && (
        <a href="#career" className="scroll-cue" aria-label="경력으로 스크롤" />
      )}
    </section>
  );
}
