'use client';

import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { BRIDGE_RAIL_DEMO_POS } from '@/lib/overworld-config';

const steps = [
  ['원화 기준 확정', '1600×900 원화에서 캐릭터가 지날 길과 상호작용할 위치를 정했습니다. 배포용 배경은 WebP 337,796B입니다.'],
  ['정적 에셋 11개 구성', '배경 1개, 오브젝트 상태 이미지 6개, 캐릭터 3프레임, 앞쪽 난간 1개를 분리했습니다.'],
  ['React 2.5D 이동 구현', 'requestAnimationFrame으로 이동을 갱신하고 event.code로 키를 읽습니다. 아치형 다리는 웨이포인트를 따라 건넙니다.'],
  ['계약·브라우저 검증', '프로젝트 링크 목록, 화면 너비별 배치, 모달의 키보드 이동과 포커스 복원을 테스트합니다.'],
] as const;

const assets = [
  { file: 'empty-map.webp', name: '배경 맵', width: 1600, height: 900 },
  { file: 'box-closed.png', name: '보물상자 닫힘', width: 540, height: 560 },
  { file: 'box-open.png', name: '보물상자 열림', width: 540, height: 560 },
  { file: 'toki-idle.png', name: 'Toki 기본 상태', width: 380, height: 420 },
  { file: 'toki-active.png', name: 'Toki 반응 상태', width: 380, height: 420 },
  { file: 'memoboard-idle.png', name: '지식 게시판 기본 상태', width: 420, height: 500 },
  { file: 'memoboard-active.png', name: '지식 게시판 강조 상태', width: 420, height: 500 },
  { file: 'char-idle.png', name: '캐릭터 정지 프레임', width: 260, height: 420 },
  { file: 'char-walk1.png', name: '캐릭터 걷기 첫 프레임', width: 260, height: 420 },
  { file: 'char-walk2.png', name: '캐릭터 걷기 두 번째 프레임', width: 260, height: 420 },
  { file: 'bridge-front-rail.png', name: '다리 앞쪽 난간', width: 324, height: 240 },
];

const fixes = [
  ['투명 PNG 배경 처리 오류', '이미 투명 채널이 있던 에셋에 흰색 배경 제거를 일괄 적용해 투명 영역이 검게 채워졌습니다.', '모서리 알파 값을 먼저 확인해 기존 투명 채널을 보존하도록 분기했습니다.'],
  ['한글 입력 상태에서 이동 키 무반응', 'event.key가 한글 자모를 반환해 WASD와 E가 동작하지 않았습니다.', '물리 키 기준인 event.code로 전환해 한영 상태와 무관하게 움직이도록 고쳤습니다.'],
  ['아치형 다리 경계 걸림과 난간 겹침', '좌우 키만 누를 때 경사진 다리 경계에서 캐릭터가 멈추고 난간이 몸통 뒤에 그려졌습니다.', '대각선 경사 보정을 적용하고 앞쪽 난간을 별도 PNG로 분리해 캐릭터 앞에 그렸습니다.'],
] as const;

export function StudioPipelineSection() {
  const [railVisible, setRailVisible] = useState(true);

  return (
    <section id="pipeline" aria-labelledby="pipeline-title" className="site-container scroll-mt-6 space-y-12 py-12 sm:py-16">
      <div>
        <p className="text-sm font-semibold text-[var(--secondary-ink)]">AI 제작 과정</p>
        <h2 id="pipeline-title" className="section-title mt-2">원화 1장을 2D 작업실로 만든 과정</h2>
      </div>

      <section data-testid="bridge-rail-demo" aria-labelledby="bridge-rail-title" className="max-w-3xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="bridge-rail-title" className="text-lg font-bold">앞쪽 난간이 캐릭터를 가리는 방식</h3>
          <button
            type="button"
            data-testid="bridge-rail-toggle"
            aria-pressed={railVisible}
            onClick={() => setRailVisible(!railVisible)}
            className="filter-button"
          >
            앞쪽 난간 레이어 {railVisible ? '켜짐' : '꺼짐'}
          </button>
        </div>
        <div className="relative isolate aspect-[16/9] overflow-hidden rounded-2xl border border-[var(--line)]">
          <img alt="" src="/overworld/empty-map.webp" width={1600} height={900} className="h-full w-full object-cover" />
          <img
            src="/overworld/char-idle.png" alt="다리 중앙의 캐릭터" width={260} height={420}
            className="absolute h-[17.6%] w-[6.2%] -translate-x-1/2 -translate-y-[94%] object-contain"
            style={{
              left: `${BRIDGE_RAIL_DEMO_POS.x}%`, top: `${BRIDGE_RAIL_DEMO_POS.y}%`,
              zIndex: Math.round(10 + BRIDGE_RAIL_DEMO_POS.y * 0.5),
            }}
          />
          <img
            src="/overworld/bridge-front-rail.png" alt="다리 앞쪽 난간" width={324} height={240}
            hidden={!railVisible}
            className="absolute object-contain"
            style={{ left: '57.5%', top: '49.33%', width: '20.25%', height: '26.67%', zIndex: 48 }}
          />
        </div>
        <p className="text-sm leading-7 text-[var(--secondary-ink)]">
          단일 배경 이미지 위에서는 캐릭터가 다리를 건널 때 난간 위로 겹쳐 보입니다.
          다리 앞쪽 난간만 별도 PNG로 분리해 캐릭터보다 높은 레이어에 얹어 가림 효과를 맞췄습니다.
        </p>
      </section>

      <p className="max-w-3xl border-l-2 border-[var(--line)] pl-4 text-sm leading-7 text-[var(--secondary-ink)]">
        이 작업실에서는 제가 원화 구도와 동선, 조작감을 결정하고 실제 화면에서 확인했습니다.
        AI 도구에는 원화·파츠 생성과 분리 스크립트, React 이동 코드와 테스트 작성을 맡겼습니다.
      </p>

      <section aria-labelledby="studio-assets-title" className="space-y-5">
        <h3 id="studio-assets-title" className="text-xl font-bold">제작 단계와 정적 에셋 11개</h3>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([title, text], index) => (
            <li key={title} className="border-t border-[var(--line)] pt-3">
              <h4 className="text-sm font-bold">0{index + 1} {title}</h4>
              <p className="mt-2 text-sm leading-6 text-[var(--secondary-ink)]">{text}</p>
            </li>
          ))}
        </ol>
        <ul data-testid="studio-asset-gallery" className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {assets.map(({ file, name, width, height }) => (
            <li key={file} className="min-w-0">
              <figure className="overflow-hidden rounded-xl border border-[var(--line)]">
                <img src={`/overworld/${file}`} alt={name} width={width} height={height} loading="eager"
                  className="aspect-[4/3] w-full object-contain p-2" />
                <figcaption className="border-t border-[var(--line)] px-2 py-2 text-xs leading-5 text-[var(--secondary-ink)]">{name}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="studio-fixes-title" className="space-y-5">
        <h3 id="studio-fixes-title" className="text-xl font-bold">작업 중 수정한 문제 3가지</h3>
        <ul className="grid gap-3 md:grid-cols-3">
          {fixes.map(([title, cause, fix]) => (
            <li key={title} className="rounded-xl border border-[var(--line)] p-4">
              <h4 className="text-base font-bold">{title}</h4>
              <p className="mt-2 text-sm leading-6 text-[var(--secondary-ink)]">{cause}</p>
              <p className="mt-2 text-sm leading-6 text-[var(--ink)]">{fix}</p>
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap gap-2.5 border-t border-[var(--line)] pt-5">
        <a href="/#work" className="action-link action-primary">프로젝트 사례 보기 <ArrowUpRight size={16} aria-hidden="true" /></a>
        <a href="/#career" className="action-link">경력과 기술 보기</a>
      </div>
    </section>
  );
}
