
const API_KEY = import.meta.env.VITE_YT_API_KEY;

const BASE_URL = "https://www.googleapis.com/youtube/v3";

export const categories = {
  Music: "latest Hindi songs official video",
  Education: "science explained",
  Podcast: "full episode podcast",
  Movie: "official movie trailer",
  Gaming: "gameplay walkthrough",
  Live: "live stream",
  Sport: "sports highlights",
  Fashion: "fashion trends lookbook",
  Beauty: "makeup tutorial",
  Comedy: "stand up comedy",
  Gym: "gym workout routine",
  Crypto: "crypto explained",
  Nature: "nature documentary 4k",
  Coding: "coding tutorial for beginners",
  Travel: "travel vlog",
};

// Generic API function: used by VideoDetail, ChannelDetail and SearchFeed
export async function fetchFromAPI(endpoint) {
  if (!API_KEY) {
    throw new Error(
      "API key missing. Check VITE_YT_API_KEY in your root .env file."
    );
  }

  const [path, query = ""] = endpoint.split("?");
  const params = new URLSearchParams(query);

  params.set("key", API_KEY);

  const response = await fetch(`${BASE_URL}/${path}?${params}`);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data?.error?.message || `YouTube API error: ${response.status}`
    );
  }

  return data;
}

// Fetch videos for one category
export async function fetchCategoryVideos(category, count = 5) {
  if (!categories[category]) {
    throw new Error(`Unknown category: ${category}`);
  }

  const cacheKey = `youtube_cache_v2_${category}`;

  try {
    const cached = JSON.parse(localStorage.getItem(cacheKey));

    if (
      cached &&
      Date.now() - cached.time < 24 * 60 * 60 * 1000
    ) {
      return cached.data;
    }
  } catch {
    // Ignore invalid or unavailable cache.
  }

  const params = new URLSearchParams({
    part: "snippet",
    q: categories[category],
    type: "video",
    maxResults: String(Math.min(Math.max(count, 1), 50)),
    videoEmbeddable: "true",
    videoSyndicated: "true",
    safeSearch: "moderate",
  });

  if (category === "Live") {
    params.set("eventType", "live");
  }

  const result = await fetchFromAPI(`search?${params}`);
  const items = result.items || [];

  const videos = items
    .filter((item) => item.id?.videoId)
    .map((item) => {
      const videoId = item.id.videoId;

      return {
        id: videoId,
        videoId,
        title: item.snippet.title,
        channelTitle: item.snippet.channelTitle,
        channelId: item.snippet.channelId,
        category,
        thumbnail:
          item.snippet.thumbnails?.high?.url ||
          `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        videoUrl: `https://www.youtube.com/embed/${videoId}`,
        watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
        views: "YouTube video",
        publishedTimeText: new Date(
          item.snippet.publishedAt
        ).toLocaleDateString(),
      };
    });

  try {
    localStorage.setItem(
      cacheKey,
      JSON.stringify({
        time: Date.now(),
        data: videos,
      })
    );
  } catch {
    // Continue if localStorage is unavailable.
  }

  return videos;
}

// Fetch 5 videos per category for the homepage
export async function fetchAllVideos() {
  const results = await Promise.allSettled(
    Object.keys(categories).map((category) =>
      fetchCategoryVideos(category, 10)
    )
  );

  return results.flatMap((result) =>
    result.status === "fulfilled" ? result.value : []
  );
}
