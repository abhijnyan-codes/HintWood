
const players = [
  { rank: "01", name: "Diego Vargas", score: "1,420" },
  { rank: "02", name: "Marcus Chen", score: "1,180" },
  { rank: "03", name: "Sora Takahashi", score: "840" },
];

const guesses = [
  { name: "Elaine Shepard", status: "CORRECT", points: "+240", correct: true },
  { name: "Marcus Dunning", status: "MISS", points: "", correct: false },
  { name: "Sora Shapitar", status: "MISS", points: "", correct: false },
];

function PreviewCard({ title, number, children }) {
  return (
    <div className="min-w-0 border border-[#38382D] bg-[#1B1C17] p-3">
      <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#D6AD42]">
        {number && <span className="mr-1">{number}</span>}
        {title}
      </p>
      {children}
    </div>
  );
}

export default function GameplayPreview() {
  return (
    <section
      aria-label="Interactive game preview"
      className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-6 py-10 lg:px-8"
    >
      <div className="flex flex-col justify-between gap-3 border-b border-[#38382D] pb-4 sm:flex-row sm:items-end">
        <div>
          <span className="mb-1 block text-[9px] uppercase tracking-[0.16em] text-[#D6AD42]">
            Inside the Screening Room
          </span>
          <h2 className="font-display text-2xl font-semibold text-[#F1EEE5] sm:text-3xl">
            Real-Time Cinematic Deduction
          </h2>
        </div>
        <span className="text-[9px] uppercase tracking-[0.14em] text-[#96958A]">
          Live Multiplayer Interface
        </span>
      </div>

      <div className="border border-[#5A4400]/60 bg-[#151611] p-3 sm:p-5">
        {/* Round status */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#38382D] pb-4">
          <div className="flex items-center gap-3">
            <span className="bg-[#251A00] px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-[#D6AD42]">
              ROUND 03 / 06
            </span>
            <span className="text-[9px] uppercase tracking-wider text-[#96958A]">
              06 Players Connected
            </span>
          </div>

          <div className="flex items-center gap-2 font-mono text-sm tracking-[0.3em] text-[#D6AD42]">
            P _ _ _ _ I _ _ _
          </div>

          <span className="font-mono text-[10px] text-[#D6AD42]">
            ◷ 00:42
          </span>
        </div>

        {/* Dashboard columns */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <PreviewCard title="Standings">
            <div className="space-y-2">
              {players.map((player) => (
                <div
                  key={player.rank}
                  className="flex items-center justify-between gap-2 border-b border-[#38382D] pb-2 text-[9px]"
                >
                  <span className="truncate text-[#D9D5C9]">
                    <span className="mr-1 text-[#D6AD42]">{player.rank}.</span>
                    {player.name}
                  </span>
                  <span className="shrink-0 font-mono text-[#D6AD42]">
                    {player.score}
                  </span>
                </div>
              ))}
            </div>
          </PreviewCard>

          <PreviewCard title="Industry" number="✦">
            <div className="flex min-h-[90px] flex-col items-center justify-center text-center">
              <span className="font-display text-lg text-[#F1EEE5]">
                South Korean
              </span>
              <span className="font-display text-lg text-[#F1EEE5]">
                Cinema
              </span>
              <span className="mt-3 text-[8px] tracking-widest text-[#77766D]">
                HINTWOOD · 01
              </span>
            </div>
          </PreviewCard>

          <PreviewCard title="Actor Riddle" number="✦">
            <div className="flex min-h-[90px] flex-col items-center justify-center">
              <img
                src="/images/image_5.png"
                alt="Actor clue portrait"
                className="h-16 w-16 rounded-sm border border-[#5A4400] object-cover"
              />
              <span className="mt-2 text-[8px] tracking-widest text-[#77766D]">
                HINTWOOD · 02
              </span>
            </div>
          </PreviewCard>

          <PreviewCard title="Core Concept" number="✦">
            <div className="min-h-[90px]">
              <p className="text-[10px] leading-5 text-[#C3BFB2]">
                A dystopian family inherits an affluent household through
                unexpected privilege.
              </p>
              <span className="mt-3 block text-[8px] tracking-widest text-[#77766D]">
                HINTWOOD · 03
              </span>
            </div>
          </PreviewCard>

          <PreviewCard title="Live Guesses">
            <div className="space-y-2">
              {guesses.map((guess) => (
                <div
                  key={guess.name}
                  className={`flex items-center justify-between gap-2 border-b border-[#38382D] pb-2 text-[9px] ${
                    guess.correct ? "text-[#8CD3AE]" : "text-[#96958A]"
                  }`}
                >
                  <span className="truncate">{guess.name}</span>
                  <span className="shrink-0 font-mono">
                    {guess.correct ? guess.points : guess.status}
                  </span>
                </div>
              ))}
            </div>
          </PreviewCard>
        </div>
      </div>
    </section>
  );
}
