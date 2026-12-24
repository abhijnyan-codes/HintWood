const express = require("express");
const router = express.Router();

const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

// Languages used when fetching movie backdrops.
const BACKDROP_LANGUAGES =
  "en,hi,te,ta,ml,kn,ko,ja,zh,fr,es,null";

// Check that TMDB is configured.
function hasTMDBKey(res) {
  if (!process.env.TMDB_API_KEY) {
    res.status(503).json({
      error: "Movie data service is not configured.",
    });
    return false;
  }

  return true;
}

// 1. TMDB Movie Search
router.get("/search", async (req, res) => {
  const query =
    typeof req.query.q === "string" ? req.query.q.trim() : "";

  if (!query) {
    return res.json({ results: [] });
  }

  try {
    if (!hasTMDBKey(res)) return;

    const url =
      `${TMDB_BASE}/search/movie?api_key=${encodeURIComponent(
        process.env.TMDB_API_KEY
      )}&query=${encodeURIComponent(query)}`;

    const tmdbResponse = await fetch(url);

    if (!tmdbResponse.ok) {
      return res.status(502).json({
        error: "Movie search provider is unavailable.",
      });
    }

    const data = await tmdbResponse.json();

    const results = (data.results || [])
      .slice(0, 8)
      .map((movie) => ({
        id: movie.id,
        title: movie.title,
        year: movie.release_date
          ? movie.release_date.slice(0, 4)
          : null,
        posterPath: movie.poster_path
          ? `${TMDB_IMAGE_BASE}/w200${movie.poster_path}`
          : null,
      }));

    res.json({ results });
  } catch (err) {
    console.error("TMDB search failed:", err.message);

    res.status(500).json({
      error: "Movie search failed",
    });
  }
});

// 2. TMDB Person Search
router.get("/people/search", async (req, res) => {
  const query =
    typeof req.query.q === "string" ? req.query.q.trim() : "";

  if (!query) {
    return res.json({ results: [] });
  }

  try {
    if (!hasTMDBKey(res)) return;

    const url =
      `${TMDB_BASE}/search/person?api_key=${encodeURIComponent(
        process.env.TMDB_API_KEY
      )}&query=${encodeURIComponent(query)}`;

    const tmdbResponse = await fetch(url);

    if (!tmdbResponse.ok) {
      return res.status(502).json({
        error: "Person search provider is unavailable.",
      });
    }

    const data = await tmdbResponse.json();

    const results = (data.results || [])
      .filter((person) => person.profile_path)
      .slice(0, 6)
      .map((person) => ({
        id: person.id,
        name: person.name,
        photo: `${TMDB_IMAGE_BASE}/w200${person.profile_path}`,
        knownFor: person.known_for_department,
      }));

    res.json({ results });
  } catch (err) {
    console.error("TMDB person search failed:", err.message);

    res.status(500).json({
      error: "Person search failed",
    });
  }
});

// 3. Pexels Image Search
router.get("/images/search", async (req, res) => {
  const query =
    typeof req.query.q === "string" ? req.query.q.trim() : "";

  if (!query) {
    return res.json({ results: [] });
  }

  try {
    if (!process.env.PEXELS_API_KEY) {
      return res.status(503).json({
        error: "Image search service is not configured.",
      });
    }

    const url =
      `https://api.pexels.com/v1/search?query=${encodeURIComponent(
        query
      )}&per_page=15&orientation=landscape`;

    const pexelsResponse = await fetch(url, {
      headers: {
        Authorization: process.env.PEXELS_API_KEY,
      },
    });

    const data = await pexelsResponse.json();

    if (!pexelsResponse.ok) {
      return res.status(pexelsResponse.status).json({
        error: "Pexels rejected the API key",
      });
    }

    const results = (data.photos || []).map(
      (photo) => photo.src.medium
    );

    res.json({ results });
  } catch (err) {
    console.error("Pexels search failed:", err.message);

    res.status(500).json({
      error: "Image search failed",
    });
  }
});

// Helper: Guess the Industry
function guessIndustry(movieData) {
  const lang = movieData.original_language;

  const countries = (movieData.production_countries || []).map(
    (c) => c.name
  );

  const languageMap = {
    hi: "Bollywood",
    te: "Tollywood",
    ta: "Kollywood",
    ml: "Mollywood",
    kn: "Sandalwood",
    ko: "Korean Cinema",
    ja: "Japanese Cinema",
    zh: "Chinese Cinema",
    fr: "French Cinema",
    es: "Spanish Cinema",
  };

  if (languageMap[lang]) return languageMap[lang];

  if (
    lang === "en" &&
    countries.includes("United States of America")
  ) {
    return "Hollywood";
  }

  if (
    lang === "en" &&
    countries.includes("United Kingdom")
  ) {
    return "British Cinema";
  }

  return countries[0]
    ? `${countries[0]} Cinema`
    : "World Cinema";
}

// Core Concept Clue
function buildConceptCandidates(movieData) {
  const keywords = movieData.keywords?.keywords || [];

  if (keywords.length > 0) {
    const candidates = [];

    for (let i = 0; i < keywords.length; i += 3) {
      const chunk = keywords
        .slice(i, i + 3)
        .map((k) => k.name)
        .join(", ");

      candidates.push(`Closely related to: ${chunk}`);

      if (candidates.length >= 3) break;
    }

    return candidates;
  }

  return [
    "No specific concept tags on record for this film.",
  ];
}

// Escape movie titles before using them in a regular expression.
function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Plot Clue (Masks the title)
function buildPlotCandidates(movieData) {
  const candidates = [];
  const title = movieData.title || "";
  const overview = movieData.overview || "";

  if (overview) {
    const safeOverview = title
      ? overview.replace(
          new RegExp(escapeRegExp(title), "gi"),
          "_____"
        )
      : overview;

    const sentences = safeOverview
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(
        (s) => s.length > 20 && s.length < 150
      );

    candidates.push(...sentences);
  }

  if (candidates.length === 0) {
    candidates.push("No plot summary available.");
  }

  return candidates;
}

// Fetch iTunes song clues with playable previews when available.
async function fetchSongCandidates(movieTitle) {
  try {
    const url =
      `https://itunes.apple.com/search?term=${encodeURIComponent(
        `${movieTitle} soundtrack`
      )}&entity=song&limit=25`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(
        `iTunes returned HTTP ${response.status}`
      );
    }

    const data = await response.json();

    const uniqueSongs = [];
    const seen = new Set();

    for (const track of data.results || []) {
      if (!track.trackName || !track.previewUrl) continue;

      const key =
        `${track.trackName.toLowerCase()}::${(
          track.artistName || ""
        ).toLowerCase()}`;

      if (seen.has(key)) continue;

      seen.add(key);

      uniqueSongs.push({
        name: `Features the track: "${track.trackName}"`,
        artist: track.artistName || null,
        previewUrl: track.previewUrl || null,
      });

      if (uniqueSongs.length >= 4) break;
    }

    if (uniqueSongs.length) return uniqueSongs;
  } catch (error) {
    console.error(
      "iTunes soundtrack lookup failed:",
      error.message
    );
  }

  return [
    {
      name: "No soundtrack data available for this film.",
      artist: null,
      previewUrl: null,
    },
  ];
}

// --------------------------------------------------
// TMDB SCENE PHOTO AND VIDEO HELPERS
// --------------------------------------------------

// Convert TMDB backdrop data into usable photo objects.
function buildPhotoCandidates(backdrops = []) {
  return backdrops
    .filter((img) => img.file_path)
    .map((img) => ({
      id: img.file_path,
      type: "photo",
      filePath: img.file_path,
      url: `${TMDB_IMAGE_BASE}/w780${img.file_path}`,
      originalUrl: `${TMDB_IMAGE_BASE}/original${img.file_path}`,
      width: img.width || null,
      height: img.height || null,
      aspectRatio: img.aspect_ratio || null,
      voteAverage: img.vote_average || 0,
    }));
}

// Convert TMDB video data into usable video objects.
function buildVideoCandidates(videos = []) {
  return videos
    .filter(
      (video) =>
        video.site === "YouTube" &&
        video.key &&
        video.key.trim()
    )
    .map((video) => ({
      id: video.id,
      type: "video",
      name: video.name,
      site: video.site,
      key: video.key,
      videoType: video.type,
      official: Boolean(video.official),
      publishedAt: video.published_at || null,

      // Embed URL for gameplay.
      url: `https://www.youtube.com/embed/${video.key}`,

      // Normal YouTube URL.
      watchUrl: `https://www.youtube.com/watch?v=${video.key}`,
    }));
}

// --------------------------------------------------
// 4. Manual iTunes song search
// GET /api/movies/songs/search?q=interstellar
// --------------------------------------------------

router.get("/songs/search", async (req, res) => {
  const query =
    typeof req.query.q === "string" ? req.query.q.trim() : "";

  if (!query) {
    return res.status(400).json({
      error: "A song search query is required.",
    });
  }

  if (query.length > 120) {
    return res.status(400).json({
      error: "Search query is too long.",
    });
  }

  try {
    const url =
      `https://itunes.apple.com/search?term=${encodeURIComponent(
        query
      )}&entity=song&limit=20`;

    const response = await fetch(url);

    if (!response.ok) {
      console.error(
        `iTunes song search failed with HTTP ${response.status}`
      );

      return res.status(502).json({
        error: "Song search provider is unavailable.",
      });
    }

    const data = await response.json();

    const results = (data.results || [])
      .map((track) => ({
        id: track.trackId,
        title: track.trackName,
        artist: track.artistName || null,
        album: track.collectionName || null,
        previewUrl: track.previewUrl || null,
        artworkUrl: track.artworkUrl100 || null,
        trackUrl: track.trackViewUrl || null,
        durationMs: track.trackTimeMillis || null,
        releaseDate: track.releaseDate || null,
      }))
      .filter((track) => track.id && track.title);

    return res.json({
      results,
      resultCount: results.length,
    });
  } catch (error) {
    console.error(
      "Manual song search failed:",
      error.message
    );

    return res.status(502).json({
      error: "Song search failed. Please try again.",
    });
  }
});

// --------------------------------------------------
// 5. GET MOVIE PHOTOS
// GET /api/movies/:id/images
// --------------------------------------------------

router.get("/:id/images", async (req, res) => {
  const { id } = req.params;

  try {
    if (!hasTMDBKey(res)) return;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        error: "Invalid movie ID.",
      });
    }

    const url =
      `${TMDB_BASE}/movie/${encodeURIComponent(
        id
      )}/images?api_key=${encodeURIComponent(
        process.env.TMDB_API_KEY
      )}&include_image_language=${BACKDROP_LANGUAGES}`;

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok || data.success === false) {
      return res.status(
        response.status === 404 ? 404 : 502
      ).json({
        error:
          response.status === 404
            ? "Movie not found."
            : "Movie image provider is unavailable.",
      });
    }

    const results = buildPhotoCandidates(
      data.backdrops || []
    );

    return res.json({
      movieId: Number(id),
      results,
      resultCount: results.length,
    });
  } catch (error) {
    console.error(
      "TMDB movie images failed:",
      error.message
    );

    return res.status(500).json({
      error: "Unable to fetch movie photos.",
    });
  }
});

// --------------------------------------------------
// 6. GET MOVIE VIDEOS
// GET /api/movies/:id/videos
// --------------------------------------------------

router.get("/:id/videos", async (req, res) => {
  const { id } = req.params;

  try {
    if (!hasTMDBKey(res)) return;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        error: "Invalid movie ID.",
      });
    }

    const url =
      `${TMDB_BASE}/movie/${encodeURIComponent(
        id
      )}/videos?api_key=${encodeURIComponent(
        process.env.TMDB_API_KEY
      )}`;

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok || data.success === false) {
      return res.status(
        response.status === 404 ? 404 : 502
      ).json({
        error:
          response.status === 404
            ? "Movie not found."
            : "Movie video provider is unavailable.",
      });
    }

    const results = buildVideoCandidates(
      data.results || []
    );

    return res.json({
      movieId: Number(id),
      results,
      resultCount: results.length,
    });
  } catch (error) {
    console.error(
      "TMDB movie videos failed:",
      error.message
    );

    return res.status(500).json({
      error: "Unable to fetch movie videos.",
    });
  }
});

// --------------------------------------------------
// 7. Generate all Hints
// GET /api/movies/:id/hints
// --------------------------------------------------

router.get("/:id/hints", async (req, res) => {
  const { id } = req.params;

  try {
    if (!hasTMDBKey(res)) return;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        error: "Invalid movie ID.",
      });
    }

    const url =
      `${TMDB_BASE}/movie/${encodeURIComponent(
        id
      )}?api_key=${encodeURIComponent(
        process.env.TMDB_API_KEY
      )}&append_to_response=credits,images,keywords,videos&include_image_language=${BACKDROP_LANGUAGES}`;

    const tmdbResponse = await fetch(url);
    const data = await tmdbResponse.json();

    if (!tmdbResponse.ok || data.success === false) {
      const status =
        tmdbResponse.status === 404 ? 404 : 502;

      return res.status(status).json({
        error:
          tmdbResponse.status === 404
            ? "Movie not found"
            : "Movie data provider is unavailable.",
      });
    }

    const industry = guessIndustry(data);

    // All genres returned by TMDB.
    const genreCandidates = (data.genres || [])
      .map((genre) => genre.name)
      .filter(Boolean);

    const plotCandidates = buildPlotCandidates(data);

    const songCandidates = await fetchSongCandidates(
      data.title
    );

    const castCandidates = (data.credits?.cast || [])
      .slice(0, 15)
      .filter((actor) => actor.profile_path)
      .slice(0, 8)
      .map((actor) => ({
        name: actor.name,
        photo: `${TMDB_IMAGE_BASE}/w200${actor.profile_path}`,
      }));

    // Keep the original backdropCandidates property
    // so existing frontend code continues to work.
    const backdropCandidates = (
      data.images?.backdrops || []
    )
      .slice(0, 10)
      .map(
        (img) =>
          `${TMDB_IMAGE_BASE}/w500${img.file_path}`
      );

    // New structured photo candidates.
    const photoCandidates = buildPhotoCandidates(
      data.images?.backdrops || []
    );

    // New structured video candidates.
    const videoCandidates = buildVideoCandidates(
      data.videos?.results || []
    );

    return res.json({
      industry,

      genre: genreCandidates.join(" · "),
      genreCandidates,

      plotCandidates,
      castCandidates,

      // Existing photo field.
      backdropCandidates,

      // New media fields.
      photoCandidates,
      videoCandidates,

      songCandidates,
    });
  } catch (err) {
    console.error(
      "TMDB hint generation failed:",
      err.message
    );

    return res.status(500).json({
      error: "Hint generation failed",
    });
  }
});

module.exports = router;