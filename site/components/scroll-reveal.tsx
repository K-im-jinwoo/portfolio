'use client';

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

type RevealProps = {
  as?: 'div' | 'li' | 'article';
  children: ReactNode;
  delay?: number;
  className?: string;
};

export function ScrollReveal({
  as: Tag = 'div',
  children,
  delay = 0,
  className = '',
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  // Server HTML stays readable. Only arm the transition below the fold.
  const [visible, setVisible] = useState(true);

  useLayoutEffect(() => {
    const node = ref.current;
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (
      !node ||
      typeof IntersectionObserver !== 'function' ||
      motion?.matches ||
      node.getBoundingClientRect().top < window.innerHeight
    ) return;

    const reveal = () => {
      observer.unobserve(node);
      setVisible(true);
      motion?.removeEventListener?.('change', reveal);
      node.removeEventListener('focusin', reveal);
    };
    const observer = new IntersectionObserver((entries) => {
      if (entries.some(entry => entry.isIntersecting || entry.boundingClientRect.top < 0))
        reveal();
    });
    observer.observe(node);
    motion?.addEventListener?.('change', reveal);
    node.addEventListener('focusin', reveal);
    setVisible(false);
    return () => {
      observer.disconnect();
      motion?.removeEventListener?.('change', reveal);
      node.removeEventListener('focusin', reveal);
    };
  }, []);

  return (
    <Tag
      ref={(node: HTMLElement | null) => { ref.current = node; }}
      className={`scroll-reveal ${className}`}
      data-visible={visible}
      style={{ transitionDelay: visible ? `${delay}ms` : undefined }}
    >
      {children}
    </Tag>
  );
}
