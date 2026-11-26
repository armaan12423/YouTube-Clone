
import { expect } from "@playwright/test";
export const BASE_URL = "http://localhost:5174";

export const testVideo = {
    id: "M7lc1UVf-VE",
    title: "Test Video 1",
    channelTitle: "Test Channel",
    category: "Music"
};

export async function mockYoutubeAPI(page) {
    await page.route("**/youtube/v3/**", async route => {
        const url = new URL(route.request().url());

        if (url.pathname.endsWith("/search")) {
            return route.fulfill({
                status: 200,
                contentType: "application/json",
                body: JSON.stringify({
                    items: Array.from({ length: 10 }, (_, i) => ({
                        id: { videoId: testVideo.id },
                        snippet: {
                            title: `Test Video ${i + 1}`,
                            channelTitle: "Test Channel",
                            channelId: "test-channel",
                            publishedAt: "2026-01-01T00:00:00Z",
                            thumbnails: {
                                high: {
                                    url: "https://i.ytimg.com/vi/M7lc1UVf-VE/hqdefault.jpg"
                                }
                            }
                        }
                    }))
                })
            });
        }

        if (url.pathname.endsWith("/videos")) {
            return route.fulfill({
                status: 200,
                contentType: "application/json",
                body: JSON.stringify({
                    items: [{
                        id: testVideo.id,
                        snippet: {
                            title: testVideo.title,
                            channelTitle: testVideo.channelTitle
                        },
                        statistics: {
                            viewCount: "1000"
                        }
                    }]
                })
            });
        }

        return route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({ items: [] })
        });
    });
}

export async function openHome(page) {
    await page.goto(BASE_URL);
    await expectHome(page);
}

export async function expectHome(page) {
    await expect(
        page.getByRole("heading", {
            name: "New Videos"
        })
    ).toBeVisible();
}

export async function openFirstVideo(page) {
    await page.getByText("Test Video 1").first().click();
}
