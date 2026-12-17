import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ProjectPage, {
  generateMetadata,
  generateStaticParams,
} from "@/app/projects/[slug]/page";
import * as projectContent from "@/content/projects";

const { getProjectBySlug, projects } = projectContent;

function expectContents(expected: [string, string][]) {
  const contents = screen.getByRole("navigation", { name: "프로젝트 목차" });
  const links = within(contents).getAllByRole("link");
  expect(links.map((link) => [link.textContent, link.getAttribute("href")])).toEqual(expected);
  const headings = screen.getAllByRole("heading", { level: 2 });
  expect(headings.map((heading) => `#${heading.id}`)).toEqual(expected.map(([, href]) => href));
  for (const heading of headings) {
    expect(heading).toHaveAttribute("tabindex", "-1");
  }
}

describe("project detail routes", () => {
  it("generates one route for every project", () => {
    expect(generateStaticParams()).toHaveLength(8);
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

    const project = getProjectBySlug("wiki-knowledge-system")!;
    expectContents([
      ["핵심 변화", "#summary-title"],
      ["원인과 판단", "#approach"],
      ["동작 구조", "#system"],
      ["확인 결과와 범위", "#verification"],
    ]);
    const summary = screen.getByTestId("project-first-screen-summary");
    expect(summary).toHaveAccessibleName("핵심 변화");
    expect(within(summary).getAllByRole("term").map((term) => term.textContent)).toEqual([
      "내 역할", "적용 범위",
    ]);
    expect(summary).toHaveTextContent(project.snapshot.role);
    expect(summary).toHaveTextContent(project.snapshot.scope);
    expect(within(summary).getByRole("heading", { level: 3, name: "기존 문제" })).toBeInTheDocument();
    expect(within(summary).getByRole("heading", { level: 3, name: "변경 후" })).toBeInTheDocument();
    const [before, after] = within(summary).getAllByRole("list");
    expect(before).toHaveTextContent(project.comparison!.before[0]);
    expect(after).toHaveTextContent(project.comparison!.after[0]);

    const approach = screen.getByRole("region", { name: "진행 기준과 판단" });
    expect(approach).toHaveTextContent(project.discovery!);
    expect(within(approach).getAllByRole("listitem")).toHaveLength(project.decisions!.length);
    expect(screen.getByRole("heading", { level: 2, name: project.architecture!.title })).toHaveAttribute("id", "system");
    const flow = screen.getByTestId("system-architecture");
    for (const symbol of ["Telegram", "Slack", "Hermes", "Inbox", "apply_wiki_change", "Git push"]) {
      expect(flow).toHaveTextContent(symbol);
    }
    expect(screen.queryByText("n8n 라우팅")).not.toBeInTheDocument();
    expect(screen.getByText("개인 프로젝트")).toBeInTheDocument();
    expect(screen.getByTestId("verification-scope-badge")).toHaveTextContent("개인 실사용");
    expect(screen.queryByTestId("evidence-summary-card")).not.toBeInTheDocument();

    const verification = within(screen.getByRole("region", { name: "확인 결과와 범위" }));
    expect(verification.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "확인한 내용", "범위와 한계",
    ]);
    const [results, limits] = verification.getAllByRole("list");
    expect(results).toHaveTextContent(project.verification[0]);
    expect(limits).toHaveTextContent(project.limits[0]);
  });

  it.each(["excel-data-converter", "excel-export-optimization"])(
    "returns not-found for retired route %s",
    async (slug) => {
      await expect(ProjectPage({ params: Promise.resolve({ slug }) })).rejects.toThrow("NEXT_NOT_FOUND");
    },
  );

  it("keeps review participation estimates in the limits section", async () => {
    render(await ProjectPage({ params: Promise.resolve({ slug: "consumer-review-dashboard" }) }));
    expect(screen.getByRole("heading", { level: 2, name: "문제 원인과 설계 판단" })).toHaveAttribute("id", "approach");
    expect(screen.getByRole("region", { name: "동작 구조" })).toHaveTextContent(/clearWordCloud.*svg\.remove\(\)/);
    expect(screen.getByText(/106개/)).toHaveTextContent("커밋");
    const verification = screen.getByRole("region", { name: "확인 결과와 범위" });
    const [, limits] = within(verification).getAllByRole("list");
    expect(limits).toHaveTextContent("3~4만");
    expect(screen.getByTestId("project-first-screen-summary")).not.toHaveTextContent("3~4만");
  });

  it("renders the read-only market flow and distinguishes initial and current channels", async () => {
    render(await ProjectPage({ params: Promise.resolve({ slug: "market-research-agent" }) }));
    expect(screen.getByTestId("verification-scope-badge")).toHaveTextContent("초기 Telegram 수신 확인");
    expect(screen.getByRole("region", { name: "진행 기준과 판단" })).toHaveTextContent("stock-live-market");
    const system = screen.getByRole("region", { name: "동작 구조" });
    expect(system).toHaveTextContent(/65초.*6턴/);
    const verification = screen.getByRole("region", { name: "확인 결과와 범위" });
    expect(verification).toHaveTextContent(/Telegram.*Slack/);
    expect(verification).toHaveTextContent("24개");
    expect(verification).toHaveTextContent("Toss");
  });

  it("renders public links, architecture flow, and visual gallery for Toki and Porta", async () => {
    const tokiView = render(
      await ProjectPage({
        params: Promise.resolve({ slug: "toki-status-tray" }),
      }),
    );

    expect(screen.getByTestId("project-visual-gallery")).toBeInTheDocument();
    expect(screen.getByTestId("system-architecture")).toBeInTheDocument();
    expectContents([
      ["핵심 변화", "#summary-title"],
      ["화면 자료", "#project-visuals-title"],
      ["원인과 판단", "#approach"],
      ["동작 구조", "#system"],
      ["확인 결과와 범위", "#verification"],
    ]);
    expect(screen.getByRole("region", { name: "확인 결과와 범위" })).toHaveTextContent(/Rust.*34개/);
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
    expect(screen.getByTestId("system-architecture")).toHaveTextContent(/pane_not_idle.*visible/);
    const verification = screen.getByRole("region", { name: "확인 결과와 범위" });
    expect(verification).toHaveTextContent(/Python.*90개/);
    expect(verification).toHaveTextContent(/JavaScript.*10개/);
    expect(screen.getAllByRole("img")).toHaveLength(4);
    expect(screen.getByRole("link", { name: /에이전트.*원본 이미지/ })).toHaveAttribute(
      "href", "/evidence/porta-agents.png",
    );
    expect(
      screen.queryByRole("link", { name: /GitHub 저장소/ }),
    ).not.toBeInTheDocument();
  });

  it("renders academic records, transfer stages and admissions evidence", async () => {
    render(
      await ProjectPage({
        params: Promise.resolve({ slug: "academic-transfer-workflow" }),
      }),
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "핵심 변화" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "문제 원인과 설계 판단" })).toHaveAttribute("id", "approach");
    expect(screen.getByText("2024.07 — 2026.01")).toBeInTheDocument();
    expect(screen.getByTestId("project-first-screen-summary")).not.toHaveTextContent(/20개 탭|7개 탭/);
    const system = screen.getByRole("region", { name: "동작 구조" });
    expect(system).toHaveTextContent("20개");
    expect(within(system).getByRole("list")).toHaveTextContent("전과");
    expect(system).toHaveTextContent("7개");
    const verification = screen.getByRole("region", { name: "확인 결과와 범위" });
    expect(verification).toHaveTextContent("23개");
    expect(verification).toHaveTextContent(/편입학.*7개/);
    expect(screen.queryByTestId("project-visual-gallery")).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 3, name: "범위와 한계" }),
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
    expect(screen.getByTestId("system-architecture")).toHaveTextContent("QC");
    expect(screen.getByTestId("system-architecture")).toHaveTextContent("권한");
    expect(screen.getByText(/exportDataGrid/)).toHaveTextContent("ExcelJS");
    expect(screen.getByText(/300px/)).toHaveTextContent("JPEG");
    expect(screen.queryByText(/PM2/)).not.toBeInTheDocument();
  });

  it("shows the web charts and WinForms export together on the production page", async () => {
    render(await ProjectPage({ params: Promise.resolve({ slug: "production-quality-dashboard" }) }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("MES");
    const flow = screen.getByTestId("system-architecture");
    expect(flow).toHaveTextContent("불량유형");
    expect(flow).toHaveTextContent("Matrix HeatMap");
    expect(flow).toHaveTextContent("FtpWebResponse");
    expect(screen.getByText(/400px/)).toHaveTextContent("150px");
    expect(screen.getByText(/10초/)).toHaveTextContent("5초");
    expect(screen.queryByText(/DevExtreme/)).not.toBeInTheDocument();
  });

  it("shows the implementation mode between period and role when supplied", async () => {
    const project = getProjectBySlug("academic-transfer-workflow")!;
    const lookup = vi.spyOn(projectContent, "getProjectBySlug").mockReturnValueOnce({
      ...project,
      implementationMode: "직접 구현",
    });
    try {
      render(await ProjectPage({ params: Promise.resolve({ slug: project.slug }) }));
      const meta = screen.getByText("기간").closest("dl")!;
      expect(within(meta).getAllByRole("term").map((term) => term.textContent)).toEqual([
        "기간", "구현", "역할", "환경", "기술",
      ]);
      expect(within(meta).getAllByRole("definition")[1]).toHaveTextContent("직접 구현");
    } finally {
      lookup.mockRestore();
    }
  });

  it("omits empty optional sections and their links", async () => {
    const project = getProjectBySlug("academic-transfer-workflow")!;
    const lookup = vi.spyOn(projectContent, "getProjectBySlug").mockReturnValueOnce({
      ...project,
      implementationMode: undefined,
      visuals: [],
      comparison: { before: [], after: [] },
      discovery: undefined,
      decisions: [],
      architecture: undefined,
      system: [],
    });
    try {
      render(await ProjectPage({ params: Promise.resolve({ slug: project.slug }) }));
      expectContents([
        ["핵심 변화", "#summary-title"],
        ["확인 결과와 범위", "#verification"],
      ]);
      expect(screen.queryByText("구현")).not.toBeInTheDocument();
      expect(screen.queryByTestId("project-visual-gallery")).not.toBeInTheDocument();
      const summary = screen.getByTestId("project-first-screen-summary");
      expect(within(summary).queryByRole("list")).not.toBeInTheDocument();
      expect(summary).toHaveTextContent(project.snapshot.role);
    } finally {
      lookup.mockRestore();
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

  it("links to adjacent projects and wraps in both directions", async () => {
    for (const [index, project] of projects.entries()) {
      const view = render(await ProjectPage({ params: Promise.resolve({ slug: project.slug }) }));
      const navigation = within(screen.getByRole("navigation", { name: "프로젝트 이동" }));
      const previous = projects[index - 1] ?? projects[projects.length - 1];
      const next = projects[index + 1] ?? projects[0];
      const previousLink = navigation.getByRole("link", { name: /이전 프로젝트/ });
      const nextLink = navigation.getByRole("link", { name: /다음 프로젝트/ });

      expect(previousLink).toHaveAttribute("href", `/projects/${previous.slug}`);
      expect(previousLink).toHaveTextContent(previous.title);
      expect(nextLink).toHaveAttribute("href", `/projects/${next.slug}`);
      expect(nextLink).toHaveTextContent(next.title);
      view.unmount();
    }
  });
});
