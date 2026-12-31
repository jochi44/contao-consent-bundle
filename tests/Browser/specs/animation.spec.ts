import { execFileSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";

// How the banner appears ("Animation"): the first frame of each choice, for the
// card, the bar and the blocking panel, on large, small and low screens.

const sql = (query: string): void => {
	execFileSync("docker", ["exec", "juhe-consent-browser-db", "mariadb", "-uroot", `-p${process.env.CONSENT_DB_PW}`, "contao", "-e", query]);
	execFileSync("docker", ["exec", "juhe-consent-browser-php", "rm", "-rf", "/var/www/html/var/cache/prod/http_cache"]);
};
const banner = (set: string): void => sql(`UPDATE tl_juhe_consent_banner SET ${set} WHERE id=1`);
const reset = (): void => banner("animation='subtle', layout='card', position='bottom-left', barPosition='bottom', blocking=0");

type Start = { y: number; height: number; opacity: number; scale: number; duration: number; scrim: number; running: number };

// The first frame: every animation of the banner paused at 0 ms
const firstFrame = async (page: Page): Promise<Start> => {
	await page.goto("/");
	await expect(page.locator("#juhe-consent")).toHaveAttribute("open", "");
	return page.evaluate(() => {
		const dialog = document.querySelector("#juhe-consent") as HTMLElement;
		const blocking = dialog.getAttribute("aria-modal") === "true";
		const part = blocking ? (dialog.querySelector(".juhe-consent__inner") as HTMLElement) : dialog;
		// Shown again here, so that a slow machine does not miss the first frame
		dialog.removeAttribute("open");
		void dialog.offsetHeight;
		dialog.setAttribute("open", "");
		const animations = dialog.getAnimations({ subtree: true }).filter((a) => a instanceof CSSAnimation);
		const read = () => {
			const matrix = new DOMMatrix(getComputedStyle(part).transform);
			return { y: matrix.f, scale: matrix.a, opacity: Number(getComputedStyle(part).opacity) };
		};
		for (const animation of animations) {
			animation.pause();
			animation.currentTime = 0;
		}
		return {
			...read(),
			height: part.offsetHeight,
			duration: Math.max(0, ...animations.map((a) => Number(a.effect?.getComputedTiming().duration ?? 0))),
			scrim: blocking ? Number(getComputedStyle(dialog, "::before").opacity) : 1,
			running: animations.length,
		};
	});
};

test.describe.configure({ mode: "serial" });
test.beforeAll(reset);
test.afterAll(reset);
test.use({ viewport: { width: 1280, height: 800 } });

test("subtle rises a little, for the card and for the blocking panel", async ({ page }) => {
	for (const blocking of [0, 1]) {
		banner(`animation='subtle', blocking=${blocking}`);
		const start = await firstFrame(page);
		expect(start.y).toBeCloseTo(12, 0);
		expect(start.opacity).toBe(0);
		expect(start.duration).toBe(250);
		expect(start.scrim).toBe(blocking ? 0 : 1);
	}
});

for (const [name, set, direction] of [
	["bar at the bottom", "layout='bar', barPosition='bottom'", 1],
	["bar at the top", "layout='bar', barPosition='top'", -1],
	["card at the bottom right", "layout='card', position='bottom-right'", 1],
	["card at the top centre", "layout='card', position='top-center'", -1],
	["card in the centre", "layout='card', position='center'", 0],
] as const) {
	test(`fade-in follows the position: ${name}`, async ({ page }) => {
		for (const blocking of [0, 1]) {
			banner(`animation='fade-in', ${set}, blocking=${blocking}`);
			const start = await firstFrame(page);
			expect(start.opacity).toBe(0);
			expect(start.duration).toBe(500);
			if (direction === 0) {
				expect(start.y).toBe(0);
				expect(start.scale).toBeCloseTo(0.97, 2);
			} else {
				expect(start.y * direction).toBeGreaterThanOrEqual(start.height);
			}
			// No scrollbar while it is outside, and it ends at its place
			expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
			const end = await page.evaluate(() => {
				const dialog = document.querySelector("#juhe-consent") as HTMLElement;
				for (const animation of dialog.getAnimations({ subtree: true })) animation.finish();
				const part = dialog.getAttribute("aria-modal") === "true" ? (dialog.querySelector(".juhe-consent__inner") as HTMLElement) : dialog;
				const box = part.getBoundingClientRect();
				return { transform: getComputedStyle(part).transform, opacity: getComputedStyle(part).opacity, inside: box.top >= 0 && box.bottom <= innerHeight };
			});
			expect(end).toEqual({ transform: "none", opacity: "1", inside: true });
		}
	});
}

test("fade-in is subtle on small and on low screens", async ({ page }) => {
	banner("animation='fade-in', layout='bar'");
	for (const viewport of [{ width: 390, height: 844 }, { width: 1024, height: 450 }]) {
		await page.setViewportSize(viewport);
		const start = await firstFrame(page);
		expect(start.y).toBeCloseTo(12, 0);
		expect(start.duration).toBe(250);
	}
});

test("none and reduced motion show the banner at once", async ({ page }) => {
	banner("animation='none', layout='bar', blocking=1");
	expect((await firstFrame(page)).running).toBe(0);
	banner("animation='fade-in'");
	await page.emulateMedia({ reducedMotion: "reduce" });
	expect((await firstFrame(page)).running).toBe(0);
});

test("a banner that stops blocking does not appear a second time", async ({ page }) => {
	banner("animation='fade-in', layout='bar', blocking=1");
	await page.goto("/");
	const dialog = page.locator("#juhe-consent");
	await expect(dialog).toHaveAttribute("aria-modal", "true");
	await page.waitForFunction(() => document.getAnimations().every((a) => a.playState === "finished"));
	await page.evaluate(() => {
		(window as any).appeared = 0;
		document.addEventListener("animationstart", () => (window as any).appeared++);
	});
	await page.keyboard.press("Escape");
	await expect(dialog).not.toHaveAttribute("aria-modal", "true");
	await expect(dialog).toBeVisible();
	await page.waitForTimeout(150);
	expect(await page.evaluate(() => (window as any).appeared)).toBe(0);
});
