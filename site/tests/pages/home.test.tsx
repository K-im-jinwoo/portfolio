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
  it("shows identity, the static studio entry, and every project link", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: profile.headline,
      }),
    ).toBeInTheDocument();
    expect(screen.getByTestId("studio-entry-card")).toHaveAttribute("href", "/studio");
    expect(screen.queryByTestId("studio-stage")).not.toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /프로젝트 보기/ })).toHaveLength(
      projects.length,
    );
  });

  it("shows the fast-track positioning and navigation CTAs", () => {
    render(<HomePage />);

    expect(
      screen.getByText(profile.role),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "대표 사례 보기" }),
    ).toHaveAttribute("href", "/#work");
    expect(screen.getByRole("link", { name: "작업실 들어가기" })).toHaveAttribute(
      "href",
      "/studio",
    );

    const hero = screen.getByTestId("home-hero");
    expect(hero).not.toHaveTextContent(profile.intro);
    expect(
      screen.getByRole("heading", { name: "프로젝트", level: 2 }),
    ).toBeInTheDocument();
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

  it("lists the academic workflow project first", () => {
    render(<HomePage />);
    const projectLinks = screen.getAllByRole("link", {
      name: /프로젝트 보기/,
    });

    expect(projectLinks[0]).toHaveAttribute(
      "href",
      "/projects/academic-transfer-workflow",
    );
  });

  it("identifies personal and academic projects separately from company work", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("link", { name: /LLM 기반 개인 지식 관리/ }),
    ).toHaveTextContent("개인 프로젝트");
    expect(
      screen.getByRole("link", { name: /울산대학교 학사·입학 업무 시스템/ }),
    ).toHaveTextContent("업무 프로젝트");
    expect(
      screen.getByRole("link", { name: /LG전자 소비자 VoC/ }),
    ).toHaveTextContent("산학 프로젝트");
  });

  it("reorders and filters projects by target role track", () => {
    render(<HomePage />);

    fireEvent.click(screen.getByRole("button", { name: "AX·AI 업무 자동화" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      /AX·AI 업무 자동화.*사례/,
    );
    const axLinks = screen.getAllByRole("link", { name: /프로젝트 보기/ });
    expect(axLinks[0]).toHaveAttribute("href", "/projects/excel-data-converter");
    expect(axLinks[1]).toHaveAttribute(
      "href",
      "/projects/wiki-knowledge-system",
    );

    fireEvent.click(
      screen.getByRole("button", { name: "에이전트 도구·AI 개발 지원" }),
    );
    const agentLinks = screen.getAllByRole("link", { name: /프로젝트 보기/ });
    expect(agentLinks[0]).toHaveAttribute("href", "/projects/toki-status-tray");
    expect(agentLinks[1]).toHaveAttribute(
      "href",
      "/projects/porta-mobile-remote",
    );

    fireEvent.click(screen.getByRole("button", { name: "전체 보기" }));
    expect(screen.getAllByRole("link", { name: /프로젝트 보기/ })).toHaveLength(
      projects.length,
    );
  });
});
