
import { test, expect } from "@playwright/test";
import {
    mockYoutubeAPI,
    openHome
} from "./test-helpers.js";

test.describe("Responsive UI Automation", () => {

    test.beforeEach(async ({ page }) => {
        await mockYoutubeAPI(page);
    });

    const devices = [
        { name: "Desktop", width: 1366, height: 768 },
        { name: "Laptop", width: 1024, height: 768 },
        { name: "Tablet", width: 768, height: 1024 },
        { name: "Mobile", width: 390, height: 844 }
    ];

    for (const device of devices) {

        test(`TC - ${device.name} responsive layout`, async ({ page }) => {

            await page.setViewportSize({
                width: device.width,
                height: device.height
            });

            await openHome(page);

            await expect(
                page.getByRole("heading", {
                    name: "New Videos"
                })
            ).toBeVisible();

            const overflow = await page.evaluate(() => {
                return document.documentElement.scrollWidth >
                    document.documentElement.clientWidth;
            });

            expect(overflow).toBe(false);
        });
    }

    test("TC - Search bar is visible on desktop", async ({ page }) => {

        await page.setViewportSize({
            width: 1366,
            height: 768
        });

        await openHome(page);

        await expect(
            page.getByPlaceholder(/search/i)
        ).toBeVisible();
    });

    test("TC - Homepage does not crash on mobile", async ({ page }) => {

        await page.setViewportSize({
            width: 390,
            height: 844
        });

        await openHome(page);

        await expect(
            page.getByRole("heading", {
                name: "New Videos"
            })
        ).toBeVisible();

        await expect(page.locator("body")).toBeVisible();
    });

});
