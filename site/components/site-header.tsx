'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { profile } from '@/content/profile';

export function SiteHeader() {
  const path = usePathname();
  if (path === '/studio') return null;

  return (
    <header
      className={
        path === '/'
          ? 'home-header'
          : 'border-b border-[var(--line)] bg-[var(--canvas)]'
      }
    >
      <nav
        aria-label="주요 메뉴"
        className="site-container flex min-h-16 items-center justify-between sm:min-h-[72px]"
      >
        <Link
          prefetch={false}
          href="/"
          className="flex min-h-11 items-center gap-2 text-base font-bold tracking-tight sm:text-lg"
        >
          <span
            aria-hidden="true"
            className="hidden size-6 bg-[url('/favicon.svg')] bg-contain bg-no-repeat min-[360px]:block"
          />
          {profile.nameKo}
        </Link>
        <div className="flex items-center gap-x-3 text-[var(--secondary-ink)] min-[380px]:gap-x-5 sm:gap-x-9">
          <a className="nav-link" href={path === '/' ? '#career' : '/#career'}>
            경력
          </a>
          <a className="nav-link" href={path === '/' ? '#skills' : '/#skills'}>
            기술 스택
          </a>
          <a className="nav-link" href={path === '/' ? '#work' : '/#work'}>
            프로젝트
          </a>
          <a className="nav-link" href="#contact">
            연락처
          </a>
        </div>
      </nav>
    </header>
  );
}
