
import { useState } from "react";

const GAME_NAMES = {
  "dumb-charades": "Dumb Charades",
  "cinema-trivia": "Cinema Trivia",
  "movie-guessing": "Movie Guessing",
};

function getInitials(name = "Player") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

function CopyButton({ value, label = "Copy" }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex min-h-10 items-center justify-center gap-2 border border-[#51452A] px-4 text-[10px] font-semibold uppercase tracking-widest text-[#D6AD42] transition hover:bg-[#302819]"
    >
      {copied ? (
        <>
          <span>Copied</span>
        </>
      ) : (
        <>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="8" y="8" width="13" height="13" rx="2" />
            <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
          </svg>
          <span>{label}</span>
        </>
      )}
    </button>
  );
}

function LeaveButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-10 items-center justify-center gap-2 border border-[#38382D] px-4 text-[10px] font-semibold uppercase tracking-widest text-[#B9B7AC] transition hover:border-red-800 hover:text-red-300"
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M10 17l5-5-5-5" />
        <path d="M15 12H3" />
        <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
      </svg>
      <span>Leave Room</span>
    </button>
  );
}

function PlayerCard({ player, isMe, isHost }) {
  const name = player.name || "Player";

  return (
    <div
      className={`flex min-w-0 items-center justify-between gap-3 border p-3 ${
        isHost
          ? "border-[#8B7130] bg-[#24241C]"
          : "border-[#38382D] bg-[#171812]"
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#51452A] bg-[#302819] text-xs font-semibold text-[#D6AD42]">
          {getInitials(name)}
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate text-sm font-medium text-[#F1EEE5]">
              {name}
            </span>

            {isHost && (
              <span className="border border-[#6D5520] px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-wider text-[#D6AD42]">
                Host
              </span>
            )}
          </div>

          <p className="mt-1 text-[10px] text-[#96958A]">
            {isMe ? "You" : "Connected"}
          </p>
        </div>
      </div>

      <span className="shrink-0 text-[9px] font-semibold uppercase tracking-widest text-[#8CD3AE]">
        Connected
      </span>
    </div>
  );
}

function EmptySeat() {
  return (
    <div className="flex min-h-[66px] items-center gap-3 border border-dashed border-[#38382D] bg-[#151611] px-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#38382D] text-xs text-[#96958A]">
        --
      </div>

      <span className="text-[10px] text-[#96958A]">
        Waiting for player
      </span>
    </div>
  );
}

function InfoBox({ label, value }) {
  return (
    <div className="min-w-[85px] border border-[#38382D] bg-[#151611] px-3 py-2">
      <p className="text-[8px] uppercase tracking-widest text-[#96958A]">
        {label}
      </p>

      <p className="mt-1 max-w-[130px] truncate text-xs font-semibold text-[#F1EEE5]">
        {value}
      </p>
    </div>
  );
}

export default function RoomLobbyScreen({
  room,
  myAnonId,
  isHost,
  onStartGame,
  onLeaveRoom,
}) {
  const players = Array.isArray(room?.players)
    ? room.players
    : [];

  const roomCode = String(room?.code || "").replace(/-/g, "");

  const settings = room?.settings || {};

  const maxPlayers = Number(
    settings.maxPlayers ?? room?.maxPlayers ?? 8
  );

  const rounds = Number(
    settings.maxRounds ?? room?.maxRounds ?? 6
  );

  const gameId =
    settings.gameId || room?.gameId || "dumb-charades";

  const gameName =
    GAME_NAMES[gameId] ||
    gameId.replace(/[-_]/g, " ");

  const host =
    players.find((player) => player.isHost || player.host) ||
    players[0];

  const hostName = host?.name || "Waiting for host";

  const playerCount = players.length;

  const canStart = isHost && playerCount >= 2;

  const inviteLink = roomCode
    ? `${window.location.origin}/join/${encodeURIComponent(roomCode)}`
    : "";

  return (
    <div className="min-h-screen bg-[#10110E] text-[#F1EEE5]">

      {/* HEADER */}
      <header className="sticky top-0 z-30 border-b border-[#38382D] bg-[#10110E]">
        <div className="mx-auto flex min-h-[76px] max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">

          <div className="flex items-center gap-3">
            <img
              src="/hintwood.svg"
              alt="HintWood"
              className="h-9 w-9 object-contain"
            />

            <h1 className="font-serif text-xl font-semibold tracking-[0.16em]">
              HINTWOOD
            </h1>

            <span className="mx-2 hidden h-6 w-px bg-[#38382D] sm:block" />

            <span className="hidden text-[10px] font-semibold uppercase tracking-widest text-[#D6AD42] sm:block">
              {gameName}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">

            {/* ROOM CODE AND COPY ICON */}
            <div className="flex min-h-11 items-center gap-3 border border-[#38382D] bg-[#1B1C17] px-3 sm:px-4">

              <span className="text-[9px] uppercase tracking-widest text-[#96958A]">
                Room
              </span>

              <span className="font-mono text-sm font-bold tracking-widest text-[#D6AD42]">
                {roomCode || "Pending"}
              </span>

              {roomCode && (
                <CopyButton value={roomCode} />
              )}

            </div>

            {/* LEAVE ROOM WITH ICON */}
            <LeaveButton onClick={onLeaveRoom} />

          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 sm:px-6">

        {/* ROOM OVERVIEW */}
        <section className="flex flex-wrap items-center justify-between gap-5 border border-[#38382D] bg-[#1B1C17] p-5">

          <div>
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D6AD42]">
              Screening Room Lobby
            </p>

            <h2 className="font-serif text-2xl font-semibold sm:text-3xl">
              Waiting for Players to Join
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <InfoBox label="Game Mode" value={gameName} />
            <InfoBox label="Host" value={hostName} />
            <InfoBox
              label="Players"
              value={`${playerCount} / ${maxPlayers}`}
            />
            <InfoBox label="Rounds" value={rounds} />
          </div>
        </section>

        {/* MAIN CONTENT */}
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">

          {/* PLAYERS */}
          <section className="flex flex-col gap-4 border border-[#38382D] bg-[#1B1C17] p-4 sm:p-5 lg:col-span-8">

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#38382D] pb-4">
              <h3 className="font-serif text-xl font-semibold">
                Players in Room
              </h3>

              <span className="text-[9px] uppercase tracking-widest text-[#96958A]">
                Minimum 2 players to start
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

              {players.map((player, index) => {
                const playerIsHost =
                  player.isHost ??
                  player.host ??
                  index === 0;

                return (
                  <PlayerCard
                    key={player.anonId || player.name || index}
                    player={player}
                    isMe={player.anonId === myAnonId}
                    isHost={playerIsHost}
                  />
                );
              })}

              {Array.from({
                length: Math.max(0, maxPlayers - playerCount),
              }).map((_, index) => (
                <EmptySeat key={index} />
              ))}

            </div>
          </section>

          {/* RIGHT SIDE */}
          <aside className="flex flex-col gap-5 lg:col-span-4">

            {/* INVITE FRIENDS */}
            <section className="flex flex-col gap-4 border border-[#38382D] bg-[#1B1C17] p-5">

              <div>
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D6AD42]">
                  Invite Friends
                </p>

                <h3 className="font-serif text-xl font-semibold">
                  Share Room Code
                </h3>

                <p className="mt-2 text-xs leading-5 text-[#96958A]">
                  Share this code with friends so they can join your room.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border border-[#51452A] bg-[#22231C] p-4">

                <span className="font-mono text-xl font-bold tracking-widest text-[#D6AD42]">
                  {roomCode || "Pending"}
                </span>

                {roomCode && (
                  <CopyButton
                    value={inviteLink}
                    label="Copy Link"
                  />
                )}

              </div>
            </section>

            {/* MATCH CONTROLS */}
            <section className="flex flex-col gap-4 border border-[#38382D] bg-[#1B1C17] p-5">

              <div className="border-b border-[#38382D] pb-3">
                <h3 className="font-serif text-xl font-semibold">
                  Match Controls
                </h3>

                <p className="mt-2 text-[10px] text-[#96958A]">
                  {isHost
                    ? "You are the room host."
                    : "Waiting for the host to start the game."}
                </p>
              </div>

              {isHost ? (
                <>
                  <button
                    type="button"
                    onClick={onStartGame}
                    disabled={!canStart}
                    className="min-h-12 w-full border border-[#D6AD42] bg-[#D6AD42] px-4 text-[11px] font-bold uppercase tracking-[0.16em] text-[#10110E] transition hover:bg-[#B99A50] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Start Game
                  </button>

                  <p className="text-center text-[10px] text-[#96958A]">
                    {canStart
                      ? `${playerCount} players connected. Ready to start.`
                      : "At least 2 players must join before starting."}
                  </p>
                </>
              ) : (
                <div className="flex min-h-12 items-center justify-center border border-[#38382D] bg-[#22231C] px-3 text-center text-[10px] uppercase tracking-widest text-[#96958A]">
                  Waiting for host
                </div>
              )}

              <LeaveButton onClick={onLeaveRoom} />

            </section>
          </aside>

        </div>
      </main>
    </div>
  );
}
