import { ArrowUpRight, Gamepad2 } from 'lucide-react';
import {
  INITIAL_PLAYER_POS,
  OVERWORLD_OBJECTS,
  type InteractiveObjectId,
} from '@/lib/overworld-config';

const PREVIEW_SPRITES: Partial<
  Record<InteractiveObjectId, { file: string; width: number; height: number }>
> = {
  box: { file: 'box-closed.png', width: 540, height: 560 },
  toki: { file: 'toki-idle.png', width: 380, height: 420 },
  memoboard: { file: 'memoboard-idle.png', width: 420, height: 500 },
};

export function StudioEntryCard() {
  return (
    <a
      href="/studio"
      data-testid="studio-entry-card"
      className="group @container relative isolate block overflow-hidden rounded-2xl"
    >
      <div
        aria-hidden="true"
        className="relative aspect-video w-full transition-transform duration-500 ease-out group-hover:scale-[1.025] group-focus-visible:scale-[1.025]"
      >
        <img
          src="/overworld/empty-map.webp"
          alt=""
          aria-hidden="true"
          width={1600}
          height={900}
          className="pointer-events-none h-full w-full object-cover"
        />
        {OVERWORLD_OBJECTS.map(({ id, rect, baseY }) => {
          const sprite = PREVIEW_SPRITES[id];
          if (!sprite) return null;
          return (
            <img
              key={id}
              src={`/overworld/${sprite.file}`}
              width={sprite.width}
              height={sprite.height}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute object-contain"
              style={{
                left: `${rect.left}%`,
                top: `${rect.top}%`,
                width: `${rect.width}%`,
                height: `${rect.height}%`,
                zIndex: Math.round(10 + baseY * 0.5),
              }}
            />
          );
        })}
        <img
          src="/overworld/char-idle.png"
          width={260}
          height={420}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute h-[17.6%] w-[6.2%] -translate-x-1/2 -translate-y-[94%] object-contain"
          style={{
            left: `${INITIAL_PLAYER_POS.x}%`,
            top: `${INITIAL_PLAYER_POS.y}%`,
            zIndex: Math.round(10 + INITIAL_PLAYER_POS.y * 0.5),
          }}
        />
      </div>
      <span className="absolute right-3 bottom-3 z-10 inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[var(--canvas)] px-3 text-xs font-semibold tracking-tight text-[var(--ink)] transition-transform group-hover:-translate-y-0.5 @sm:right-5 @sm:bottom-5 @sm:min-h-11 @sm:gap-2 @sm:px-4 @sm:text-sm">
        <Gamepad2 size={18} aria-hidden="true" />
        작업실 들어가기
        <ArrowUpRight
          className="hidden @xs:block"
          size={16}
          aria-hidden="true"
        />
      </span>
    </a>
  );
}
