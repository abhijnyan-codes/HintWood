
import { useState } from "react";

const PLAYER_OPTIONS = [8, 15, 50, 100];
const ROUND_OPTIONS = [6, 8, 12];

const GAME_DETAILS = {
  "dumb-charades": {
    name: "Dumb Charades",
    image: "/images/dumb_charades.jpeg",
    description:
      "Think fast, give clever hints and guess the movie before time runs out.",
    tags: ["Multiplayer", "Movie Guessing", "Team-Friendly"],
    icon: "🎭",
    features: [
      [
        "Progressive Clues",
        "Actor portraits, titles, languages and personal movie clues."
      ],
      [
        "Timed Deductions",
        "Earn guesses and reveal hints before the next round."
      ]
    ]
  },

  "cinema-trivia": {
    name: "Cinema Trivia",
    image: "/images/cinema_trivia.jpeg",
    description:
      "Test your movie knowledge, beat the clock and prove you're the ultimate film buff.",
    tags: ["Multiplayer Quiz", "Multiple-Choice", "Live Leaderboard"],
    icon: "🎬",
    features: [
      [
        "Auto-Synced Room",
        "Everyone joins the same live trivia session."
      ],
      [
        "Live Leaderboard",
        "Follow scores and compete with your friends."
      ]
    ]
  }
};

export default function CreateRoomScreen({
  selectedGame,
  onCreateRoom,
  onModeChange,
  onBack
}) {
  const [nickname, setNickname] = useState("");
  const [maxPlayers, setMaxPlayers] = useState(8);
  const [maxRounds, setMaxRounds] = useState(6);
  const [error, setError] = useState("");

  const game =
    GAME_DETAILS[selectedGame] || GAME_DETAILS["dumb-charades"];

  function handleSubmit(event) {
    event.preventDefault();

    const cleanNickname = nickname.trim();

    if (!cleanNickname) {
      setError("Please enter your nickname.");
      return;
    }

    if (cleanNickname.length > 20) {
      setError("Nickname cannot exceed 20 characters.");
      return;
    }

    setError("");

    onCreateRoom?.(cleanNickname, {
      maxPlayers,
      maxRounds,
      gameId: selectedGame
    });
  }

  const optionClass = (selected) =>
    `h-10 rounded-sm border text-xs font-medium transition-all duration-200 ${
      selected
        ? "border-[#D6AD42] bg-[#D6AD42]/15 text-[#D6AD42]"
        : "border-[#38382D] bg-[#10110E] text-[#96958A] hover:border-[#B99A50]"
    }`;

  return (
    <main className="flex min-h-dvh flex-col bg-[#10110E] text-[#F1EEE5] lg:h-dvh lg:overflow-hidden">

      {/* BACKGROUND */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 15%, rgba(214,173,66,0.07), transparent 60%)"
        }}
      />

      {/* NAVBAR */}
      <header className="relative z-10 shrink-0 border-b border-[#38382D]">

        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">

          <a href="/" className="flex items-center gap-2.5">

            <img
              src="/images/hintwood.svg"
              alt="HintWood"
              className="h-7 w-7 object-contain"
            />

            <span className="font-display text-lg font-semibold tracking-[0.16em]">
              HINTWOOD
            </span>

          </a>

          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 border border-[#38382D] bg-[#151611] px-3 py-2 text-[9px] uppercase tracking-widest text-[#96958A] transition hover:border-[#D6AD42] hover:text-[#D6AD42]"
          >
             ← Change Game
          </button>

        </div>

      </header>

      {/* PAGE CONTENT */}
      <section className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-4 sm:px-6 lg:min-h-0 lg:py-5">

        {/* HEADING */}
        <div className="mb-4 flex shrink-0 flex-col justify-between gap-2 border-b border-[#38382D] pb-3 sm:flex-row sm:items-end">

          <div>

            <p className="mb-1.5 flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.17em] text-[#D6AD42]">

              <span>◆</span>
              Selected Mode · {game.name}

            </p>

            <h1 className="font-display text-3xl font-semibold leading-tight sm:text-[34px]">
              Set Up Your Screening Room
            </h1>

          </div>

          <p className="max-w-xs pb-1 text-[10px] leading-4 text-[#96958A] sm:text-right">
            Configure room capacity, rounds, and invite your friends.
          </p>

        </div>

        {/* MAIN GRID */}
        <div className="grid flex-1 grid-cols-1 items-stretch gap-4 lg:min-h-0 lg:grid-cols-[0.9fr_1.1fr] lg:gap-5">

          {/* LEFT GAME PREVIEW */}
          <article className="flex min-w-0 flex-col overflow-hidden rounded-sm border border-[#38382D] bg-[#1B1C17]">

            {/* GAME IMAGE */}
            <div className="relative h-44 shrink-0 overflow-hidden sm:h-48 lg:h-[190px]">

              <img
                src={game.image}
                alt={game.name}
                className="h-full w-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#10110E] via-transparent to-transparent" />

              <span className="absolute bottom-3 left-3 border border-[#D6AD42]/50 bg-[#10110E]/90 px-2.5 py-1.5 text-[8px] font-semibold uppercase tracking-widest text-[#D6AD42]">
                Now Configuring
              </span>

            </div>

            {/* GAME INFORMATION */}
            <div className="flex flex-1 flex-col p-4 sm:p-5">

              <div className="flex items-center justify-between gap-3">

                <h2 className="font-display text-2xl font-semibold">
                  {game.name}
                </h2>

                <span className="text-xl">
                  {game.icon}
                </span>

              </div>

              <p className="mt-1.5 text-[10px] leading-[1.6] text-[#96958A]">
                {game.description}
              </p>

              {/* TAGS */}
              <div className="mt-2.5 flex flex-wrap gap-1.5">

                {game.tags.map((tag) => (
                  <span
                    key={tag}
                    className="border border-[#38382D] px-2 py-1 text-[8px] uppercase tracking-wider text-[#96958A]"
                  >
                    {tag}
                  </span>
                ))}

              </div>

              <div className="my-3 border-t border-[#38382D]" />

              {/* FEATURES */}
              <div className="flex flex-col gap-3">

                {game.features.map(([heading, description]) => (

                  <div key={heading} className="flex gap-2.5">

                    <span className="mt-0.5 text-sm text-[#D6AD42]">
                      ◈
                    </span>

                    <div>

                      <h3 className="text-[10px] font-semibold">
                        {heading}
                      </h3>

                      <p className="mt-0.5 text-[9px] leading-4 text-[#96958A]">
                        {description}
                      </p>

                    </div>

                  </div>

                ))}

              </div>

              {/* LIVE CAPACITY */}
              <div className="mt-auto grid grid-cols-2 gap-3 border-t border-[#38382D] pt-3">

                <div>

                  <p className="text-[8px] uppercase tracking-widest text-[#96958A]">
                    Capacity
                  </p>

                  <p className="mt-0.5 text-xs font-semibold text-[#D6AD42]">
                    {maxPlayers} Players
                  </p>

                </div>

                <div>

                  <p className="text-[8px] uppercase tracking-widest text-[#96958A]">
                    Match Length
                  </p>

                  <p className="mt-0.5 text-xs font-semibold text-[#D6AD42]">
                    {maxRounds} Rounds
                  </p>

                </div>

              </div>

            </div>

          </article>

          {/* RIGHT CREATE ROOM FORM */}
          <section className="flex min-w-0 flex-col rounded-sm border border-[#38382D] bg-[#1B1C17] p-4 sm:p-5 lg:min-h-0 lg:p-5">

            {/* CREATE / JOIN TABS */}
            <div className="grid shrink-0 grid-cols-2 gap-1 border border-[#38382D] bg-[#10110E] p-1">

              <button
                type="button"
                onClick={() => onModeChange?.("create")}
                className="min-h-10 bg-[#D6AD42] text-[9px] font-semibold uppercase tracking-widest text-[#10110E]"
              >
                Create Room
              </button>

              <button
                type="button"
                onClick={() => onModeChange?.("join")}
                className="min-h-10 text-[9px] font-semibold uppercase tracking-widest text-[#96958A] transition hover:text-[#F1EEE5]"
              >
                Join Room
              </button>

            </div>

            {/* FORM */}
            <form
              onSubmit={handleSubmit}
              className="flex flex-1 flex-col gap-4 pt-4"
            >

              {/* NICKNAME */}
              <div>

                <div className="mb-2 flex items-center justify-between">

                  <label
                    htmlFor="create-nickname"
                    className="text-[9px] font-medium uppercase tracking-widest text-[#96958A]"
                  >
                    Host Nickname
                  </label>

                  <span className="text-[8px] uppercase tracking-wider text-[#D6AD42]">
                    Required
                  </span>

                </div>

                <input
                  id="create-nickname"
                  type="text"
                  autoComplete="nickname"
                  maxLength={20}
                  value={nickname}
                  onChange={(event) => {
                    setNickname(event.target.value);
                    setError("");
                  }}
                  placeholder="Enter your nickname"
                  className="h-10 w-full rounded-sm border border-[#38382D] bg-[#10110E] px-3 text-xs text-[#F1EEE5] outline-none placeholder:text-[#77766C] focus:border-[#D6AD42]"
                />

              </div>

              {/* MAX PLAYERS */}
              <div>

                <div className="mb-2 flex items-center justify-between">

                  <p className="text-[9px] font-medium uppercase tracking-widest text-[#96958A]">
                    Max Players
                  </p>

                  <span className="text-[8px] text-[#96958A]">
                    Minimum 2 to start
                  </span>

                </div>

                <div className="grid grid-cols-4 gap-2">

                  {PLAYER_OPTIONS.map((number) => (

                    <button
                      key={number}
                      type="button"
                      aria-pressed={maxPlayers === number}
                      onClick={() => setMaxPlayers(number)}
                      className={optionClass(maxPlayers === number)}
                    >
                      {number}
                    </button>

                  ))}

                </div>

              </div>

              {/* ROUNDS */}
              <div>

                <div className="mb-2 flex items-center justify-between">

                  <p className="text-[9px] font-medium uppercase tracking-widest text-[#96958A]">
                    Rounds
                  </p>

                  <span className="text-[8px] text-[#96958A]">
                    Movies per session
                  </span>

                </div>

                <div className="grid grid-cols-3 gap-2">

                  {ROUND_OPTIONS.map((number) => (

                    <button
                      key={number}
                      type="button"
                      aria-pressed={maxRounds === number}
                      onClick={() => setMaxRounds(number)}
                      className={optionClass(maxRounds === number)}
                    >
                      {number}
                    </button>

                  ))}

                </div>

              </div>

              {/* ROOM INFORMATION */}
              <div className="flex items-start gap-2.5 border border-[#38382D] bg-[#10110E] p-3">

                <span className="mt-0.5 text-sm text-[#D6AD42]">
                  ♧
                </span>

                <p className="text-[9px] leading-[1.7] text-[#96958A]">
                  A private room code will be generated automatically. Share it with your friends so they can join your screening room directly.
                </p>

              </div>

              {/* ERROR */}
              {error && (
                <p
                  role="alert"
                  className="text-[10px] text-red-400"
                >
                  {error}
                </p>
              )}

              {/* CREATE BUTTON */}
              <div className="mt-auto pt-1">

                <button
                  type="submit"
                  className="flex min-h-11 w-full items-center justify-center gap-2 bg-[#D6AD42] px-4 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#10110E] transition hover:bg-[#B99A50]"
                >

                  Create Room

                  <span className="text-sm">
                    →
                  </span>

                </button>

              </div>

            </form>

          </section>

        </div>

      </section>

    </main>
  );
}
