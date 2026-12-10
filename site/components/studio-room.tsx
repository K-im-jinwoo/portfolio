'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  Box,
  FileText,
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

const STATION_LABELS: Record<InteractiveObjectId, string> = {
  box: '보물상자',
  toki: 'Toki',
  memoboard: '지식 보드',
  monitors: '프로젝트',
};

const SCENE_LABELS: Record<InteractiveObjectId, string> = {
  box: '그루터기 위 보물상자 열기: 디지털 명함 및 연락처',
  toki: '정원 위 Toki 토끼 열기: AI 에이전트 상태·한도 시뮬레이터',
  memoboard: '길가 지식 게시판 열기: LLM 지식 관리 흐름 체험',
  monitors: '작업실 듀얼 모니터: 프로젝트 목록으로 이동',
};

const HOTSPOTS = [OVERWORLD_OBJECTS[3], ...OVERWORLD_OBJECTS.slice(0, 3)];
const SPRITE_SIZES = { box: [540, 560], toki: [380, 420], memoboard: [420, 500] };
const controlClass = 'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--canvas)] px-2.5 text-xs text-[var(--ink)] hover:border-[var(--ink)] sm:px-3.5 sm:text-sm';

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
  const stageCardRef = useRef<HTMLDivElement | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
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

  const closeModal = useCallback(() => {
    activeModalRef.current = null;
    setActiveModal(null);
  }, []);

  useEffect(() => {
    if (activeModal || !returnFocusRef.current) return;
    const trigger = returnFocusRef.current;
    returnFocusRef.current = null;
    const target = trigger.isConnected && !trigger.matches(':disabled,[inert]') && !trigger.closest('[inert]')
      ? trigger
      : stageRef.current;
    target?.focus({ preventScroll: true });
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

  const openModal = useCallback((modal: StudioModalType) => {
    keysRef.current.clear();
    waypointsRef.current = [];
    pendingObjectRef.current = null;
    activeModalRef.current = modal;
    setActiveModal(modal);
  }, []);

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
          window.location.assign('/#work');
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
          openModal('box');
        } else {
          modalDelayTimerRef.current = window.setTimeout(() => {
            openModal('box');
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
          openModal('toki');
        } else {
          modalDelayTimerRef.current = window.setTimeout(() => {
            openModal('toki');
            modalDelayTimerRef.current = null;
          }, 200);
        }
        return;
      }

      openModal('memoboard');
    },
    [openModal, spawnBurst],
  );

  // Click on object inside the 16:9 world: PC walks to object first; mobile/close opens right away
  const handleWorldObjectClick = useCallback(
    (id: InteractiveObjectId) => {
      if (id === 'monitors') {
        triggerInteraction(id);
        return;
      }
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

  // Dock station: skips walking for recruiters / fast-track visitors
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
    if ((event.target as Element).closest('button')) return;
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const clickX = ((event.clientX - rect.left) / rect.width) * 100;
    const clickY = ((event.clientY - rect.top) / rect.height) * 100;

    if (!isWalkable(clickX, clickY)) return;
    const dest = { x: clickX, y: clickY };
    waypointsRef.current = buildWalkPath(posRef.current, dest);
    pendingObjectRef.current = null;
    const marker = { ...dest, id: particleIdRef.current++ };
    setClickMarker(marker);
    window.setTimeout(() => setClickMarker((current) => current === marker ? null : current), 550);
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

    const canUseStage = () => {
      const focused = document.activeElement;
      if (activeModalRef.current ||
          (focused !== document.body && (!focused || !stageCardRef.current?.contains(focused)))) return false;

      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect || rect.height === 0 || rect.bottom <= 120 || rect.top >= window.innerHeight - 120) return false;
      const visibleHeight = Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
      return focused !== document.body || visibleHeight / rect.height >= 0.6;
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const code = event.code;
      if (!moveCodes.has(code) && code !== 'KeyE' && code !== 'Enter') return;
      if (!canUseStage()) return;

      if (moveCodes.has(code)) {
        if (code.startsWith('Arrow')) event.preventDefault();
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
        if (event.repeat) return;
        returnFocusRef.current = stageRef.current;
        triggerInteraction(nearbyIdRef.current, false);
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      keysRef.current.delete(event.code);
    };

    const onBlur = () => {
      keysRef.current.clear();
    };

    const onFocusIn = (event: FocusEvent) => {
      if (event.target instanceof Node && !stageCardRef.current?.contains(event.target)) keysRef.current.clear();
    };

    const onViewportChange = () => {
      if (keysRef.current.size > 0 && !canUseStage()) keysRef.current.clear();
    };

    window.addEventListener('scroll', onViewportChange, { passive: true });
    window.addEventListener('resize', onViewportChange);
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('focusin', onFocusIn);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('scroll', onViewportChange);
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('focusin', onFocusIn);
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
            syncPlayerDom(posRef.current);
            const nearest = findNearestInteractable(posRef.current)?.id ?? null;
            if (nearest !== nearbyIdRef.current) {
              nearbyIdRef.current = nearest;
              setNearbyId(nearest);
            }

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

  const sprites = {
    box: boxOpened ? 'box-open.png' : 'box-closed.png',
    toki: nearbyId === 'toki' || hoveredId === 'toki' ? 'toki-active.png' : 'toki-idle.png',
    memoboard: nearbyId === 'memoboard' || hoveredId === 'memoboard' ? 'memoboard-active.png' : 'memoboard-idle.png',
  };

  return (
    <>
      <section
        data-testid="studio-hero-viewport"
        aria-labelledby="studio-title"
        className="w-full border-b border-[var(--line)] bg-[var(--canvas)] sm:grid sm:min-h-[100svh] sm:place-items-center"
      >
        <div
          ref={stageCardRef}
          data-testid="studio-room-card"
          className="relative isolate mx-auto w-full sm:max-w-[min(100vw,calc(100svh*16/9))]"
        >
          <div className="flex flex-wrap items-center justify-between gap-1.5 px-2 py-2 sm:absolute sm:inset-x-0 sm:top-0 sm:z-[60] sm:p-3">
            <div className="flex items-center gap-1.5">
              <a href="/" className={`${controlClass} font-semibold`}>
                <ArrowLeft size={15} aria-hidden="true" /> 포트폴리오
              </a>
              <h1 id="studio-title" className={`${controlClass} font-bold`}>진프로의 작업실</h1>
            </div>
            <a href="#pipeline" className="action-primary inline-flex min-h-11 items-center gap-1.5 rounded-full border px-2.5 text-xs font-semibold sm:px-3.5 sm:text-sm">
              AI 제작 과정 <ArrowDown size={15} aria-hidden="true" />
            </a>
          </div>

          <div
            ref={stageRef}
            data-testid="studio-stage"
            tabIndex={0}
            role="region"
            aria-label="플레이어블 2D 작업실 정원"
            onClick={handleStageGroundClick}
            className="relative aspect-[16/9] w-full cursor-pointer select-none overflow-hidden focus-visible:-outline-offset-2"
          >
            <div ref={cameraRef} className="relative h-full w-full will-change-transform">
              {/* Base 16:9 hand-painted overworld map */}
              <img
                src="/overworld/empty-map.webp"
                width={1600}
                height={900}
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

              {HOTSPOTS.map(({ id, rect, baseY }) => {
                const hint = id === nearbyId ? 'E' : id === hoveredId ? '클릭' : null;
                const isPopping = (id === 'box' && boxPopping) || (id === 'toki' && tokiPopping);
                return (
                  <button
                    key={id}
                    type="button"
                    data-testid={`room-object-${id}`}
                    aria-label={SCENE_LABELS[id]}
                    onClick={(event) => {
                      returnFocusRef.current = event.currentTarget;
                      handleWorldObjectClick(id);
                    }}
                    onMouseEnter={() => setHoveredId(id)}
                    onMouseLeave={() => setHoveredId(null)}
                    style={{
                      left: `${rect.left}%`, top: `${rect.top}%`, width: `${rect.width}%`, height: `${rect.height}%`,
                      zIndex: Math.round(10 + baseY * 0.5),
                    }}
                    className={`group absolute cursor-pointer rounded-lg border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] ${isPopping ? 'studio-pop' : ''}`}
                  >
                    {id !== 'monitors' && (
                      <img
                        src={`/overworld/${sprites[id]}`}
                        width={SPRITE_SIZES[id][0]}
                        height={SPRITE_SIZES[id][1]}
                        alt=""
                        draggable={false}
                        className={`pointer-events-none h-full w-full object-contain transition-[filter] group-hover:drop-shadow-[0_3px_6px_var(--secondary-ink)] ${id === 'toki' ? 'studio-float' : ''}`}
                      />
                    )}
                    {hint && (
                      <span aria-hidden="true" className="pointer-events-none absolute bottom-full left-1/2 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-full border border-[var(--ink)] bg-[var(--canvas)] px-2 py-0.5 text-xs font-semibold text-[var(--ink)] sm:block">
                        {hint} · {STATION_LABELS[id]}
                      </span>
                    )}
                  </button>
                );
              })}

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
                    width={260}
                    height={420}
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
                width={324}
                height={240}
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

          </div>

          <div
            data-testid="studio-dock"
            className="bg-[var(--canvas)] px-4 py-3 sm:absolute sm:bottom-3 sm:left-1/2 sm:z-[60] sm:w-max sm:max-w-[calc(100%-1.5rem)] sm:-translate-x-1/2 sm:rounded-full sm:border sm:border-[var(--line)] sm:p-1"
          >
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-1" role="group" aria-label="작업실 스테이션">
              {OVERWORLD_OBJECTS.map(({ id }) => (
                <button
                  key={id}
                  type="button"
                  onClick={(event) => {
                    returnFocusRef.current = event.currentTarget;
                    handleQuickOpen(id);
                  }}
                  onMouseEnter={() => setHoveredId(id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className={`${controlClass} font-semibold`}
                >
                  <ObjectIcon id={id} />
                  {STATION_LABELS[id]}
                </button>
              ))}
              <p className="hidden px-2 text-xs text-[var(--secondary-ink)] sm:block">이동 WASD / 클릭 · 열기 E</p>
            </div>
            <p className="mt-2 text-xs leading-5 text-[var(--secondary-ink)] sm:hidden">
              오브젝트를 탭하거나 아래 버튼으로 바로 열어 보세요.
            </p>
          </div>
        </div>
      </section>

      <StudioModal activeModal={activeModal} onClose={closeModal} />
    </>
  );
}
