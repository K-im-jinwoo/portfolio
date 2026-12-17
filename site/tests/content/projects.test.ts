import { describe, expect, it } from "vitest";
import {
  additionalProjects,
  featuredProjects,
  getProjectBySlug,
  getProjectsForTrack,
  projects,
  roleTracks,
} from "@/content/projects";
import { capabilities, profile } from "@/content/profile";

describe("portfolio content", () => {
  it("partitions unique project URLs into featured and supporting work", () => {
    expect(projects).toHaveLength(8);
    expect(projects.filter((p) => p.projectKind === "업무 프로젝트")).toHaveLength(3);
    expect(projects.filter((p) => p.projectKind === "개인 프로젝트")).toHaveLength(4);
    expect(projects.filter((p) => p.projectKind === "산학 프로젝트")).toHaveLength(1);
    expect(new Set(projects.map((project) => project.slug)).size).toBe(projects.length);
    expect(featuredProjects.length).toBeGreaterThan(0);
    expect(additionalProjects.length).toBeGreaterThan(0);
    expect([...featuredProjects, ...additionalProjects]).toHaveLength(projects.length);
    for (const project of projects) {
      expect(project.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(["featured", "supporting"]).toContain(project.tier);
    }
  });

  it("resolves every slug and includes a technology stack", () => {
    for (const project of projects) {
      expect(getProjectBySlug(project.slug)).toEqual(project);
      expect(project.stack.length).toBeGreaterThan(0);
    }
  });

  it("features Porta and keeps every profile link on a published project", () => {
    expect(featuredProjects.map(({ slug }) => slug)).toEqual([
      "academic-transfer-workflow",
      "qms-approval-system",
      "wiki-knowledge-system",
      "porta-mobile-remote",
    ]);
    expect(additionalProjects.map(({ slug }) => slug)).toEqual([
      "production-quality-dashboard",
      "consumer-review-dashboard",
      "toki-status-tray",
      "market-research-agent",
    ]);
    const urls = projects.map(({ slug }) => `/projects/${slug}`);
    for (const { href } of capabilities) expect(urls).toContain(href);
    expect(capabilities.map(({ href }) => href)).toContain("/projects/porta-mobile-remote");
    expect(profile.intro).toContain("모바일 원격 개발(Porta)");
    expect(getProjectsForTrack("ax-automation").slice(0, 2).map(({ slug }) => slug))
      .toEqual(["wiki-knowledge-system", "porta-mobile-remote"]);
  });

  it("identifies the implementation work for each published project", () => {
    expect(Object.fromEntries(projects.map((p) => [p.slug, p.implementationMode]))).toEqual({
      "academic-transfer-workflow": "직접 구현 · 운영 유지보수",
      "qms-approval-system": "직접 구현 · 운영 유지보수",
      "production-quality-dashboard": "웹 AI 협업 · MES 직접 구현",
      "consumer-review-dashboard": "직접 구현 · 산학 팀 프로젝트 참여",
      "wiki-knowledge-system": "AI 협업 · 구조 설계 및 검증",
      "toki-status-tray": "AI 협업 · 표시 기준 정의 및 설치 확인",
      "porta-mobile-remote": "AI 협업 · 절차 설계 및 실기기 확인",
      "market-research-agent": "AI 협업 · 조회 기준 정의 및 수신 확인",
    });
  });

  it("separates the reader summary, technical decisions and limits in every case study", () => {
    for (const project of projects) {
      const { summary, snapshot, comparison, discovery, decisions, limits } = project;
      expect(comparison?.before).toHaveLength(2);
      expect(comparison?.after).toHaveLength(2);
      const sentences = summary.trim().split(/(?<=\.)\s+/);
      expect(sentences.length).toBeLessThanOrEqual(2);
      expect(summary).not.toMatch(/시스템입니다|부터 .*까지/);
      for (const line of [snapshot.role, snapshot.scope]) {
        expect(line.trim().split(/(?<=\.)\s+/)).toHaveLength(1);
      }
      const lines = [
        ...sentences, ...Object.values(snapshot), ...comparison!.before, ...comparison!.after,
      ].map((line) => line.trim());
      expect(lines.every(Boolean)).toBe(true);
      expect(new Set(lines).size).toBe(lines.length);
      expect(discovery?.trim()).toBeTruthy();
      expect(discovery).not.toContain("\n");
      expect(decisions?.length).toBeGreaterThanOrEqual(3);
      expect(decisions?.length).toBeLessThanOrEqual(4);
      expect(decisions?.every((line) => line.trim())).toBe(true);
      expect(project.architecture ?? project.system).toBeDefined();
      expect(JSON.stringify({ summary, snapshot, comparison, discovery, decisions }))
        .not.toMatch(/측정하지|검증하지|확인하지 못|직접 구현한 것은/);
      if (project.projectKind === "개인 프로젝트") {
        expect(decisions?.join(" ")).toMatch(/AI에.*맡(?:겼|기고)/);
        expect(decisions?.join(" ")).toMatch(/확인했습니다|대조했습니다/);
        expect(limits.join(" ")).toMatch(/AI가.*작성|작성.*AI가/);
        expect(project.verification.join(" ")).not.toMatch(/테스트.*통과/);
      }
    }
  });

  it("stores evidence without defensive visitor-facing copy", () => {
    for (const project of projects) {
      expect(project.snapshot).toEqual({
        problem: expect.any(String),
        role: expect.any(String),
        change: expect.any(String),
        scope: expect.any(String),
      });
      expect(Object.values(project.snapshot).every((value) => value.trim())).toBe(
        true,
      );
      expect(project.verification.every((value) => value.trim())).toBe(true);
      expect(project.limits.every((value) => value.trim())).toBe(true);
      expect(project.verification.length).toBeGreaterThan(0);
      expect(project.limits.length).toBeGreaterThan(0);
    }

    expect(JSON.stringify(projects)).not.toMatch(
      /확인되지 않은 .*표시하지|수치는 표시하지 않습니다|근거 범위에 포함하지/,
    );
    expect(JSON.stringify(projects)).not.toMatch(
      /오승인|잘못\s*수정되던|오픈\s*소스|open[- ]source/i,
    );
  });

  it("keeps academic records, transfer stages and admissions screens distinct", () => {
    const academic = getProjectBySlug("academic-transfer-workflow")!;
    expect(academic.period).toBe("2024.07 — 2026.01");
    const { system, verification, ...overview } = academic;
    expect(JSON.stringify(overview)).not.toMatch(/\d+\s*개\s*탭/);
    expect(JSON.stringify(system)).toMatch(/SCC001.*20개 탭.*SCF001.*7개 탭.*Etc1Cmd07/);
    expect(academic.decisions).toEqual(expect.arrayContaining([
      expect.stringContaining("선택한 탭의 UserControl"),
      expect.stringMatching(/학적 반영 서비스.*최종 승인 시 호출/),
    ]));
    expect(JSON.stringify(academic.system)).toMatch(/7개 탭.*Excel.*WebMethod.*프로시저/);
    const evidence = verification.join(" ");
    expect(evidence).toMatch(/2024-07-16.*2026-01-08.*982개.*병합.*642개/);
    expect(evidence).toMatch(/신입학 16개.*편입학 7개.*23개 전형 화면/);
    expect(evidence).toContain("BAA022.aspx.cs");
  });

  it("distinguishes the monitoring web screens from MES spreadsheet output", () => {
    const production = getProjectBySlug("production-quality-dashboard")!;
    expect(production.title).toBe("생산·품질 대시보드 및 MES 업무 개선");
    expect(production.period).toBe("2026.02 — 현재");
    expect(production.stack).toEqual([
      "Next.js", "React", "TypeScript", "TanStack Query", "Chart.js", "Tailwind CSS",
      "C#", ".NET WinForms", "DevExpress Spreadsheet", "MSSQL 연동",
    ]);
    const flow = JSON.stringify(production.architecture);
    expect(flow).toMatch(/6종.*업체별 × 불량유형.*SupplierDefectChart.*chartjs-chart-matrix.*Matrix HeatMap/);
    expect(flow).toMatch(/FtpWebResponse.*Stream.*PAFC 16컬럼.*SOFC 10컬럼.*using.*finally/);
    expect(flow).toContain("3초 동안 강조");
    const choices = production.decisions?.join(" ");
    expect(choices).toMatch(/AI.*조회 결과.*대조/);
    expect(choices).toMatch(/2열.*24호기.*경과·완료·진행.*중단·완료·지연·정상/);
    expect(choices).toMatch(/긴 변.*400px.*HighQualityBicubic.*150px/);
    expect(choices).toMatch(/DocumentUnit\.Document.*4개 슬롯.*비율.*중앙/);
    const evidence = production.verification.join(" ");
    expect(evidence).toMatch(/6개 화면.*준비현황.*10초.*5개 화면.*5초/);
    expect(evidence).toMatch(/웹 저장소.*46개.*WinForms MES 저장소 전체.*257개.*JH060_003/);
    expect(production.limits.join(" ")).toMatch(/DB.*설비 2호기.*상태등 10개.*고정값.*AI.*웹/);
    expect(JSON.stringify(production)).not.toMatch(
      /태블릿|DevExtreme|납기\s*임박|공정별\s*(?:불량\s*)?(?:HeatMap|히트맵)|4,?500\s*px|3\.6\s*MB|byte\s*\[\]|OOM|메모리 부족/i,
    );
  });

  it("keeps implementation limits separate from the business case summaries", () => {
    expect(Object.values(profile.skills).flat()).not.toContain("PM2");
    for (const project of projects.filter((p) => p.projectKind === "업무 프로젝트")) {
      const { limits, ...body } = project;
      expect(JSON.stringify(project)).not.toMatch(/PM2/i);
      expect(JSON.stringify(body)).not.toMatch(/\.sql 커밋|측정하지/);
      expect(limits.join(" ")).toMatch(/프로시저.*\.sql 커밋은 0건/);
    }
  });

  it("separates explicit WIKI memo requests from guarded edits and stale reads", () => {
    const wiki = getProjectBySlug("wiki-knowledge-system")!;
    const flow = JSON.stringify(wiki.architecture);
    expect(wiki.projectKind).toBe("개인 프로젝트");
    expect(wiki.stack).toEqual(expect.arrayContaining(["Telegram", "Slack"]));
    expect(wiki.verification.join(" ")).toMatch(/대표 에이전트 1개.*전문 역할 3개/);
    expect(flow).toMatch(/추가 승인 없이 Inbox에 1회 저장/);
    expect(flow).toMatch(/apply_wiki_change.*wiki\/ 하위 최대 3개/);
    expect(flow).toMatch(/YAML.*Git push 실패.*롤백/);
    expect(flow).toMatch(/동기화.*실패.*오래.*답변 제한/);
    expect(wiki.decisions?.join(" ")).toMatch(/원문과 대조.*Inbox.*한 번만/);
    expect(wiki.decisions?.join(" ")).toMatch(/출처와 동기화 시각.*기본 추천/);
    expect(wiki.metrics).toEqual([]);
    expect(wiki.evidence).toBeUndefined();
    expect(JSON.stringify(wiki)).not.toMatch(/96%|9\.38|1\.02|216개|146\.625|P50|P95|n8n 라우팅/);
  });

  it("distinguishes chart code and commit evidence from review project participation", () => {
    const review = getProjectBySlug("consumer-review-dashboard")!;
    expect(review.projectKind).toBe("산학 프로젝트");
    expect(review.stack).toEqual(expect.arrayContaining(["D3.js", "Chart.js"]));
    expect(JSON.stringify(review.system)).toMatch(/도넛·바 차트.*워드클라우드.*긍정·부정 트리맵/);
    expect(JSON.stringify(review.system)).toMatch(/clearWordCloud.*svg\.remove\(\)/);
    expect(review.discovery).toMatch(/이전 SVG.*남아/);
    expect(review.snapshot.role).toContain("참여");
    expect(JSON.stringify(review)).not.toContain("이벤트");
    expect(review.verification.join(" ")).toMatch(/2023\.03~2024\.03.*커밋.*106개/);
    expect(review.limits.join(" ")).toMatch(/3~4만.*이관.*시연.*저장소 밖/);
  });

  it("records market data access, timing, volume thresholds and channel history", () => {
    const market = getProjectBySlug("market-research-agent")!;
    expect(market.tier).toBe("supporting");
    expect(market.stack).toEqual(expect.arrayContaining(["Telegram", "Slack"]));
    expect(market.decisions?.join(" ")).toMatch(/주문.*계좌·보유.*금지/);
    expect(market.decisions?.join(" ")).toMatch(/시간 초과.*빈 응답.*실패/);
    expect(market.limits.join(" ")).toMatch(/조회 전용.*stock-live-market.*한정.*Slack 실수신.*검증하지/);
    expect(JSON.stringify(market.system)).toMatch(/1~5개.*stock-live-market.*65초.*55초.*6턴.*1분봉 30개/);
    const evidence = market.verification.join(" ");
    expect(evidence).toMatch(/21개.*20개.*중앙값.*0보다 클 때.*3배/);
    expect(evidence).toMatch(/24개.*Hermes.*8개.*Toss.*16개/);
    expect(evidence).toMatch(/Telegram.*동기 브리지.*12월.*Slack/);
  });

  it("documents QMS permissions, saved changes and browser-side Excel export", () => {
    const qms = getProjectBySlug("qms-approval-system")!;
    expect(qms.period).toBe("2025.08.14 — 2026.04.02");
    expect(qms.stack).toEqual([
      "Next.js", "React", "TypeScript", "DevExtreme", "TanStack Query", "ExcelJS", "MSSQL 연동",
    ]);
    const flow = JSON.stringify(qms.architecture);
    expect(flow).toMatch(/GA0010.*GA0020.*SP_QMS_GA0010_APPROVE 호출.*GA0030.*SP_QMS_GA0010_APPROVE_QC/);
    expect(flow).toMatch(/Inspector·Reviewer·Approval.*\*_BTN_YN_\*.*CONFIRM/);
    expect(flow).toMatch(/invalidateQueries.*CR0020.*목록·승인 상태·권한 3종.*그리드는 목록 캐시만/);
    const choices = qms.decisions?.join(" ");
    expect(choices).toMatch(/CR0020.*캐시 키.*FB0010.*되돌린.*원본.*필드/);
    expect(choices).toMatch(/Promise\.all.*병렬.*Map/);
    const evidence = qms.verification.join(" ");
    expect(evidence).toMatch(/644개.*227개.*35\.2%.*병합.*177개/);
    expect(evidence).toMatch(/DA0010·DA0011.*exportDataGrid.*ExcelJS.*직접 구현/);
    expect(evidence).toMatch(/Canvas.*300px.*JPEG.*0\.7.*\/api\/proxy-image.*max-age=86400/);
    expect(evidence).toMatch(/saveMutation\.onSuccess.*inspect_approve_auth_check.*originalDataRef.*editing\.changes/);
    expect(evidence).toMatch(/BaseDialog.*AlertDialog.*VerticalGrid/);
  });

  it("maps every role track to valid projects and defines verification scope", () => {
    for (const project of projects) {
      expect(project.verificationScope.trim().length).toBeGreaterThan(0);
    }
    expect(roleTracks.map(({ id }) => id)).toEqual([
      "business-system",
      "ax-automation",
      "agent-tools",
    ]);
    for (const track of roleTracks) {
      const matched = getProjectsForTrack(track.id);
      expect(matched.map(({ slug }) => slug)).toEqual(track.slugs);
    }

    expect(getProjectBySlug("qms-approval-system")?.projectKind).toBe("업무 프로젝트");
  });

  it("documents Porta v3 panels and both output fallback conditions", () => {
    const porta = getProjectBySlug("porta-mobile-remote");
    expect(porta?.period).toBe("2026.11 — 2026.12");
    const flow = JSON.stringify(porta?.architecture);
    expect(flow).toMatch(/패널·채팅·터미널·알림.*미지원 시 출력.*recent_unwrapped.*agent_not_idle.*visible/);
    const evidence = porta?.verification.join(" ");
    expect(evidence).toMatch(/v3.*셸.*패널 이름 변경.*닫기.*워크스페이스·탭·분할/);
    expect(evidence).toMatch(/Python 테스트 90개.*JavaScript 테스트 10개.*4개.*Herdr E2E/);
    expect(porta?.discovery).toContain("agent_not_idle");
    expect(porta?.decisions?.join(" ")).toMatch(/iPhone.*승인 응답.*선택한 작업.*확인/);
    expect(porta?.decisions?.join(" ")).toContain("visible");
    expect(porta?.architecture?.router.label).toContain("aiohttp");
    expect(porta?.decisions?.join(" ")).toMatch(/인수 옵션 없이 최대 45초/);
  });

  it("distinguishes Toki session sources and v0.1.4 quota rules from installation checks", () => {
    const toki = getProjectBySlug("toki-status-tray");
    const flow = JSON.stringify(toki?.architecture);
    expect(flow).toMatch(/SQLite에서 대화 상태만.*사용 한도는 statusLine 훅/);
    expect(flow).toContain("Alert > Sprint > Run > Exhausted > Idle > Sleep");
    const evidence = toki?.verification.join(" ");
    expect(evidence).toMatch(/Windows.*v0\.1\.3 설치.*잔여량.*확인/);
    expect(evidence).toMatch(/v0\.1\.4.*모든 풀.*5% 이하/);
    expect(evidence).toMatch(/기존에 설정한 Toki 훅.*복원.*Windows 구형 명령/);
    expect(evidence).toMatch(/Rust 테스트 34개.*macOS.*Windows.*Ubuntu.*4개 환경/);
    expect(toki?.limits.join(" ")).toContain("v0.1.3 설치본");
    expect(toki?.discovery).toContain("SQLite");
    expect(toki?.decisions?.join(" ")).toContain("quota");
    expect(toki?.architecture?.router.label).toContain("정규화");
  });

  it("publishes email but never a phone number", () => {
    expect(profile.email).toBe("jwkim6166@gmail.com");
    expect(JSON.stringify(profile)).not.toMatch(
      /01[016789][- ]?\d{3,4}[- ]?\d{4}/,
    );
  });
});
