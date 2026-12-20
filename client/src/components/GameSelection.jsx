
import { useState } from "react";

const games = [
  {
    id: "dumb-charades",
    name: "Dumb Charades",
    image: "/images/dumb_charades.jpeg",
    description:
      "Think fast, give clever hints and guess the movie before time runs out.",
    tags: ["Multiplayer", "Movie Guessing", "Team-Friendly"],
    icon: "🎭",
  },
  {
    id: "cinema-trivia",
    name: "Cinema Trivia",
    image: "/images/cinema_trivia.jpeg",
    description:
      "Test your movie knowledge, beat the clock and prove you're the ultimate film buff.",
    tags: ["Multiplayer Quiz", "Multiple-Choice", "Live Leaderboard"],
    icon: "🎬",
  },
];

export default function GameSelection({ onContinue, onBack }) {
  const [selectedGame, setSelectedGame] = useState("dumb-charades");

  return (
    <main className="min-h-screen bg-[#10110E] text-[#F1EEE5]">
      {/* Navbar */}
      <header className="relative z-10 w-full border-b border-[#38382D] bg-[#10110E]">
        <div className="mx-auto flex h-[76px] w-full max-w-[1440px] items-center justify-between px-6 sm:px-10 lg:px-16">
          <a href="/" className="inline-flex shrink-0 items-center gap-3">
            <img
              src="/images/hintwood.svg"
              alt="HintWood logo"
              className="h-10 w-10 object-contain"
            />

            <span className="font-display text-2xl font-semibold tracking-[0.11em] text-[#F1EEE5]">
              HINTWOOD
            </span>
          </a>

          <button
            type="button"
            onClick={onBack || (() => window.location.assign("/"))}
            className="inline-flex items-center gap-2 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#96958A] transition-colors duration-200 hover:text-[#D6AD42]"
          >
            <span aria-hidden="true">←</span>
            Back to Home
          </button>
        </div>
      </header>

      {/* Main content */}
      <section className="mx-auto flex w-full max-w-5xl flex-col items-center gap-6 px-5 py-8 sm:px-8 sm:py-10">
        {/* Heading */}
        <div className="flex max-w-2xl flex-col items-center gap-2 text-center">
          <span className="border-b border-[#5A4400] pb-2 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#D6AD42]">
            Choose Your Experience
          </span>

          <h1 className="font-display text-3xl font-semibold leading-tight text-[#F1EEE5] sm:text-4xl">
            What are we playing tonight?
          </h1>

          <p className="text-sm leading-6 text-[#96958A]">
            Pick your game, gather your friends and let the fun begin.
          </p>
        </div>

        {/* Game cards */}
        <div className="grid w-full grid-cols-1 items-stretch gap-5 md:grid-cols-2">
          {games.map((game) => {
            const isSelected = selectedGame === game.id;

            return (
              <article
                key={game.id}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                onClick={() => setSelectedGame(game.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setSelectedGame(game.id);
                  }
                }}
                className={`group flex cursor-pointer flex-col justify-between overflow-hidden rounded-md border bg-[#1B1C17] transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#D6AD42] ${
                  isSelected
                    ? "border-[#D6AD42] shadow-[0_0_20px_rgba(214,173,66,0.10)]"
                    : "border-[#38382D] hover:border-[#B99A50]"
                }`}
              >
                <div>
                  {/* Image */}
                  <div className="relative aspect-[16/8] overflow-hidden border-b border-[#38382D]">
                    <img
                      src={game.image}
                      alt={game.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-[#1B1C17]/70 via-transparent to-transparent" />

                    {isSelected && (
                      <span className="absolute right-3 top-3 rounded-sm bg-[#D6AD42] px-3 py-1.5 text-[9px] font-semibold uppercase tracking-wider text-[#10110E]">
                        Selected
                      </span>
                    )}
                  </div>

                  {/* Card content */}
                  <div className="flex flex-col gap-3 p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="font-display text-2xl font-semibold text-[#F1EEE5]">
                        {game.name}
                      </h2>

                      <span className="text-lg text-[#D6AD42]">
                        {game.icon}
                      </span>
                    </div>

                    <p className="max-w-md text-xs leading-6 text-[#96958A] sm:text-sm">
                      {game.description}
                    </p>

                    <ul className="flex flex-wrap gap-2">
                      {game.tags.map((tag) => (
                        <li
                          key={tag}
                          className="rounded-sm border border-[#38382D] bg-[#151611] px-2 py-1.5 text-[8px] uppercase tracking-wider text-[#96958A]"
                        >
                          {tag}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Select and continue */}
                <div className="px-4 pb-4 sm:px-5 sm:pb-5">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onContinue?.(game);
                    }}
                    className={`min-h-10 w-full rounded-sm border text-[10px] font-semibold uppercase tracking-widest transition-all duration-200 ${
                      isSelected
                        ? "border-[#D6AD42] bg-[#D6AD42] text-[#10110E]"
                        : "border-[#38382D] bg-[#22231C] text-[#F1EEE5] hover:border-[#D6AD42] hover:text-[#D6AD42]"
                    }`}
                  >
                    {isSelected ? "Continue with this game →" : "Select & Continue →"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
