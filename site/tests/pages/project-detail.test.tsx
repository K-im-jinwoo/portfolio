import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ProjectPage, {
  generateMetadata,
  generateStaticParams,
} from "@/app/projects/[slug]/page";
import { getProjectBySlug, projects } from "@/content/projects";

describe("project detail routes", () => {
  it("generates one route for every project", () => {
    expect(generateStaticParams()).toHaveLength(9);
    expect(generateStaticParams()).toEqual(
      projects.map(({ slug }) => ({ slug })),
    );
  });

  it("returns undefined for an unknown project", () => {
    expect(getProjectBySlug("missing-project")).toBeUndefined();
  });

  it("renders evidence sections for the LLM WIKI case study", async () => {
    render(
      await ProjectPage({
        params: Promise.resolve({ slug: "wiki-knowledge-system" }),
      }),
    );

    expect(
      screen.getByRole("heading", { name: "한눈에 보는 결과" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "개선 전후" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "업무 배경" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "구현 내용과 선택 배경" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: getProjectBySlug("wiki-knowledge-system")!.architecture!.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Telegram·Slack에서/)).toBeInTheDocument();
    expect(screen.getByText("Hermes 대표 에이전트")).toBeInTheDocument();
    const flow = screen.getByTestId("system-architecture");
    expect(flow).toHaveTextContent("추가 승인 없이 Inbox에 1회 저장");
    expect(flow).toHaveTextContent("apply_wiki_change");
    expect(flow).toHaveTextContent("Git push 실패 시 변경 사항 롤백");
    expect(screen.getByText("조회 역할")).toBeInTheDocument();
    expect(screen.queryByText("n8n 라우팅")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "확인 기록" })).toBeInTheDocument();
    expect(screen.getByText("개인 프로젝트", { exact: true })).toBeInTheDocument();
    expect(screen.getByTestId("verification-scope-badge")).toHaveTextContent(
      "개인 실사용",
    );
    expect(
      screen.getByTestId("project-first-screen-summary"),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("evidence-summary-card")).not.toBeInTheDocument();
    expect(screen.queryByText("원본 Telegram 캡처 보기")).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "적용 범위와 한계" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("OVERVIEW")).not.toBeInTheDocument();
    expect(screen.queryByText("초기 API 평균 응답")).not.toBeInTheDocument();
    const contents = screen.getByRole("navigation", { name: "프로젝트 목차" });
    expect(contents.querySelector('a[href="#verification"]')).toHaveTextContent("확인 기록");
    expect(screen.getByRole("heading", { name: "확인 기록" }).id).toBe("verification");
  });

  it("returns not-found for the retired converter", async () => {
    await expect(
      ProjectPage({ params: Promise.resolve({ slug: "excel-data-converter" }) }),
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("keeps review participation estimates in the limits section", async () => {
    render(await ProjectPage({ params: Promise.resolve({ slug: "consumer-review-dashboard" }) }));
    expect(screen.getByRole("heading", { name: "개선 전후" })).toBeInTheDocument();
    expect(screen.getByText(/clearWordCloud/)).toHaveTextContent("svg.remove()");
    expect(screen.getByText(/106개/)).toHaveTextContent("커밋");
    expect(screen.getByText(/3~4만/)).toHaveTextContent("저장소 밖");
    expect(screen.getByTestId("project-first-screen-summary")).not.toHaveTextContent("3~4만");
  });

  it("renders the read-only market flow and distinguishes initial and current channels", async () => {
    render(await ProjectPage({ params: Promise.resolve({ slug: "market-research-agent" }) }));
    expect(screen.getByTestId("verification-scope-badge")).toHaveTextContent("조회 전용");
    expect(screen.getByText(/65초/)).toHaveTextContent("최대 6턴");
    expect(screen.getByText(/Slack 전환/)).toHaveTextContent("초기 Telegram 연동");
    expect(screen.getByText(/총 24개/)).toHaveTextContent("Toss");
  });

  it("renders public links, architecture flow, and visual gallery for Toki and Porta", async () => {
    const tokiView = render(
      await ProjectPage({
        params: Promise.resolve({ slug: "toki-status-tray" }),
      }),
    );

    expect(screen.getByTestId("project-visual-gallery")).toBeInTheDocument();
    expect(screen.getByTestId("system-architecture")).toBeInTheDocument();
    expect(screen.getByText("사용 한도 그룹별 판정")).toBeInTheDocument();
    expect(screen.getByText(/Rust 테스트 34개/)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /GitHub 저장소/ }),
    ).toHaveAttribute("href", "https://github.com/K-im-jinwoo/toki");
    expect(
      screen.getByRole("link", { name: /v0\.1\.4 릴리즈/ }),
    ).toHaveAttribute(
      "href",
      "https://github.com/K-im-jinwoo/toki/releases/tag/v0.1.4",
    );
    tokiView.unmount();

    render(
      await ProjectPage({
        params: Promise.resolve({ slug: "porta-mobile-remote" }),
      }),
    );

    expect(screen.getByTestId("project-visual-gallery")).toBeInTheDocument();
    expect(screen.getByTestId("system-architecture")).toBeInTheDocument();
    expect(screen.getByText("대화와 출력 조회")).toBeInTheDocument();
    expect(screen.getByText(/pane_not_idle/)).toHaveTextContent("visible");
    expect(screen.getByText(/Python 테스트 90개/)).toHaveTextContent("JavaScript 테스트 10개");
    expect(screen.getAllByRole("img")).toHaveLength(4);
    expect(screen.getByRole("link", { name: /에이전트.*원본 이미지/ })).toHaveAttribute(
      "href", "/evidence/porta-agents.png",
    );
    expect(
      screen.queryByRole("link", { name: /GitHub 저장소/ }),
    ).not.toBeInTheDocument();
  });

  it("omits unavailable optional evidence sections", async () => {
    render(
      await ProjectPage({
        params: Promise.resolve({ slug: "academic-transfer-workflow" }),
      }),
    );

    expect(
      screen.getByRole("heading", { name: "한눈에 보는 결과" }),
    ).toBeInTheDocument();
    const comparison = getProjectBySlug("academic-transfer-workflow")?.comparison;
    expect(Boolean(screen.queryByRole("heading", { name: "개선 전후" }))).toBe(Boolean(comparison?.before.length && comparison.after.length));
    expect(
      screen.getByRole("heading", { name: "적용 범위와 한계" }),
    ).toBeInTheDocument();
  });

  it("renders the representative QMS approval workflow", async () => {
    render(
      await ProjectPage({
        params: Promise.resolve({ slug: "qms-approval-system" }),
      }),
    );

    expect(
      screen.getByRole("heading", { name: getProjectBySlug("qms-approval-system")!.architecture!.title }),
    ).toBeInTheDocument();
    expect(screen.getByTestId("system-architecture")).toBeInTheDocument();
    expect(screen.getByText("QC 별도 승인 경로")).toBeInTheDocument();
    expect(screen.getByText("사용자 권한 확인")).toBeInTheDocument();
  });

  it("omits optional evidence sections backed only by empty arrays", async () => {
    const project = getProjectBySlug("academic-transfer-workflow");
    if (!project) throw new Error("Expected academic transfer project");

    const original = {
      comparison: project.comparison,
      decisions: project.decisions,
      system: project.system,
    };

    project.comparison = { before: [], after: [] };
    project.decisions = [];
    project.system = [];

    try {
      render(
        await ProjectPage({
          params: Promise.resolve({ slug: "academic-transfer-workflow" }),
        }),
      );

      expect(
        screen.queryByRole("heading", { name: "개선 전후" }),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole("heading", { name: "구현 내용과 선택 배경" }),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole("heading", { name: "수집·정제·질의 구조" }),
      ).not.toBeInTheDocument();
      const contents = screen.getByRole("navigation", { name: "프로젝트 목차" });
      expect(contents.querySelector('a[href="#comparison"]')).toBeNull();
      expect(contents.querySelector('a[href="#implementation"]')).toBeNull();
    } finally {
      project.comparison = original.comparison;
      project.decisions = original.decisions;
      project.system = original.system;
    }
  });

  it("uses not-found for unknown slugs and produces item metadata", async () => {
    await expect(
      ProjectPage({ params: Promise.resolve({ slug: "missing-project" }) }),
    ).rejects.toThrow("NEXT_NOT_FOUND");

    await expect(
      generateMetadata({
        params: Promise.resolve({ slug: "wiki-knowledge-system" }),
      }),
    ).resolves.toMatchObject({
      title: `${getProjectBySlug("wiki-knowledge-system")!.title} | Jinwoo Kim`,
      openGraph: { images: [] },
      twitter: { images: [] },
    });
  });

  it("links to the next project and wraps after the last project", async () => {
    for (const [index, project] of projects.entries()) {
      const view = render(await ProjectPage({ params: Promise.resolve({ slug: project.slug }) }));
      expect(screen.getByRole("link", { name: /다음 프로젝트/ })).toHaveAttribute(
        "href", `/projects/${projects[(index + 1) % projects.length].slug}`,
      );
      view.unmount();
    }
  });
});
