import { expect, test } from "@playwright/test";

const MIN_TOUCH_TARGET = 44;

test("the full proposal journey works", async ({ page }) => {
  await page.goto("/");

  // Cover
  await expect(page.getByRole("heading", { name: "A living proposal for what comes next." })).toBeVisible();
  await expect(page.getByText(/Prepared for RR Kabel/i)).toBeVisible();

  // Chapter navigation, and it survives a direct refresh (static hosting).
  await page.getByRole("link", { name: /what we heard/i }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: "What we heard" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "What we heard" })).toBeVisible();

  // Opportunity detail
  await page.goto("/#/opportunities");
  await page.getByRole("button", { name: /^Spec-to-Reel Copilot/ }).click();
  const drawer = page.getByRole("dialog");
  await expect(drawer.getByRole("heading", { name: "Spec-to-Reel Copilot" })).toBeVisible();
  await expect(drawer.getByText("Why now")).toBeVisible();
  await drawer.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();

  // Roadmap
  await page.goto("/#/roadmap");
  for (const phase of ["Discover", "Prioritise", "Prototype", "Pilot"]) {
    await expect(page.getByRole("heading", { name: phase })).toBeVisible();
  }
});

test("the proposal guide answers and refuses honestly", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^ask$/i }).first().click();

  const guide = page.getByRole("dialog");
  await expect(guide.getByRole("button", { name: "What can happen in 90 days?" })).toBeVisible();

  // Matched
  await guide.getByRole("button", { name: "What can happen in 90 days?" }).click();
  await expect(guide.getByText(/Four phases with a gate at each/)).toBeVisible();
  await expect(guide.getByText("Referenced in this proposal")).toBeVisible();

  // Unmatched
  await guide.getByRole("button", { name: "Clear" }).click();
  await guide.getByLabel(/ask about this proposal/i).fill("tomorrow's copper price");
  await guide.getByRole("button", { name: /^ask$/i }).click();
  await expect(guide.getByText(/That is outside this prepared proposal/)).toBeVisible();

  // Escape dismissal
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("no horizontal overflow and controls are tappable", async ({ page }) => {
  for (const path of ["/", "/#/chapter/what-we-heard", "/#/opportunities", "/#/roadmap"]) {
    await page.goto(path);
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))
      .toBeLessThanOrEqual(1);
  }

  await page.goto("/");
  const primary = page.getByRole("link", { name: /talk to hmc/i });
  const box = await primary.boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET);
});
