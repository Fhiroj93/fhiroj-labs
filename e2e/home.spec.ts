import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { tools } from "../src/data/tools";

test("a student finds the tools for a first job and opens one", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Show me the tools" }).click();
  await expect(page.getByRole("status").getByRole("listitem")).toContainText(["Redpen", "Overlap", "Eyeline", "Understudy"]);

  // The strip itself, not the answer: it grows until it is the page.
  const strip = page.getByRole("navigation", { name: "The ten tools" }).getByRole("link", { name: /^Overlap/ });
  await strip.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#overlap$/);
  await expect(page.locator("#overlap-name")).toBeFocused();

  const scene = page.locator("#overlap");
  await expect(scene.getByRole("link", { name: "Open Overlap" })).toHaveAttribute("href", "https://overlap-jobmatch.vercel.app");
  // The code of a scene is loaded when you are there. Before that the discs are only a drawing.
  await expect(scene.locator("[data-live]")).toBeVisible();
  const discs = scene.getByRole("slider");
  await expect(discs).toHaveAttribute("aria-valuenow", "64");
  await discs.focus();
  await page.keyboard.press("Home");
  await expect(discs).toHaveAttribute("aria-valuenow", "0");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the ten tools are there, and every strip leads to its scene", async ({ page }) => {
    await page.goto("/");
    const strips = page.getByRole("navigation", { name: "The ten tools" }).getByRole("link");
    // The cover is the eleventh.
    await expect(strips).toHaveCount(11);
    for (const { slug, name, repo } of tools) {
      await expect(page.locator(`[data-fan] a[href="#${slug}"]`)).toBeVisible();
      await expect(page.locator(`#${slug}`).getByRole("link", { name: `Open ${name}` })).toHaveAttribute("href", `https://${repo}.vercel.app`);
    }
  });
});

test("the site remembers whether it is black or white", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Switch to dark colours" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("nobody is left out, in light and in dark", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto("/");
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target).join(", ")}`)).toEqual([]);
  }
});
