# Portfolio v3 Option A Redesign Spec (Rev 2 — Post Cross-Check Approved Design)

- **Date:** 2026-12-10
- **Branch:** `feat/isometric-room`
- **Review Status:** Incorporates all P0 (1-5) and P1 findings from `w7:p4` cross-check.
- **Approved Visual Mockups:**
  - Home (`/`): [optionA_home_v01.png](file:///Users/jinwoo/Library/CloudStorage/GoogleDrive-jwkim6166@gmail.com/내%20드라이브/shorts/ep08/source/04_final/mockups/optionA_home_v01.png)
  - Dedicated Studio (`/studio`): [optionA_studio_page_v01.png](file:///Users/jinwoo/Library/CloudStorage/GoogleDrive-jwkim6166@gmail.com/내%20드라이브/shorts/ep08/source/04_final/mockups/optionA_studio_page_v01.png)

---

## 1. Core Principles (Research + WIKI + Writing Skills)

1. **Calm Index vs Dedicated Craft (`rauno.me` / `leerob.com` / `simonwillison.net`):**
   - Home (`/`) stays minimal, scannable, and trustworthy so hiring teams see positioning and real representative projects (`#work` + first featured card titles) immediately above the fold.
   - `/studio` is a full-focus playable 2D RPG overworld with a concise editorial `#pipeline` build log below it.
2. **Role Honesty Scoped Clearly (WIKI `개발자_AX_전환_이력서_포트폴리오_작성_가이드.md`):**
   - Explicitly scope AI-delegated build notes to **this studio / personal automation tools**, never implying company 학사·MES·QMS production work was delegated to AI.
   - Never fabricate metrics or unverified measurements. Use only verified repo facts (`empty-map.webp` `1600x900` / `337,796B`, 11 static assets, actual `BRIDGE_MID` constant from `overworld-config.ts`).
3. **Natural Korean Copy (`korean-humanizer` + `antislop-copywriting`):**
   - Zero em-dashes (`—`, `–`) in all new/edited UI copy and aria-labels.
   - Zero hype adjectives, zero emoji headings, zero filler intros ("정적인 설명만 늘어놓지 않고..."), zero skill-name bragging lists.
   - Preserve polite `합니다` register matching `profile.ts`.

---

## 2. Hard Repository Contracts (MUST NOT BREAK)

1. **`site/tests/theme-contract.test.ts`:**
   - `app/globals.css`, `app/page.tsx`, `public/favicon.svg`: only the 5 approved hex values (`#FAFAF8`, `#DADADA`, `#B0B3B8`, `#43464B`, `#0F1012`), zero Tailwind default color classes (`bg-white`, `text-gray-*`, etc.), `app/page.tsx` must contain `text-[var(--secondary-ink)]` and not `text-[var(--secondary)]`.
   - New components (`studio-entry-card.tsx`, `studio-pipeline-section.tsx`, `app/studio/page.tsx`) should also reuse existing CSS variables (`var(--canvas)`, `var(--line)`, `var(--secondary-ink)`, `var(--ink)`).
2. **`site/tests/release-contract.test.ts`:**
   - Exact total of `mobile-stack` across `app/page.tsx`, `app/about/page.tsx`, `components/project-meta.tsx`, `components/process-steps.tsx`, `components/project-row.tsx` MUST remain **5** (`app/page.tsx` uses `mobile-stack` exactly once).
   - No private phone numbers, download placeholders, or private repo URLs.
3. **`site/tests/browser/routes.spec.ts`:**
   - On `/`: single `<h1>` exact text === `profile.headline`.
   - On `/`: `main a[href^="/projects/"]` count === `projects.length` (10) with exact sorted href set. (Do NOT duplicate `/projects/*` links outside `WorkExplorer`.)
   - Header keyboard Tab order on `/`: `Tab 1` -> `김진우`, `Tab 2` -> `프로젝트`, `Tab 3` -> `소개` (`Enter` -> `/about`). Placing `작업실` (`/studio`) **last (after `연락처`)** keeps Tab 1-3 intact.
   - Every `<img>` on every tested route must have `complete && naturalWidth > 0`. Do NOT use `loading="lazy"` on `/studio` images so `ready(page)` always resolves cleanly.
   - Zero `axe-core` WCAG 2.1 AA violations.
4. **`site/tests/browser/boundaries.spec.ts` & Automation Gate:**
   - All **12 responsive widths** (`360, 390, 639, 640, 641, 767, 768, 769, 1023, 1024, 1025, 1440`) must stay intact (preserve `641` test name for automation gate).
   - Add `/studio` to both `routes.spec.ts` and `boundaries.spec.ts`.

---

## 3. Route-by-Route Specification

### 3.1 `SiteHeader` (`site/components/site-header.tsx`)
- Convert to a tiny client component (`'use client'`) using `usePathname()`:
  - When `pathname === '/studio'`, return `null` so `/studio` renders edge-to-edge matching `optionA_studio_page_v01.png` without stacking a duplicate 65px header above the fullscreen game stage.
  - On all other routes (`/`, `/about`, `/projects/*`, `/apps/*`), render the existing header with `작업실` (`/studio`) placed **after `연락처`**:
    `김진우` (`/`) | `프로젝트` (`/#work`) · `소개` (`/about`) · `연락처` (`#contact`) · `작업실` (`/studio`)
- Verify `360px` viewport (320px usable width): ensure zero horizontal overflow, clean spacing (`gap-x-1 sm:gap-x-3`), `min-h-11` tap targets preserved, and zero text clipping.

### 3.2 Home Page (`/`, `site/app/page.tsx`) — Strict Option A Minimalism
Matches `optionA_home_v01.png` closely without re-introducing v2 text density:
- `<section data-testid="home-hero" className="site-container py-5 sm:py-7 lg:py-8">`
- Inner grid: `<div className="mobile-stack grid items-center gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-10">` (uses `mobile-stack` once).
- **Left Column (4 clean elements only — NO duplicate name, NO extra 3-item strip):**
  1. Role eyebrow (`text-sm font-semibold text-[var(--secondary-ink)]`): `{profile.role}`
  2. `<h1>` (`page-title mt-2 max-w-[21ch] text-balance !text-[clamp(1.65rem,2.75vw,2.4rem)]`): `{profile.headline}`
  3. Concise 2-sentence lead (`mt-3 max-w-[54ch] text-sm leading-6 text-[var(--secondary-ink)] sm:text-base sm:leading-7`):
     > 학사·MES·QMS 운영 화면을 개발하고 유지보수합니다. 반복되는 Excel 코드 변환과 문서 정리는 AI 도구로 자동화해 실제로 쓰면서 확인합니다.
  4. 2 CTA links (`mt-5 flex flex-wrap items-center gap-2.5`):
     - Primary: `<a href="/#work" className="action-link action-primary">대표 사례 보기 <ArrowDown size={16} aria-hidden="true" /></a>`
     - Secondary: `<a href="/studio" className="action-link">작업실 들어가기 <ArrowUpRight size={16} aria-hidden="true" /></a>`
- **Right Column (`site/components/studio-entry-card.tsx`):**
  - Single `<a href="/studio" data-testid="studio-entry-card" className="group block overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--canvas)] transition-colors hover:border-[var(--secondary-ink)]">`
  - Top preview (`relative aspect-[16/9] w-full overflow-hidden border-b border-[var(--line)]`):
    - Clean `empty-map.webp` (`width={1600} height={900}`, `alt=""`, `aria-hidden="true"`) + decorative read-only preview sprites (`box-closed.png`, `toki-idle.png`, `memoboard-idle.png`, `char-idle.png` at their exact `OVERWORLD_OBJECTS` / `INITIAL_PLAYER_POS` coordinates, all `alt=""`, `aria-hidden="true"`, `pointer-events-none`, explicit `width`/`height`).
    - **NO overlay badge** cluttering the artwork.
  - Bottom caption (`flex items-center justify-between gap-4 px-4 py-3.5 sm:px-5`):
    - Title (`text-sm font-bold text-[var(--ink)] sm:text-base`): `진프로의 작업실 들어가기`
    - Subtitle (`mt-1 text-xs leading-5 text-[var(--secondary-ink)]`): `2D 작업실 체험과 AI 제작 과정을 함께 볼 수 있습니다.`
    - Decorative `.project-arrow` (`aria-hidden="true"`) with `ArrowUpRight size={16}`.
- **Above-the-Fold Contract (`1512x839` and `1440x900`):**
  - `home-hero` `boundingBox.bottom <= 500px` on desktop (`1512x839` and `1440x900`).
  - `#work` (`프로젝트` heading, track filter pills, AND the **first featured project card link** inside `WorkExplorer`) MUST be visible in the initial viewport (`firstCardBox.top < viewport.height`).

### 3.3 Dedicated Studio Page (`/studio`, `site/app/studio/page.tsx`)

Server Component `app/studio/page.tsx` exports `metadata` (`title: '진프로의 작업실 | 김진우'`, clean description) and renders:
1. `<main>` containing:
   - **Zone 1:** Full-viewport Playable Studio (`<StudioRoom />`)
   - **Zone 2:** Editorial AI Build Log (`<StudioPipelineSection />`, `id="pipeline"`)

#### Zone 1: Full-Bleed Playable 2D Studio (`site/components/studio-room.tsx`)
Matches `optionA_studio_page_v01.png` on desktop while staying touch-friendly on mobile (`360px`/`390px`):
- **Viewport Framing (Desktop `>= 768px`):**
  - Outer section (`data-testid="studio-hero-viewport"`) spans full viewport width (`w-full border-b border-[var(--line)] bg-[var(--canvas)]`).
  - On desktop (`md:` / `lg:`): full-bleed centered stage wrapper constrained to `max-h-[100svh]` while keeping exact `aspect-[16/9]` game coordinates:
    - Outer frame: `relative mx-auto w-full max-w-[min(100vw,calc(100svh*16/9))]` (Wait: verify at `1512x839` -> `839 * 16 / 9 = 1491.5px` width, `839px` height -> edge-to-edge full height! At `1440x900` -> `1440px` width, `810px` height -> fits inside `900px` with zero clipping!).
  - **Overlaid Minimal Top Controls (inside top safe area of stage on desktop; compact bar above stage on `< 640px` mobile so mobile artwork isn't blocked):**
    - Left cluster:
      - `<a href="/" className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--canvas)] px-3.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--ink)] sm:text-sm"><ArrowLeft size={15} aria-hidden="true" /> 포트폴리오</a>`
      - `<h1 className="inline-flex min-h-11 items-center rounded-full border border-[var(--line)] bg-[var(--canvas)] px-3.5 text-xs font-bold text-[var(--ink)] sm:text-sm">진프로의 작업실</h1>`
    - Right cluster:
      - `<a href="#pipeline" className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--ink)] bg-[var(--ink)] px-3.5 text-xs font-semibold text-[var(--canvas)] hover:bg-[var(--secondary-ink)] sm:text-sm">AI 제작 과정 <ArrowDown size={15} aria-hidden="true" /></a>`
  - **Overlaid Minimal Bottom Quick-Dock (inside bottom safe area on `sm:` desktop; clean `grid-cols-2` below stage on `< 640px` mobile):**
    - Desktop (`sm:`): compact floating pill bar centered near bottom (`bottom-3 left-1/2 -translate-x-1/2 z-[60]`) containing 4 quick-open buttons (`보물상자`, `Toki`, `지식 보드`, `프로젝트`) + muted hint (`이동 WASD / 클릭 · 열기 E`).
    - Mobile (`< 640px`): clean 2x2 grid (`grid-cols-2 gap-2 px-4 py-3`) right below the 16:9 stage with short helper text `오브젝트를 탭하거나 아래 버튼으로 바로 열어 보세요.` (NO `E` key hint on mobile).
- **STRICT Visual & Input Contract (Fixes P0-4 completely):**
  1. **ZERO square outlines in Play mode for proximity or mouse hover:**
     - Remove `outline-2 outline-[var(--canvas)] shadow-[0_0_0_3px_var(--ink)]` from all 4 object buttons.
     - Use organic sprite swaps (`toki-active.png`, `memoboard-active.png`, `box-open.png`) and subtle `drop-shadow` only.
  2. **Clear `:focus-visible` for keyboard Tab ONLY:**
     - Keep `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]` on all 4 object buttons.
     - **Remove unconditional `e.currentTarget.blur()`** from object `onClick` so keyboard `Enter` works cleanly and browser `:focus-visible` naturally distinguishes pointer clicks from keyboard navigation.
  3. **Separate `nearbyId` (`E`) vs distant `hoveredId` (click) labels:**
     - If `nearbyId` is active (desktop `sm:` only), show a clean floating pill directly above that object: `E · {shortLabel}` (pointer-events-none, `aria-hidden="true"`, `#FAFAF8` bg, `#0F1012` border/text, `rounded-full`).
     - If `hoveredId` is a **different** object than `nearbyId`, show a separate click pill above the hovered object: `클릭 · {shortLabel}` (NEVER `E · ...` on a distant object that `KeyE` will not open!).
     - On `< 640px` mobile, do not show `E · ...` pills (tap opens immediately).
  4. **Scope keyboard game controls strictly to active stage viewport:**
     - `WASD` / `Arrow` / `E` / `Enter` listeners ONLY fire when:
       - `activeModalRef.current === null`
       - Focus is either `document.body` or inside `stageCardRef.current` (never when focus is inside `#pipeline` or `SiteFooter`)
       - `stageRef.current` is actually visible in the viewport (`rect.bottom > 120 && rect.top < window.innerHeight - 120`), so pressing `E` while reading `#pipeline` never opens an off-screen modal!
  5. **Modal focus trap & return-focus restoration:**
     - Keep `StudioModal` focus trap (`Tab`/`Shift+Tab`, `Escape`, backdrop click).
     - On close, restore focus to `returnFocusRef.current` (the clicked/activated button or `stageRef.current` when triggered by `KeyE`), falling back to `stageRef.current`.
  6. **`monitors` object navigation:**
     - Both clicking `monitors` in the scene AND clicking `프로젝트` in the bottom dock navigate to `/#work` (`window.location.assign('/#work')`) when `#work` is not on the current page.
  7. **Copy & aria-label hygiene:**
     - Replace all `—` em-dashes in `studio-room.tsx` and `studio-modals.tsx` (e.g., `Toki 에이전트 모니터`, `그루터기 위 보물상자 열기: 디지털 명함 및 연락처`).

#### Zone 2: Editorial AI Build Log (`#pipeline`, `site/components/studio-pipeline-section.tsx`)
Clean light-mode editorial layout (`site-container py-12 sm:py-16 space-y-12`), ordered for highest engineering credibility first:

1. **Header (`id="pipeline"`, `scroll-mt-6`):**
   - Eyebrow: `AI 제작 과정`
   - `<h2>`: `원화 1장을 2D 작업실로 만든 과정`
   - Short context + honest role statement scoped strictly to this studio:
     > 이 작업실에서는 제가 원화 구도와 동선, 조작감을 결정하고 실제 화면에서 확인했습니다. AI 도구에는 원화·파츠 생성과 분리 스크립트, React 이동 코드와 테스트 작성을 맡겼습니다.

2. **Block 1 (Lead Highlight): 2.5D 전경 가림 레이어 라이브 비교 (`data-testid="bridge-rail-demo"`):**
   - Uses actual `BRIDGE_MID` (`{ x: 65.5, y: 55.8 }`) imported directly from `@/lib/overworld-config` (never hardcoded!).
   - Framed `aspect-[16/9]` preview (`max-w-3xl`) showing `empty-map.webp`, `char-idle.png` standing at `BRIDGE_MID` (`zIndex: Math.round(10 + BRIDGE_MID.y * 0.5)` -> `38`), and `bridge-front-rail.png` (`left: 57.5%, top: 49.33%, width: 20.25%, height: 26.67%, zIndex: 48`) toggled live!
   - Toggle button (`data-testid="bridge-rail-toggle"`, `aria-pressed={railVisible}`):
     - ON: `앞쪽 난간 레이어 켜짐`
     - OFF: `앞쪽 난간 레이어 꺼짐`
   - Short caption: `단일 배경 이미지 위에서는 캐릭터가 다리를 건널 때 난간 위로 겹쳐 보입니다. 다리 앞쪽 난간만 별도 PNG로 분리해 캐릭터보다 높은 레이어에 얹어 가림 효과를 맞췄습니다.`

3. **Block 2: 제작 단계와 정적 에셋 11개 (4-step concise flow + visual asset strip):**
   - 4 concise steps (`01 원화 기준 확정`, `02 정적 에셋 11개 구성`, `03 React 2.5D 이동 구현`, `04 계약·브라우저 검증`) — stating exact verified facts (`empty-map.webp` `1600x900`, `337,796B`, 11 static files including background, object states, 3 character frames, and bridge front rail; `requestAnimationFrame` loop + `event.code` input + arched bridge path).
   - Visual gallery cards showing real `/overworld/*` assets (all eager-loaded with explicit `width` and `height`, `alt` descriptions, zero `loading="lazy"`):
     - `배경 맵` (`empty-map.webp`)
     - `보물상자 (닫힘 / 열림)` (`box-closed.png`, `box-open.png`)
     - `Toki (기본 / 반응)` (`toki-idle.png`, `toki-active.png`)
     - `지식 게시판 (기본 / 강조)` (`memoboard-idle.png`, `memoboard-active.png`)
     - `캐릭터 3프레임` (`char-idle.png`, `char-walk1.png`, `char-walk2.png`)

4. **Block 3: 작업 중 수정한 문제 3가지 (Real Troubleshooting Cases):**
   - Clean 3-card grid (`문제 -> 원인 -> 수정`):
     1. **투명 PNG 배경 처리 오류:** 이미 투명 채널이 있던 에셋에 흰색 배경 제거를 일괄 적용해 투명 영역이 검게 채워졌습니다. 모서리 알파 값을 먼저 확인해 기존 투명 채널을 보존하도록 분기했습니다.
     2. **한글 입력 상태에서 이동 키 무반응:** `event.key`가 한글 자모를 반환해 `WASD`와 `E`가 동작하지 않았습니다. 물리 키 기준인 `event.code`로 전환해 한영 상태와 무관하게 움직이도록 고쳤습니다.
     3. **아치형 다리 경계 걸림과 난간 겹침:** 좌우 키만 누를 때 경사진 다리 경계에서 캐릭터가 멈추고 난간이 몸통 뒤에 그려졌습니다. 대각선 경사 보정 이동과 `bridge-front-rail.png` 전경 레이어 분리로 해결했습니다.

5. **Block 4: 다음 동선 (Bottom CTA strip):**
   - Concise closing link row (no hype, no skill-list fluff):
     - `<a href="/#work" className="action-link action-primary">프로젝트 사례 보기 <ArrowUpRight size={16} aria-hidden="true" /></a>`
     - `<a href="/about" className="action-link">경력과 기술 보기</a>`

---

## 4. File Plan

- **Modify:**
  - `site/components/site-header.tsx`
  - `site/app/page.tsx`
  - `site/components/studio-room.tsx`
  - `site/components/studio-modals.tsx`
  - `site/tests/pages/home.test.tsx`
  - `site/tests/browser/routes.spec.ts`
  - `site/tests/browser/boundaries.spec.ts`
- **Add:**
  - `site/components/studio-entry-card.tsx`
  - `site/components/studio-pipeline-section.tsx`
  - `site/app/studio/page.tsx`
  - `site/tests/browser/studio-v3.spec.ts`
- **Delete:**
  - `site/components/studio-pipeline-overlay.tsx`
  - `site/tests/browser/studio-v2.spec.ts`

---

## 5. Verification & Acceptance Checklist (All Node 22)

1. `npm test` (Vitest unit + `theme-contract` + `release-contract` + updated `home.test.tsx`).
2. `npx tsc --noEmit`.
3. `npm run build` (Vinext production build).
4. `npm run test:automation` (preserves `641` and all required checks).
5. Playwright built-site tests (`routes.spec.ts`, `boundaries.spec.ts`, `studio-v3.spec.ts`) via Wrangler preview:
   - **Direct route & reload:** `/studio`, reload on `/studio`, and `/studio#pipeline` all return 200 and render cleanly.
   - **Home (`/`) above-the-fold (`1512x839`, `1440x900`):** `home-hero` bottom `<= 500px`, first featured project card link in `#work` has `top < viewport.height`, clicking `studio-entry-card` opens `/studio`.
   - **Studio (`/studio`) full-screen above-the-fold (`1512x839`, `1440x900`):** both `studio-stage` and bottom quick-dock have `top >= 0` and `bottom <= viewport.height` (zero bottom clipping!).
   - **Zero Play-mode square borders:** nearby & hovered objects have computed `outlineStyle === "none"` and `boxShadow === "none"`; keyboard Tab focus still shows visible focus ring.
   - **`E` vs remote hover separation:** while near Toki, hovering distant Box displays click hint (`클릭 · 보물상자`), NOT `E · 보물상자`, and pressing `E` opens Toki (not Box).
   - **Pipeline isolation:** scrolling to `#pipeline` and pressing `E` does NOT open an off-screen modal.
   - **Bridge rail toggle (scoped to `[data-testid="bridge-rail-demo"]`):** toggles `aria-pressed` and rail image visibility inside the demo container.
   - **Modal accessibility:** open modal `axe-core` WCAG 2.1 AA = 0 violations, bidirectional `Tab`/`Shift+Tab` focus trap, `Escape` close restores focus to trigger or stage (both reduced-motion and normal motion).
   - **`monitors` navigation:** clicking `monitors` in scene and `프로젝트` in dock both navigate to `/#work` with `#work` visible.
   - **Mobile (`360x800`, `390x844`):** no `E` hint shown, dock renders 2x2 cleanly below stage, tapping an object opens modal immediately, zero overflow.
   - **Zero em-dashes (`—`, `–`)** in `/` hero and `/studio` visible text.
