
import { Box, Card, CardContent, CardMedia, Typography } from "@mui/material";
import { Link } from "react-router-dom";

function Videos({ videos = [] }) {
  if (videos.length === 0) {
    return (
      <Typography sx={{ color: "#fff" }}>
        No videos found.
      </Typography>
    );
  }

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "1fr",
          sm: "repeat(2, minmax(0, 1fr))",
          lg: "repeat(3, minmax(0, 1fr))",
        },
        gap: 2,
      }}
    >
      {videos.map((video) => (
        <Card
          key={video.id}
          data-testid="video-card"
          sx={{
            bgcolor: "transparent",
            color: "#fff",
            boxShadow: "none",
            minWidth: 0,
          }}
        >
          <Link
            to={`/video/${video.videoId || video.id}`}
            aria-label={`Watch ${video.title}`}
            style={{ color: "inherit", textDecoration: "none" }}
          >
            <CardMedia
              component="img"
              image={video.thumbnail}
              alt={video.title}
              sx={{
                aspectRatio: "16 / 9",
                borderRadius: 2,
                objectFit: "cover",
              }}
            />

            <CardContent sx={{ px: 0 }}>
              <Typography
                data-testid="video-title"
                variant="subtitle1"
                sx={{ fontWeight: 600, lineHeight: 1.4 }}
              >
                {video.title}
              </Typography>

              <Typography variant="body2" sx={{ color: "#aaa", mt: 1 }}>
                {video.channelTitle}
              </Typography>

              <Typography variant="caption" sx={{ color: "#aaa" }}>
                {video.views} • {video.publishedTimeText}
              </Typography>
            </CardContent>
          </Link>
        </Card>
      ))}
    </Box>
  );
}

export default Videos;
