import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "@/app/page";
import StudioPage from "@/app/studio/page";
import { projects } from "@/content/projects";
import { profile } from "@/content/profile";
import {
  BRIDGE_MID,
  BRIDGE_RAIL_DEMO_POS,
  buildWalkPath,
  INITIAL_PLAYER_POS,
  isWalkable,
  OVERWORLD_OBJECTS,
} from "@/lib/overworld-config";

describe("home page", () => {
  it("leads from the introduction through experience to all projects", () => {
    render(<HomePage />);
    expect(screen.getByRole("heading", {level:1, name:profile.headline})).toBeVisible();
    expect(screen.getByRole("link", {name:"프로젝트 보기"})).toHaveAttribute("href","#work");
    expect(screen.getAllByRole("heading", {level:2}).map(el=>el.textContent)).toEqual(["경력","기술 스택","프로젝트"]);
    expect(screen.queryByTestId("studio-entry-card")).not.toBeInTheDocument();
    expect(screen.queryByTestId("studio-stage")).not.toBeInTheDocument();
    expect(screen.queryByRole("link",{name:/작업실/})).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "경력으로 스크롤" })).toHaveAttribute("href", "#career");
    const career = within(screen.getByRole("region", { name: "경력" }));
    expect(career.getByText("동의대학교")).toBeVisible();
    expect(career.queryByRole("link", { name: /경력과 기술/ })).not.toBeInTheDocument();
    const skills = screen.getByRole("region", { name: "기술 스택" });
    expect(skills).toHaveAttribute("id", "skills");
    expect(career.queryByRole("region", { name: "기술 스택" })).not.toBeInTheDocument();
    expect(within(skills).getAllByRole("heading", { level: 3 }).map(el => el.textContent))
      .toEqual(["실무 사용", "활용 경험", "AI 협업"]);
    for (const [title, tools] of Object.entries(profile.skills)) {
      const list = within(skills).getByRole("list", { name: title + " 사용 기술" });
      expect(within(list).getAllByRole("listitem").map(item => item.textContent)).toEqual(tools);
    }
    const timeline = career.getAllByRole("listitem");
    expect(timeline.map(row => within(row).getByRole("heading").textContent)).toEqual([
      "대학 학사·입학 시스템", "품질관리 시스템 (QMS)", "생산·품질 모니터링과 MES",
    ]);
    expect(timeline[0]).toHaveTextContent("2024.07 ~ 2026.01");
    expect(timeline[2]).toHaveTextContent("2026.02 ~ 현재");
    for (const row of timeline) expect(row).toHaveAttribute("data-visible", "true");

    const links = within(screen.getByRole("region", { name: "프로젝트" })).getAllByRole("link");
    const paths = links.map(link => link.getAttribute("href"));
    expect(paths).toEqual([
      "qms-approval-system", "production-quality-dashboard", "toki-status-tray",
      "porta-mobile-remote", "wiki-knowledge-system", "academic-transfer-workflow",
      "consumer-review-dashboard", "market-research-agent",
    ].map(slug => "/projects/" + slug));
    expect([...paths].sort()).toEqual(projects.map(p => "/projects/" + p.slug).sort());
    for (const link of links) {
      expect(link.querySelector("figure img")).toBeInTheDocument();
      expect(link.querySelector("figcaption")).toBeInTheDocument();
      expect(within(link).getByRole("heading", { level: 3 })).toBeVisible();
      expect(link).toHaveTextContent("자세히 보기");
      expect(link.querySelector("a, button")).toBeNull();
    }
  });

  it("filters all eight project links by category", () => {
    render(<HomePage />);
    const work = within(screen.getByRole("region", { name: "프로젝트" }));
    const filters = within(work.getByRole("group", { name: "프로젝트 분류" }));
    expect(filters.getByRole("button", { pressed: true })).toHaveTextContent("전체");
    for (const [label, count, kind] of [
      ["업무", 3, "업무 프로젝트"], ["AI·개인", 4, "개인 프로젝트"],
      ["산학", 1, "산학 프로젝트"], ["전체", 8, ""],
    ] as const) {
      const button = filters.getByRole("button", { name: new RegExp("^" + label) });
      expect(button.querySelector("sup")).toHaveTextContent("0" + count);
      fireEvent.click(button);
      expect(filters.getByRole("button", { pressed: true })).toBe(button);
      const cards = work.getAllByRole("link");
      expect(cards).toHaveLength(count);
      for (const card of cards) {
        if (kind) expect(card).toHaveTextContent(kind);
        expect(card.parentElement).toHaveAttribute("data-visible", "true");
      }
    }
  });

  it("shows what changed in each of the eight project cards", () => {
    render(<HomePage />);
    const cards = [
      ["품질 검사와 승인", "검사 단계와 권한에 따라 승인 버튼을 제어"],
      ["생산·품질 대시보드", "조회값과 표시값을 대조"],
      ["학사·입학 업무 시스템", "전형 화면 23곳"],
      ["Porta", "모바일 절차를 정하고"],
      ["Toki · AI 도구 모니터", "트레이 아이콘에 우선 표시"],
      ["개인 WIKI", "근거 문서를 제시"],
      ["소비자 리뷰 분석", "기존 SVG를 지우는 수정"],
      ["시장 리서치 에이전트", "현재가와 조회 시각"],
    ];
    for (const [title, change] of cards) {
      const card = screen.getByText(title, { selector: "h3" }).closest("a");
      expect(card).toHaveTextContent(change);
      expect(card).not.toHaveTextContent(/AI 코딩 도구가|측정하지|3~4만/);
    }
  });

  it("toggles the studio bridge rail while keeping the character in place", () => {
    render(<StudioPage />);
    const demo = screen.getByTestId("bridge-rail-demo");
    const toggle = within(demo).getByTestId("bridge-rail-toggle");
    const rail = within(demo).getByAltText("다리 앞쪽 난간");
    const character = within(demo).getByAltText("다리 중앙의 캐릭터");

    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(rail).toBeVisible();
    expect(character).toHaveStyle({ left: `${BRIDGE_RAIL_DEMO_POS.x}%`, top: `${BRIDGE_RAIL_DEMO_POS.y}%` });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(rail).not.toBeVisible();
    expect(character).toBeVisible();
    fireEvent.click(toggle);
    expect(rail).toBeVisible();
  });

  it("opens interactive modals for box, Toki, and memo board objects", () => {
    render(<StudioPage />);

    // 1. Box -> Digital Business Card
    const dock = screen.getByRole("group", { name: "작업실 스테이션" });
    const box = within(dock).getByRole("button", { name: "보물상자" });
    fireEvent.click(box);
    expect(screen.getByRole("button", { name: "모달 닫기" })).toHaveFocus();
    expect(screen.getByRole("dialog")).toHaveTextContent(profile.email);
    expect(screen.getByRole("dialog")).toHaveTextContent("github.com/K-im-jinwoo");
    fireEvent.click(screen.getByRole("button", { name: "모달 닫기" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(box).toHaveFocus();

    // 2. Toki -> Multi-agent monitor simulator
    fireEvent.click(screen.getByRole("button", { name: "Toki" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("Toki 에이전트 모니터");
    fireEvent.click(screen.getByRole("button", { name: "한도 임박" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("14% (저잔여 알림)");
    fireEvent.click(screen.getByRole("button", { name: "모달 닫기" }));

    // 3. Memo board -> LLM knowledge preview
    fireEvent.click(screen.getByRole("button", { name: "지식 보드" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("LLM 기반 개인 지식 관리·업무 보조 시스템");
    fireEvent.click(screen.getByRole("button", { name: "2. 출처 표시" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("wiki/projects/qms-approval.md");
    fireEvent.click(screen.getByRole("button", { name: "3. 승인 후 Inbox 저장" }));
    fireEvent.click(screen.getByRole("button", { name: "승인하고 Inbox에 저장 체험" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("Inbox 초안 저장 승인됨");
  });

  it("routes character over the wooden bridge when crossing to the treasure box", () => {
    const boxObj = OVERWORLD_OBJECTS.find((item) => item.id === "box")!;
    const path = buildWalkPath(INITIAL_PLAYER_POS, boxObj.approach);

    expect(path.length).toBeGreaterThan(2);
    expect(path).toContainEqual(BRIDGE_MID);
    expect(isWalkable(BRIDGE_MID.x, BRIDGE_MID.y)).toBe(true);
    expect(isWalkable(boxObj.approach.x, boxObj.approach.y)).toBe(true);
    // Stream water above the bridge must remain blocked
    expect(isWalkable(58, 38)).toBe(false);
  });
});
