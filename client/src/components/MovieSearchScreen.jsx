
import { useState } from "react";

const SERVER_URL =
  import.meta.env.VITE_SERVER_URL || "http://localhost:4000";

export default function MovieSearchScreen({
  onContinueToHints,
  logoSrc = "/hintwood.svg",
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [selectedFilm, setSelectedFilm] = useState(null);
  const [isSearchingMovies, setIsSearchingMovies] = useState(false);
  const [searchError, setSearchError] = useState("");

  const handleMovieSearch = async (e) => {
    e?.preventDefault();

    if (searchQuery.trim().length < 2) return;

    setIsSearchingMovies(true);
    setSearchError("");
    setSearchResults([]);
    setSelectedFilm(null);

    try {
      const res = await fetch(
        `${SERVER_URL}/api/movies/search?q=${encodeURIComponent(
          searchQuery.trim()
        )}`
      );

      if (!res.ok) {
        throw new Error("Movie search failed");
      }

      const data = await res.json();
      setSearchResults(data.results?.slice(0, 5) || []);
    } catch (error) {
      console.error("Failed to fetch movies:", error);
      setSearchError(
        "Could not search the movie archive. Please try again."
      );
    } finally {
      setIsSearchingMovies(false);
    }
  };

  const handleSelectFilm = (film) => {
    setSelectedFilm(film);
  };

  const handleContinue = () => {
    if (!selectedFilm) return;

    if (typeof onContinueToHints === "function") {
      onContinueToHints(selectedFilm);
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#10110E] text-[#F1EEE5] antialiased">

      {/* Background texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-30"
        style={{
          backgroundImage:
            "radial-gradient(rgba(241,238,229,.10) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 75% 12%, rgba(214,173,66,.12), transparent 48%), linear-gradient(180deg, rgba(16,17,14,.1), #10110E 92%)",
        }}
      />

      {/* Navbar */}
      <header className="sticky top-0 z-40 h-[60px] border-b border-[#302F25] bg-[#10110E]/95 backdrop-blur-md">
        <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between px-6 sm:px-10">

          <div className="flex min-w-0 items-center gap-3">
            <img
              src={logoSrc}
              alt="HintWood"
              className="h-7 w-7 shrink-0 object-contain"
            />

            <span className="font-serif text-[20px] font-semibold uppercase leading-none tracking-[0.16em] text-[#F1EEE5]">
              HINTWOOD
            </span>

            <span className="ml-1 hidden h-5 w-px bg-[#38382D] sm:block" />

            <span className="hidden text-[11px] font-medium tracking-wide text-[#858477] sm:block">
              MOVIE SEARCH
            </span>
          </div>

          <span className="rounded-md border border-[#5A4400]/70 bg-[#211A08] px-3 py-2 text-[10px] font-semibold tracking-[.12em] text-[#D6AD42]">
            YOUR TURN · PICK FILM
          </span>

        </div>
      </header>

      {/* Main content */}
      <main className="relative z-10 mx-auto flex min-h-[calc(100vh-60px)] w-full max-w-[1120px] flex-col justify-center px-3 py-2 sm:px-6 lg:px-8">

        {/* Page heading */}
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">

          <div>
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[.22em] text-[#D6AD42]">
              The movie archive
            </p>

            <h1 className="font-serif text-2xl font-semibold leading-none text-[#F1EEE5] sm:text-3xl">
              Select a Film
            </h1>
          </div>

          <p className="max-w-sm text-xs leading-5 text-[#96958A]">
            Search the archives and choose the film your group will decode.
          </p>

        </div>

        {/* Two-column layout */}
        <div className="grid items-stretch gap-3 lg:grid-cols-[minmax(250px,0.82fr)_minmax(0,1.45fr)]">

          {/* Selected film */}
          <section className="flex min-h-[340px] flex-col overflow-hidden rounded-md border border-[#5A4400] bg-[#1B1C17]/95">

            <div className="flex items-center justify-between border-b border-[#38382D] bg-[#22231C] px-3 py-2">

              <span className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#D6AD42]">
                Selected film
              </span>

              {selectedFilm ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#D6AD42]">
                  <span className="material-symbols-outlined text-[14px]">
                    check_circle
                  </span>
                  Selected
                </span>
              ) : (
                <span className="text-[10px] uppercase tracking-wider text-[#77766B]">
                  Awaiting pick
                </span>
              )}

            </div>

            {selectedFilm ? (
              <>
                {/* Movie poster */}
                <div className="relative flex h-[170px] items-center justify-center overflow-hidden border-b border-[#38382D] bg-[#11120F] sm:h-[190px]">

                  {selectedFilm.posterPath ? (
                    <>
                      <img
                        src={selectedFilm.posterPath}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-xl"
                      />

                      <img
                        src={selectedFilm.posterPath}
                        alt={`${selectedFilm.title} poster`}
                        className="relative z-10 h-full w-auto max-w-full object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.55)]"
                      />

                      <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-[#1B1C17]/50 via-transparent to-black/10" />
                    </>
                  ) : (
                    <div className="flex h-full items-center justify-center text-[#77766B]">
                      <span className="material-symbols-outlined text-5xl">
                        movie
                      </span>
                    </div>
                  )}

                </div>

                {/* Movie details */}
                <div className="flex flex-1 flex-col p-3">

                  <p className="mb-1 text-[11px] font-medium tracking-wide text-[#D6AD42]">
                    {selectedFilm.year || "Release year unavailable"}
                  </p>

                  <h2 className="font-serif text-2xl font-semibold leading-tight text-[#F1EEE5]">
                    {selectedFilm.title}
                  </h2>

                  <p className="mt-1.5 text-[11px] leading-4 text-[#96958A]">
                    Your film is selected. Continue to configure this round.
                  </p>

                  {/* Film metadata */}
                  <div className="mt-auto flex flex-wrap gap-1.5 pt-3">

                    <span className="border border-[#38382D] bg-[#151611] px-2 py-1 text-[9px] uppercase tracking-wider text-[#96958A]">
                      Movie
                    </span>

                    <span className="border border-[#38382D] bg-[#151611] px-2 py-1 text-[9px] uppercase tracking-wider text-[#96958A]">
                      Selected
                    </span>

                  </div>

                  {/* Continue button */}
                  <button
                    type="button"
                    onClick={handleContinue}
                    disabled={!selectedFilm || typeof onContinueToHints !== "function"}
                    className="mt-3 inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-sm border border-[#D6AD42] bg-[#D6AD42] px-4 text-[11px] font-bold uppercase tracking-[.13em] text-[#10110E] transition hover:bg-[#E5C267] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Lock in & Continue

                    <span className="material-symbols-outlined text-[17px]">
                      arrow_forward
                    </span>
                  </button>

                  {/* Change film */}
                  <button
                    type="button"
                    onClick={() => setSelectedFilm(null)}
                    className="mt-1 min-h-7 text-[9px] font-semibold uppercase tracking-wider text-[#96958A] transition hover:text-[#D6AD42]"
                  >
                    Choose a different film
                  </button>

                </div>
              </>
            ) : (

              /* Empty selection */
              <div className="flex flex-1 flex-col items-center justify-center px-5 py-8 text-center">

                <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full border border-[#38382D] bg-[#151611] text-[#D6AD42]">
                  <span className="material-symbols-outlined text-3xl">
                    movie_filter
                  </span>
                </div>

                <h2 className="font-serif text-xl text-[#F1EEE5]">
                  Your film goes here
                </h2>

                <p className="mt-2 max-w-[230px] text-xs leading-5 text-[#96958A]">
                  Search the archive and select a title to see its details here.
                </p>

              </div>
            )}

          </section>

          {/* Search panel */}
          <section className="flex min-w-0 flex-col rounded-md border border-[#38382D] bg-[#1B1C17]/95 p-3 sm:p-4">

            {/* Search heading */}
            <div className="mb-3">

              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">

                <h2 className="font-serif text-xl font-semibold text-[#F1EEE5] sm:text-2xl">
                  Search the archives
                </h2>

                <span className="text-[10px] uppercase tracking-wider text-[#77766B]">
                  Movie database
                </span>

              </div>

              {/* Search form */}
              <form
                onSubmit={handleMovieSearch}
                className="flex flex-col gap-2 sm:flex-row"
              >

                <div className="relative min-w-0 flex-1">

                  <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-[#D6AD42]">
                    search
                  </span>

                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Enter a movie title..."
                    aria-label="Search movie title"
                    className="h-9 w-full rounded-sm border border-[#38382D] bg-[#22231C] pl-10 pr-3 text-sm text-[#F1EEE5] outline-none transition placeholder:text-[#77766B] focus:border-[#D6AD42] focus:ring-1 focus:ring-[#D6AD42]"
                  />

                </div>

                <button
                  type="submit"
                  disabled={
                    isSearchingMovies || searchQuery.trim().length < 2
                  }
                  className="h-9 rounded-sm border border-[#D6AD42] bg-[#D6AD42] px-7 text-[11px] font-bold uppercase tracking-[.13em] text-[#10110E] transition hover:bg-[#E5C267] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSearchingMovies ? "Searching..." : "Search"}
                </button>

              </form>

              <p className="mt-2 text-[10px] text-[#77766B]">
                Enter at least two characters. Select one result to preview the film.
              </p>

            </div>

            {/* Results heading */}
            <div className="mb-3 flex items-center justify-between border-b border-[#38382D] pb-2">

              <span className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#96958A]">
                {isSearchingMovies
                  ? "Searching the archives"
                  : searchResults.length
                    ? `Archive matches · ${searchResults.length}`
                    : "Search results"}
              </span>

              {searchResults.length > 0 && (
                <span className="text-[10px] text-[#77766B]">
                  Select a film
                </span>
              )}

            </div>

            {/* Search results */}
            <div className="min-h-[180px] flex-1">

              {isSearchingMovies ? (

                <div
                  className="flex min-h-[180px] flex-col items-center justify-center gap-3 text-[#96958A]"
                  aria-live="polite"
                >
                  <span className="material-symbols-outlined animate-spin text-3xl text-[#D6AD42]">
                    progress_activity
                  </span>

                  <span className="text-xs">
                    Searching the archives...
                  </span>
                </div>

              ) : searchError ? (

                <div className="flex min-h-[180px] flex-col items-center justify-center text-center">

                  <span className="material-symbols-outlined mb-3 text-3xl text-[#D6AD42]">
                    error_outline
                  </span>

                  <p className="text-xs text-[#E89B9B]">
                    {searchError}
                  </p>

                </div>

              ) : searchResults.length > 0 ? (

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">

                  {searchResults.map((film) => {
                    const active = selectedFilm?.id === film.id;

                    return (
                      <button
                        type="button"
                        key={film.id}
                        onClick={() => handleSelectFilm(film)}
                        aria-pressed={active}
                        className={`group flex min-w-0 items-center gap-3 rounded-sm border p-2 text-left transition ${
                          active
                            ? "border-[#D6AD42] bg-[#251A00]/70"
                            : "border-[#38382D] bg-[#22231C]/80 hover:border-[#8C7438] hover:bg-[#25261F]"
                        }`}
                      >

                        {/* Small poster */}
                        <div className="h-[62px] w-[43px] shrink-0 overflow-hidden rounded-[2px] border border-[#38382D] bg-[#151611]">

                          {film.posterPath ? (
                            <img
                              src={film.posterPath}
                              alt=""
                              className="h-full w-full object-cover"
                              loading="lazy"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-[#77766B]">
                              <span className="material-symbols-outlined">
                                movie
                              </span>
                            </div>
                          )}

                        </div>

                        {/* Film information */}
                        <div className="min-w-0 flex-1">

                          <div className="flex items-start justify-between gap-1">

                            <h3 className="truncate font-serif text-base font-semibold text-[#F1EEE5]">
                              {film.title}
                            </h3>

                            {active && (
                              <span className="shrink-0 text-[8px] font-bold uppercase tracking-wider text-[#D6AD42]">
                                Selected
                              </span>
                            )}

                          </div>

                          <p className="mt-1 text-[10px] text-[#96958A]">
                            {film.year || "Year unavailable"}
                          </p>

                          <p className="mt-1 text-[9px] uppercase tracking-wider text-[#D6AD42]">
                            {active ? "Current selection" : "Select film"}
                          </p>

                        </div>

                      </button>
                    );
                  })}

                </div>

              ) : searchQuery.trim().length >= 2 ? (

                <div className="flex min-h-[180px] flex-col items-center justify-center text-center">

                  <span className="material-symbols-outlined mb-3 text-3xl text-[#D6AD42]">
                    movie_off
                  </span>

                  <p className="text-sm text-[#F1EEE5]">
                    No films found
                  </p>

                  <p className="mt-1 text-xs text-[#96958A]">
                    Try another title or check the spelling.
                  </p>

                </div>

              ) : (

                <div className="flex min-h-[180px] flex-col items-center justify-center text-center">

                  <span className="material-symbols-outlined mb-3 text-3xl text-[#5D5D50]">
                    local_movies
                  </span>

                  <p className="text-xs text-[#96958A]">
                    Your search results will appear here.
                  </p>

                </div>

              )}

            </div>

          </section>

        </div>

      </main>

    </div>
  );
}
