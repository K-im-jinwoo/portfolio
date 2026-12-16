import { expect, test, type Page } from "@playwright/test";
import { assertLayout, layoutProblems, ready, skipIntro } from "./helpers";

async function trackScrollWithoutNativeSmoothing(page: Page) {
  await page.addStyleTag({ content: "html { scroll-behavior: auto !important }" });
  return page.evaluateHandle(() => {
    const positions = new Set<number>();
    const end = document.querySelector("#career")!.getBoundingClientRect().top;
    window.addEventListener("scroll", () => {
      if (scrollY > 0 && scrollY < end - 1) positions.add(scrollY);
    });
    return positions;
  });
}

test("one wheel gesture stops at each section before moving through projects", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await ready(page);
  await skipIntro(page);
  const positions = await trackScrollWithoutNativeSmoothing(page);
  const land = async (delta: number, selector: string) => {
    await page.mouse.wheel(0, delta);
    await expect(page.locator(selector)).toBeInViewport({ ratio: 0.999 });
  };
  await land(120, "#career");
  expect(await positions.evaluate(samples => samples.size)).toBeGreaterThan(2);
  await expect(page.locator(".timeline")).toBeInViewport({ ratio: 1 });
  await land(120, "#work");
  await expect(page.locator(".work-slide").first()).toHaveAttribute("data-active", "true");
  await land(-120, "#career");
  await land(-120, "#intro");
  await expect(page.locator(".opening")).toHaveCount(0);
  await page.mouse.wheel(0, -120);
  await expect(page.locator(".opening")).toBeVisible();
});

test("OS motion reduction keeps transitions on home only", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await ready(page);
  await skipIntro(page);
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "smooth");
  await expect(page.locator(".hero-copy .action-primary")).not.toHaveCSS("transition-duration", "0s");
  await page.evaluate(() => {
    const hero = document.querySelector("#intro")!;
    window.addEventListener("scroll", () => {
      if (scrollY > 0 && scrollY < hero.clientHeight) hero.setAttribute("data-scrolled", "true");
    });
  });
  await page.getByRole("link", { name: "프로젝트 보기", exact: true }).click();
  await expect(page).toHaveURL(/#work$/);
  await expect(page.locator("#intro")).toHaveAttribute("data-scrolled", "true");
  const moving = await page.getByRole("button", { name: "다음 프로젝트" }).evaluate((button) => {
    (button as HTMLButtonElement).click();
    return document.querySelectorAll(".work-slide img")[1].getAnimations().length;
  });
  expect(moving).toBeGreaterThan(0);
  await page.goto("/projects/qms-approval-system");
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
});

test.describe("short touch viewport", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 360, height: 640 } });

  test("shows the end of the timeline before releasing the vertical list", async ({ page }) => {
    await page.goto("/");
    await ready(page);
    await skipIntro(page);
    // The space above the copy must pass taps through to the portrait.
    await expect(page.locator("canvas[data-live]")).toBeVisible();
    expect(await page.evaluate(() => document.elementFromPoint(innerWidth / 2, innerHeight / 4)
      ?.matches("canvas[data-intro=stage]"))).toBe(true);
    const positions = await trackScrollWithoutNativeSmoothing(page);
    const session = await page.context().newCDPSession(page);
    const settled = (selector: string, edge: "top" | "bottom" = "top") =>
      expect.poll(() => page.locator(selector).evaluate((el, side) => {
        const rect = el.getBoundingClientRect();
        return Math.abs(side === "top" ? rect.top : rect.bottom - innerHeight);
      }, edge)).toBeLessThan(1);
    const swipe = async () => {
      for (const y of [480, 420, 340, 260, 0]) {
        await session.send("Input.dispatchTouchEvent", {
          type: y === 480 ? "touchStart" : y ? "touchMove" : "touchEnd",
          touchPoints: y ? [{ x: 180, y }] : [],
        });
      }
    };
    await swipe();
    await settled("#career");
    expect(await positions.evaluate(samples => samples.size)).toBeGreaterThan(2);
    await expect(page.locator("#career-title")).toBeInViewport({ ratio: 1 });
    await swipe();
    await settled("#career", "bottom");
    await expect(page.locator(".timeline li").last()).toBeInViewport({ ratio: 1 });
    await swipe();
    await settled("#work");
    await expect(page.locator("#work-title")).toBeInViewport({ ratio: 1 });
    const start = await page.evaluate(() => scrollY);
    await swipe();
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(start);
    await session.detach();
  });
});

for (const width of [639, 640, 641, 767, 769, 1023, 1024, 1025]) {
  test(`breakpoint ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/studio", "/about", "/projects/wiki-knowledge-system", "/projects/qms-approval-system"]) {
      await page.goto(path);
      await ready(page);
      await assertLayout(page);
    }
  });
}

for (const width of [360, 390, 768, 1440]) {
  test(`long public text ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/studio");
    await ready(page);
    await assertLayout(page);
    await page.goto("/projects/wiki-knowledge-system");
    await ready(page);
    await page.locator("h1").evaluate((element) => { element.textContent = "업무 자동화 설계와 검증 결과를 정리한 긴 한국어 프로젝트 제목 ".repeat(5); });
    await page.locator("main p").nth(1).evaluate((element) => { element.textContent = "LongPublicIdentifier".repeat(16); });
    await assertLayout(page);
  });
}

test("detects hidden horizontal clipping even with overflow-x clip", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  await page.locator("h1").evaluate((element) => {
    element.style.maxWidth = "none";
    element.style.width = "2000px";
    element.textContent = "Unbroken".repeat(180);
  });
  expect((await layoutProblems(page)).length).toBeGreaterThan(0);
});
