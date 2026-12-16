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
    expect(screen.getAllByRole("heading", {level:2}).map(el=>el.textContent)).toEqual(["경력","프로젝트"]);
    expect(screen.queryByTestId("studio-entry-card")).not.toBeInTheDocument();
    expect(screen.queryByTestId("studio-stage")).not.toBeInTheDocument();
    expect(screen.queryByRole("link",{name:/작업실/})).not.toBeInTheDocument();
    const links=screen.getAllByRole("link",{name:/자세히 보기/});
    const paths=links.map(link=>link.getAttribute("href"));
    expect(paths).toHaveLength(8);
    expect(paths).not.toContain("/projects/excel-data-converter");
    expect(paths).not.toContain("/projects/excel-export-optimization");
    const career = within(screen.getByRole("region", { name: "경력" }));
    expect(career.getByText("2024.07 ~ 2026.01")).toBeInTheDocument();
    expect(career.getByText("2026.02 ~ 현재")).toBeInTheDocument();
    expect(paths.slice(0,3)).toEqual(["/projects/qms-approval-system","/projects/production-quality-dashboard","/projects/porta-mobile-remote"]);
    expect([...paths].sort()).toEqual(projects.map(p=>"/projects/"+p.slug).sort());
    for(const link of links){
      expect(link).toHaveTextContent(/^자세히 보기$/);
      expect(link.querySelector("img,p,h3")).toBeNull();
    }
  });

  it("selects projects without following detail links and wraps at the ends",()=>{
    render(<HomePage />);
    const thumbnails=within(screen.getByRole("navigation",{name:"프로젝트 선택"}));
    const choices=thumbnails.getAllByRole("button");
    expect(choices).toHaveLength(8);
    expect(choices[0]).toHaveAttribute("aria-current","true");
    fireEvent.click(screen.getByRole("button",{name:"이전 프로젝트"}));
    expect(choices[choices.length - 1]).toHaveAttribute("aria-current","true");
    fireEvent.click(screen.getByRole("button",{name:"다음 프로젝트"}));
    expect(choices[0]).toHaveAttribute("aria-current","true");
    fireEvent.click(thumbnails.getByRole("button",{name:"Porta"}));
    expect(choices[2]).toHaveAttribute("aria-current","true");
    expect(screen.getByText("Porta",{selector:"h3"}).closest("article")).toHaveTextContent("개인 프로젝트");
    expect(screen.getByText("소비자 리뷰 분석").closest("article")).toHaveTextContent("산학 프로젝트");
  });

  it("shows what changed in each of the eight project cards", () => {
    render(<HomePage />);
    const cards = [
      ["품질 검사와 승인", "자신이 맡은 단계에서만 승인"],
      ["생산·품질 대시보드", "작업 상태를 색으로 구분"],
      ["학사·입학 업무 시스템", "20개 탭"],
      ["Porta", "휴대폰으로 변경 내용을 읽고 승인"],
      ["Toki · AI 도구 모니터", "도구별 남은 사용량"],
      ["개인 WIKI", "답과 원문 위치"],
      ["소비자 리뷰 분석", "긍정과 부정 의견"],
      ["시장 리서치 에이전트", "조회 시각"],
    ];
    for (const [title, change] of cards) {
      const card = screen.getByText(title, { selector: "h3" }).closest("article");
      expect(card).toHaveTextContent(change);
      expect(card).not.toHaveTextContent(/AI 구현|AI 코딩 도구가|측정하지|3~4만/);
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
