import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { BRIDGE_RAIL_DEMO_POS } from "../../lib/overworld-config";
import { assertLayout, ready } from "./helpers";

const dashes = /[—–]/;

async function bounds(locator: Locator) {
  await expect(locator).toBeVisible();
  const box = await locator.boundingBox();
  if (!box) throw new Error("Visible element has no bounding box");
  return { ...box, bottom: box.y + box.height };
}

async function expectAccessibleDialog(page: Page) {
  await assertLayout(page);
  const { violations } = await new AxeBuilder({ page }).withTags([
    "wcag2a", "wcag2aa", "wcag21a", "wcag21aa",
  ]).analyze();
  expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
}

for (const viewport of [{ width: 1512, height: 839 }, { width: 1440, height: 900 }]) {
  test(`initial home and studio layout at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await ready(page);
    const hero = page.getByTestId("home-hero");
    const work = page.locator("#work");
    const firstCard = work.locator('a[href^="/projects/"]').first();
    expect(await page.evaluate(() => scrollY)).toBe(0);
    expect((await bounds(hero)).bottom).toBeLessThanOrEqual(500);
    expect((await bounds(work.getByRole("heading", { name: "프로젝트", exact: true }))).bottom).toBeLessThanOrEqual(viewport.height);
    expect((await bounds(work.getByRole("button", { name: "전체 보기" }))).bottom).toBeLessThanOrEqual(viewport.height);
    expect((await bounds(firstCard)).y).toBeLessThan(viewport.height);
    expect((await bounds(firstCard.getByRole("heading"))).bottom).toBeLessThanOrEqual(viewport.height);
    await expect(hero).not.toContainText(dashes);

    await page.getByTestId("studio-entry-card").click();
    await expect(page).toHaveURL(/\/studio$/);
    await ready(page);
    await expect(page.locator("header")).toHaveCount(0);
    const pipelineLink = page.getByRole("link", { name: "AI 제작 과정" });
    await expect(pipelineLink).toHaveCSS("color", "rgb(250, 250, 248)");
    await expect(pipelineLink).toHaveCSS("background-color", "rgb(15, 16, 18)");
    expect(await page.evaluate(() => scrollY)).toBe(0);
    for (const id of ["studio-stage", "studio-dock"]) {
      const box = await bounds(page.getByTestId(id));
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.bottom).toBeLessThanOrEqual(viewport.height);
    }
    const stage = await bounds(page.getByTestId("studio-stage"));
    expect(stage.width / stage.height).toBeCloseTo(16 / 9, 2);
    expect((await bounds(page.locator("#pipeline"))).y).toBeGreaterThanOrEqual(viewport.height);
    await assertLayout(page);
  });
}

test("studio opens directly, reloads, and opens the pipeline hash with all assets", async ({ page }) => {
  expect((await page.goto("/studio"))?.status()).toBe(200);
  expect((await page.reload())?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "진프로의 작업실", exact: true })).toBeVisible();
  await page.goto("/");
  expect((await page.goto("/studio#pipeline"))?.status()).toBe(200);
  await ready(page);
  await expect(page.locator("#pipeline")).toBeInViewport();
  await expect(page.locator("main")).not.toContainText(dashes);
  expect(await page.locator("main [aria-label]").evaluateAll((items) =>
    items.map((item) => item.getAttribute("aria-label")).filter((label) => label && /[—–]/.test(label)),
  )).toEqual([]);
  const gallery = page.getByTestId("studio-asset-gallery").locator("img");
  await expect(gallery).toHaveCount(11);
  expect(await gallery.evaluateAll((images: HTMLImageElement[]) => images.every(
    (image) => image.complete && image.naturalWidth > 0 && image.loading === "eager" &&
      Number(image.getAttribute("width")) > 0 && Number(image.getAttribute("height")) > 0,
  ))).toBe(true);

  const demo = page.getByTestId("bridge-rail-demo");
  const rail = demo.locator('img[src="/overworld/bridge-front-rail.png"]');
  const character = demo.getByAltText("다리 중앙의 캐릭터");
  expect(await character.evaluate((el) => [el.style.left, el.style.top, el.style.zIndex]))
    .toEqual([`${BRIDGE_RAIL_DEMO_POS.x}%`, `${BRIDGE_RAIL_DEMO_POS.y}%`, String(Math.round(10 + BRIDGE_RAIL_DEMO_POS.y * 0.5))]);
  const toggle = demo.getByTestId("bridge-rail-toggle");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(rail).toBeVisible();
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(rail).toBeHidden();
  await expect(character).toBeVisible();
  await toggle.click();
  await expect(rail).toBeVisible();
  await assertLayout(page);
});

test("hover and proximity use distinct hints, and only keyboard shows a focus ring", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/studio");
  const box = page.getByTestId("room-object-box");
  const toki = page.getByTestId("room-object-toki");
  await box.hover();
  await expect(box.getByText("클릭 · 보물상자")).toBeVisible();
  await expect(box.getByText("E · 보물상자")).toHaveCount(0);
  await expect(toki.getByText("E · Toki")).toBeVisible();
  for (const object of [box, toki]) {
    await expect(object).toHaveCSS("outline-style", "none");
    await expect(object).toHaveCSS("box-shadow", "none");
  }
  await page.keyboard.press("KeyE");
  await expect(page.getByRole("dialog")).toHaveAccessibleName("Toki 에이전트 모니터");
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("studio-stage")).toBeFocused();
  await page.keyboard.press("Tab");
  const monitors = page.getByTestId("room-object-monitors");
  await expect(monitors).toBeFocused();
  await expect(monitors).toHaveCSS("outline-style", "solid");
});

test("pipeline isolates body keyboard input when 59% of the stage remains visible", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/studio");
  const stage = page.getByTestId("studio-stage");
  const player = page.getByTestId("overworld-player");
  await expect(page.locator("body")).toBeFocused();
  await stage.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    window.scrollBy({ top: rect.bottom - rect.height * 0.59, behavior: "instant" });
  });
  const partial = await bounds(stage);
  expect(partial.bottom).toBeGreaterThan(120);
  expect(partial.bottom / partial.height).toBeCloseTo(0.59, 2);
  await expect(page.getByRole("heading", { name: "원화 1장을 2D 작업실로 만든 과정" })).toBeInViewport();
  const before = await player.evaluate((element) => [element.style.left, element.style.top]);
  await page.keyboard.down("KeyD");
  await page.keyboard.press("KeyE");
  await page.waitForTimeout(300);
  await page.keyboard.up("KeyD");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(await player.evaluate((element) => [element.style.left, element.style.top])).toEqual(before);

  await page.getByTestId("bridge-rail-toggle").focus();
  await page.keyboard.press("KeyE");
  await expect(page.getByRole("dialog")).toHaveCount(0);

  // Positive control with body focused and the stage just over the threshold.
  await stage.evaluate((element) => {
    (document.activeElement as HTMLElement).blur();
    const rect = element.getBoundingClientRect();
    window.scrollBy({ top: rect.bottom - rect.height * 0.61, behavior: "instant" });
  });
  await expect(page.locator("body")).toBeFocused();
  await page.keyboard.press("KeyE");
  await expect(page.getByRole("dialog")).toHaveAccessibleName("Toki 에이전트 모니터");
});

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test.describe(`modal input with motion ${reducedMotion}`, () => {
    test.use({ reducedMotion });

    test("traps Tab in both directions and restores keyboard and dock triggers", async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto("/studio");
      const stage = page.getByTestId("studio-stage");
      const dialog = page.getByRole("dialog");
      const close = dialog.getByRole("button", { name: "모달 닫기" });
      await stage.focus();
      await page.keyboard.press("KeyE");
      await expect(close).toBeFocused();
      await expect(page.getByTestId("studio-hero-viewport")).toHaveAttribute("inert", "");
      await expectAccessibleDialog(page);
      await page.keyboard.press("Shift+Tab");
      await expect(dialog.getByRole("link", { name: "Toki 상세 사례 보기" })).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(close).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(dialog.getByRole("button", { name: "실행 중" })).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(stage).toBeFocused();
      const station = page.getByTestId("studio-dock").getByRole("button", { name: "보물상자" });
      await station.focus();
      await page.keyboard.press("Enter");
      await expect(close).toBeFocused();
      await expectAccessibleDialog(page);
      await page.keyboard.press("Escape");
      await expect(station).toBeFocused();
    });
  });
}

test("scene monitors and dock project control navigate to the home work section", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const target of ["scene", "dock"]) {
    await page.goto("/studio");
    const button = target === "scene"
      ? page.getByTestId("room-object-monitors")
      : page.getByTestId("studio-dock").getByRole("button", { name: "프로젝트" });
    await button.click();
    await expect(page).toHaveURL(/\/#work$/);
    await expect(page.getByRole("heading", { name: "프로젝트", exact: true })).toBeInViewport();
  }
});

for (const viewport of [{ width: 360, height: 800 }, { width: 390, height: 844 }]) {
  test(`mobile stage and 2x2 dock at ${viewport.width}x${viewport.height}`, async ({ page, browser, baseURL }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await ready(page);
    const nav = page.getByRole("navigation", { name: "주요 메뉴" });
    const headerLinks = ["김진우", "프로젝트", "소개", "연락처", "작업실"];
    await expect(nav.getByRole("link")).toHaveText(headerLinks);
    const positions = await Promise.all(headerLinks.map((name) => bounds(nav.getByRole("link", { name, exact: true }))));
    expect(new Set(positions.map(({ y }) => y)).size).toBe(1);
    expect(positions.every(({ height }) => height >= 44)).toBe(true);
    await assertLayout(page);
    const context = await browser.newContext({ baseURL, viewport, hasTouch: true, reducedMotion: "no-preference" });
    try {
      const touch = await context.newPage();
      await touch.goto("/studio");
      await ready(touch);
      const stage = touch.getByTestId("studio-stage");
      const dock = touch.getByTestId("studio-dock");
      expect((await bounds(dock)).y).toBeGreaterThanOrEqual((await bounds(stage)).bottom);
      const buttons = dock.getByRole("button");
      await expect(buttons).toHaveCount(4);
      const [a, b, c, d] = await Promise.all([0, 1, 2, 3].map((index) => bounds(buttons.nth(index))));
      expect(a.y).toBe(b.y);
      expect(c.y).toBe(d.y);
      expect(a.x).toBe(c.x);
      expect(b.x).toBe(d.x);
      expect(a.x).toBeLessThan(b.x);
      expect(c.y).toBeGreaterThan(a.y);
      await expect(stage.getByText("E · Toki")).toBeHidden();
      await expect(dock.getByText(/이동 WASD/)).toBeHidden();
      await assertLayout(touch);
      const box = touch.getByTestId("room-object-box");
      await box.tap();
      await expect(touch.getByRole("dialog")).toBeVisible();
      await expectAccessibleDialog(touch);
      await touch.keyboard.press("Escape");
      await expect(box).toBeFocused();
    } finally {
      await context.close();
    }
  });
}
