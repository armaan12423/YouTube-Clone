
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Box, Typography, CircularProgress } from "@mui/material";
import { Videos } from "./";
import { fetchFromAPI } from "../utils/fetchFromAPI.js";

function SearchFeed() {
  const { searchTerm } = useParams();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function searchVideos() {
      setLoading(true);
      setError("");
      setVideos([]);

      try {
        const query = new URLSearchParams({
          part: "snippet",
          type: "video",
          maxResults: "10",
          q: searchTerm || "",
          safeSearch: "moderate",
        });

        const data = await fetchFromAPI(`search?${query}`);

        const results = (data.items || [])
          .filter((item) => item.id?.videoId)
          .map((item) => {
            const videoId = item.id.videoId;

            return {
              id: videoId,
              videoId,
              title: item.snippet.title,
              channelTitle: item.snippet.channelTitle,
              channelId: item.snippet.channelId,
              category: "Search",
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

        if (!cancelled) {
          setVideos(results);

          if (results.length === 0) {
            setError(`No videos found for "${searchTerm}".`);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Search failed. Please try again.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    if (searchTerm?.trim()) {
      searchVideos();
    } else {
      setVideos([]);
      setLoading(false);
    }

    return () => {
      cancelled = true;
    };
  }, [searchTerm]);

  return (
    <Box sx={{ p: 3, minHeight: "80vh", color: "white" }}>
      <Typography variant="h5" sx={{ mb: 3 }}>
        Search results for: {searchTerm}
      </Typography>

      {loading && <CircularProgress />}

      {!loading && error && (
        <Typography sx={{ mb: 2, color: "#fff" }}>
          {error}
        </Typography>
      )}

      {!loading && videos.length > 0 && <Videos videos={videos} />}
    </Box>
  );
}

export default SearchFeed;
