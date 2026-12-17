import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

describe("site shell", () => {
  it("renders the main navigation and public email", () => {
    render(
      <>
        <SiteHeader />
        <SiteFooter />
      </>,
    );

    expect(screen.getByRole("link", { name: "김진우" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.getByRole("link", { name: "프로젝트" })).toHaveAttribute(
      "href",
      "#work",
    );
    expect(screen.getByRole("link", { name: "경력" })).toHaveAttribute(
      "href",
      "#career",
    );
    expect(screen.getByRole("link", { name: "기술 스택" })).toHaveAttribute("href", "#skills");
    expect(screen.getByRole("link", { name: "연락처" })).toHaveAttribute(
      "href",
      "#contact",
    );
    expect(
      screen.getByRole("link", { name: "jwkim6166@gmail.com" }),
    ).toHaveAttribute("href", "mailto:jwkim6166@gmail.com");
    expect(document.body.textContent).not.toMatch(
      /01[016789][- ]?\d{3,4}[- ]?\d{4}/,
    );
  });
});
