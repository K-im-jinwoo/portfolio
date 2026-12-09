'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import {
  ArrowDown,
  Box,
  FileText,
  Keyboard,
  Monitor,
  Sparkles,
} from 'lucide-react';
import { StudioModal, type StudioModalType } from '@/components/studio-modals';
import {
  buildWalkPath,
  findNearestInteractable,
  INITIAL_PLAYER_POS,
  isWalkable,
  OVERWORLD_OBJECTS,
  type InteractiveObjectId,
  type Point,
} from '@/lib/overworld-config';

type Particle = {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  size: number;
  color: string;
};

type WalkFrame = 0 | 1 | 2;

const WALK_SPRITES: Record<WalkFrame, string> = {
  0: '/overworld/char-idle.png',
  1: '/overworld/char-walk1.png',
  2: '/overworld/char-walk2.png',
};

const WALK_SEQUENCE: WalkFrame[] = [1, 0, 2, 0];

function ObjectIcon({ id }: { id: InteractiveObjectId }) {
  if (id === 'box') return <Box size={13} aria-hidden="true" />;
  if (id === 'toki') return <Sparkles size={13} aria-hidden="true" />;
  if (id === 'memoboard') return <FileText size={13} aria-hidden="true" />;
  return <Monitor size={13} aria-hidden="true" />;
}

export function StudioRoom() {
  const [activeModal, setActiveModal] = useState<StudioModalType | null>(null);
  const [hoveredId, setHoveredId] = useState<InteractiveObjectId | null>(null);
  const [nearbyId, setNearbyId] = useState<InteractiveObjectId | null>('toki');
  const [boxOpened, setBoxOpened] = useState(false);
  const [boxPopping, setBoxPopping] = useState(false);
  const [tokiPopping, setTokiPopping] = useState(false);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [walkFrame, setWalkFrame] = useState<WalkFrame>(0);
  const [facingRight, setFacingRight] = useState(true);
  const [isMoving, setIsMoving] = useState(false);
  const [playerZ, setPlayerZ] = useState(25);
  const [clickMarker, setClickMarker] = useState<(Point & { id: number }) | null>(null);

  // Refs for 60fps simulation without React re-render thrashing (vercel-react-best-practices + build-isometric-arpg)
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cameraRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<HTMLDivElement | null>(null);

  const posRef = useRef<Point>({ ...INITIAL_PLAYER_POS });
  const keysRef = useRef<Set<string>>(new Set());
  const waypointsRef = useRef<Point[]>([]);
  const pendingObjectRef = useRef<InteractiveObjectId | null>(null);
  const activeModalRef = useRef<StudioModalType | null>(null);
  const nearbyIdRef = useRef<InteractiveObjectId | null>('toki');
  const facingRightRef = useRef(true);
  const isMovingRef = useRef(false);
  const walkStepRef = useRef(0);
  const walkTimerRef = useRef(0);
  const traumaRef = useRef(0);
  const shakeClockRef = useRef(0);
  const particleIdRef = useRef(1);
  const modalDelayTimerRef = useRef<number | null>(null);
  const lastPlayerZRef = useRef(25);

  useEffect(() => {
    activeModalRef.current = activeModal;
  }, [activeModal]);

  const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const syncPlayerDom = useCallback((p: Point) => {
    if (playerRef.current) {
      playerRef.current.style.left = `${p.x.toFixed(2)}%`;
      playerRef.current.style.top = `${p.y.toFixed(2)}%`;
    }
    const nextZ = Math.round(10 + p.y * 0.5);
    if (nextZ !== lastPlayerZRef.current) {
      lastPlayerZRef.current = nextZ;
      setPlayerZ(nextZ);
    }
  }, []);

  const spawnBurst = useCallback(
    (originX: number, originY: number, count: number, palette: string[]) => {
      if (prefersReducedMotion()) return;
      const batch: Particle[] = [];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const speed = 26 + Math.random() * 44;
        batch.push({
          id: particleIdRef.current++,
          x: originX,
          y: originY,
          dx: Math.cos(angle) * speed,
          dy: Math.sin(angle) * speed - 18,
          size: 5 + Math.round(Math.random() * 5),
          color: palette[i % palette.length],
        });
      }
      setParticles((prev) => [...prev, ...batch]);
      const ids = new Set(batch.map((item) => item.id));
      window.setTimeout(() => {
        setParticles((prev) => prev.filter((item) => !ids.has(item.id)));
      }, 700);
    },
    [],
  );

  const triggerInteraction = useCallback(
    (id: InteractiveObjectId, immediateModal = false) => {
      if (modalDelayTimerRef.current !== null) {
        window.clearTimeout(modalDelayTimerRef.current);
        modalDelayTimerRef.current = null;
      }

      if (id === 'monitors') {
        const workSection = document.getElementById('work');
        if (workSection) {
          workSection.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
        } else {
          window.location.hash = 'work';
        }
        return;
      }

      const reduced = prefersReducedMotion();

      if (id === 'box') {
        setBoxOpened(true);
        setBoxPopping(false);
        window.requestAnimationFrame(() => setBoxPopping(true));
        spawnBurst(86.4, 31.5, 14, ['#FCD34D', '#34D399', '#6EE7B7', '#FAFAF8']);
        if (!reduced) {
          traumaRef.current = Math.min(1, traumaRef.current + 0.34);
        }
        if (immediateModal || reduced) {
          setActiveModal('box');
        } else {
          modalDelayTimerRef.current = window.setTimeout(() => {
            setActiveModal('box');
            modalDelayTimerRef.current = null;
          }, 280);
        }
        return;
      }

      if (id === 'toki') {
        setTokiPopping(false);
        window.requestAnimationFrame(() => setTokiPopping(true));
        spawnBurst(41.8, 57.5, 8, ['#34D399', '#6EE7B7', '#FCD34D']);
        if (immediateModal || reduced) {
          setActiveModal('toki');
        } else {
          modalDelayTimerRef.current = window.setTimeout(() => {
            setActiveModal('toki');
            modalDelayTimerRef.current = null;
          }, 200);
        }
        return;
      }

      setActiveModal('memoboard');
    },
    [spawnBurst],
  );

  // Click on object inside the 16:9 world: PC walks to object first; mobile/close opens right away
  const handleWorldObjectClick = useCallback(
    (id: InteractiveObjectId) => {
      const obj = OVERWORLD_OBJECTS.find((item) => item.id === id);
      if (!obj) return;

      const isCompactViewport = typeof window !== 'undefined' && window.innerWidth < 640;
      const dist = Math.hypot(
        posRef.current.x - obj.approach.x,
        posRef.current.y - obj.approach.y,
      );

      if (isCompactViewport || prefersReducedMotion() || dist <= obj.interactRadius * 0.85) {
        posRef.current = { ...obj.approach };
        syncPlayerDom(posRef.current);
        facingRightRef.current = obj.faceRight;
        setFacingRight(obj.faceRight);
        nearbyIdRef.current = id;
        setNearbyId(id);
        waypointsRef.current = [];
        pendingObjectRef.current = null;
        triggerInteraction(id, isCompactViewport);
        return;
      }

      // Walk smoothly (automatically crossing the wooden footbridge when changing banks)
      waypointsRef.current = buildWalkPath(posRef.current, obj.approach);
      pendingObjectRef.current = id;
    },
    [syncPlayerDom, triggerInteraction],
  );

  // Quick-access top bar button: skips walking for recruiters / fast-track visitors
  const handleQuickOpen = useCallback(
    (id: InteractiveObjectId) => {
      const obj = OVERWORLD_OBJECTS.find((item) => item.id === id);
      if (obj) {
        posRef.current = { ...obj.approach };
        syncPlayerDom(posRef.current);
        facingRightRef.current = obj.faceRight;
        setFacingRight(obj.faceRight);
        nearbyIdRef.current = id;
        setNearbyId(id);
      }
      waypointsRef.current = [];
      pendingObjectRef.current = null;
      triggerInteraction(id, true);
    },
    [syncPlayerDom, triggerInteraction],
  );

  // Click open ground to walk anywhere walkable
  const handleStageGroundClick = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('button')) return;
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const clickX = ((event.clientX - rect.left) / rect.width) * 100;
    const clickY = ((event.clientY - rect.top) / rect.height) * 100;

    if (!isWalkable(clickX, clickY)) return;
    const dest = { x: clickX, y: clickY };
    waypointsRef.current = buildWalkPath(posRef.current, dest);
    pendingObjectRef.current = null;
    setClickMarker({ ...dest, id: particleIdRef.current++ });
    window.setTimeout(() => setClickMarker(null), 550);
  };

  // Keyboard listeners: physical event.code so WASD/E work identically in Korean IME & English
  useEffect(() => {
    const moveCodes = new Set([
      'KeyW',
      'KeyA',
      'KeyS',
      'KeyD',
      'ArrowUp',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight',
    ]);

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (activeModalRef.current) return;

      const code = event.code;
      if (moveCodes.has(code)) {
        // Prevent arrow keys from scrolling the page while the studio stage is visible in viewport
        if (code.startsWith('Arrow') && stageRef.current) {
          const rect = stageRef.current.getBoundingClientRect();
          if (rect.top < window.innerHeight && rect.bottom > 0) {
            event.preventDefault();
          }
        }
        keysRef.current.add(code);
        // Manual steering overrides click-to-walk path
        waypointsRef.current = [];
        pendingObjectRef.current = null;
        return;
      }

      if (
        (code === 'KeyE' || (code === 'Enter' && document.activeElement === stageRef.current)) &&
        nearbyIdRef.current
      ) {
        event.preventDefault();
        triggerInteraction(nearbyIdRef.current, false);
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      keysRef.current.delete(event.code);
    };

    const onBlur = () => {
      keysRef.current.clear();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [triggerInteraction]);

  // 60fps requestAnimationFrame game loop (movement, walk animation, bridge routing, trauma camera shake)
  useEffect(() => {
    syncPlayerDom(posRef.current);

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      let vx = 0;
      let vy = 0;
      const speedX = 22.0; // % width per second
      const speedY = 26.0; // % height per second (isometric feel)

      if (!activeModalRef.current) {
        const keys = keysRef.current;
        if (keys.has('KeyW') || keys.has('ArrowUp')) vy -= 1;
        if (keys.has('KeyS') || keys.has('ArrowDown')) vy += 1;
        if (keys.has('KeyA') || keys.has('ArrowLeft')) vx -= 1;
        if (keys.has('KeyD') || keys.has('ArrowRight')) vx += 1;

        if (vx !== 0 || vy !== 0) {
          const mag = Math.hypot(vx, vy);
          const stepX = (vx / mag) * speedX * dt;
          const stepY = (vy / mag) * speedY * dt;
          const nx = posRef.current.x + stepX;
          const ny = posRef.current.y + stepY;

          if (isWalkable(nx, ny)) {
            posRef.current.x = nx;
            posRef.current.y = ny;
          } else if (Math.abs(stepX) > 0.001 && isWalkable(nx, posRef.current.y)) {
            posRef.current.x = nx;
          } else if (Math.abs(stepY) > 0.001 && isWalkable(posRef.current.x, ny)) {
            posRef.current.y = ny;
          } else {
            // Diagonal ramp assist: allows holding D or A alone to smoothly climb/descend the steep angled footbridge
            const base = Math.max(Math.abs(stepX), Math.abs(stepY));
            const candidates: Point[] = [];
            if (Math.abs(vx) >= Math.abs(vy)) {
              for (const mult of [0.8, 1.25, 1.65]) {
                candidates.push({ x: nx, y: posRef.current.y - base * mult });
                candidates.push({ x: nx, y: posRef.current.y + base * mult });
              }
              for (const mult of [1.0, 1.5]) {
                candidates.push({ x: posRef.current.x + stepX * 0.6, y: posRef.current.y - base * mult });
                candidates.push({ x: posRef.current.x + stepX * 0.6, y: posRef.current.y + base * mult });
              }
            } else {
              for (const mult of [0.8, 1.25, 1.65]) {
                candidates.push({ x: posRef.current.x + base * mult, y: ny });
                candidates.push({ x: posRef.current.x - base * mult, y: ny });
              }
            }
            for (const cand of candidates) {
              if (isWalkable(cand.x, cand.y)) {
                posRef.current.x = cand.x;
                posRef.current.y = cand.y;
                break;
              }
            }
          }
        } else if (waypointsRef.current.length > 0) {
          const target = waypointsRef.current[0];
          const dx = target.x - posRef.current.x;
          const dy = target.y - posRef.current.y;
          const dist = Math.hypot(dx, dy);
          const step = 25.0 * dt;

          if (dist <= step) {
            posRef.current.x = target.x;
            posRef.current.y = target.y;
            waypointsRef.current.shift();

            if (waypointsRef.current.length === 0 && pendingObjectRef.current) {
              const objId = pendingObjectRef.current;
              pendingObjectRef.current = null;
              const obj = OVERWORLD_OBJECTS.find((item) => item.id === objId);
              if (obj) {
                facingRightRef.current = obj.faceRight;
                setFacingRight(obj.faceRight);
              }
              triggerInteraction(objId, false);
            }
          } else {
            vx = dx / dist;
            vy = dy / dist;
            posRef.current.x += vx * step;
            posRef.current.y += vy * step;
          }
        }
      }

      const movingNow = Math.abs(vx) > 0.01 || Math.abs(vy) > 0.01;

      if (movingNow) {
        if (vx > 0.05 && !facingRightRef.current) {
          facingRightRef.current = true;
          setFacingRight(true);
        } else if (vx < -0.05 && facingRightRef.current) {
          facingRightRef.current = false;
          setFacingRight(false);
        }

        syncPlayerDom(posRef.current);

        walkTimerRef.current += dt;
        if (walkTimerRef.current >= 0.14) {
          walkTimerRef.current = 0;
          walkStepRef.current = (walkStepRef.current + 1) % WALK_SEQUENCE.length;
          setWalkFrame(WALK_SEQUENCE[walkStepRef.current]);
        }

        const nearest = findNearestInteractable(posRef.current);
        const nextNearby = nearest ? nearest.id : null;
        if (nextNearby !== nearbyIdRef.current) {
          nearbyIdRef.current = nextNearby;
          setNearbyId(nextNearby);
        }
      } else if (isMovingRef.current) {
        walkTimerRef.current = 0;
        walkStepRef.current = 0;
        setWalkFrame(0);
      }

      if (movingNow !== isMovingRef.current) {
        isMovingRef.current = movingNow;
        setIsMoving(movingNow);
      }

      // Trauma-based camera shake decay (game-feel skill pattern: shake = trauma^2, smooth summed sines)
      if (traumaRef.current > 0 && cameraRef.current) {
        traumaRef.current = Math.max(0, traumaRef.current - 1.6 * dt);
        if (traumaRef.current === 0) {
          cameraRef.current.style.transform = 'translate3d(0px, 0px, 0px)';
        } else {
          shakeClockRef.current += dt * 36;
          const shake = traumaRef.current * traumaRef.current;
          const ox = 5 * shake * Math.sin(shakeClockRef.current * 1.7);
          const oy = 4 * shake * Math.sin(shakeClockRef.current * 2.3);
          cameraRef.current.style.transform = `translate3d(${ox.toFixed(2)}px, ${oy.toFixed(2)}px, 0px)`;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (modalDelayTimerRef.current !== null) {
        window.clearTimeout(modalDelayTimerRef.current);
      }
    };
  }, [syncPlayerDom, triggerInteraction]);

  const highlightedId = hoveredId ?? activeModal ?? nearbyId;
  const activeMeta =
    OVERWORLD_OBJECTS.find((item) => item.id === highlightedId) ?? null;

  const boxCfg = OVERWORLD_OBJECTS[0];
  const tokiCfg = OVERWORLD_OBJECTS[1];
  const memoCfg = OVERWORLD_OBJECTS[2];
  const monCfg = OVERWORLD_OBJECTS[3];

  return (
    <div
      data-testid="studio-room-card"
      className="mobile-scroll-safe rounded-2xl border border-[var(--line)] bg-[var(--canvas)]"
    >
      {/* Top Fast-Access & Status Bar inside the 1-column Wide Card */}
      <div className="flex flex-col gap-3 border-b border-[var(--line)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold tracking-tight text-[var(--ink)]">
            진프로의 작업실
          </span>
          <span className="project-kind text-xs font-medium text-[var(--secondary-ink)]">
            {activeMeta
              ? `${activeMeta.shortLabel} · ${activeMeta.hint}`
              : '다리를 건너 상자·Toki·게시판을 탐험해 보세요'}
          </span>
        </div>

        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="작업실 오브젝트 바로 열기"
        >
          {OVERWORLD_OBJECTS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleQuickOpen(item.id)}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              aria-pressed={activeModal === item.id}
              className="filter-button !min-h-8 !gap-1.5 !px-3 !text-xs"
            >
              <ObjectIcon id={item.id} />
              <span>{item.shortLabel}</span>
              {item.id === 'monitors' && (
                <ArrowDown size={11} aria-hidden="true" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Full-Bleed 16:9 Playable RPG Overworld Stage */}
      <div className="relative overflow-hidden rounded-b-2xl">
        <div
          ref={stageRef}
          tabIndex={0}
          role="region"
          aria-label="플레이어블 2D 작업실 정원 — WASD 또는 방향키로 이동하고 E 키로 상호작용할 수 있습니다."
          onClick={handleStageGroundClick}
          className="relative aspect-[16/9] w-full cursor-pointer select-none outline-none"
        >
          <div ref={cameraRef} className="relative h-full w-full will-change-transform">
            {/* Base 16:9 hand-painted overworld map */}
            <img
              src="/overworld/empty-map.webp"
              alt="진프로의 2D RPG 작업실 앞마당"
              draggable={false}
              className="pointer-events-none h-full w-full object-cover"
            />

            {/* Subtle click-to-walk ground ripple marker */}
            {clickMarker && (
              <span
                aria-hidden="true"
                style={{ left: `${clickMarker.x}%`, top: `${clickMarker.y}%` }}
                className="pointer-events-none absolute z-10 h-4 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--canvas)] bg-[rgba(15,16,18,0.18)]"
              />
            )}

            {/* 1. Cottage Deck Dual Monitors Hotspot (#work scroll) */}
            <button
              type="button"
              data-testid="room-object-monitors"
              aria-label="작업실 듀얼 모니터 — 아래 프로젝트 목록으로 이동"
              onClick={(e) => {
                e.currentTarget.blur();
                handleWorldObjectClick('monitors');
              }}
              onMouseEnter={() => setHoveredId('monitors')}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId('monitors')}
              onBlur={() => setHoveredId(null)}
              style={{
                left: `${monCfg.rect.left}%`,
                top: `${monCfg.rect.top}%`,
                width: `${monCfg.rect.width}%`,
                height: `${monCfg.rect.height}%`,
                zIndex: Math.round(10 + monCfg.baseY * 0.5),
              }}
              className="group absolute cursor-pointer rounded-xl border-0 bg-transparent p-0 transition-colors duration-150 hover:bg-[rgba(250,250,248,0.18)] focus-visible:bg-[rgba(250,250,248,0.2)]"
            >
              {(hoveredId === 'monitors' || nearbyId === 'monitors') && (
                <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-full border border-[var(--line)] bg-[var(--canvas)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink)] shadow-sm sm:inline-block">
                  {nearbyId === 'monitors' ? '[E] ' : ''}
                  {monCfg.promptLabel}
                </span>
              )}
            </button>

            {/* 2. Treasure / Business Card Box across the bridge */}
            <button
              type="button"
              data-testid="room-object-box"
              aria-label="그루터기 위 보물상자 열기 — 디지털 명함 및 연락처"
              onClick={(e) => {
                e.currentTarget.blur();
                handleWorldObjectClick('box');
              }}
              onMouseEnter={() => setHoveredId('box')}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId('box')}
              onBlur={() => setHoveredId(null)}
              style={{
                left: `${boxCfg.rect.left}%`,
                top: `${boxCfg.rect.top}%`,
                width: `${boxCfg.rect.width}%`,
                height: `${boxCfg.rect.height}%`,
                zIndex: Math.round(10 + boxCfg.baseY * 0.5),
              }}
              className={`group absolute cursor-pointer border-0 bg-transparent p-0 transition-transform duration-150 hover:-translate-y-0.5 focus-visible:-translate-y-0.5 ${
                boxPopping ? 'studio-pop' : ''
              }`}
            >
              <span className="absolute -inset-2" aria-hidden="true" />
              <img
                src={
                  boxOpened || activeModal === 'box'
                    ? '/overworld/box-open.png'
                    : '/overworld/box-closed.png'
                }
                alt=""
                aria-hidden="true"
                draggable={false}
                className="pointer-events-none relative h-full w-full object-contain transition-[filter] duration-150 group-hover:drop-shadow-[0_4px_12px_rgba(252,211,77,0.55)]"
              />
              {(hoveredId === 'box' || nearbyId === 'box') && (
                <span className="pointer-events-none absolute -top-5 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-full border border-[var(--line)] bg-[var(--canvas)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink)] shadow-sm sm:inline-block">
                  {nearbyId === 'box' ? '[E] ' : ''}
                  {boxOpened ? '디지털 명함 보기' : boxCfg.promptLabel}
                </span>
              )}
            </button>

            {/* 3. Courtyard Toki Bunny Companion */}
            <button
              type="button"
              data-testid="room-object-toki"
              aria-label="정원 위 Toki 토끼 열기 — AI 에이전트 상태·한도 시뮬레이터"
              onClick={(e) => {
                e.currentTarget.blur();
                handleWorldObjectClick('toki');
              }}
              onMouseEnter={() => setHoveredId('toki')}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId('toki')}
              onBlur={() => setHoveredId(null)}
              style={{
                left: `${tokiCfg.rect.left}%`,
                top: `${tokiCfg.rect.top}%`,
                width: `${tokiCfg.rect.width}%`,
                height: `${tokiCfg.rect.height}%`,
                zIndex: Math.round(10 + tokiCfg.baseY * 0.5),
              }}
              className={`group absolute cursor-pointer border-0 bg-transparent p-0 transition-transform duration-150 hover:-translate-y-0.5 focus-visible:-translate-y-0.5 ${
                tokiPopping ? 'studio-pop' : ''
              }`}
            >
              <span className="absolute -inset-1.5" aria-hidden="true" />
              <img
                src={
                  hoveredId === 'toki' || activeModal === 'toki' || nearbyId === 'toki'
                    ? '/overworld/toki-active.png'
                    : '/overworld/toki-idle.png'
                }
                alt=""
                aria-hidden="true"
                draggable={false}
                className="studio-float pointer-events-none relative h-full w-full object-contain transition-[filter] duration-150 group-hover:drop-shadow-[0_4px_12px_rgba(52,211,153,0.45)]"
              />
              {(hoveredId === 'toki' || nearbyId === 'toki') && (
                <span className="pointer-events-none absolute -top-6 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-full border border-[var(--line)] bg-[var(--canvas)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink)] shadow-sm sm:inline-block">
                  {nearbyId === 'toki' ? '[E] ' : ''}
                  {tokiCfg.promptLabel}
                </span>
              )}
            </button>

            {/* 4. Roadside Knowledge Signboard (LLM WIKI) */}
            <button
              type="button"
              data-testid="room-object-memoboard"
              aria-label="길가 지식 게시판 열기 — LLM 지식 관리 흐름 체험"
              onClick={(e) => {
                e.currentTarget.blur();
                handleWorldObjectClick('memoboard');
              }}
              onMouseEnter={() => setHoveredId('memoboard')}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId('memoboard')}
              onBlur={() => setHoveredId(null)}
              style={{
                left: `${memoCfg.rect.left}%`,
                top: `${memoCfg.rect.top}%`,
                width: `${memoCfg.rect.width}%`,
                height: `${memoCfg.rect.height}%`,
                zIndex: Math.round(10 + memoCfg.baseY * 0.5),
              }}
              className="group absolute cursor-pointer border-0 bg-transparent p-0 transition-transform duration-150 hover:scale-[1.02] focus-visible:scale-[1.02]"
            >
              <img
                src={
                  hoveredId === 'memoboard' ||
                  activeModal === 'memoboard' ||
                  nearbyId === 'memoboard'
                    ? '/overworld/memoboard-active.png'
                    : '/overworld/memoboard-idle.png'
                }
                alt=""
                aria-hidden="true"
                draggable={false}
                className="pointer-events-none h-full w-full object-contain transition-[filter] duration-150 group-hover:drop-shadow-[0_4px_12px_rgba(52,211,153,0.35)]"
              />
              {(hoveredId === 'memoboard' || nearbyId === 'memoboard') && (
                <span className="pointer-events-none absolute -top-3 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-full border border-[var(--line)] bg-[var(--canvas)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink)] shadow-sm sm:inline-block">
                  {nearbyId === 'memoboard' ? '[E] ' : ''}
                  {memoCfg.promptLabel}
                </span>
              )}
            </button>

            {/* Playable Mini JinPro Character (bottom-center anchored, depth z-sorted) */}
            <div
              ref={playerRef}
              data-testid="overworld-player"
              aria-hidden="true"
              style={{
                left: `${INITIAL_PLAYER_POS.x}%`,
                top: `${INITIAL_PLAYER_POS.y}%`,
                width: '6.2%',
                height: '17.6%',
                zIndex: playerZ,
              }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-[94%]"
            >
              {/* Soft ground contact shadow */}
              <div
                className="absolute bottom-[1%] left-1/2 h-[11%] w-[58%] -translate-x-1/2 rounded-full"
                style={{ backgroundColor: 'rgba(34, 28, 22, 0.28)' }}
              />
              <div className={isMoving ? 'studio-walk-bob h-full w-full' : 'h-full w-full'}>
                <img
                  src={WALK_SPRITES[walkFrame]}
                  alt=""
                  draggable={false}
                  style={{
                    transform: facingRight ? 'scaleX(1)' : 'scaleX(-1)',
                  }}
                  className="relative h-full w-full object-contain"
                />
              </div>
            </div>

            {/* Foreground wooden bridge front handrail (occludes character's legs/body while crossing) */}
            <img
              src="/overworld/bridge-front-rail.png"
              alt=""
              aria-hidden="true"
              draggable={false}
              style={{
                left: '57.5%',
                top: '49.33%',
                width: '20.25%',
                height: '26.67%',
                zIndex: 48,
              }}
              className="pointer-events-none absolute object-contain"
            />

            {/* Game-feel Celebration Particles (box open / Toki reaction) */}
            {particles.map((p) => (
              <span
                key={p.id}
                aria-hidden="true"
                className="studio-particle pointer-events-none absolute z-50 rounded-full"
                style={
                  {
                    left: `${p.x}%`,
                    top: `${p.y}%`,
                    width: `${p.size}px`,
                    height: `${p.size}px`,
                    backgroundColor: p.color,
                    boxShadow: `0 0 8px ${p.color}`,
                    '--px': `${p.dx.toFixed(1)}px`,
                    '--py': `${p.dy.toFixed(1)}px`,
                  } as CSSProperties
                }
              />
            ))}
          </div>

          {/* Minimal Bottom-Right Keyboard Hint HUD (Desktop) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 right-3 z-40 hidden items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--canvas)]/92 px-3 py-1.5 text-[11px] font-medium text-[var(--ink)] shadow-sm backdrop-blur-xs sm:flex"
          >
            <Keyboard size={13} className="text-[var(--secondary-ink)]" />
            <span>
              <strong className="font-bold">WASD / 방향키</strong> 이동 ·{' '}
              <strong className="font-bold">E</strong> 열기 ·{' '}
              <strong className="font-bold">클릭</strong> 자동 이동
            </span>
          </div>
        </div>
      </div>

      <StudioModal activeModal={activeModal} onClose={() => setActiveModal(null)} />
    </div>
  );
}
