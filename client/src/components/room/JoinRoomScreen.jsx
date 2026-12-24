
import { useState } from "react";

const GAME_DETAILS = {
  "dumb-charades": {
    name: "Dumb Charades",
    image: "/images/dumb_charades.jpeg",
    icon: "🎭",
    description:
      "Think fast, give clever hints and guess the movie before time runs out."
  },

  "cinema-trivia": {
    name: "Cinema Trivia",
    image: "/images/cinema_trivia.jpeg",
    icon: "🎬",
    description:
      "Test your movie knowledge, beat the clock and prove you're the ultimate film buff."
  }
};

export default function JoinRoomScreen({
  selectedGame,
  onJoinRoom,
  onModeChange,
  onBack,
  initialRoomCode = ""
}) {
  const [nickname, setNickname] = useState("");
  const [roomCode, setRoomCode] = useState(
    initialRoomCode.replace(/\s/g, "").toUpperCase()
  );
  const [error, setError] = useState("");

  const game =
    GAME_DETAILS[selectedGame] || GAME_DETAILS["dumb-charades"];

  function handleSubmit(event) {
    event.preventDefault();

    const cleanNickname = nickname.trim();
    const cleanCode = roomCode.trim().toUpperCase();

    if (!cleanNickname) {
      setError("Please enter your nickname.");
      return;
    }

    if (cleanNickname.length > 20) {
      setError("Nickname cannot exceed 20 characters.");
      return;
    }

    if (!cleanCode) {
      setError("Please enter the room code.");
      return;
    }

    setError("");
    onJoinRoom?.(cleanNickname, cleanCode);
  }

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
            ← Back
          </button>

        </div>
      </header>

      {/* MAIN CONTENT */}
      <section className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-4 sm:px-6 lg:min-h-0">

        {/* HEADING */}
        <div className="mb-5 flex flex-row items-end justify-between gap-6 border-b border-[#38382D] pb-5">

          {/* LEFT HEADING */}
          <div className="min-w-0">
            <p className="mb-2 flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.17em] text-[#D6AD42]">
              ◆ Selected Mode · {game.name}
            </p>

            <h1 className="font-display text-3xl font-semibold sm:text-[36px]">
              Enter The Screening Room
            </h1>
          </div>

          {/* RIGHT TEXT - BOTTOM ALIGNED */}
          <p className="mb-1 max-w-[380px] shrink-0 text-right text-[10px] leading-5 text-[#96958A]">
            Have an invitation code? Enter it below and join your friends.
          </p>

        </div>

        {/* TWO COLUMN LAYOUT */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[0.9fr_1.1fr] lg:gap-5">

          {/* GAME PREVIEW */}
          <article className="flex flex-col overflow-hidden rounded-sm border border-[#38382D] bg-[#1B1C17]">

            <div className="relative h-40 shrink-0 overflow-hidden sm:h-44 lg:h-[190px]">

              <img
                src={game.image}
                alt={game.name}
                className="h-full w-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#10110E] via-transparent to-transparent" />

              <span className="absolute bottom-3 left-3 border border-[#D6AD42]/50 bg-[#10110E]/90 px-2.5 py-1.5 text-[8px] uppercase tracking-widest text-[#D6AD42]">
                Join The Game
              </span>

            </div>

            <div className="flex flex-1 flex-col p-4 sm:p-5">

              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-semibold">
                  {game.name}
                </h2>

                <span className="text-xl">
                  {game.icon}
                </span>
              </div>

              <p className="mt-2 text-[10px] leading-5 text-[#96958A]">
                {game.description}
              </p>

              <div className="my-3 border-t border-[#38382D]" />

              <div className="flex flex-col gap-3">

                <div className="flex gap-3">
                  <span className="text-sm text-[#D6AD42]">◈</span>

                  <div>
                    <h3 className="text-[10px] font-semibold">
                      Private Invitation
                    </h3>

                    <p className="mt-1 text-[9px] leading-4 text-[#96958A]">
                      Join using the unique room code shared by your host.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <span className="text-sm text-[#D6AD42]">◈</span>

                  <div>
                    <h3 className="text-[10px] font-semibold">
                      Play Together
                    </h3>

                    <p className="mt-1 text-[9px] leading-4 text-[#96958A]">
                      Meet your friends in the lobby and get ready to play.
                    </p>
                  </div>
                </div>

              </div>

              {/* BOTTOM ACCESS DETAILS */}
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#38382D] pt-3">

                <div>
                  <p className="text-[8px] uppercase tracking-[0.16em] text-[#96958A]">
                    Access
                  </p>

                  <p className="text-[11px] font-medium text-[#D6AD42]">
                    Invite Code
                  </p>
                </div>

                <div>
                  <p className="text-[8px] uppercase tracking-[0.16em] text-[#96958A]">
                    Entry
                  </p>

                  <p className="text-[11px] font-medium text-[#F1EEE5]">
                    Instant Lobby
                  </p>
                </div>

              </div>

            </div>
          </article>

          {/* JOIN FORM */}
          <section className="flex flex-col rounded-sm border border-[#38382D] bg-[#1B1C17] p-4 sm:p-5">

            {/* TABS */}
            <div className="grid grid-cols-2 gap-1 border border-[#38382D] bg-[#10110E] p-1">

              <button
                type="button"
                onClick={() => onModeChange?.("create")}
                className="min-h-10 text-[9px] font-semibold uppercase tracking-widest text-[#96958A] transition hover:text-[#F1EEE5]"
              >
                Create Room
              </button>

              <button
                type="button"
                onClick={() => onModeChange?.("join")}
                className="min-h-10 bg-[#D6AD42] text-[9px] font-semibold uppercase tracking-widest text-[#10110E]"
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
                    htmlFor="join-nickname"
                    className="text-[9px] font-medium uppercase tracking-widest text-[#96958A]"
                  >
                    Your Nickname
                  </label>

                  <span className="text-[8px] uppercase tracking-wider text-[#D6AD42]">
                    Required
                  </span>

                </div>

                <input
                  id="join-nickname"
                  type="text"
                  autoComplete="nickname"
                  maxLength={20}
                  value={nickname}
                  onChange={(event) => {
                    setNickname(event.target.value);
                    setError("");
                  }}
                  placeholder="Enter your nickname"
                  className="h-11 w-full rounded-sm border border-[#38382D] bg-[#10110E] px-3 text-xs text-[#F1EEE5] outline-none placeholder:text-[#77766C] focus:border-[#D6AD42]"
                />
              </div>

              {/* ROOM CODE */}
              <div>
                <div className="mb-2 flex items-center justify-between">

                  <label
                    htmlFor="join-room-code"
                    className="text-[9px] font-medium uppercase tracking-widest text-[#96958A]"
                  >
                    Room Invitation Code
                  </label>

                  <span className="text-[8px] uppercase tracking-wider text-[#D6AD42]">
                    Required
                  </span>

                </div>

                <input
                  id="join-room-code"
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  value={roomCode}
                  onChange={(event) => {
                    setRoomCode(
                      event.target.value
                        .replace(/\s/g, "")
                        .toUpperCase()
                    );
                    setError("");
                  }}
                  placeholder="ENTER ROOM CODE"
                  className="h-14 w-full rounded-sm border border-[#38382D] bg-[#10110E] px-4 text-center font-mono text-lg font-semibold tracking-[0.25em] text-[#D6AD42] outline-none placeholder:text-xs placeholder:font-normal placeholder:tracking-[0.15em] placeholder:text-[#77766C] focus:border-[#D6AD42]"
                />

                <p className="mt-2 text-[9px] text-[#96958A]">
                  Ask your host to share the room invitation code.
                </p>
              </div>

              {/* INFO */}
              <div className="flex items-start gap-3 border border-[#38382D] bg-[#10110E] p-3">

                <span className="shrink-0 text-sm text-[#D6AD42]">
                  🔑
                </span>

                <p className="text-[9px] leading-[1.7] text-[#96958A]">
                  Room codes are not case-sensitive. You'll enter the lobby immediately once verified.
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

              {/* JOIN BUTTON */}
              <div className="mt-auto pt-3">

                <button
                  type="submit"
                  className="flex min-h-11 w-full items-center justify-center gap-2 rounded-sm bg-[#D6AD42] px-4 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#10110E] transition hover:bg-[#B99A50]"
                >
                  Join Room
                  <span className="text-sm">→</span>
                </button>

              </div>

            </form>

          </section>

        </div>

      </section>

    </main>
  );
}
