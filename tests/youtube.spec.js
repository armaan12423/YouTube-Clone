
import { test, expect } from "@playwright/test";

const mockVideos = Array.from({ length: 10 }, (_, index) => ({
  id: `test-video-${index + 1}`,
  title:
    index === 0
      ? "Shake Karaan Official Video"
      : `Test YouTube Video ${index + 1}`,
  channelTitle: "Test Channel",
  channelId: "test-channel",
  category: "Music",
  thumbnail: `https://example.com/thumb-${index + 1}.png`,
  videoUrl: `https://www.youtube.com/embed/test-video-${index + 1}`,
  watchUrl: `https://www.youtube.com/watch?v=test-video-${index + 1}`,
  views: "1000 views",
  publishedTimeText: "1 day ago",
}));

const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j9WQAAAAASUVORK5CYII=",
  "base64"
);

test.beforeEach(async ({ page }) => {
  // Mock thumbnails so image tests do not depend on external websites.
  await page.route("https://example.com/**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "image/png",
      body: png,
    })
  );

  // Mock YouTube Data API.
  await page.route(
    "https://www.googleapis.com/youtube/v3/**",
    async (route) => {
      const url = new URL(route.request().url());
      const pathname = url.pathname;
      const query = (
        url.searchParams.get("q") || ""
      ).toLowerCase();

      if (pathname.endsWith("/videos")) {
        const id = url.searchParams.get("id") || "";

        if (id.startsWith("invalid")) {
          return route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({ items: [] }),
          });
        }

        return route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            items: [{
              id,
              snippet: {
                title: "Shake Karaan Official Video",
                channelTitle: "Test Channel",
                channelId: "test-channel",
                publishedAt: "2026-01-01T00:00:00Z",
                thumbnails: {},
              },
              statistics: { viewCount: "1000" },
            }],
          }),
        });
      }

      const items = query.includes("noresults")
        ? []
        : mockVideos.map((video) => ({
            id: {
              kind: "youtube#video",
              videoId: video.id,
            },
            snippet: {
              title: video.title,
              channelTitle: video.channelTitle,
              channelId: video.channelId,
              publishedAt: "2026-01-01T00:00:00Z",
              thumbnails: {
                default: { url: video.thumbnail },
                medium: { url: video.thumbnail },
                high: { url: video.thumbnail },
              },
            },
          }));

      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ items }),
      });
    }
  );
});

// TC01
test("Homepage loads", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("New Videos", { exact: true }).first())
    .toBeVisible();
  await expect(page.getByTestId("video-title").first()).toBeVisible();
});

// TC02
test("YouTube logo is visible", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByAltText("Youtube logo")).toBeVisible();
});

// TC03
test("Sidebar is visible", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Music", { exact: true }).first())
    .toBeVisible();
  await expect(page.getByText("Education", { exact: true }).first())
    .toBeVisible();
});

// TC04
test("Video cards are visible", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("video-title").first()).toBeVisible();
});

// TC05
test("Video thumbnails load", async ({ page }) => {
  await page.goto("/");
  const thumbnail = page.locator('img[src*="thumb-"]').first();

  await expect(thumbnail).toBeVisible();
  await expect.poll(() =>
    thumbnail.evaluate((img) => img.complete && img.naturalWidth > 0)
  ).toBe(true);
});

// TC06
test("Music category works", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Music", { exact: true }).first().click();

  await expect(page.getByRole("heading", { name: "Music" }))
    .toBeVisible();
  await expect(page.getByTestId("video-title").first()).toBeVisible();
});

// TC07
test("Education category works", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Education", { exact: true }).first().click();

  await expect(page.getByRole("heading", { name: "Education" }))
    .toBeVisible();
  await expect(page.getByTestId("video-title").first()).toBeVisible();
});

// TC08
test("Gaming category works", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Gaming", { exact: true }).first().click();

  await expect(page.getByRole("heading", { name: "Gaming" }))
    .toBeVisible();
  await expect(page.getByTestId("video-title").first()).toBeVisible();
});

// TC09
test("Selected category updates", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Gaming", { exact: true }).first().click();

  await expect(page.getByRole("heading", { name: "Gaming" }))
    .toBeVisible();
});

// TC10
test("Homepage displays at least 10 video cards", async ({ page }) => {
  await page.goto("/");

  await expect.poll(
    () => page.getByTestId("video-title").count(),
    { timeout: 15000 }
  ).toBeGreaterThanOrEqual(10);
});

// TC11
test("Search works using Enter", async ({ page }) => {
  await page.goto("/");
  const input = page.getByPlaceholder("Search...");

  await input.fill("shake karaan");
  await input.press("Enter");

  await expect(page).toHaveURL(/\/search\//);
  await expect(page.getByText(/Search results for:/i)).toBeVisible();
  await expect(page.getByTestId("video-title").first()).toBeVisible();
});

// TC12
test("Search icon submits the query", async ({ page }) => {
  await page.goto("/");
  await page.getByPlaceholder("Search...").fill("music");
  await page.getByRole("button", { name: "Search" }).click();

  await expect(page).toHaveURL(/\/search\//);
});

// TC13
test("Search suggestions appear while typing", async ({ page }) => {
  await page.goto("/");
  await page.getByPlaceholder("Search...").fill("sha");

  await expect(
    page.getByText("Shake Karaan Official Video").last()
  ).toBeVisible({ timeout: 10000 });
});

// TC14
test("Clicking a suggestion opens its video", async ({ page }) => {
  await page.goto("/");
  await page.getByPlaceholder("Search...").fill("sha");

  const suggestion = page.getByRole("button", {
    name: /Shake Karaan Official Video/,
  });

  await expect(suggestion).toBeVisible({ timeout: 10000 });
  await suggestion.click();

  await expect(page).toHaveURL(/\/video\/test-video-1/);
  await expect(page.getByTestId("video-player")).toBeVisible();
});

// TC15
test("Empty search is not submitted", async ({ page }) => {
  await page.goto("/");
  await page.getByPlaceholder("Search...").fill("   ");
  await page.getByPlaceholder("Search...").press("Enter");

  await expect(page).toHaveURL("/");
});

// TC16
test("Search with no results displays a message", async ({ page }) => {
  await page.goto("/search/noresults");

  await expect(
    page.getByText(/No videos found/i)
  ).toBeVisible();
});

// TC17
test("Clicking a video opens its detail page", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("video-title").first()).toBeVisible();

  await page.locator('a[href^="/video/"]').first().click();

  await expect(page).toHaveURL(/\/video\/test-video-/);
  await expect(page.getByTestId("video-player")).toBeVisible();
});

// TC18
test("Invalid video ID is handled safely", async ({ page }) => {
  await page.goto("/video/invalid-video-id");

  await expect(
    page.getByText(/Video nahi mili|Video not found/i)
  ).toBeVisible();
});

// TC19
test("API error displays a useful message", async ({ page }) => {
  await page.route(
    "https://www.googleapis.com/youtube/v3/**",
    (route) => route.fulfill({
      status: 403,
      contentType: "application/json",
      body: JSON.stringify({
        error: {
          code: 403,
          message: "YouTube API quota exceeded",
        },
      }),
    })
  );

  await page.goto("/search/api-error");

  await expect(
    page.getByText(/quota exceeded|YouTube API error/i)
  ).toBeVisible();
});

// TC20
test("Mobile layout has no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");

  await expect(page.getByTestId("video-title").first()).toBeVisible();

  const hasNoHorizontalOverflow = await page.evaluate(() =>
    document.documentElement.scrollWidth <=
    document.documentElement.clientWidth
  );

  expect(hasNoHorizontalOverflow).toBe(true);
});
