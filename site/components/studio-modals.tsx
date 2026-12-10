'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  FileSearch,
  Inbox,
  Mail,
  ShieldCheck,
  X,
} from 'lucide-react';
import { profile } from '@/content/profile';

export type StudioModalType = 'box' | 'toki' | 'memoboard';

type StudioModalProps = {
  activeModal: StudioModalType | null;
  onClose: () => void;
};

type TokiScenarioId = 'running' | 'waiting' | 'alert';

type TokiScenario = {
  id: TokiScenarioId;
  label: string;
  headline: string;
  statusNote: string;
  defaultFiveHour: number;
  agents: Array<{
    name: string;
    stateLabel: string;
    active: boolean;
    pools: Array<{ label: string; pct: number; reset: string }>;
  }>;
};

const TOKI_SCENARIOS: Record<TokiScenarioId, TokiScenario> = {
  running: {
    id: 'running',
    label: '실행 중',
    headline: '에이전트 1개 실행 중 · 정상 한도',
    statusNote: 'Codex 세션이 코드를 수정 중이며, 모든 쿼터 풀이 여유 있습니다.',
    defaultFiveHour: 76,
    agents: [
      {
        name: 'Codex',
        stateLabel: 'Running',
        active: true,
        pools: [
          { label: '5h', pct: 76, reset: '3h 45m' },
          { label: 'Week', pct: 71, reset: '5d 6h' },
        ],
      },
      {
        name: 'Antigravity',
        stateLabel: 'Idle',
        active: false,
        pools: [
          { label: 'Gemini · 5h', pct: 82, reset: '3h 45m' },
          { label: '3P · 5h', pct: 85, reset: '3h 45m' },
        ],
      },
      {
        name: 'Claude Code',
        stateLabel: 'Idle',
        active: false,
        pools: [{ label: 'Week', pct: 58, reset: '5d 6h' }],
      },
    ],
  },
  waiting: {
    id: 'waiting',
    label: '입력 대기',
    headline: '사용자 승인·입력 대기 1건',
    statusNote: 'SQLite 상태와 훅 데이터를 대화 ID로 병합해 입력 대기 상태를 즉시 감지합니다.',
    defaultFiveHour: 52,
    agents: [
      {
        name: 'Codex',
        stateLabel: 'Idle',
        active: false,
        pools: [
          { label: '5h', pct: 52, reset: '2h 10m' },
          { label: 'Week', pct: 64, reset: '4d 20h' },
        ],
      },
      {
        name: 'Antigravity',
        stateLabel: 'Waiting',
        active: true,
        pools: [
          { label: 'Gemini · 5h', pct: 54, reset: '2h 10m' },
          { label: '3P · 5h', pct: 68, reset: '2h 10m' },
        ],
      },
      {
        name: 'Claude Code',
        stateLabel: 'Idle',
        active: false,
        pools: [{ label: 'Week', pct: 55, reset: '4d 20h' }],
      },
    ],
  },
  alert: {
    id: 'alert',
    label: '한도 임박',
    headline: '저잔여 임계치 도달 · 풀 알림 활성화',
    statusNote: '잔여 한도가 20% 이하로 내려가면 풀명을 포함한 OS 알림 조건을 판별합니다.',
    defaultFiveHour: 14,
    agents: [
      {
        name: 'Codex',
        stateLabel: 'Alert',
        active: true,
        pools: [
          { label: '5h', pct: 14, reset: '48m' },
          { label: 'Week', pct: 28, reset: '1d 4h' },
        ],
      },
      {
        name: 'Antigravity',
        stateLabel: 'Running',
        active: true,
        pools: [
          { label: 'Gemini · 5h', pct: 18, reset: '48m' },
          { label: '3P · 5h', pct: 46, reset: '2h 15m' },
        ],
      },
      {
        name: 'Claude Code',
        stateLabel: 'Idle',
        active: false,
        pools: [{ label: 'Week', pct: 39, reset: '1d 4h' }],
      },
    ],
  },
};

type WikiStepId = 'search' | 'source' | 'inbox';

export function StudioModal({ activeModal, onClose }: StudioModalProps) {
  const titleId = useId();
  const backdropRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState(false);
  const [tokiScenario, setTokiScenario] = useState<TokiScenarioId>('running');
  const [customFiveHour, setCustomFiveHour] = useState<number>(76);
  const [wikiStep, setWikiStep] = useState<WikiStepId>('search');
  const [inboxApproved, setInboxApproved] = useState(false);

  useLayoutEffect(() => {
    if (!activeModal || !backdropRef.current) return;

    // Inert each branch outside the modal, including the page header and footer.
    const background: HTMLElement[] = [];
    for (let branch: HTMLElement | null = backdropRef.current; branch && branch !== document.body; branch = branch.parentElement) {
      for (const sibling of Array.from(branch.parentElement?.children ?? [])) {
        if (sibling !== branch && sibling instanceof HTMLElement && !sibling.hasAttribute('inert')) {
          sibling.setAttribute('inert', '');
          background.push(sibling);
        }
      }
    }
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button, input, select, textarea, [tabindex]',
      )).filter((element) => element.tabIndex >= 0 && !element.matches(':disabled') && element.getClientRects().length > 0);
      const first = focusable[0];
      const last = focusable.at(-1);
      const focused = document.activeElement;
      if (!focusable.some((element) => element === focused) ||
          (event.shiftKey ? focused === first : focused === last)) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      background.forEach((element) => element.removeAttribute('inert'));
    };
  }, [activeModal, onClose]);

  useEffect(() => {
    setCopied(false);
    setInboxApproved(false);
  }, [activeModal]);

  if (!activeModal) return null;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSelectTokiScenario = (next: TokiScenarioId) => {
    setTokiScenario(next);
    setCustomFiveHour(TOKI_SCENARIOS[next].defaultFiveHour);
  };

  const currentToki = TOKI_SCENARIOS[tokiScenario];
  const isLowQuota = customFiveHour <= 20;

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      style={{ backgroundColor: 'rgba(15, 16, 18, 0.36)' }}
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="mobile-scroll-safe relative max-h-[88vh] w-full max-w-xl overflow-y-auto overscroll-contain rounded-2xl border border-[var(--line)] bg-[var(--canvas)] p-5 shadow-xl sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          ref={closeButtonRef}
          aria-label="모달 닫기"
          className="absolute right-4 top-4 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--line)] bg-[var(--canvas)] text-[var(--secondary-ink)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]"
        >
          <X size={16} aria-hidden="true" />
        </button>

        {activeModal === 'box' && (
          <div className="space-y-5">
            <div className="pr-10">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--secondary-ink)]">
                <span className="project-kind">디지털 명함</span>
                <span>연락망 & 핵심 스택</span>
              </div>
              <h3
                id={titleId}
                className="mt-3 text-xl font-bold tracking-tight text-[var(--ink)] sm:text-2xl"
              >
                {profile.nameKo}{' '}
                <span className="text-base font-medium text-[var(--secondary-ink)]">
                  {profile.nameEn}
                </span>
              </h3>
              <p className="mt-1 text-sm text-[var(--secondary-ink)]">
                {profile.role}
              </p>
            </div>

            <div className="panel space-y-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
                  <Mail size={16} aria-hidden="true" />
                  <span>{profile.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="filter-button !min-h-9 !px-3 !text-xs"
                  >
                    {copied ? (
                      <>
                        <Check size={14} aria-hidden="true" />
                        복사됨
                      </>
                    ) : (
                      <>
                        <Copy size={14} aria-hidden="true" />
                        이메일 복사
                      </>
                    )}
                  </button>
                  <a
                    href={`mailto:${profile.email}`}
                    className="action-link !min-h-9 !px-3 !text-xs"
                  >
                    메일 쓰기
                  </a>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-[var(--line)] pt-3">
                <div>
                  <p className="text-xs font-medium text-[var(--secondary-ink)]">
                    GitHub 프로필
                  </p>
                  <p className="text-sm font-semibold text-[var(--ink)]">
                    github.com/K-im-jinwoo
                  </p>
                </div>
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub 프로필 새 창에서 열기"
                  className="project-arrow hover:bg-[var(--ink)] hover:text-[var(--canvas)]"
                >
                  <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--secondary-ink)]">
                핵심 기술 스택 요약
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--line)] p-3.5">
                  <p className="text-xs font-semibold text-[var(--ink)]">
                    업무 시스템 개발·유지보수
                  </p>
                  <p className="mt-1.5 text-xs leading-6 text-[var(--secondary-ink)]">
                    C# · .NET · ASP.NET WebForms · React · TypeScript · MSSQL
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--line)] p-3.5">
                  <p className="text-xs font-semibold text-[var(--ink)]">
                    AI 업무 자동화·도구 구축
                  </p>
                  <p className="mt-1.5 text-xs leading-6 text-[var(--secondary-ink)]">
                    Python · FastAPI · PySide6 · OpenAI Agents SDK · Tauri
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[var(--line)] pt-4">
              <a
                href="/about"
                className="text-sm font-semibold text-[var(--ink)] underline underline-offset-4"
              >
                경력 및 기술 전체 보기
              </a>
              <button
                type="button"
                onClick={onClose}
                className="action-link action-primary !min-h-10"
              >
                닫기
              </button>
            </div>
          </div>
        )}

        {activeModal === 'toki' && (
          <div className="space-y-5">
            <div className="pr-10">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--secondary-ink)]">
                <span className="project-kind">개인 프로젝트</span>
                <span>Toki 상태·한도 미니 시뮬레이터</span>
              </div>
              <h3
                id={titleId}
                className="mt-3 text-xl font-bold tracking-tight text-[var(--ink)] sm:text-2xl"
              >
                Toki 에이전트 모니터
              </h3>
              <p className="mt-1 text-sm leading-6 text-[var(--secondary-ink)]">
                Codex · Antigravity(Gemini/3P) · Claude Code의 세션 상태와 사용
                한도를 한 화면에서 확인하는 트레이 앱 체험입니다.
              </p>
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Toki 상태 시나리오 선택">
              {(Object.keys(TOKI_SCENARIOS) as TokiScenarioId[]).map((key) => {
                const item = TOKI_SCENARIOS[key];
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={tokiScenario === key}
                    onClick={() => handleSelectTokiScenario(key)}
                    className="filter-button !min-h-9 !px-3.5 !text-xs"
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="panel space-y-4 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <img
                    src={isLowQuota || tokiScenario !== 'running' ? '/overworld/toki-active.png' : '/overworld/toki-idle.png'}
                    alt="Toki 마스코트 상태 아이콘"
                    width={380}
                    height={420}
                    className="h-11 w-10 shrink-0 object-contain"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[var(--ink)]">
                      {isLowQuota ? '저잔여 임계치 도달 · 알림 준비' : currentToki.headline}
                    </p>
                    <p className="text-xs text-[var(--secondary-ink)]">
                      {currentToki.statusNote}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--line)] bg-[var(--canvas)] p-3.5">
                <div className="flex items-center justify-between text-xs font-medium">
                  <label htmlFor="toki-quota-slider" className="text-[var(--ink)]">
                    5시간 잔여 한도 시뮬레이션
                  </label>
                  <span className="font-semibold text-[var(--ink)]">
                    {customFiveHour}% {isLowQuota ? '(저잔여 알림)' : '(정상)'}
                  </span>
                </div>
                <input
                  id="toki-quota-slider"
                  type="range"
                  min={5}
                  max={100}
                  step={1}
                  value={customFiveHour}
                  onChange={(event) => setCustomFiveHour(Number(event.target.value))}
                  className="mt-2 w-full cursor-pointer accent-[#0F1012]"
                />
              </div>

              <div className="grid gap-2.5">
                {currentToki.agents.map((agent) => (
                  <div
                    key={agent.name}
                    className="rounded-xl border border-[var(--line)] bg-[var(--canvas)] p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[var(--ink)]">
                        {agent.name}
                      </span>
                      <span className="project-kind text-xs font-medium text-[var(--ink)]">
                        {agent.name === 'Codex' && isLowQuota ? 'Alert' : agent.stateLabel}
                      </span>
                    </div>
                    <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                      {agent.pools.map((pool) => {
                        const displayPct =
                          agent.name === 'Codex' && pool.label === '5h'
                            ? customFiveHour
                            : pool.pct;
                        const warn = displayPct <= 20;
                        return (
                          <div key={pool.label} className="space-y-1">
                            <div className="flex items-center justify-between text-xs text-[var(--secondary-ink)]">
                              <span>
                                {pool.label} · <strong className="text-[var(--ink)]">{displayPct}%</strong>
                              </span>
                              <span>{pool.reset}</span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--line)]">
                              <div
                                className="h-full rounded-full transition-all duration-200"
                                style={{
                                  width: `${displayPct}%`,
                                  backgroundColor: warn ? '#43464B' : '#10B981',
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
              <p className="text-xs text-[var(--secondary-ink)]">
                Tauri v2 · Rust · React · SQLite
              </p>
              <a
                href="/projects/toki-status-tray"
                className="group inline-flex items-center gap-2 text-sm font-semibold text-[var(--ink)]"
              >
                <span>Toki 상세 사례 보기</span>
                <span className="project-arrow group-hover:bg-[var(--ink)] group-hover:text-[var(--canvas)]">
                  <ArrowUpRight size={17} aria-hidden="true" />
                </span>
              </a>
            </div>
          </div>
        )}

        {activeModal === 'memoboard' && (
          <div className="space-y-5">
            <div className="pr-10">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--secondary-ink)]">
                <span className="project-kind">대표 사례 · 개인 프로젝트</span>
                <span>LLM 지식 관리 흐름 프리뷰</span>
              </div>
              <h3
                id={titleId}
                className="mt-3 text-xl font-bold tracking-tight text-[var(--ink)] sm:text-2xl"
              >
                LLM 기반 개인 지식 관리·업무 보조 시스템
              </h3>
              <p className="mt-1 text-sm leading-6 text-[var(--secondary-ink)]">
                읽기 전용 검색과 승인 기반 Inbox 저장을 분리해, 근거 없는 답변과
                원본 덮어쓰기를 방지하는 흐름을 전환해 볼 수 있습니다.
              </p>
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="LLM 지식 관리 흐름 단계">
              <button
                type="button"
                aria-pressed={wikiStep === 'search'}
                onClick={() => setWikiStep('search')}
                className="filter-button !min-h-9 !px-3.5 !text-xs"
              >
                1. 질문·검색
              </button>
              <button
                type="button"
                aria-pressed={wikiStep === 'source'}
                onClick={() => setWikiStep('source')}
                className="filter-button !min-h-9 !px-3.5 !text-xs"
              >
                2. 출처 표시
              </button>
              <button
                type="button"
                aria-pressed={wikiStep === 'inbox'}
                onClick={() => setWikiStep('inbox')}
                className="filter-button !min-h-9 !px-3.5 !text-xs"
              >
                3. 승인 후 Inbox 저장
              </button>
            </div>

            <div className="panel p-4">
              {wikiStep === 'search' && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink)]">
                    <FileSearch size={15} aria-hidden="true" />
                    <span>Telegram / WIKI 질의 입력 (읽기 전용 라우팅)</span>
                  </div>
                  <div className="rounded-xl border border-[var(--line)] bg-[var(--canvas)] p-3.5 text-sm text-[var(--ink)]">
                    &ldquo;QMS 검사 승인 화면에서 권한별 저장 분기 기준 정리해 둔
                    메모 찾아줘.&rdquo;
                  </div>
                  <p className="text-xs leading-6 text-[var(--secondary-ink)]">
                    Hermes 대표 에이전트가 질의 의도를 판별해 <strong>조회 역할(읽기 전용)</strong>로
                    위임하고, Obsidian Markdown WIKI 동기화 상태를 먼저 확인합니다.
                  </p>
                </div>
              )}

              {wikiStep === 'source' && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink)]">
                    <ShieldCheck size={15} aria-hidden="true" />
                    <span>출처 경로 + 동기화 시각 포함 응답</span>
                  </div>
                  <div className="rounded-xl border border-[var(--line)] bg-[var(--canvas)] p-3.5 text-sm leading-6 text-[var(--ink)]">
                    단계별 검사 승인 권한은 사내 API·MSSQL 프로시저 응답의 상태 코드에
                    따라 탭별 조회·변경 항목 저장 가능 여부를 분기합니다.
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--secondary-ink)]">
                    <span className="project-kind">출처: wiki/projects/qms-approval.md</span>
                    <span>동기화 확인: 최근 스냅샷 기준</span>
                  </div>
                </div>
              )}

              {wikiStep === 'inbox' && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink)]">
                    <Inbox size={15} aria-hidden="true" />
                    <span>미리보기 확인 → 사용자 승인 후 Inbox 저장</span>
                  </div>
                  <div className="rounded-xl border border-[var(--line)] bg-[var(--canvas)] p-3.5 text-xs leading-6 text-[var(--secondary-ink)]">
                    <p className="font-semibold text-[var(--ink)]">
                      대상 경로: wiki/00_Inbox/2026-12-09-qms-note.md
                    </p>
                    <p className="mt-1">
                      기존 WIKI 원본 문서를 직접 덮어쓰지 않고, Inbox 초안 파일로만
                      미리보기 후 승인된 건만 기록합니다.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setInboxApproved(true)}
                      className="action-link action-primary !min-h-9 !px-3.5 !text-xs"
                    >
                      {inboxApproved ? (
                        <>
                          <Check size={14} aria-hidden="true" />
                          Inbox 초안 저장 승인됨
                        </>
                      ) : (
                        '승인하고 Inbox에 저장 체험'
                      )}
                    </button>
                    {inboxApproved && (
                      <span className="text-xs font-medium text-[var(--secondary-ink)]">
                        원본 WIKI 보호 · 초안 기록 완료
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
              <a
                href="/#work"
                onClick={onClose}
                className="text-xs font-medium text-[var(--secondary-ink)] underline underline-offset-4"
              >
                아래 프로젝트 목록으로 이동
              </a>
              <a
                href="/projects/wiki-knowledge-system"
                className="group inline-flex items-center gap-2 text-sm font-semibold text-[var(--ink)]"
              >
                <span>상세 사례 보기</span>
                <span className="project-arrow group-hover:bg-[var(--ink)] group-hover:text-[var(--canvas)]">
                  <ArrowUpRight size={17} aria-hidden="true" />
                </span>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
