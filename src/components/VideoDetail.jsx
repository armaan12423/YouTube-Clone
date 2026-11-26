
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Box, Typography, Button } from "@mui/material";
import { fetchFromAPI } from "../utils/fetchFromAPI.js";

function VideoDetail() {
  const { id } = useParams();
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadVideo() {
      setLoading(true);
      setError("");

      try {
        const data = await fetchFromAPI(
          `videos?part=snippet,statistics&id=${encodeURIComponent(id)}`
        );

        if (cancelled) return;

        const item = data.items?.[0];

        if (!item) {
          setError("Video nahi mili.");
          setVideo(null);
          return;
        }

        setVideo({
          id: item.id,
          title: item.snippet.title,
          channelTitle: item.snippet.channelTitle,
          views: item.statistics?.viewCount
            ? `${Number(item.statistics.viewCount).toLocaleString()} views`
            : "YouTube video",
          videoUrl: `https://www.youtube.com/embed/${item.id}?enablejsapi=1`,
        });
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Video load nahi ho paayi.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    if (id) loadVideo();

    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, color: "white", minHeight: "80vh" }}>
      <Button component={Link} to="/" sx={{ mb: 2 }}>
        Back to Home
      </Button>

      {loading && <Typography>Loading video...</Typography>}

      {!loading && error && (
        <Typography color="error">{error}</Typography>
      )}

      {!loading && video && (
        <>
          <Box
            sx={{
              width: "100%",
              maxWidth: "1000px",
              aspectRatio: "16 / 9",
              bgcolor: "#000",
            }}
          >
            <Box
              component="iframe"
              data-testid="video-player"
              src={video.videoUrl}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              sx={{
                width: "100%",
                height: "100%",
                border: 0,
              }}
            />
          </Box>

          <Typography variant="h5" sx={{ mt: 2 }}>
            {video.title}
          </Typography>

          <Typography sx={{ mt: 1, color: "#aaa" }}>
            {video.channelTitle} • {video.views}
          </Typography>
        </>
      )}
    </Box>
  );
}

export default VideoDetail;
