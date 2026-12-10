import { ArrowUpRight } from 'lucide-react';
import { INITIAL_PLAYER_POS, OVERWORLD_OBJECTS, type InteractiveObjectId } from '@/lib/overworld-config';

const PREVIEW_SPRITES: Partial<Record<InteractiveObjectId, { file: string; width: number; height: number }>> = {
  box: { file: 'box-closed.png', width: 540, height: 560 },
  toki: { file: 'toki-idle.png', width: 380, height: 420 },
  memoboard: { file: 'memoboard-idle.png', width: 420, height: 500 },
};

export function StudioEntryCard() {
  return (
    <a
      href="/studio"
      data-testid="studio-entry-card"
      className="group block overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--canvas)] transition-colors hover:border-[var(--secondary-ink)]"
    >
      <div aria-hidden="true" className="relative aspect-[16/9] w-full overflow-hidden border-b border-[var(--line)]">
        <img src="/overworld/empty-map.webp" alt="" aria-hidden="true" width={1600} height={900}
          className="pointer-events-none h-full w-full object-cover" />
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
                left: `${rect.left}%`, top: `${rect.top}%`, width: `${rect.width}%`, height: `${rect.height}%`,
                zIndex: Math.round(10 + baseY * 0.5),
              }}
            />
          );
        })}
        <img
          src="/overworld/char-idle.png" width={260} height={420} alt="" aria-hidden="true"
          className="pointer-events-none absolute h-[17.6%] w-[6.2%] -translate-x-1/2 -translate-y-[94%] object-contain"
          style={{
            left: `${INITIAL_PLAYER_POS.x}%`, top: `${INITIAL_PLAYER_POS.y}%`,
            zIndex: Math.round(10 + INITIAL_PLAYER_POS.y * 0.5),
          }}
        />
      </div>
      <div className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-5">
        <div>
          <p className="text-sm font-bold text-[var(--ink)] sm:text-base">진프로의 작업실 들어가기</p>
          <p className="mt-1 text-xs leading-5 text-[var(--secondary-ink)]">2D 작업실 체험과 AI 제작 과정을 함께 볼 수 있습니다.</p>
        </div>
        <span className="project-arrow" aria-hidden="true"><ArrowUpRight size={16} /></span>
      </div>
    </a>
  );
}
