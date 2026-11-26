
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Paper,
  IconButton,
  Box,
  List,
  ListItemButton,
  Typography,
  CircularProgress,
} from "@mui/material";
import { Search } from "@mui/icons-material";
import { fetchFromAPI } from "../utils/fetchFromAPI.js";

function SearchBar() {
  const [searchTerm, setSearchTerm] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const navigate = useNavigate();
  const wrapperRef = useRef(null);

  useEffect(() => {
    const query = searchTerm.trim();

    if (query.length < 2) {
      setSuggestions([]);
      setLoading(false);
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      setLoading(true);

      try {
        const params = new URLSearchParams({
          part: "snippet",
          type: "video",
          maxResults: "5",
          q: query,
          safeSearch: "moderate",
        });

        const data = await fetchFromAPI(`search?${params}`);

        if (!cancelled) {
          setSuggestions(
            (data.items || [])
              .filter((item) => item.id?.videoId)
              .map((item) => ({
                id: item.id.videoId,
                title: item.snippet.title,
                channel: item.snippet.channelTitle,
                thumbnail: item.snippet.thumbnails?.default?.url,
              }))
          );
          setShowSuggestions(true);
        }
      } catch (error) {
        if (!cancelled) {
          setSuggestions([]);
          console.error("Suggestion search failed:", error.message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchTerm]);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target)
      ) {
        setShowSuggestions(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () =>
      document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();

    const query = searchTerm.trim();
    if (!query) return;

    setShowSuggestions(false);
    navigate(`/search/${encodeURIComponent(query)}`);
  };

  const selectSuggestion = (suggestion) => {
    setSearchTerm(suggestion.title);
    setShowSuggestions(false);
    navigate(`/video/${suggestion.id}`);
  };

  return (
    <Box
      ref={wrapperRef}
      sx={{
        position: "relative",
        width: { xs: "100%", sm: "400px" },
        maxWidth: "100%",
      }}
    >
      <Paper
        component="form"
        onSubmit={handleSubmit}
        sx={{
          display: "flex",
          alignItems: "center",
          border: "1px solid hsl(0, 0%, 18.82%)",
          borderRadius: 10,
          backgroundColor: "hsl(0, 0%, 7%)",
          overflow: "hidden",
        }}
      >
        <input
          type="text"
          className="search-bar"
          value={searchTerm}
          placeholder="Search..."
          autoComplete="off"
          onFocus={() => setShowSuggestions(true)}
          onChange={(event) => {
            setSearchTerm(event.target.value);
            setShowSuggestions(true);
          }}
          style={{
            width: "100%",
            minWidth: 0,
            backgroundColor: "transparent",
            padding: "12px",
            fontSize: ".9rem",
            color: "white",
            border: 0,
            outline: 0,
          }}
        />

        {loading && <CircularProgress size={18} sx={{ mr: 1 }} />}

        <IconButton type="submit" aria-label="Search">
          <Search sx={{ color: "hsla(0, 100%, 100%, 0.65)" }} />
        </IconButton>
      </Paper>

      {showSuggestions && searchTerm.trim().length >= 2 && (
        <Paper
          sx={{
            position: "absolute",
            top: "calc(100% + 6px)",
            left: 0,
            right: 0,
            zIndex: 100,
            maxHeight: 360,
            overflowY: "auto",
            backgroundColor: "#212121",
            color: "white",
            border: "1px solid #383838",
          }}
        >
          {suggestions.length > 0 ? (
            <List disablePadding>
              {suggestions.map((suggestion) => (
                <ListItemButton
                  key={suggestion.id}
                  onClick={() => selectSuggestion(suggestion)}
                  sx={{ gap: 1.5, alignItems: "center" }}
                >
                  {suggestion.thumbnail && (
                    <Box
                      component="img"
                      src={suggestion.thumbnail}
                      alt=""
                      sx={{
                        width: 80,
                        height: 45,
                        objectFit: "cover",
                        borderRadius: 1,
                      }}
                    />
                  )}

                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      variant="body2"
                      sx={{
                        color: "white",
                        overflow: "hidden",
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                      }}
                    >
                      {suggestion.title}
                    </Typography>

                    <Typography variant="caption" sx={{ color: "#aaa" }}>
                      {suggestion.channel}
                    </Typography>
                  </Box>
                </ListItemButton>
              ))}
            </List>
          ) : (
            !loading && (
              <Typography sx={{ p: 2, color: "#aaa" }}>
                No suggestions found.
              </Typography>
            )
          )}
        </Paper>
      )}
    </Box>
  );
}

export default SearchBar;
