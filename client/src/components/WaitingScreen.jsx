
import React from "react";

const PHASES = {
  "picking-film": {
    title: "Waiting for the Film Picker...",
    description: "They are selecting a movie and preparing the round.",
    active: 0,
  },
  "crafting-hints": {
    title: "Crafting the Hints...",
    description: "The film has been selected. The clues are being prepared.",
    active: 1,
  },
  "waiting-for-players": {
    title: "Waiting for Players...",
    description: "The round is ready. Waiting for everyone to join.",
    active: 2,
  },
  ready: {
    title: "The Show Is About to Begin...",
    description: "Everyone is ready. Get ready to decode the movie!",
    active: 2,
  },
};

export default function WaitingScreen({
  roomCode = "",
  roundNumber = 1,
  totalRounds = 6,
  waitingFor = "the film picker",
  phase = "picking-film",
  logoSrc = "/hintwood.svg",
}) {
  const currentPhase = PHASES[phase] || PHASES["picking-film"];

  const steps = [
    "Picking Film",
    "Crafting Hints",
    "Lights Up",
  ];

  const title =
    phase === "picking-film" && waitingFor
      ? `Waiting for ${waitingFor}...`
      : currentPhase.title;

  return (
    <div className="waiting-screen relative flex min-h-screen w-full flex-col overflow-hidden bg-[#10110E] text-[#F1EEE5]">

      {/* Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="projector-glow absolute inset-0" />
        <div className="film-grain absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#10110E]/70 via-transparent to-[#10110E]" />
      </div>

      {/* Navigation */}
      <header className="relative z-30 border-b border-[#38382D] bg-[#10110E]/85 backdrop-blur-md">
        <div className="mx-auto flex min-h-[58px] w-full max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">

          {/* HintWood logo */}
          <div className="flex shrink-0 items-center gap-3">
            <img
              src={logoSrc}
              alt="HintWood"
              className="h-7 w-7 shrink-0 object-contain"
            />

            <span className="font-serif text-lg font-semibold uppercase tracking-[0.16em] text-[#F1EEE5] sm:text-xl">
              HINTWOOD
            </span>
          </div>

          {/* Room information */}
          <div className="flex items-center gap-2">

            {roomCode && (
              <div className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm border border-[#38382D] bg-[#1B1C17] px-2 py-1">
                <span className="hidden text-[9px] uppercase tracking-wider text-[#96958A] sm:inline">
                  Room
                </span>

                <span className="text-[10px] font-semibold tracking-wider text-[#F1EEE5]">
                  {roomCode}
                </span>
              </div>
            )}

            <div className="whitespace-nowrap rounded-sm border border-[#38382D] bg-[#1B1C17] px-3 py-2">
                <span className="text-[10px] font-medium uppercase tracking-wider text-[#96958A]">
                    ROUND {String(roundNumber).padStart(2, "0")} / {String(totalRounds).padStart(2, "0")}
                </span>
            </div>

          </div>
        </div>
      </header>

      {/* Waiting area */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6">

        <section className="relative flex w-full max-w-xl flex-col items-center gap-6 overflow-hidden rounded-md border border-[#5A4400] bg-[#1B1C17]/95 px-5 py-8 text-center shadow-[0_20px_80px_rgba(0,0,0,0.35)] sm:gap-7 sm:px-10 sm:py-10">

          {/* Room status */}
          <div className="inline-flex items-center gap-2 rounded-sm border border-[#5A4400] bg-[#251A00] px-4 py-2">

            <span className="dot-pulse h-2 w-2 rounded-full bg-[#D6AD42]" />

            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D6AD42]">
              Room In Progress
            </span>

          </div>

          {/* Animated projector centerpiece */}
          <div
            className="relative my-1 flex h-32 w-32 items-center justify-center"
            aria-hidden="true"
          >

            <span className="aura-ring aura-ring-1 absolute inset-0 rounded-full border border-[#D6AD42]/50" />

            <span className="aura-ring aura-ring-2 absolute inset-0 rounded-full border border-[#D6AD42]/40" />

            {/* Outer rotating ring */}
            <svg
              className="reel-spin h-28 w-28 text-[#D6AD42]/40"
              viewBox="0 0 120 120"
              fill="none"
            >
              <circle
                cx="60"
                cy="60"
                r="54"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeDasharray="6 6"
              />

              <circle
                cx="60"
                cy="60"
                r="44"
                stroke="currentColor"
                strokeWidth="1"
              />
            </svg>

            {/* Inner rotating ring */}
            <svg
              className="reel-spin-reverse absolute h-20 w-20 text-[#D6AD42]/70"
              viewBox="0 0 80 80"
              fill="none"
            >
              <circle
                cx="40"
                cy="40"
                r="34"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeDasharray="14 10"
              />
            </svg>

            {/* Center HintWood logo */}
            <div className="emblem-float absolute flex h-14 w-14 items-center justify-center rounded-full border border-[#5A4400] bg-[#22231C]">
              <img
                src={logoSrc}
                alt=""
                className="h-7 w-7 object-contain"
              />
            </div>

          </div>

          {/* Main message */}
          <div className="flex max-w-md flex-col items-center gap-2">

            <h1 className="font-serif text-2xl font-semibold leading-tight text-[#F1EEE5] sm:text-3xl">
              {title}
            </h1>

            <p className="max-w-sm text-xs leading-relaxed text-[#96958A] sm:text-sm">
              {currentPhase.description}
            </p>

          </div>

          {/* Animated shimmer */}
          <div className="shimmer-bar relative h-px w-full max-w-xs overflow-hidden bg-[#38382D]" />

          {/* Preparation progress */}
          <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-3">

            {steps.map((step, index) => {
              const isActive = index === currentPhase.active;
              const isComplete = index < currentPhase.active;

              return (
                <div
                  key={step}
                  className={`flex items-center justify-center gap-2 rounded-sm border px-2 py-3 transition-colors duration-300 ${
                    isActive
                      ? "border-[#5A4400] bg-[#251A00]/70 text-[#D6AD42]"
                      : isComplete
                        ? "border-[#38382D] bg-[#142B1F]/60 text-[#8CD3AE]"
                        : "border-[#38382D] bg-[#22231C]/70 text-[#96958A]"
                  }`}
                >

                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                      isActive
                        ? "dot-pulse bg-[#D6AD42]"
                        : isComplete
                          ? "bg-[#8CD3AE]"
                          : "bg-[#77766B]"
                    }`}
                  />

                  <span className="text-[9px] font-semibold uppercase tracking-[0.12em]">
                    {step}
                  </span>

                </div>
              );
            })}

          </div>

        </section>
      </main>

      {/* Animation styles */}
      <style>{`
        @keyframes projectorBreathe {
          0%, 100% {
            opacity: 0.55;
            transform: scale(1) translateY(0);
          }
          50% {
            opacity: 0.9;
            transform: scale(1.06) translateY(-6px);
          }
        }

        @keyframes reelSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes reelSpinReverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }

        @keyframes auraPulse {
          0% {
            transform: scale(0.92);
            opacity: 0.65;
          }
          70%, 100% {
            transform: scale(1.22);
            opacity: 0;
          }
        }

        @keyframes emblemFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }

        @keyframes shimmerSweep {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }

        @keyframes dotPulse {
          0%, 80%, 100% {
            opacity: 0.25;
            transform: scale(0.85);
          }
          40% {
            opacity: 1;
            transform: scale(1.15);
          }
        }

        .projector-glow {
          background:
            radial-gradient(
              ellipse at 50% 38%,
              rgba(214,173,66,0.16),
              transparent 62%
            ),
            radial-gradient(
              circle at 20% 80%,
              rgba(185,154,80,0.08),
              transparent 48%
            );
          animation: projectorBreathe 6s ease-in-out infinite;
        }

        .film-grain {
          background-image:
            radial-gradient(
              rgba(241,238,229,0.045) 1px,
              transparent 1px
            );
          background-size: 18px 18px;
        }

        .reel-spin {
          animation: reelSpin 14s linear infinite;
        }

        .reel-spin-reverse {
          animation: reelSpinReverse 22s linear infinite;
        }

        .aura-ring-1 {
          animation: auraPulse 3.2s cubic-bezier(0.2,0.6,0.3,1) infinite;
        }

        .aura-ring-2 {
          animation: auraPulse 3.2s cubic-bezier(0.2,0.6,0.3,1) infinite 1.6s;
        }

        .emblem-float {
          animation: emblemFloat 4s ease-in-out infinite;
        }

        .shimmer-bar::after {
          content: "";
          position: absolute;
          inset: 0;
          width: 50%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(214,173,66,0.85),
            transparent
          );
          animation: shimmerSweep 2.6s ease-in-out infinite;
        }

        .dot-pulse {
          animation: dotPulse 1.5s infinite ease-in-out;
        }

        @media (prefers-reduced-motion: reduce) {
          .projector-glow,
          .reel-spin,
          .reel-spin-reverse,
          .aura-ring-1,
          .aura-ring-2,
          .emblem-float,
          .shimmer-bar::after,
          .dot-pulse {
            animation: none !important;
          }
        }
      `}</style>

    </div>
  );
}
