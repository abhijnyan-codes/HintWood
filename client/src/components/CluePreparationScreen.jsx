
import { useEffect, useMemo, useState } from "react";

const SERVER_URL =
  import.meta.env.VITE_SERVER_URL || "http://localhost:4000";

const CLUES = [
  { id: "industry", number: "01", label: "Industry / Origin", type: "text" },
  { id: "genre", number: "02", label: "Genre", type: "text" },
  { id: "actor", number: "03", label: "Actor / Actress", type: "actor" },
  { id: "scene", number: "04", label: "Scene Image", type: "image" },
  { id: "plot", number: "05", label: "Dialogue / Plot", type: "text" },
  { id: "song", number: "06", label: "Special Hint", type: "special" },
];

export default function CluePreparationScreen({
  selectedFilm,
  onBack,
  onStartRound,
}) {
  // Each clue has its own mode, so changing one card never changes the others.
  const [clueModes, setClueModes] = useState({
    industry: "auto",
    genre: "auto",
    actor: "auto",
    scene: "auto",
    plot: "auto",
    song: "auto",
  });
  const [autoData, setAutoData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [indices, setIndices] = useState({
    genre: 0,
    actor: 0,
    scene: 0,
    plot: 0,
    song: 0,
  });

  const [manual, setManual] = useState({
    industry: "Hollywood · English",
    genre: "Neo-Noir · Mystery",
    actor: null,
    scene: null,
    plot: "",
    song: null,
  });

  const [search, setSearch] = useState({
    actor: "",
    scene: "",
    song: "",
  });

  const [results, setResults] = useState({
    actor: [],
    scene: [],
    song: [],
  });

  const [searching, setSearching] = useState({
    actor: false,
    scene: false,
    song: false,
  });

  const [preview, setPreview] = useState(null);
  const [sceneMedia, setSceneMedia] = useState({ photos: [], videos: [] });
  const [sceneMediaLoading, setSceneMediaLoading] = useState(false);
  const [specialType, setSpecialType] = useState("music");
  const [savedManual, setSavedManual] = useState({});
  const [invalidClues, setInvalidClues] = useState({});

  useEffect(() => {
    if (!preview) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") setPreview(null);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [preview]);

  useEffect(() => {
    if (!selectedFilm?.id) return;

    let cancelled = false;

    async function fetchHints() {
      setLoading(true);
      setError("");
      setAutoData(null);

      try {
        const response = await fetch(
          `${SERVER_URL}/api/movies/${selectedFilm.id}/hints`
        );

        if (!response.ok) {
          throw new Error("Unable to generate clues.");
        }

        const data = await response.json();

        if (!cancelled) {
          setAutoData(data);
          setIndices({
            genre: 0,
            actor: 0,
            scene: 0,
            plot: 0,
            song: 0,
          });

          setManual((prev) => ({
            ...prev,
            industry: data.industry || prev.industry,
            genre:
              data.genre ||
              data.genreCandidates?.[0] ||
              prev.genre,
            plot: data.plotCandidates?.[0] || prev.plot,
          }));
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Could not generate clues.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchHints();

    return () => {
      cancelled = true;
    };
  }, [selectedFilm?.id]);

  useEffect(() => {
    if (!selectedFilm?.id) return;
    let cancelled = false;

    async function loadSceneMedia() {
      setSceneMediaLoading(true);
      try {
        const [imagesResponse, videosResponse] = await Promise.all([
          fetch(`${SERVER_URL}/api/movies/${selectedFilm.id}/images`),
          fetch(`${SERVER_URL}/api/movies/${selectedFilm.id}/videos`),
        ]);

        const imagesData = imagesResponse.ok ? await imagesResponse.json() : {};
        const videosData = videosResponse.ok ? await videosResponse.json() : {};

        const imageItems = Array.isArray(imagesData)
          ? imagesData
          : imagesData.backdrops || imagesData.results || [];
        const videoItems = Array.isArray(videosData)
          ? videosData
          : videosData.results || videosData.videos || [];

        const photos = imageItems
          .map((item) => {
            if (typeof item === "string") return { url: item, mediaType: "photo" };
            const url = item.url || item.imageUrl || (item.file_path
              ? `https://image.tmdb.org/t/p/w1280${item.file_path}`
              : "");
            return url ? { ...item, url, mediaType: "photo" } : null;
          })
          .filter(Boolean);

        const videos = videoItems
          .filter((item) => item?.site === "YouTube" && item?.key)
          .map((item) => ({
            ...item,
            mediaType: "video",
            videoUrl: `https://www.youtube.com/embed/${item.key}`,
            url: `https://www.youtube.com/embed/${item.key}`,
          }));

        if (!cancelled) {
          setSceneMedia({ photos, videos });
        }
      } catch (err) {
        console.error("Could not load movie scene media:", err);
        if (!cancelled) setSceneMedia({ photos: [], videos: [] });
      } finally {
        if (!cancelled) setSceneMediaLoading(false);
      }
    }

    loadSceneMedia();
    return () => { cancelled = true; };
  }, [selectedFilm?.id]);

  const candidates = useMemo(() => {
    // Keep every genre returned by the API. Some API versions return
    // genreCandidates, while others return genres or a joined genre string.
    const rawGenres =
      autoData?.genreCandidates?.length
        ? autoData.genreCandidates
        : autoData?.genres?.length
          ? autoData.genres
          : autoData?.genre
            ? String(autoData.genre).split(/\s*[·,|/]\s*/)
            : [];

    const genreCandidates = [
      ...new Set(
        rawGenres
          .map((genre) =>
            typeof genre === "string"
              ? genre.trim()
              : String(genre?.name || "").trim()
          )
          .filter(Boolean)
      ),
    ];

    return {
      genre: genreCandidates,
      actor: autoData?.castCandidates || [],
      scene: sceneMedia.photos.length ? sceneMedia.photos : (autoData?.backdropCandidates || []),
      plot: autoData?.plotCandidates || [],
      song:
        specialType === "video"
          ? sceneMedia.videos
          : autoData?.songCandidates || [],
    };
  }, [autoData, sceneMedia.photos, sceneMedia.videos, specialType]);

  function hasClueValue(id, value) {
    if (id === "actor") {
      return Boolean(value?.name && (value?.photo || value?.imageUrl));
    }

    if (id === "scene") {
      return Boolean(getSceneUrl(value));
    }

    if (id === "song") {
      return specialType === "video"
        ? Boolean(value?.key && getSceneUrl(value))
        : Boolean(value?.name);
    }

    return typeof value === "string" && value.trim().length > 0;
  }

  function isClueFilled(clue) {
    const value =
      clueModes[clue.id] === "manual"
        ? manual[clue.id]
        : getAutoValue(clue.id);

    return hasClueValue(clue.id, value);
  }

  function updateManual(id, value) {
    setManual((prev) => ({ ...prev, [id]: value }));
    setSavedManual((prev) => ({ ...prev, [id]: false }));

    if (hasClueValue(id, value)) {
      setInvalidClues((prev) => ({ ...prev, [id]: false }));
    }
  }

  function saveManualClue(id) {
    const value = manual[id];
    const hasValue =
      typeof value === "string" ? value.trim().length > 0 : Boolean(value);

    if (!hasValue) {
      setError("Add or select a manual clue before saving it.");
      return;
    }

    setSavedManual((prev) => ({ ...prev, [id]: true }));
    setError("");
  }

  function clearManualSelection(id) {
    updateManual(id, null);
    setResults((prev) => ({ ...prev, [id]: [] }));
    setSearch((prev) => ({ ...prev, [id]: "" }));
  }

  function shuffle(id) {
    const list = candidates[id] || [];
    if (list.length < 2) return;

    setIndices((prev) => ({
      ...prev,
      [id]: (prev[id] + 1) % list.length,
    }));
  }

  function getAutoValue(id) {
    if (id === "industry") return autoData?.industry || "";

    const list = candidates[id] || [];

    // Genre is not a shuffled clue: show all genres together.
    if (id === "genre") return list.join(" · ");

    if (id === "scene") return getAutoSceneValue();
    return list[indices[id] || 0] ?? "";
  }

  async function searchMedia(type) {
    const query = search[type].trim();
    if (query.length < 2) return;

    const endpoints = {
      actor: "/api/movies/people/search",
      scene: "/api/movies/images/search",
      song: "/api/movies/songs/search",
    };

    setSearching((prev) => ({ ...prev, [type]: true }));

    try {
      const response = await fetch(
        `${SERVER_URL}${endpoints[type]}?q=${encodeURIComponent(query)}`
      );

      const data = await response.json();

      setResults((prev) => ({
        ...prev,
        [type]: data.results || [],
      }));
    } catch (err) {
      console.error(`${type} search failed:`, err);
      setResults((prev) => ({ ...prev, [type]: [] }));
    } finally {
      setSearching((prev) => ({ ...prev, [type]: false }));
    }
  }

  function buildHints() {
    return CLUES.map((clue) => {
      const value =
        clueModes[clue.id] === "manual"
          ? manual[clue.id]
          : getAutoValue(clue.id);

      if (clue.id === "actor") {
        const person = value;

        return {
          id: clue.id,
          label: clue.label,
          type: "actor",
          text: person?.name || "",
          imageUrl: person?.photo || "",
        };
      }

      if (clue.id === "scene") {
        return {
          id: clue.id,
          label: clue.label,
          type: "image",
          mediaType: "photo",
          imageUrl: getSceneUrl(value),
          text: value?.name || value?.title || "",
        };
      }

      if (clue.id === "song") {
        if (specialType === "video") {
          return {
            id: clue.id,
            label: clue.label,
            type: "video",
            mediaType: "video",
            text: value?.name || value?.title || "Special video clue",
            videoUrl: getSceneUrl(value),
            videoKey: value?.key || "",
          };
        }

        return {
          id: clue.id,
          label: clue.label,
          type: "audio",
          text: value?.name
            ? `${value.name} - ${value.artist || ""}`
            : "",
          audioUrl: value?.previewUrl || "",
        };
      }

      return {
        id: clue.id,
        label: clue.label,
        type: "text",
        text: value || "",
      };
    });
  }

  function handleStartRound() {
    if (!selectedFilm || loading || typeof onStartRound !== "function") return;

    const needsAutoData = CLUES.some(
      (clue) => clueModes[clue.id] === "auto"
    );
    if (needsAutoData && !autoData) {
      setError("Automatic clues are unavailable. Switch the affected cards to Manual or retry.");
      return;
    }

    const nextInvalidClues = {};

    CLUES.forEach((clue) => {
      if (!isClueFilled(clue)) {
        nextInvalidClues[clue.id] = true;
      }
    });

    setInvalidClues(nextInvalidClues);

    if (Object.keys(nextInvalidClues).length > 0) {
      setError("Please fill in all missing clues before starting the round.");
      return;
    }

    setError("");

    onStartRound({
      film: selectedFilm,
      hints: buildHints(),
    });
  }

  function setClueMode(id, nextMode) {
    setClueModes((prev) => ({ ...prev, [id]: nextMode }));

    const value = nextMode === "manual" ? manual[id] : getAutoValue(id);
    if (hasClueValue(id, value)) {
      setInvalidClues((prev) => ({ ...prev, [id]: false }));
    }
  }

  function getSceneUrl(value) {
    return typeof value === "string" ? value : value?.url || value?.imageUrl || value?.videoUrl || "";
  }

  function getSceneMediaType(value) {
    return value?.mediaType === "video" || value?.type === "video" ? "video" : "photo";
  }

  function getAutoSceneValue() {
    const photos = sceneMedia.photos.length ? sceneMedia.photos : (autoData?.backdropCandidates || []);
    return photos[indices.scene || 0] || "";
  }

  function shuffleClue(id) {
    if (id === "genre") return;

    const list = candidates[id] || [];
    if (list.length > 1) {
      shuffle(id);
      return;
    }
    setError(`There are no alternate automatic suggestions for ${CLUES.find((clue) => clue.id === id)?.label || "this clue"}.`);
  }

  function renderAutoContent(clue) {
    const value = getAutoValue(clue.id);
    const list = candidates[clue.id] || [];

    if (clue.id === "actor") {
      return value ? (
        <div className="flex items-center gap-3">
          <img
            src={value.photo}
            alt=""
            className="h-12 w-12 rounded-sm border border-[#454438] object-cover"
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#F1EEE5]">
              {value.name}
            </p>
            <p className="text-[10px] uppercase tracking-wider text-[#8C8A7D]">
              Lead performer still
            </p>
          </div>
        </div>
      ) : (
        <p className="text-xs text-[#8C8A7D]">No actor available.</p>
      );
    }

    if (clue.id === "scene") {
      const mediaUrl = getSceneUrl(value);
      return mediaUrl ? (
        <div className="flex items-center gap-3">
          <img src={mediaUrl} alt="Movie scene" className="h-14 w-20 rounded-sm border border-[#454438] object-cover" />
          <div className="min-w-0">
            <p className="text-xs font-semibold">{value?.name || value?.title || "Movie scene"}</p>
            <p className="mt-1 text-[10px] text-[#929083]">Scene photo</p>
          </div>
        </div>
      ) : (
        <p className="text-xs text-[#8C8A7D]">No scene photo available.</p>
      );
    }

    if (clue.id === "song") {
      return (
        <div className="w-full space-y-3">
          <div className="flex border border-[#38382D] bg-[#11120F] p-0.5 text-[9px]">
            <button type="button" onClick={() => { setSpecialType("music"); setIndices((prev) => ({ ...prev, song: 0 })); }} className={`flex-1 px-3 py-2 font-bold tracking-wide ${specialType === "music" ? "bg-[#D6AD42] text-[#10110E]" : "text-[#929083]"}`}>MUSIC</button>
            <button type="button" onClick={() => { setSpecialType("video"); setIndices((prev) => ({ ...prev, song: 0 })); }} className={`flex-1 px-3 py-2 font-bold tracking-wide ${specialType === "video" ? "bg-[#D6AD42] text-[#10110E]" : "text-[#929083]"}`}>TRAILER / VIDEO</button>
          </div>
          {value ? (
            specialType === "video" ? (
              <div className="flex items-center gap-3">
                <div className="flex h-14 w-20 items-center justify-center rounded-sm border border-[#454438] bg-black text-[#D6AD42]">▶</div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#F1EEE5]">{value.name || value.title || "Movie video"}</p>
                  <p className="mt-1 text-[10px] text-[#929083]">A shared random 30-second segment plays in the round.</p>
                </div>
              </div>
            ) : (
              <div className="w-full">
                <p className="text-xs font-semibold text-[#F1EEE5]">{value.name}</p>
                {value.previewUrl && <audio controls src={value.previewUrl} className="mt-2 h-8 w-full" controlsList="nodownload" />}
              </div>
            )
          ) : (
            <p className="text-xs text-[#8C8A7D]">
              {specialType === "video" ? (sceneMediaLoading ? "Loading videos..." : "No video available. Choose Manual or select Music.") : "No music available."}
            </p>
          )}
        </div>
      );
    }

    return (
      <div>
        <p className="text-sm font-semibold text-[#F1EEE5]">
          {value || "No suggestion available"}
        </p>
        <p className="mt-1 text-[10px] text-[#929083]">
          {clue.id === "industry"
            ? "Cinema origin & primary language"
            : clue.id === "genre"
              ? "All movie genres"
              : "Dialogue or plot description"}
        </p>
      </div>
    );
  }

  function renderPreviewContent(clue, mode) {
    const value = mode === "manual" ? manual[clue.id] : getAutoValue(clue.id);

    if (clue.id === "actor") {
      const imageUrl = value?.photo || value?.imageUrl || "";
      return imageUrl ? (
        <div className="flex min-h-[260px] items-center justify-center">
          <img
            src={imageUrl}
            alt="Actor clue"
            className="max-h-[280px] w-auto max-w-full rounded-sm border border-[#454438] object-contain"
          />
        </div>
      ) : <p className="text-sm text-[#8C8A7D]">No actor image selected.</p>;
    }

    if (clue.id === "scene") {
      const mediaUrl = getSceneUrl(value);
      return mediaUrl ? (
        <div className="flex min-h-[260px] items-center justify-center">
          <img src={mediaUrl} alt="Scene clue" className="max-h-[280px] w-auto max-w-full rounded-sm border border-[#454438] object-contain" />
        </div>
      ) : <p className="text-sm text-[#8C8A7D]">No scene photo selected.</p>;
    }

    if (clue.id === "song") {
      if (!value) return <p className="text-sm text-[#8C8A7D]">No special hint selected.</p>;
      return specialType === "video" ? (
        <div className="flex min-h-[180px] items-center justify-center">
          <iframe
            src={getSceneUrl(value)}
            title={value.name || value.title || "Special video preview"}
            className="aspect-video w-full max-w-lg border border-[#454438]"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : (
        <div className="flex min-h-[180px] flex-col justify-center gap-3">
          {value.previewUrl ? <audio controls src={value.previewUrl} className="w-full" controlsList="nodownload" /> : <p className="text-sm">{value.name || "Selected audio"}</p>}
        </div>
      );
    }

    return (
      <div className="flex min-h-[180px] items-center justify-center text-center">
        <p className="max-w-2xl text-lg font-semibold leading-relaxed text-[#F1EEE5]">{value || "No clue available."}</p>
      </div>
    );
  }

  function renderManualContent(clue) {
    const value = manual[clue.id];

    if (clue.id === "actor") {
      return (
        <div>
          {value ? (
            <div className="flex items-center gap-3">
              <img
                src={value.photo}
                alt=""
                className="h-12 w-12 rounded-sm object-cover"
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold">{value.name}</p>
                <button
                  type="button"
                  onClick={() => clearManualSelection("actor")}
                  aria-label="Cancel actor selection"
                  title="Remove selection"
                  className="mt-2 inline-flex h-7 w-7 items-center justify-center border border-[#514B37] text-[#D6AD42] transition hover:border-[#D6AD42] hover:bg-[#352D18]"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="m18 6-12 12M6 6l12 12" /></svg>
                </button>
              </div>
            </div>
          ) : (
            <MediaSearch
              type="actor"
              placeholder="Search actor photos..."
              search={search}
              setSearch={setSearch}
              results={results}
              searching={searching}
              onSearch={searchMedia}
              onSelect={(person) => {
                updateManual("actor", person);
                setResults((prev) => ({ ...prev, actor: [] }));
              }}
            />
          )}
        </div>
      );
    }

    if (clue.id === "scene") {
      const mediaItems = sceneMedia.photos.length
        ? sceneMedia.photos
        : (autoData?.backdropCandidates || []);
      return (
        <div className="space-y-3">
          {value && (
            <div className="flex items-center gap-3 border border-[#514B37] p-2">
              <img src={getSceneUrl(value)} alt="Selected scene" className="h-14 w-20 rounded-sm object-cover" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold">{value.name || value.title || "Selected photo"}</p>
                <button type="button" onClick={() => clearManualSelection("scene")} className="mt-1 text-[9px] uppercase tracking-wider text-[#D6AD42] hover:text-white">Remove selection</button>
              </div>
            </div>
          )}
          <p className="text-[9px] text-[#929083]">{sceneMediaLoading ? "Loading scene photos..." : `${mediaItems.length} scene photos available`}</p>
          {mediaItems.length ? (
            <div className="grid max-h-44 grid-cols-3 gap-2 overflow-y-auto">
              {mediaItems.map((item, index) => (
                <button key={item.id || item.file_path || index} type="button" onClick={() => updateManual("scene", item)} className={`relative overflow-hidden border text-left ${manual.scene === item ? "border-[#D6AD42]" : "border-[#38382D]"}`}>
                  <img src={getSceneUrl(item)} alt={item.name || "Movie scene"} className="h-16 w-full object-cover" />
                  <span className="block truncate px-1 py-1 text-[8px] text-[#D6AD42]">{item.name || item.title || `Photo ${index + 1}`}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="border border-dashed border-[#38382D] p-3 text-[10px] text-[#929083]">No scene photos found for this movie.</p>
          )}
        </div>
      );
    }

    if (clue.id === "song") {
      const manualVideos = sceneMedia.videos;
      return (
        <div className="space-y-3">
          <div className="flex border border-[#38382D] bg-[#11120F] p-0.5 text-[9px]">
            <button type="button" onClick={() => { setSpecialType("music"); updateManual("song", null); }} className={`flex-1 px-3 py-2 font-bold tracking-wide ${specialType === "music" ? "bg-[#D6AD42] text-[#10110E]" : "text-[#929083]"}`}>MUSIC</button>
            <button type="button" onClick={() => { setSpecialType("video"); updateManual("song", null); }} className={`flex-1 px-3 py-2 font-bold tracking-wide ${specialType === "video" ? "bg-[#D6AD42] text-[#10110E]" : "text-[#929083]"}`}>TRAILER / VIDEO</button>
          </div>
          {value ? (
            <div className="flex items-center gap-3 border border-[#514B37] p-2">
              {specialType === "video" ? (
                <div className="flex h-12 w-16 items-center justify-center bg-black text-[#D6AD42]">▶</div>
              ) : value.artworkUrl ? (
                <img src={value.artworkUrl} alt="" className="h-10 w-10 rounded-sm object-cover" />
              ) : null}
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold">{value.name || value.title || "Selected special hint"}</p>
                {specialType === "music" && <p className="truncate text-[10px] text-[#929083]">{value.artist}</p>}
                <button type="button" onClick={() => clearManualSelection("song")} className="mt-1 text-[9px] uppercase tracking-wider text-[#D6AD42] hover:text-white">Remove selection</button>
              </div>
            </div>
          ) : specialType === "video" ? (
            <div className="space-y-2">
              <p className="text-[9px] text-[#929083]">{sceneMediaLoading ? "Loading YouTube videos..." : `${manualVideos.length} YouTube videos available from TMDB`}</p>
              {manualVideos.length ? (
                <div className="grid max-h-36 grid-cols-2 gap-2 overflow-y-auto">
                  {manualVideos.map((item, index) => (
                    <button key={item.id || item.key || index} type="button" onClick={() => updateManual("song", item)} className="border border-[#38382D] bg-[#11120F] p-2 text-left hover:border-[#D6AD42]">
                      <span className="block text-lg text-[#D6AD42]">▶</span>
                      <span className="block truncate text-[9px] text-[#F1EEE5]">{item.name || item.title || `Video ${index + 1}`}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="border border-dashed border-[#38382D] p-3 text-[10px] text-[#929083]">No YouTube videos found for this movie. Choose Music or another movie.</p>
              )}
            </div>
          ) : (
            <MediaSearch
              type="song"
              placeholder="Search score or audio clip..."
              search={search}
              setSearch={setSearch}
              results={results}
              searching={searching}
              onSearch={searchMedia}
              onSelect={(song) => {
                updateManual("song", song);
                setResults((prev) => ({ ...prev, song: [] }));
              }}
            />
          )}
        </div>
      );
    }

    return (
      <textarea
        rows={clue.id === "plot" ? 3 : 2}
        value={value || ""}
        onChange={(e) => updateManual(clue.id, e.target.value)}
        placeholder={`Write ${clue.label.toLowerCase()}...`}
        className="w-full resize-none rounded-sm border border-[#38382D] bg-[#171812] px-3 py-2 text-xs text-[#F1EEE5] outline-none placeholder:text-[#77766B] focus:border-[#D6AD42]"
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#10110E] px-4 py-5 text-[#F1EEE5] sm:px-7">
      <div className="mx-auto max-w-[1120px]">

        {/* Header */}
        <header className="mb-5 flex items-center justify-between border-b border-[#38382D] pb-3">
          <div className="flex items-center gap-2">
            <img
              src="/hintwood.svg"
              alt="HintWood"
              className="h-6 w-6 object-contain"
            />
            <span className="font-serif text-xl font-bold tracking-[0.14em]">
              HINTWOOD
            </span>
          </div>

          <span className="border border-[#38382D] px-3 py-2 text-[10px] tracking-wider text-[#A09E91]">
            ROUND 01 / 06
          </span>
        </header>

        {/* Selected movie */}
        <section className="mb-3 flex items-center gap-4 border border-[#5A4400]/70 bg-[#1B1C17] p-3">
          {selectedFilm?.posterPath && (
            <img
              src={selectedFilm.posterPath}
              alt={selectedFilm.title}
              className="h-[75px] w-[58px] shrink-0 object-cover"
            />
          )}

          <div className="min-w-0 flex-1">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <span className="text-[9px] font-bold uppercase tracking-wider text-[#D6AD42]">
                ● Movie selected
              </span>
              <span className="text-[9px] uppercase tracking-wider text-[#929083]">
                Selected answer · Host only
              </span>
            </div>

            <h1 className="font-serif text-xl font-semibold">
              {selectedFilm?.title}
            </h1>

            <p className="mt-1 text-[10px] text-[#929083]">
              Answer and metadata stay hidden from guessing players.
            </p>
          </div>

          <button
            onClick={onBack}
            className="self-start text-[9px] uppercase tracking-wider text-[#929083] hover:text-[#D6AD42]"
          >
            Change film
          </button>
        </section>

        {/* Clue preparation */}
        <section className="border border-[#38382D] bg-[#1B1C17] p-4 sm:p-5">
          <div className="mb-4">
            <h2 className="font-serif text-xl font-semibold sm:text-2xl">
              Clue Preparation & Reveal Controls
            </h2>
            <p className="mt-1 text-[10px] text-[#929083]">
              Choose Auto or Manual separately for each clue. Shuffle suggestions or preview a clue using its own controls.
            </p>
          </div>

          {loading && (
            <div className="mb-4 border border-[#5A4400] bg-[#211A08] px-4 py-3 text-xs text-[#D6AD42]">
              Preparing movie clues...
            </div>
          )}

          {error && (
            <div className="mb-4 flex items-center justify-between gap-3 border border-red-900 bg-[#251313] px-4 py-3 text-xs text-red-300">
              {error}
              <button
                onClick={() => window.location.reload()}
                className="underline"
              >
                Retry
              </button>
            </div>
          )}

          {/* Six clue cards */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {CLUES.map((clue) => (
              <article
                key={clue.id}
                className={`flex min-w-0 flex-col border bg-[#22231C] p-3 transition-colors ${
                  invalidClues[clue.id]
                    ? "border-red-500"
                    : "border-[#303126]"
                }`}
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h3 className="min-w-0 truncate text-[11px] font-semibold">
                    <span className="mr-1 text-[#D6AD42]">
                      {clue.number}
                    </span>
                    {clue.label}
                  </h3>

                  <div className="flex shrink-0 border border-[#38382D] bg-[#11120F] p-0.5 text-[9px]">
                    <button
                      type="button"
                      onClick={() => setClueMode(clue.id, "auto")}
                      className={`px-2 py-1 font-bold tracking-wide ${
                        clueModes[clue.id] === "auto"
                          ? "bg-[#D6AD42] text-[#10110E]"
                          : "text-[#929083] hover:text-white"
                      }`}
                    >
                      AUTO
                    </button>
                    <button
                      type="button"
                      onClick={() => setClueMode(clue.id, "manual")}
                      className={`px-2 py-1 font-bold tracking-wide ${
                        clueModes[clue.id] === "manual"
                          ? "bg-[#D6AD42] text-[#10110E]"
                          : "text-[#929083] hover:text-white"
                      }`}
                    >
                      MANUAL
                    </button>
                  </div>
                </div>

                <div className="min-h-[132px] flex-1 border border-[#303126] bg-[#171812] p-3">
                  {clueModes[clue.id] === "auto" ? (
                    <>
                      <p className="mb-2 text-[8px] font-semibold uppercase tracking-[0.16em] text-[#858477]">
                        Visible hint
                      </p>

                      {renderAutoContent(clue)}
                    </>
                  ) : (
                    <>
                      <p className="mb-2 text-[8px] font-semibold uppercase tracking-[0.16em] text-[#858477]">
                        {clue.type === "text"
                          ? "Custom clue"
                          : clue.type === "actor"
                            ? "Selected photo"
                            : clue.type === "image"
                              ? "Selected photo"
                              : clue.type === "special"
                                ? "Music or trailer / video"
                                : "Audio selection"}
                      </p>

                      {renderManualContent(clue)}
                    </>
                  )}
                </div>

                {invalidClues[clue.id] && (
                  <p className="mt-2 text-[10px] font-semibold text-red-400">
                    This clue is required. Please fill it in.
                  </p>
                )}

                <div className="mt-2 flex items-center gap-2">
                  {clueModes[clue.id] === "auto" ? (
                    clue.id !== "genre" && (
                      <button
                        type="button"
                        onClick={() => shuffleClue(clue.id)}
                        disabled={loading || (candidates[clue.id]?.length || 0) < 2}
                        title="Shuffle suggestion"
                        aria-label={`Shuffle ${clue.label} suggestion`}
                        className="flex h-9 w-10 shrink-0 items-center justify-center border border-[#38382D] bg-[#11120F] text-[#D6AD42] transition hover:bg-[#2D2D23] disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M17 3h4v4M3 7h2.5c4.5 0 5.5 10 10 10H21" />
                          <path d="m18 14 3 3-3 3M3 17h2.5c1.8 0 3-1.7 4-3.5M14 7c.5-.1 1-.1 1.5-.1H21" />
                          <path d="m18 4 3 3-3 3" />
                        </svg>
                      </button>
                    )
                  ) : (
                    <button
                      type="button"
                      onClick={() => saveManualClue(clue.id)}
                      disabled={!(typeof manual[clue.id] === "string" ? manual[clue.id].trim() : manual[clue.id])}
                      className={`flex h-9 flex-1 items-center justify-center gap-2 border px-3 text-[9px] font-bold uppercase tracking-wider transition disabled:cursor-not-allowed disabled:opacity-40 ${savedManual[clue.id] ? "border-[#6B8E55] bg-[#263522] text-[#B8D7A5]" : "border-[#5A4400] bg-[#11120F] text-[#D6AD42] hover:bg-[#2D2D23]"}`}
                    >
                      {savedManual[clue.id] ? (
                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 4 4L19 6" /></svg>
                      ) : (
                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z" /><path d="M17 21v-8H7v8M7 3v5h8" /></svg>
                      )}
                      {savedManual[clue.id] ? "Saved" : "Save"}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setPreview({ clue, mode: clueModes[clue.id] })}
                    title="Preview clue"
                    aria-label={`Preview ${clue.label}`}
                    className="flex h-9 flex-1 items-center justify-center gap-2 border border-[#5A4400] bg-[#11120F] text-[9px] font-bold uppercase tracking-wider text-[#D6AD42] transition hover:bg-[#2D2D23]"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z" />
                      <circle cx="12" cy="12" r="2.5" />
                    </svg>
                    Preview
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Footer */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#38382D] pt-3">
            <p className="text-[10px] text-[#929083]">
              <span className="mr-1 text-[#D6AD42]">◈</span>
              Each clue keeps its own Auto or Manual setting. Changes are included when the round starts.
            </p>

            <button
              onClick={handleStartRound}
              disabled={loading || !selectedFilm || !CLUES.some((clue) => clueModes[clue.id] === "manual") && !autoData}
              className="flex min-h-10 items-center gap-3 bg-[#D6AD42] px-6 text-[10px] font-bold uppercase tracking-[0.14em] text-[#10110E] transition hover:bg-[#E5C267] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Start Round
              <span className="text-base">→</span>
            </button>
          </div>
        </section>

        {/* Preview dialog */}
        {preview && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setPreview(null);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="clue-preview-title"
              className="w-full max-w-xl border border-[#5A4400] bg-[#1B1C17] p-4 shadow-2xl sm:p-6"
              onMouseDown={(event) => event.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between border-b border-[#38382D] pb-3">
                <div>
                  <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.2em] text-[#D6AD42]">Clue preview</p>
                  <h3 id="clue-preview-title" className="font-serif text-xl sm:text-2xl">
                    {preview.clue.label}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  aria-label="Close preview"
                  className="flex h-9 w-9 items-center justify-center border border-[#38382D] text-[#929083] transition hover:border-[#D6AD42] hover:text-white"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="m18 6-12 12M6 6l12 12" /></svg>
                </button>
              </div>

              <div className="border border-[#38382D] bg-[#171812] p-4 sm:p-5">
                <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.18em] text-[#D6AD42]">Player visible clue</p>
                {renderPreviewContent(preview.clue, preview.mode)}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MediaSearch({
  type,
  placeholder,
  search,
  setSearch,
  results,
  searching,
  onSearch,
  onSelect,
}) {
  return (
    <div className="relative">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSearch(type);
        }}
        className="flex gap-2"
      >
        <input
          value={search[type]}
          onChange={(e) =>
            setSearch((prev) => ({
              ...prev,
              [type]: e.target.value,
            }))
          }
          placeholder={placeholder}
          className="min-w-0 flex-1 border border-[#38382D] bg-[#22231C] px-2 py-2 text-[10px] text-[#F1EEE5] outline-none placeholder:text-[#77766B] focus:border-[#D6AD42]"
        />

        <button
          type="submit"
          disabled={searching[type]}
          className="bg-[#D6AD42] px-3 text-[9px] font-bold uppercase text-[#10110E] disabled:opacity-50"
        >
          {searching[type] ? "..." : "Search"}
        </button>
      </form>

      {results[type]?.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-40 mt-1 max-h-48 overflow-y-auto border border-[#5A4400] bg-[#14150F] shadow-xl">
          {results[type].map((item, index) => {
            const key = item?.id || item?.name || item?.url || item || index;

            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelect(item)}
                className="flex w-full items-center gap-2 border-b border-[#303126] p-2 text-left hover:bg-[#292A20]"
              >
                {type === "actor" && item.photo && (
                  <img
                    src={item.photo}
                    alt=""
                    className="h-8 w-8 rounded-full object-cover"
                  />
                )}

                {type === "scene" && (
                  <img
                    src={typeof item === "string" ? item : item.url}
                    alt=""
                    className="h-10 w-14 object-cover"
                  />
                )}

                {type === "song" && item.artworkUrl && (
                  <img
                    src={item.artworkUrl}
                    alt=""
                    className="h-8 w-8 object-cover"
                  />
                )}

                <span className="min-w-0 flex-1 truncate text-[10px] text-[#F1EEE5]">
                  {type === "actor"
                    ? item.name
                    : type === "song"
                      ? `${item.name} - ${item.artist}`
                      : typeof item === "string"
                        ? "Select image"
                        : item.url || "Select image"}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
