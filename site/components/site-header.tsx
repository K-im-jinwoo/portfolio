'use client';

import { usePathname } from 'next/navigation';
import { profile } from '@/content/profile';

export function SiteHeader() {
  if (usePathname() === '/studio') return null;

  return (
    <header className="border-b border-[var(--line)] bg-[var(--canvas)]">
      <nav
        aria-label="주요 메뉴"
        className="site-container flex min-h-16 flex-wrap items-center justify-between gap-x-3"
      >
        <a
          href="/"
          className="flex min-h-11 items-center text-sm font-bold tracking-tight sm:text-base"
        >
          {profile.nameKo}
        </a>
        <div className="flex items-center gap-x-1 text-sm font-medium text-[var(--secondary-ink)] sm:gap-x-3">
          <a className="nav-link" href="/#work">
            프로젝트
          </a>
          <a className="nav-link" href="/about">
            소개
          </a>
          <a className="nav-link" href="#contact">
            연락처
          </a>
          <a className="nav-link" href="/studio">
            작업실
          </a>
        </div>
      </nav>
    </header>
  );
}
