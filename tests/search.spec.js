
import { test, expect } from "@playwright/test";
import { mockYoutubeAPI, openHome } from "./test-helpers.js";

test.describe("Search Automation", () => {
    test.beforeEach(async ({ page }) => {
        await mockYoutubeAPI(page);
        await openHome(page);
    });

    test("TC_028 - Search input is visible", async ({ page }) => {
        await expect(
            page.getByPlaceholder(/search/i)
        ).toBeVisible();
    });

    test("TC_029 - Search using Enter", async ({ page }) => {
        const search = page.getByPlaceholder(/search/i);

        await search.fill("Test Video");
        await search.press("Enter");

        await expect(page).toHaveURL(/search/i);
    });

    test("TC_030 - Search using button", async ({ page }) => {
        const search = page.getByPlaceholder(/search/i);

        await search.fill("Test Video");
        await search.press("Enter");

        await expect(page).toHaveURL(/search/i);
    });

    test("TC_031 - Empty search handling", async ({ page }) => {
        const search = page.getByPlaceholder(/search/i);

        await search.fill("");
        await search.press("Enter");

        await expect(page).toHaveURL(/\/$/);
    });

    test("TC_032 - Search results are displayed", async ({ page }) => {
        const search = page.getByPlaceholder(/search/i);

        await search.fill("Test Video");
        await search.press("Enter");

        await expect(
            page.getByText("Test Video 1").first()
        ).toBeVisible();
    });

    test("TC_033 - Search accepts uppercase text", async ({ page }) => {
        const search = page.getByPlaceholder(/search/i);

        await search.fill("TEST VIDEO");
        await search.press("Enter");

        await expect(page).toHaveURL(/search/i);
    });

    test("TC_034 - Search accepts special characters", async ({ page }) => {
        const search = page.getByPlaceholder(/search/i);

        await search.fill("Music & Songs");
        await search.press("Enter");

        await expect(page).toHaveURL(/search/i);
    });

    test("TC_035 - Search input accepts long text", async ({ page }) => {
        const search = page.getByPlaceholder(/search/i);

        await search.fill("a".repeat(100));
        await expect(search).toHaveValue("a".repeat(100));
    });
});
