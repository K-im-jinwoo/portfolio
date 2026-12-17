import { expect, test } from "@playwright/test";
import { assertLayout, layoutProblems, ready, skipIntro } from "./helpers";

test("career and cards reveal once, scroll freely and rewind the intro at the top", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await ready(page);
  await skipIntro(page);
  const timeline = page.locator(".timeline li");
  const firstCard = page.locator(".work-grid > .scroll-reveal").first();
  await expect(timeline).toHaveCount(3);
  await expect(timeline.first()).toHaveAttribute("data-visible", "false");
  await expect(firstCard).toHaveAttribute("data-visible", "false");
  await page.getByRole("link", { name: "경력으로 스크롤" }).click();
  await expect(page).toHaveURL(/#career$/);
  await expect(page.locator("#career-title")).toBeInViewport();
  for (const row of await timeline.all()) {
    await expect(row).toHaveAttribute("data-visible", "true");
    await expect(row).toHaveCSS("opacity", "1");
  }
  await page.mouse.wheel(0, 790);
  const skills = page.getByRole("region", { name: "기술 스택" });
  await expect(skills).toBeInViewport();
  const groups = skills.getByRole("heading", { level: 3 });
  await expect(groups).toHaveCount(3);
  for (const group of await groups.all()) {
    await expect(group).toBeInViewport();
    await expect(group.locator("..")).toHaveCSS("opacity", "1");
  }
  await page.mouse.wheel(0, 768);
  await expect(firstCard).toBeInViewport();
  await expect(firstCard).toHaveAttribute("data-visible", "true");
  await expect(firstCard).toHaveCSS("opacity", "1");
  const workTop = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, 800);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(workTop + 500);
  await expect(firstCard).not.toBeInViewport();
  await expect(firstCard).toHaveAttribute("data-visible", "true");
  await page.mouse.wheel(0, -800);
  await expect(firstCard).toBeInViewport();
  await expect(firstCard).toHaveCSS("opacity", "1");
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(page.locator(".opening")).toHaveCount(0);
  await expect(timeline.first()).toHaveAttribute("data-visible", "true");
  await expect(firstCard).toHaveAttribute("data-visible", "true");
  await page.waitForTimeout(260);
  await page.mouse.wheel(0, -160);
  await expect(page.locator(".opening")).toBeVisible();
});

test("reduced motion keeps the cue static and all reveals visible", async ({ page }) => {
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
  await expect(page.locator(".scroll-reveal[data-visible=false]")).toHaveCount(0);
  const cue = page.getByRole("link", { name: "경력으로 스크롤" });
  await expect(cue).toBeVisible();
  expect(await cue.evaluate(el => getComputedStyle(el, "::after").animationName)).toBe("none");
  await page.goto("/projects/qms-approval-system");
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
});

test.describe("short touch viewport", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 360, height: 640 } });

  test("passes upper hero taps to the portrait and allows free vertical scroll", async ({ page }) => {
    await page.goto("/");
    await ready(page);
    await skipIntro(page);
    // The space above the copy must pass taps through to the portrait.
    await expect(page.locator("canvas[data-live]")).toBeVisible();
    expect(await page.evaluate(() => document.elementFromPoint(innerWidth / 2, innerHeight / 4)
      ?.matches("canvas[data-intro=stage]"))).toBe(true);
    const cue = page.locator(".scroll-cue");
    const button = page.locator(".hero-copy .action-primary");
    const box = (await button.boundingBox())!;
    expect((await cue.boundingBox())!.y).toBeGreaterThan(box.y + box.height);
    const client = await page.context().newCDPSession(page);
    const swipeUp = async () => {
      const start = await page.evaluate(() => scrollY);
      for (const y of [500, 440, 380, 320, 260]) {
        await client.send("Input.dispatchTouchEvent", {
          type: y === 500 ? "touchStart" : "touchMove",
          touchPoints: [{ x: 180, y }],
        });
      }
      await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(start + 100);
    };
    await swipeUp();
    await page.locator("#work").evaluate(el => el.scrollIntoView({ behavior: "instant" }));
    await expect(page.locator(".work-filters")).toBeInViewport();
    await swipeUp();
  });
});

for (const width of [639, 640, 641, 767, 769, 1023, 1024, 1025]) {
  test(`breakpoint ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/studio", "/projects/wiki-knowledge-system", "/projects/qms-approval-system"]) {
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
