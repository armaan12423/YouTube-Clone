
import { test, expect } from "@playwright/test";
import { mockYoutubeAPI, openHome } from "./test-helpers.js";

test.describe("Category Automation", () => {
    test.beforeEach(async ({ page }) => {
        await mockYoutubeAPI(page);
        await openHome(page);
    });

    const categories = [
        "Music",
        "Education",
        "Podcast",
        "Movie",
        "Gaming",
        "Live",
        "Sport",
        "Fashion",
        "Beauty"
    ];

    for (const category of categories) {
        test(`TC - ${category} category works`, async ({ page }) => {
            await page.getByText(category, {
                exact: true
            }).first().click();

            await expect(
                page.getByText(category, {
                    exact: true
                }).first()
            ).toBeVisible();
        });
    }

    test("TC - User can switch between categories", async ({ page }) => {
        await page.getByText("Music", { exact: true }).first().click();

        await page.getByText("Education", {
            exact: true
        }).first().click();

        await expect(
            page.getByText("Education", { exact: true }).first()
        ).toBeVisible();
    });
});
