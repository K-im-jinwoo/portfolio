import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "@/app/page";
import { projects } from "@/content/projects";
import { profile } from "@/content/profile";

describe("home page", () => {
  it("shows identity, portrait, and every project link", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: profile.headline,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByAltText("노트북으로 작업하는 김진우 개발자 캐릭터"),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /프로젝트 보기/ })).toHaveLength(
      projects.length,
    );
  });

  it("shows the current positioning and work CTA", () => {
    render(<HomePage />);

    expect(screen.getByText(profile.role)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "대표 사례 보기" }),
    ).toHaveAttribute("href", "/#work");

    const hero = screen.getByTestId("home-hero");
    expect(hero).not.toHaveTextContent(profile.intro);
    expect(screen.getByRole("link", { name: "경력 및 기술" })).toHaveAttribute("href", "/about");
    expect(screen.getByRole("heading", { name: "프로젝트", level: 2 })).toBeInTheDocument();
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

    expect(screen.getByRole("link", { name: /LLM 기반 개인 지식 관리/ })).toHaveTextContent("개인 프로젝트");
    expect(screen.getByRole("link", { name: /울산대학교 학사·입학 업무 시스템/ })).toHaveTextContent("업무 프로젝트");
    expect(screen.getByRole("link", { name: /LG전자 소비자 VoC/ })).toHaveTextContent("산학 프로젝트");
  });

  it("reorders and filters projects by target role track", () => {
    render(<HomePage />);

    fireEvent.click(screen.getByRole("button", { name: "AX·AI 업무 자동화" }));
    expect(screen.getByRole("status")).toHaveTextContent(/AX·AI 업무 자동화.*사례/);
    const axLinks = screen.getAllByRole("link", { name: /프로젝트 보기/ });
    expect(axLinks[0]).toHaveAttribute("href", "/projects/excel-data-converter");
    expect(axLinks[1]).toHaveAttribute("href", "/projects/wiki-knowledge-system");

    fireEvent.click(screen.getByRole("button", { name: "에이전트 도구·AI 개발 지원" }));
    const agentLinks = screen.getAllByRole("link", { name: /프로젝트 보기/ });
    expect(agentLinks[0]).toHaveAttribute("href", "/projects/toki-status-tray");
    expect(agentLinks[1]).toHaveAttribute("href", "/projects/porta-mobile-remote");

    fireEvent.click(screen.getByRole("button", { name: "전체 보기" }));
    expect(screen.getAllByRole("link", { name: /프로젝트 보기/ })).toHaveLength(
      projects.length,
    );
  });
});
