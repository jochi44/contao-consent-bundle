import { expect, test, type Page } from "@playwright/test";

// A template may hold a custom element whose script defines it later, for example
// a booking widget in a handwritten placeholder. Safari did not upgrade an element
// that importNode() copied out of a template before any script had read
// window.customElements, so the loader clones the template content instead.
// The element is defined from the test after the content is in place, as a widget
// script does once it has loaded. The WebKit of Playwright 1.66 has the bug fixed,
// so here these tests guard the behaviour, not the Safari workaround itself.

const define = (page: Page, tag: string): Promise<void> =>
	page.evaluate((name) => {
		customElements.define(
			name,
			class extends HTMLElement {
				constructor() {
					super();
					this.attachShadow({ mode: "open" }).textContent = "ready";
				}
			},
		);
	}, tag);

const upgraded = (page: Page, tag: string) =>
	page.evaluate((name) => {
		const element = document.querySelector(name);
		const definition = customElements.get(name);

		return {
			upgraded: !!element && !!definition && element instanceof definition,
			shadow: element?.shadowRoot?.textContent ?? null,
			attribute: element?.getAttribute("data-check") ?? null,
			child: element?.querySelector("span")?.textContent ?? null,
		};
	}, tag);

test("a custom element from a placeholder upgrades once it is defined", async ({ page }) => {
	await page.goto("/");
	await page.locator("[data-juhe-consent-action='essential']").click();
	await page.locator(".juhe-consent-placeholder template").first().evaluate((template: HTMLTemplateElement) => {
		template.innerHTML = '<juhe-check-widget data-check="placeholder"><span>child</span></juhe-check-widget>';
	});
	await page.locator("[data-juhe-consent-load]").first().click();
	await expect(page.locator("juhe-check-widget")).toHaveCount(1);
	await define(page, "juhe-check-widget");
	expect(await upgraded(page, "juhe-check-widget")).toEqual({ upgraded: true, shadow: "ready", attribute: "placeholder", child: "child" });
});

test("a custom element from the code of a service upgrades once it is defined", async ({ page }) => {
	await page.goto("/");
	await page.locator("template[data-juhe-consent-code]").first().evaluate((template: HTMLTemplateElement) => {
		template.innerHTML = '<juhe-check-code data-check="code"><span>child</span></juhe-check-code>' + template.innerHTML;
	});
	await page.locator("[data-juhe-consent-action='all']").click();
	await expect(page.locator("juhe-check-code")).toHaveCount(1);
	await define(page, "juhe-check-code");
	expect(await upgraded(page, "juhe-check-code")).toEqual({ upgraded: true, shadow: "ready", attribute: "code", child: "child" });
});
