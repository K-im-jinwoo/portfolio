# Portfolio v2 Redesign Spec (Final — Cross-Checked by `w7:p4`)

- **작성일:** 2026-12-09 (v2 Final — `w7:p4` 크로스체크 P0 3건 + P1 4건 전량 반영)
- **대상 브랜치:** `feat/isometric-room` (`/Users/jinwoo/Project/portfolio`)
- **적용 스킬 5종:**
  - `product-lens` (Why / 타깃 / User Journey / Time-to-Value)
  - `impeccable` (Surface Mode · 시각 위계 · Craft 마감)
  - `design-taste-frontend` (Anti-Slop 디자인 원칙 — *외부 스크립트 미실행, `SKILL.md` 원칙만 참조*)
  - `web-design-guidelines` (Vercel 웹 인터페이스 · 접근성 · CLS · 포커스 기준)
  - `game-ui-ux` (게임 씬 HUD · 포커스 트랩 · 이벤트 기반 상태 · 44px 터치 안전 영역)

---

## 1. 문제 진단 요약 (v1.0 → v2 전환 이유)

1. **AI 역량 어필 실종:** 방문자가 첫 화면에서 "AI 원화 생성 → 레이어 분리 → React 인터랙션으로 만든 작업"이라는 맥락을 보지 못하고 단순 숲속 미니게임으로만 인식함.
2. **톤·위계 분산:** `#FAFAF8` 미니멀 엔터프라이즈 포트폴리오 위에 맥락 설명 없이 숲속 일러스트가 얹히고, 첫 화면에 중복 버튼/링크 9개가 흩어져 시선이 분산됨.
3. **웹/게임 UX 결함:** `<img>` `width`/`height` 미지정, 모달 포커스 트랩·진입 경로별 포커스 복원 미구현, 모드 전환 시 지연 모달/이동 루프 정리 계약 필요.

---

## 2. 확정 설계 — `Playable Artifact × Live AI Pipeline Inspector`

### 2-1. 화면 구조 (1단 와이드 쇼케이스 카드, `1120px`)
1. **상단 Fast-Track 바 (`site/app/page.tsx` — 기존 2버튼 유지):**
   - 좌측: `김진우 · 업무 시스템 개발자 · C#·React·AI 업무 자동화`, `<h1>{profile.headline}</h1>`, 1줄 설명
   - 우측: `[대표 사례 보기 ↓]` (`/#work`) + `[연락하기]` (`#contact`)
2. **와이드 쇼케이스 카드 (`site/components/studio-room.tsx`):**
   - **상단 크롬 헤더 (모바일 360·390px에서는 2줄 스택, 데스크톱 1줄):**
     - 좌측: **카드 제목 `AI 원화를 플레이 가능한 작업실로 만든 과정`** (전환 전부터 제작 의도가 첫 3초 안에 읽히도록 명시!)
     - 우측: **2-모드 세그먼트 스위처** (간결한 라벨, 최소 `min-h-11` / 44px 터치 타깃)
       - **`직접 체험`** (`mode === 'play'`, 기본값)
       - **`제작 과정`** (`mode === 'xray'`)
       - 선택 상태는 색상뿐 아니라 **굵기 + 명확한 활성 스타일 + `aria-pressed`** 병기.
   - **중앙 16:9 캔버스 (`aspect-[16/9]`):**
     - 숲의 색감은 16:9 프레임 안에 단정히 유지하고, **씬 위에는 최소한의 그래픽 요소(이중 윤곽선 + 간결한 번호 뱃지 `01`~`04`)만 배치**, 모든 설명 문장은 아래 `#FAFAF8` 단색 독(Dock) 면에만 둔다 (모바일 360px 텍스트 겹침·클리핑·명도 대비 문제 원천 차단!).
     - **`직접 체험` 모드:** 기존 플레이어블 RPG (`WASD`/방향키 `event.code`, 경사 다리 자동 슬라이딩, 다리 앞쪽 손잡이 전경 레이어 `bridge-front-rail.png`, 클릭 시 다리 자동 횡단, 상자 열기 14파티클 + 트라우마 쉐이크, 모바일 즉시 탭) 유지.
     - **`제작 과정` (X-Ray) 모드 (`site/components/studio-pipeline-overlay.tsx`):**
       - 4단계 파이프라인 스텝 전환 시 실제 16:9 씬 위에 **이중 윤곽선(`#0F1012` + `#FAFAF8` 이중 스트로크)**으로 해당 구현 요소를 실시간 시각화!
       - **01 · `AI 원화 & 분리`:** `OVERWORLD_OBJECTS`의 실제 화면 배치 영역(`rect`)을 이중 점선 프레임 + 번호 뱃지(`01`~`04`)로 시각화 (카피: "원화 1장에서 배경과 4개 상호작용 영역·캐릭터 3프레임을 분리해 11개 정적 에셋으로 구성").
       - **02 · `전경 레이어 & 경량화` (인터랙티브 시연!):**
         - **라이브 토글 버튼 `[다리 앞쪽 손잡이 레이어: 켜짐 / 꺼짐]` 제공!**
         - 2단계에서는 미니 캐릭터 미리보기를 다리 아치 중앙(`65.5%, 55.8%`)에 배치하고, 사용자가 토글을 끄고 켤 때마다 `bridge-front-rail.png` (`zIndex: 48`)가 즉시 숨김/표시되어 **캐릭터가 손잡이 뒤로 가려지는 2.5D 전경 레이어 처리 원리**를 눈으로 비교 체험!
         - 확인된 배포 수치만 표기: 배포 에셋 11종, 오버월드 배경 WebP 약 330KiB (`337,796B`).
       - **03 · `이동 경계 & 다리 경로`:**
         - `overworld-config.ts`의 실제 `isWalkable` 샘플 그리드(보행 가능 영역 점/패턴)와 `buildWalkPath` 다리 횡단 웨이포인트(SVG 이중 선 + 노드)를 씬 위에 실시간 렌더링!
         - 카피: "`requestAnimationFrame` 이동 루프 · `event.code` 한영 키 입력 · 아치형 다리 자동 횡단 및 경사 슬라이딩".
       - **04 · `포트폴리오 연결 & 검증`:**
         - 4개 인터랙션 오브젝트가 연결되는 실제 포트폴리오 기능(디지털 명함 · Toki 시뮬레이터 · LLM WIKI 프리뷰 · 운영 프로젝트)을 번호 배지로 연결 표시 + 하단에 **`[직접 체험으로 돌아가기]`** 버튼 제공.
         - **주의:** `/projects/*` `<a>` 링크를 초기 DOM이나 숨김 영역에 넣지 않아 `routes.spec.ts`의 `projects.length` 엄격 링크 계약을 100% 보호!
   - **하단 통합 독(Dock) 패널 (`#FAFAF8` 단색 배경, `border-t border-[var(--line)]`):**
     - 모든 본문/보조 텍스트는 `#43464B` (`var(--secondary-ink)`, 대비 9.07:1) 또는 `#0F1012` (`var(--ink)`)만 사용 (`#B0B3B8` 텍스트 사용 금지!).
     - **`직접 체험` 모드일 때:**
       - 4개 스테이션 버튼(모바일 2×2 그리드, 데스크톱 4열, 최소 `min-h-11` / 44px):
         - `명함 상자` · `Toki` · `메모 보드` · `프로젝트 ↓`
       - 호버/포커스 시 씬 위 해당 오브젝트와 동기 하이라이트, 클릭 시 즉시 열기/스크롤.
       - 하단 1줄 상태/조작 안내 (`aria-live="polite"`는 사용자 액션 변경 시에만 갱신, 데스크톱 키 힌트 `WASD / 방향키 · E 열기 · 클릭 자동 이동`).
     - **`제작 과정` 모드일 때:**
       - 4단계 스텝 버튼(모바일 2×2, 데스크톱 4열, 최소 `min-h-11`, `aria-pressed` + 굵기/밑줄 활성 표기):
         - `01 원화·분리` · `02 전경 레이어` · `03 경로·충돌` · `04 연결·검증`
       - 선택된 단계의 실제 구현 설명 1~2줄 + (02단계 시) `[다리 앞쪽 손잡이 레이어 켜기/끄기]` 토글 버튼 + (04단계 시) `[직접 체험하기]` 전환 버튼.

---

## 3. P0 필수 기술 계약 (구현 시 100% 준수)

### P0-1. 모드 전환 시 Play 상태 완전 정리 & 입력 스코프 격리
- 게임 이동/상호작용 키(`KeyW/A/S/D`, `Arrow*`, `KeyE`, `Enter`)는 **`mode === 'play'`이고 모달이 닫혀 있으며, 포커스가 작업실 카드 내부(`cardRef.current?.contains(document.activeElement)`) 또는 `document.body`에 있을 때만** 처리한다 (다른 폼/링크/헤더 조작과 충돌 방지). `Arrow*` 스크롤 방지는 무대가 뷰포트에 보이고 `mode === 'play'`일 때만 적용.
- **`play → xray` 전환 시 즉시 실행할 정리(Cleanup) 함수:**
  1. `keysRef.current.clear()`
  2. `waypointsRef.current = []`
  3. `pendingObjectRef.current = null`
  4. `modalDelayTimerRef.current`가 있으면 `clearTimeout` 후 `null` (상자 280ms / Toki 200ms 지연 모달이 X-Ray 전환 후 늦게 뜨는 버그 원천 차단!)
  5. `traumaRef.current = 0` + `cameraRef.current.style.transform = 'translate3d(0px, 0px, 0px)'`
  6. `walkFrame = 0`, `isMoving = false`, `hoveredId = null`, `clickMarker = null`
  7. X-Ray 모드에서는 씬 위 4개 오브젝트 핫스폿 버튼을 `disabled` + `tabIndex={-1}` + `pointer-events-none` 처리해 클릭·Tab 접근 차단.
  8. `xray → play` 복귀 시 캐릭터는 마지막 `posRef.current` 위치에서 정지 상태로 유지(잔여 경로 없음).

### P0-2. 진입 경로별 모달 포커스 관리 & 양방향 포커스 트랩
- `returnFocusRef`:
  - 씬 오브젝트 클릭 시 **`blur()` 호출 전에** 해당 트리거 버튼 요소를 저장 (`e.currentTarget`).
  - 하단 독 버튼 클릭 시 해당 독 버튼 요소를 저장.
  - 키보드 `KeyE`/`Enter`로 열 때는 `stageRef.current`를 저장.
- `StudioModal` (`site/components/studio-modals.tsx`):
  - 오픈 시 닫기 버튼(`closeButtonRef`)에 초기 포커스 이동.
  - `Tab` / `Shift+Tab` 양방향 포커스 트랩 구현 (모달 내 focusable 요소 목록 순환, 배경·모드 스위처로 포커스 탈출 금지).
  - 모달 컨테이너에 `overscroll-contain` 적용, 열린 동안 뒤쪽 메인 콘텐츠 상호작용 차단(백드롭 + 작업실 카드 `inert` 또는 `aria-hidden`).
  - `Escape` 또는 닫기 버튼으로 닫힐 때 `returnFocusRef.current`가 DOM에 연결되어 있고 비활성화(`disabled`) 상태가 아니면 그쪽으로 복원, 그렇지 않으면 현재 활성 모드 스위처 버튼으로 복원!

### P0-3. 웹 가이드라인 & 기존 테스트 계약 준수
- 모든 `<img>`에 명시적 `width` / `height` 속성 지정 (CLS 0):
  - `empty-map.webp`: `1600 × 900`, `box-*.png`: `540 × 560`, `toki-*.png`: `380 × 420`, `memoboard-*.png`: `420 × 500`, `char-*.png`: `260 × 420`, `bridge-front-rail.png`: `324 × 240`.
- `app/globals.css`, `app/page.tsx`, `public/favicon.svg`에 승인 5색 외 hex 및 Tailwind 기본 색상 금지 (`theme-contract.test.ts`).
- `mobile-stack` 총 5회 유지 (`release-contract.test.ts`).
- `<h1>` === `profile.headline`, 초기 `main a[href^="/projects/"]` === `projects.length` (`routes.spec.ts`).

---

## 4. 변경 파일 & 브라우저 인수 검증 기준

### 변경/추가 파일 범위
1. `site/components/studio-pipeline-overlay.tsx` (신규 — X-Ray 4단계 SVG 오버레이, `isWalkable` 샘플 그리드 & `buildWalkPath` 경로 시각화, 02단계 다리 난간 전경 비교 프리뷰)
2. `site/components/studio-room.tsx` (수정 — 헤더 제목·2-모드 스위처, 하단 통합 독, X-Ray 연동, P0-1 정리 로직, P0-2 `returnFocusRef`, `<img>` 크기, `aria-live`)
3. `site/components/studio-modals.tsx` (수정 — 초기 포커스, 양방향 `Tab`/`Shift+Tab` 포커스 트랩, `overscroll-contain`, 닫힘 시 포커스 복원 콜백)
4. `site/tests/pages/home.test.tsx` (수정 — 2-모드 전환, X-Ray 4단계 + 다리 난간 토글, 하단 독 버튼 동작 단위 테스트)
5. `site/tests/browser/studio-v2.spec.ts` (신규 — Playwright 실브라우저 인수 검증)

### 필수 통과 검증 항목
1. `cd site && PATH="/opt/homebrew/opt/node@22/bin:$PATH" npm test` (전체 단위 테스트 Pass)
2. `cd site && PATH="/opt/homebrew/opt/node@22/bin:$PATH" node node_modules/typescript/bin/tsc --noEmit` (타입 검사 Pass)
3. `cd site && PATH="/opt/homebrew/opt/node@22/bin:$PATH" npm run build` (프로덕션 빌드 Pass)
4. `cd site && PATH="/opt/homebrew/opt/node@22/bin:$PATH" npm run test:automation` (12/12 Pass)
5. Playwright 실브라우저 검증 (`routes.spec.ts` + `boundaries.spec.ts` + **`studio-v2.spec.ts`**):
   - `360px`, `390px`, `1440px`에서 **X-Ray 4단계 전부 + 열린 모달**의 `assertLayout` & `axe-core` (WCAG 2.1 AA) 위반 0건
   - **`reducedMotion: 'no-preference'`(일반 모션)**에서 상자 클릭/활성화 직후 즉시 `제작 과정` 모드 전환 → 450ms 대기 → **지연 모달이 뜨지 않음** 검증
   - `제작 과정` 02단계에서 **다리 앞쪽 손잡이 레이어 토글** 시 실제 `bridge-front-rail.png` 표시/숨김 전환 확인
   - **키보드 모달 열기 → `Tab` / `Shift+Tab` 포커스 트랩 → `Escape` → 트리거 포커스 복원** 실제 브라우저 확인
