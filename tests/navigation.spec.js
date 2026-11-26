
import { test, expect } from "@playwright/test";

import {
    mockYoutubeAPI,
    openHome,
    openFirstVideo
} from "./test-helpers.js";

test.describe("Navigation Automation", () => {

    test.beforeEach(async ({ page }) => {
        await mockYoutubeAPI(page);
    });

    // TC_036 - Homepage navigation
    test("TC_036 - Homepage navigation", async ({ page }) => {
        await openHome(page);

        await expect(
            page.getByRole("heading", {
                name: "New Videos"
            })
        ).toBeVisible();
    });

    // TC_037 - Open video detail page
    test("TC_037 - Open video detail page", async ({ page }) => {
        await openHome(page);
        await openFirstVideo(page);

        await expect(
            page.getByTestId("video-player")
        ).toBeVisible();
    });

    // TC_038 - Browser back navigation
    test("TC_038 - Browser back navigation", async ({ page }) => {
        await openHome(page);
        await openFirstVideo(page);

        await page.goBack();

        await expect(
            page.getByRole("heading", {
                name: "New Videos"
            })
        ).toBeVisible();
    });

    // TC_039 - Browser forward navigation
    test("TC_039 - Browser forward navigation", async ({ page }) => {
        await openHome(page);
        await openFirstVideo(page);

        await page.goBack();

        await expect(
            page.getByRole("heading", {
                name: "New Videos"
            })
        ).toBeVisible();

        await page.goForward();

        await expect(
            page.getByTestId("video-player")
        ).toBeVisible();
    });

    // TC_040 - Homepage refresh
    test("TC_040 - Homepage refresh", async ({ page }) => {
        await openHome(page);

        await page.reload();

        await expect(
            page.getByRole("heading", {
                name: "New Videos"
            })
        ).toBeVisible();
    });

    // TC_041 - Direct video URL access
    test("TC_041 - Direct video URL access", async ({ page }) => {
        await page.goto("http://localhost:5174/video/M7lc1UVf-VE");

        await expect(
            page.getByTestId("video-player")
        ).toBeVisible();
    });

    // TC_042 - Back to Home button
    test("TC_042 - Back to Home button", async ({ page }) => {
        await openHome(page);
        await openFirstVideo(page);

        await page.getByRole("link", {
            name: /back to home/i
        }).click();

        await expect(
            page.getByRole("heading", {
                name: "New Videos"
            })
        ).toBeVisible();
    });

});
