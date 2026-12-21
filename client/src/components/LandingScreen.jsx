
import { useState } from "react";

function CopyButton({ value, label = "Copy", icon = "⧉" }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex min-h-9 items-center gap-2 border border-[#38382D] bg-[#151611] px-3 text-[9px] font-semibold uppercase tracking-wider text-[#F1EEE5] transition hover:border-[#D6AD42] hover:text-[#D6AD42]"
    >
      <span>{copied ? "✓" : icon}</span>
      {copied ? "Copied" : label}
    </button>
  );
}

function PlayerCard({ player, isMe }) {
  const initials = (player.name || "P")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className={`flex min-w-0 items-center justify-between gap-3 border p-3 ${
        player.isHost
          ? "border-[#8B7130] bg-[#22231C]"
          : "border-[#38382D] bg-[#22231C]"
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
            player.isHost
              ? "border-[#5A4400] bg-[#251A00] text-[#D6AD42]"
              : "border-[#38382D] bg-[#151611] text-[#F1EEE5]"
          }`}
        >
          {initials}
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate text-xs font-medium text-[#F1EEE5]">
              {player.name}
            </span>

            {player.isHost && (
              <span className="border border-[#5A4400] bg-[#251A00] px-1.5 py-0.5 text-[8px] uppercase tracking-wider text-[#D6AD42]">
                Host
              </span>
            )}

            {isMe && (
              <span className="text-[8px] uppercase tracking-wider text-[#96958A]">
                You
              </span>
            )}
          </div>

          <p className="text-[10px] text-[#96958A]">
            {player.isHost ? "Room Host" : "Connected"}
          </p>
        </div>
      </div>

      <span className="shrink-0 bg-[#142B1F] px-2 py-1 text-[8px] font-semibold uppercase tracking-wider text-[#8CD3AE]">
        Ready
      </span>
    </div>
  );
}

function EmptySeat() {
  return (
    <div className="flex min-h-[66px] items-center gap-3 border border-dashed border-[#38382D] bg-[#151611] px-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#38382D] text-lg text-[#96958A]">
        +
      </div>
      <span className="text-[10px] text-[#96958A]">
        Open seat · Waiting for player
      </span>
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
  const [guestPreview, setGuestPreview] = useState(false);

  const players = room?.players || [];
  const roomCode = room?.code || "------";
  const maxPlayers = room?.maxPlayers || 8;
  const rounds = room?.maxRounds || 6;

  const gameName =
    room?.settings?.gameId === "cinema-trivia" ||
    room?.gameId === "cinema-trivia"
      ? "Cinema Trivia"
      : "Dumb Charades";

  const hostName = players[0]?.name || "Room Host";

  const inviteLink =
    `${window.location.origin}/join/${roomCode}`;

  const canStart = isHost && players.length >= 2;

  return (
    <div className="min-h-screen bg-[#10110E] text-[#F1EEE5]">
      {/* HEADER */}
      <header className="sticky top-0 z-30 border-b border-[#38382D] bg-[#10110E]/95 backdrop-blur">
        <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <div className="flex items-center gap-3">
            <a href="/" className="font-serif text-xl font-semibold tracking-[0.16em]">
              HINTWOOD
            </a>

            <span className="text-[#38382D]">|</span>

            <span className="border border-[#5A4400] bg-[#251A00] px-2 py-1 text-[9px] uppercase tracking-wider text-[#FFDF97]">
              🎬 {gameName}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex min-h-10 items-center gap-2 border border-[#38382D] bg-[#1B1C17] px-3">
              <span className="text-[9px] uppercase tracking-wider text-[#96958A]">
                Room
              </span>

              <span className="font-mono text-xs font-bold tracking-widest text-[#D6AD42]">
                {roomCode}
              </span>

              <CopyButton value={roomCode} />
            </div>

            <button
              onClick={onLeaveRoom}
              className="min-h-10 border border-[#38382D] bg-[#151611] px-3 text-[9px] uppercase tracking-wider text-[#96958A] transition hover:border-red-800 hover:text-red-300"
            >
              ↪ Leave Room
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-5 sm:px-6">
        {/* OVERVIEW */}
        <section className="flex flex-wrap items-center justify-between gap-4 border border-[#38382D] bg-[#1B1C17] p-4 sm:p-5">
          <div>
            <p className="mb-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#D6AD42]">
              Screening Room Lobby
            </p>

            <h1 className="font-serif text-2xl font-semibold">
              Waiting for Players to Join
            </h1>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              ["Game Mode", gameName],
              ["Host", hostName],
              ["Players", `${players.length} / ${maxPlayers}`],
              ["Rounds", rounds],
            ].map(([label, value]) => (
              <div
                key={label}
                className="min-w-[75px] border border-[#38382D] bg-[#151611] px-3 py-2"
              >
                <p className="text-[8px] uppercase tracking-widest text-[#96958A]">
                  {label}
                </p>
                <p className="mt-1 text-xs font-semibold text-[#F1EEE5]">
                  {value}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* PLAYER GRID + CONTROLS */}
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
          <section className="flex flex-col gap-4 border border-[#38382D] bg-[#1B1C17] p-4 sm:p-5 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#38382D] pb-3">
              <h2 className="font-serif text-xl font-semibold">
                Players in Room
              </h2>

              <span className="text-[9px] uppercase tracking-widest text-[#96958A]">
                Min 2 players to start
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {players.map((player, index) => (
                <PlayerCard
                  key={player.anonId || index}
                  player={{
                    ...player,
                    isHost: index === 0,
                  }}
                  isMe={player.anonId === myAnonId}
                />
              ))}

              {Array.from({
                length: Math.max(0, maxPlayers - players.length),
              }).map((_, index) => (
                <EmptySeat key={index} />
              ))}
            </div>
          </section>

          <aside className="flex flex-col gap-4 lg:col-span-4">
            {/* INVITATION */}
            <section className="flex flex-col gap-4 border border-[#38382D] bg-[#1B1C17] p-4 sm:p-5">
              <div>
                <p className="mb-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#D6AD42]">
                  Invite Friends
                </p>

                <h2 className="font-serif text-xl font-semibold">
                  Share Room Code
                </h2>

                <p className="mt-1 text-xs leading-5 text-[#96958A]">
                  Send this code or invitation link so friends can join your room.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border border-[#5A4400] bg-[#22231C] p-3">
                <span className="font-mono text-xl font-bold tracking-widest text-[#D6AD42]">
                  {roomCode}
                </span>

                <CopyButton
                  value={inviteLink}
                  label="Copy Link"
                  icon="↗"
                />
              </div>
            </section>

            {/* MATCH CONTROLS */}
            <section className="flex flex-col gap-4 border border-[#38382D] bg-[#1B1C17] p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-xl font-semibold">
                  Match Controls
                </h2>

                {isHost && (
                  <button
                    onClick={() => setGuestPreview((value) => !value)}
                    className="border border-[#38382D] bg-[#151611] px-2 py-2 text-[8px] font-semibold uppercase tracking-wider text-[#96958A] hover:text-[#D6AD42]"
                  >
                    {guestPreview ? "Preview Host" : "Preview Guest"}
                  </button>
                )}
              </div>

              {isHost && !guestPreview ? (
                <>
                  <button
                    onClick={onStartGame}
                    disabled={!canStart}
                    className="flex min-h-12 w-full items-center justify-center gap-2 border border-[#D6AD42] bg-[#D6AD42] px-4 text-[10px] font-bold uppercase tracking-widest text-[#10110E] transition hover:bg-[#B99A50] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    ▶ Start Game
                  </button>

                  <p className="text-center text-[10px] text-[#96958A]">
                    {players.length >= 2
                      ? `${players.length} players connected. Ready to start.`
                      : "Waiting for at least 2 players."}
                  </p>
                </>
              ) : (
                <>
                  <div className="flex min-h-12 items-center justify-center gap-2 border border-[#38382D] bg-[#22231C] px-3 text-center text-[9px] font-semibold uppercase tracking-wider text-[#96958A]">
                    ⏳ Waiting for host to start...
                  </div>

                  <p className="text-center text-[10px] text-[#96958A]">
                    {hostName} will start the match shortly.
                  </p>
                </>
              )}

              <button
                onClick={onLeaveRoom}
                className="min-h-10 w-full border border-[#38382D] bg-[#151611] text-[9px] font-semibold uppercase tracking-widest text-[#96958A] transition hover:border-red-800 hover:text-red-300"
              >
                Leave Room
              </button>
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}
