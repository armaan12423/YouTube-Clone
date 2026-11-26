
import { useEffect, useState } from "react";
import { Box, Stack, Typography, CircularProgress } from "@mui/material";
import { Sidebar, Videos } from "./";
import { demoVideos } from "../data/videos.js";
import {
  fetchAllVideos,
  fetchCategoryVideos,
} from "../utils/fetchFromAPI.js";

function Feed() {
  const [selectedCategory, setSelectedCategory] = useState("New Videos");
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadVideos() {
      setLoading(true);
      setError("");

      try {
        const results =
          selectedCategory === "New Videos"
            ? await fetchAllVideos()
            : await fetchCategoryVideos(selectedCategory, 10);

        if (cancelled) return;

        setVideos(results);

        if (results.length === 0) {
          setError("No videos found. Try another category.");
        }
      } catch (err) {
        if (cancelled) return;

        setError(err.message || "Unable to load videos.");

        // Show existing demo videos if the API fails.
        const fallback =
          selectedCategory === "New Videos"
            ? demoVideos
            : demoVideos.filter(
                (video) => video.category === selectedCategory
              );

        setVideos(fallback);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadVideos();

    return () => {
      cancelled = true;
    };
  }, [selectedCategory]);

  return (
    <Stack
      sx={{
        flexDirection: { xs: "column", md: "row" },
      }}
    >
      <Box
        sx={{
          minWidth: { md: "220px" },
          borderRight: "1px solid hsl(0, 0%, 18.92%)",
          px: { xs: 0, md: 2 },
        }}
      >
        <Sidebar
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
        />
      </Box>

      <Box
        sx={{
          p: 2,
          flex: 1,
          minWidth: 0,
          minHeight: "90vh",
        }}
      >
        <Typography variant="h5" sx={{ color: "#fff", mb: 3 }}>
          {selectedCategory}
        </Typography>

        {loading && (
          <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
            <CircularProgress />
          </Box>
        )}

        {!loading && error && (
          <Typography sx={{ color: "#ffb74d", mb: 2 }}>
            {error}
          </Typography>
        )}

        {!loading && videos.length > 0 && (
          <Videos videos={videos} />
        )}
      </Box>
    </Stack>
  );
}

export default Feed;
