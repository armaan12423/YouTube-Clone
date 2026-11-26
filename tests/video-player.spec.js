
import { test, expect } from "@playwright/test";
import { mockYoutubeAPI, openHome, openFirstVideo, testVideo } from "./test-helpers.js";

test.describe("Video Player Automation", () => {
    test.beforeEach(async ({ page }) => {
        await mockYoutubeAPI(page);
    });

    test("TC_021 - Video player loads", async ({ page }) => {
        await openHome(page);
        await openFirstVideo(page);

        const player = page.getByTestId("video-player");

        await expect(player).toBeVisible();
        await expect(player).toHaveAttribute(
            "src",
            new RegExp(testVideo.id)
        );
    });

    test("TC_022 - Video title is displayed", async ({ page }) => {
        await openHome(page);
        await openFirstVideo(page);

        await expect(
            page.getByText(testVideo.title).last()
        ).toBeVisible();
    });

    test("TC_023 - Video channel name is displayed", async ({ page }) => {
        await openHome(page);
        await openFirstVideo(page);

        await expect(
            page.getByText(testVideo.channelTitle).last()
        ).toBeVisible();
    });

    test("TC_024 - Player supports fullscreen", async ({ page }) => {
        await openHome(page);
        await openFirstVideo(page);

        const player = page.getByTestId("video-player");

        await expect(player).toBeVisible();
        await expect(player).toHaveAttribute(
            "allowfullscreen",
            ""
        );
    });

    test("TC_025 - Player has required permissions", async ({ page }) => {
        await openHome(page);
        await openFirstVideo(page);

        const player = page.getByTestId("video-player");

        await expect(player).toHaveAttribute(
            "allow",
            /autoplay/
        );

        await expect(player).toHaveAttribute(
            "allow",
            /encrypted-media/
        );
    });

    test("TC_026 - Video iframe has correct URL", async ({ page }) => {
        await openHome(page);
        await openFirstVideo(page);

        await expect(
            page.getByTestId("video-player")
        ).toHaveAttribute(
            "src",
            new RegExp("youtube.com/embed/" + testVideo.id)
        );
    });

    test("TC_027 - Back to Home works from player", async ({ page }) => {
        await openHome(page);
        await openFirstVideo(page);

        await page.getByRole("link", {
            name: /back to home/i
        }).click();

        await expect(
    page.getByRole("heading",{name:"New Videos"})
).toBeVisible();
    });
});
