import { execFileSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";

// Where focus starts: at the headline without a ring when the banner appears by
// itself, at the first control when the visitor opens it, for every animation.

const sql = (query: string): void => {
	execFileSync("docker", ["exec", "juhe-consent-browser-db", "mariadb", "-uroot", `-p${process.env.CONSENT_DB_PW}`, "contao", "-e", query]);
	execFileSync("docker", ["exec", "juhe-consent-browser-php", "rm", "-rf", "/var/www/html/var/cache/prod/http_cache"]);
};
const banner = (set: string): void => sql(`UPDATE tl_juhe_consent_banner SET ${set} WHERE id=1`);
const reset = (): void => banner("animation='subtle', layout='card', position='bottom-left', barPosition='bottom', blocking=0");
const outline = (page: Page) => page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle);

test.describe.configure({ mode: "serial" });
test.beforeAll(reset);
test.afterAll(reset);

for (const layout of ["card", "bar"]) {
	for (const animation of ["none", "subtle", "fade-in"]) {
		test(`blocking ${layout}, ${animation}: starts at the headline without a ring`, async ({ page }) => {
			banner(`animation='${animation}', layout='${layout}', blocking=1`);
			for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
				await page.setViewportSize(viewport);
				await page.goto("/");
				const headline = page.locator("#juhe-consent-headline");
				await expect(headline).toBeFocused();
				expect(await outline(page)).toBe("none");

				// Enter and Space right after loading choose nothing
				await page.keyboard.press("Enter");
				await page.keyboard.press("Space");
				expect(await page.evaluate(() => (window as any).juheConsent.pending())).toBe(true);
				await expect(page.locator("#juhe-consent")).toBeVisible();

				// WebKit skips links with Tab, so only a control of the dialog is expected, not which one
				await page.keyboard.press("Tab");
				expect(await page.evaluate(() => !!document.activeElement?.closest("#juhe-consent"))).toBe(true);
				await expect(headline).not.toBeFocused();
				expect(await outline(page)).not.toBe("none");

				// Shift+Tab from the start stays in the blocking dialog
				await headline.focus();
				await page.keyboard.press("Shift+Tab");
				expect(await page.evaluate(() => !!document.activeElement?.closest("#juhe-consent"))).toBe(true);
			}
		});
	}
}

test("the bar that glides in, opened by the visitor: focus on its first button, with a ring", async ({ page }) => {
	banner("animation='fade-in', layout='bar', blocking=0");
	await page.setViewportSize({ width: 1280, height: 800 });
	await page.goto("/");
	await page.locator("[data-juhe-consent-action='essential']").click();
	await expect(page.locator("#juhe-consent")).toBeHidden();
	await page.locator(".juhe-consent-settings-button").focus();
	await page.keyboard.press("Enter");
	expect(await page.evaluate(() => document.activeElement?.hasAttribute("data-juhe-consent-action"))).toBe(true);
	expect(await outline(page)).not.toBe("none");
	await page.keyboard.press("Escape");
	await expect(page.locator(".juhe-consent-settings-button")).toBeFocused();
});
