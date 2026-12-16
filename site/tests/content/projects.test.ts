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
    expect(projects).toHaveLength(9);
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
      "excel-export-optimization",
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

  it("separates the reader summary, technical decisions and limits in all five case studies", () => {
    const studies = projects.filter(({ projectKind }) => projectKind !== "업무 프로젝트");
    expect(studies).toHaveLength(5);
    for (const project of studies) {
      const { summary, snapshot, comparison, discovery, decisions, limits } = project;
      expect(comparison?.before).toHaveLength(2);
      expect(comparison?.after).toHaveLength(2);
      expect(discovery?.trim()).toBeTruthy();
      expect(decisions?.length).toBeGreaterThanOrEqual(3);
      expect(decisions?.length).toBeLessThanOrEqual(4);
      expect(project.architecture ?? project.system).toBeDefined();
      expect(JSON.stringify({ summary, snapshot, comparison, discovery, decisions }))
        .not.toMatch(/AI 구현|AI 코딩 도구가|구현을 맡|측정하지|검증하지/);
      if (project.projectKind === "개인 프로젝트") {
        expect(limits.join(" ")).toContain("AI 코딩 도구");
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
  });

  it("explains why the Excel export image strategy was selected", () => {
    const excelExport = getProjectBySlug("excel-export-optimization");

    expect(excelExport?.decisions?.join(" ")).toMatch(/대신|줄였습니다|적용했습니다/);
  });

  it("captures the evidence-backed Excel export diagnosis and safeguards", () => {
    const excelExport = getProjectBySlug("excel-export-optimization");
    const allText = JSON.stringify(excelExport);

    expect(excelExport?.snapshot.problem).toContain("4,500px");
    expect(excelExport?.snapshot.problem).toContain("3.6MB");
    expect(excelExport?.snapshot.change).toContain("Stream");
    expect(excelExport?.decisions?.join(" ")).toContain("400px");
    expect(excelExport?.metrics).toEqual([]);
    expect(allText).toMatch(/측정|측정치/);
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
    expect(flow).toMatch(/동기화 실패.*노후.*답변 제한/);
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
    expect(JSON.stringify(review)).not.toContain("이벤트");
    expect(review.verification.join(" ")).toMatch(/2023\.03~2024\.03.*커밋.*106개/);
    expect(review.limits.join(" ")).toMatch(/3~4만.*이관.*시연.*저장소 밖/);
  });

  it("records market data access, timing, volume thresholds and channel history", () => {
    const market = getProjectBySlug("market-research-agent")!;
    expect(market.tier).toBe("supporting");
    expect(market.stack).toEqual(expect.arrayContaining(["Telegram", "Slack"]));
    expect(market.decisions?.join(" ")).toMatch(/주문.*계좌·보유.*금지/);
    expect(JSON.stringify(market.system)).toMatch(/1~5개.*stock-live-market.*65초.*55초.*6턴.*1분봉 30개/);
    const evidence = market.verification.join(" ");
    expect(evidence).toMatch(/21개.*20개 중앙값.*3배/);
    expect(evidence).toMatch(/24개.*Hermes.*8개.*Toss.*16개/);
    expect(evidence).toMatch(/Telegram.*동기 브리지.*12월.*Slack/);
  });

  it("describes QMS approval as the representative workflow", () => {
    const qms = getProjectBySlug("qms-approval-system");

    expect(qms?.period).toContain("2025.08.14");
    expect(qms?.snapshot.problem).toContain("승인");
    expect(qms?.snapshot.problem).toContain("권한");
    expect(qms?.snapshot.change).toContain("QC");
    expect(qms?.architecture?.router.label).toContain("승인");
    expect(
      qms?.architecture?.branches
        .flatMap(({ steps }) => steps)
        .map(({ label, detail }) => `${label} ${detail}`)
        .join(" "),
    ).toContain("승인");
    expect(qms?.verification.join(" ")).toContain("실제 운영");
    expect(qms?.limits.join(" ")).toContain("프로시저");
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
