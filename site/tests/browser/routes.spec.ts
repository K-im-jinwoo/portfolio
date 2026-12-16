import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { projects } from "../../content/projects";
import { profile } from "../../content/profile";
import { assertLayout, ready, skipIntro } from "./helpers";

const routes = [
  { path: "/", title: profile.headline, status: 200 },
  { path: "/studio", title: "진프로의 작업실", status: 200 },
  { path: "/about", title: "경력과 기술", status: 200 },
  ...projects.map((project) => ({ path: `/projects/${project.slug}`, title: project.title, status: 200 })),
  // Run the same layout and accessibility checks through the old public link.
  { path: "/projects/lg-voc-dashboard", title: projects.find((project) => project.slug === "consumer-review-dashboard")!.title, status: 200 },
  { path: "/projects/missing-project", title: "페이지를 찾을 수 없습니다.", status: 404 },
];

for (const route of routes) {
  test(`built page ${route.path}`, async ({ page }, testInfo) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const response = await page.goto(route.path);
    expect(response?.status()).toBe(route.status);
    await ready(page);
    if (route.path === "/") await skipIntro(page);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(route.title);
    expect(await page.locator("html").getAttribute("lang")).toBe("ko");
    expect(await page.evaluate(() => [...document.images].every((image) => image.complete && image.naturalWidth > 0))).toBe(true);
    expect(await page.evaluate(() => [...document.fonts].some((font) => font.family.includes("Noto Sans KR") && font.status === "loaded"))).toBe(true);
    await assertLayout(page);
    const accessibility = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(accessibility.violations.map(({ id, nodes }) => ({ id, count: nodes.length }))).toEqual([]);
    expect(errors).toEqual([]);
    // Review evidence only. Never write or replace a comparison baseline here.
    await testInfo.attach("rendered-page", { body: await page.screenshot({ fullPage: true, animations: "disabled" }), contentType: "image/png" });
  });
}

test("project links, cycle, evidence disclosure and keyboard navigation", async ({ page }) => {
  await page.goto("/");
  await skipIntro(page);
  const links = page.locator('main a[href^="/projects/"]');
  await expect(links).toHaveCount(projects.length);
  expect(await links.evaluateAll((items) => items.map((item) => item.getAttribute("href") ?? "").sort((a, b) => a.localeCompare(b)))).toEqual(projects.map(({ slug }) => `/projects/${slug}`).sort((a, b) => a.localeCompare(b)));
  await page.keyboard.press("Tab");
  await expect(page.locator("header a").first()).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "경력", exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "프로젝트", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#work$/);

  for (const [index, project] of projects.entries()) {
    await page.goto(`/projects/${project.slug}`);
    const next = projects[(index + 1) % projects.length];
    await expect(page.getByRole("navigation", { name: "프로젝트 이동" }).getByRole("link")).toHaveAttribute("href", `/projects/${next.slug}`);
    if (project.evidence) {
      const summary = page.locator("summary");
      await summary.focus();
      await page.keyboard.press("Enter");
      await expect(page.getByRole("img", { name: project.evidence.alt })).toBeVisible();
      await assertLayout(page);
    }
  }
});

test("selects a project and opens only from its detail link", async ({ page }) => {
  await page.goto("/#work");
  await ready(page);
  const slides = page.locator(".work-slide");
  const desktop = page.viewportSize()!.width >= 960;
  await expect(slides.locator("a")).toHaveCount(projects.length);
  await expect(slides.first()).toBeInViewport({ ratio: 0.99 });
  await expect(page.locator("#work-title")).toBeInViewport();
  if (desktop) {
    const thumb = page.getByRole("button", {name:"Porta",exact:true});
    await thumb.focus();
    await page.keyboard.press("Enter");
    await expect(thumb).toHaveAttribute("aria-current","true");
  } else {
    await expect(page.locator(".work-thumbs")).toBeHidden();
    await expect(page.locator(".work-slide:visible")).toHaveCount(projects.length);
  }
  await slides.nth(2).locator("figure").click({position:{x:80,y:60}});
  await slides.nth(2).locator(".work-change").click();
  await expect(page).toHaveURL(/#work$/);
  await page.locator('main a[href="/projects/porta-mobile-remote"]').click();
  const contents = page.getByRole("navigation", { name: "프로젝트 목차" });
  await contents.getByRole("link", { name: "확인 기록" }).click();
  await expect(page).toHaveURL(/#verification$/);
  await expect(page.getByRole("heading", { name: "확인 기록" })).toBeInViewport();
});

test("back restores the selected project and its scroll position", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#work");
  await ready(page);
  await expect(page.locator(".opening")).toHaveCount(0);
  await expect(page.locator("#work-title")).toBeInViewport();
  const card = page.locator(".work-slide").nth(2);
  if (page.viewportSize()!.width >= 960) {
    // The title appears before the initial #work scroll reaches the thumbnails.
    await expect(page.locator("#work")).toBeInViewport({ ratio: 0.999 });
    await page.getByRole("button", { name: "Porta", exact: true }).click();
    await expect(card).toHaveAttribute("data-active", "true");
    await card.evaluate(async (el) => {
      await Promise.all(el.getAnimations({ subtree: true }).map((animation) => animation.finished));
    });
  } else {
    await card.evaluate((el) => el.scrollIntoView({ behavior: "instant", block: "center" }));
  }
  await expect(card).toBeInViewport({ ratio: 0.99 });
  // Record the position when the link is actually activated, after any native scrolling.
  await card.evaluate((el) => {
    el.addEventListener("click", () => sessionStorage.setItem("test:scrollY", String(scrollY)), {
      once: true,
      capture: true,
    });
  });
  await card.getByRole("link").click();
  await expect(page).toHaveURL(/projects\/porta-mobile-remote$/);
  const y = await page.evaluate(() => sessionStorage.getItem("test:scrollY"));
  expect(y).not.toBeNull();
  await page.goBack();
  await ready(page);
  await expect(card).toHaveAttribute("data-active", "true");
  await expect(card).toBeInViewport({ ratio: 0.99 });
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(Number(y));
});

test("redirects previously published project links", async ({ page }) => {
  for (const [oldSlug, slug] of [
    ["lg-voc-dashboard", "consumer-review-dashboard"],
    ["toki-agent-monitor", "toki-status-tray"],
    ["porta-mobile-agent-console", "porta-mobile-remote"],
  ]) {
    const response = await page.goto(`/projects/${oldSlug}`);
    expect(response?.status()).toBe(200);
    expect(response?.request().redirectedFrom()).not.toBeNull();
    await expect(page).toHaveURL(`/projects/${slug}`);
  }
});

test("the intro can be skipped and the work button lands on the first case", async ({page}) => {
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/");
  await page.getByRole("button",{name:/프로필 바로 보기/}).click();
  await expect(page.locator(".opening")).toHaveCount(0);
  await page.getByRole("link",{name:"프로젝트 보기",exact:true}).click();
  await expect(page).toHaveURL(/#work$/);
  await expect(page.locator("#work-title")).toBeInViewport();
  await expect(page.locator(".work-slide").first()).toBeInViewport({ratio:.99});
  await expect(page.locator("a[href='/studio']")).toHaveCount(0);
});

test("V7.2 autoplays to the profile with OS animation effects off", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("canvas[data-live]")).toBeVisible();
  const canvas = page.locator("canvas[data-live]");
  await expect(page.locator(".intro-controls, .opening input, .intro-background")).toHaveCount(0);
  await expect.poll(async () => Number(await canvas.getAttribute("data-progress"))).toBeGreaterThan(30);
  await expect(page.locator(".opening")).toHaveCount(0, { timeout: 16000 });
  await expect(canvas).toHaveAttribute("data-progress", "1000");
  await expect(page.getByRole("link", { name: "프로젝트 보기", exact: true })).toBeInViewport();
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test("V7.2 plays on entry, continues after scrolling and respects pause", async ({page}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator("canvas[data-live]")).toHaveAttribute("data-art", "loaded");
  const canvas = page.locator("canvas[data-live]");
  const position = async () => Number(await canvas.getAttribute("data-progress"));
  await expect.poll(position).toBeGreaterThan(30);
  const initial = await position();
  await page.mouse.wheel(0, 220);
  await expect.poll(position).toBeGreaterThan(initial + 130);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.keyboard.press("Space");
  await page.keyboard.press("Home");
  await expect(canvas).toHaveAttribute("data-progress", "0");
  await page.keyboard.press("Space");
  await expect.poll(position).toBeGreaterThan(25);
  await page.keyboard.press("End");
  await expect(page.locator(".opening")).toHaveCount(0);
  await expect(page.getByRole("link", {name:"프로젝트 보기",exact:true})).toBeVisible();
  await expect(page.locator("canvas[data-live]")).toBeVisible();
  await page.mouse.wheel(0, 220);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
});

test("scrolling up at the profile rewinds the intro and scrolling down replays it", async ({ page }) => {
  await page.goto("/");
  await skipIntro(page);
  const canvas = page.locator("canvas[data-live]");
  await page.mouse.wheel(0, -130);
  await expect(page.locator(".opening")).toBeVisible();
  await expect(canvas).toHaveAttribute("data-progress", "0", { timeout: 8000 });
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.mouse.wheel(0, 120);
  await expect.poll(async () => Number(await canvas.getAttribute("data-progress"))).toBeGreaterThan(100);
  await skipIntro(page);
  await page.mouse.wheel(0, 300);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
});

test("vertical wheel advances on desktop and scrolls the mobile list", async ({page})=>{
  await page.goto("/#work");
  await ready(page);
  await expect.poll(() => page.locator("#work").evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(1);
  const top=await page.evaluate(()=>scrollY);
  await page.mouse.wheel(0,120);
  if(page.viewportSize()!.width>=960){
    await expect(page.locator(".work-slide[data-active=true] h3")).toHaveText("생산·품질 대시보드");
    expect(await page.evaluate(()=>scrollY)).toBe(top);
    await page.getByRole("link",{name:"프로젝트 건너뛰기"}).click();
    await expect(page.locator("#contact")).toBeInViewport();
  }else{
    await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(top);
    await expect(page.locator(".work-slide").first()).toHaveAttribute("data-active","true");
  }
});
