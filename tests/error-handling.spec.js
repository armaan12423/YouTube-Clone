
import { test, expect } from "@playwright/test";
import { BASE_URL, mockYoutubeAPI, openHome } from "./test-helpers.js";

test.describe("Error Handling Automation", () => {
    test("TC - API failure is handled", async ({ page }) => {
        await page.route("**/youtube/v3/**", route =>
            route.fulfill({
                status: 500,
                contentType: "application/json",
                body: JSON.stringify({
                    error: {
                        message: "Internal Server Error"
                    }
                })
            })
        );

        await page.goto(BASE_URL + "/video/M7lc1UVf-VE");

        await expect(
            page.getByText(/internal server error|video load nahi/i)
        ).toBeVisible();
    });

    test("TC - Network failure does not crash page", async ({ page }) => {
        await page.route("**/youtube/v3/**", route => route.abort());

        await page.goto(BASE_URL);

        await expect(page.locator("body")).toBeVisible();
    });

    test("TC - Invalid video ID is handled", async ({ page }) => {
        await page.route("**/youtube/v3/**", route =>
            route.fulfill({
                status: 200,
                contentType: "application/json",
                body: JSON.stringify({ items: [] })
            })
        );

        await page.goto(BASE_URL + "/video/invalid-video-id");

        await expect(
            page.getByText(/video nahi mili/i)
        ).toBeVisible();
    });

    test("TC - Broken image is handled", async ({ page }) => {
        await mockYoutubeAPI(page);
        await openHome(page);

        const images = page.locator("img");

        await expect(images.first()).toBeVisible();
    });

    test("TC - Application handles repeated refresh", async ({ page }) => {
        await mockYoutubeAPI(page);

        await openHome(page);
        await page.reload();
        await page.reload();

        await expect(
    page.getByRole("heading",{name:"New Videos"})
).toBeVisible();
    });
});
