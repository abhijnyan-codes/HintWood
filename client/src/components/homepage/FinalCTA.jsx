
export default function FinalCTA({ onPlayNow }) {
  return (
    <section
      className="relative isolate overflow-hidden border-b border-[#38382D] bg-[#151611] px-6 py-16 text-center sm:py-20"
    >
      {/* Ambient background glow */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <div className="cta-glow absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#D6AD42]/[0.09] blur-[100px]" />

        <div className="absolute bottom-0 left-1/2 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#D6AD42]/40 to-transparent" />
      </div>

      <div className="relative mx-auto max-w-2xl">
        <span className="mb-4 block text-[9px] font-semibold uppercase tracking-[0.22em] text-[#D6AD42]">
          Private Screenings
        </span>

        <h2 className="font-display text-3xl font-semibold uppercase leading-tight text-[#F1EEE5] sm:text-4xl md:text-5xl">
          The Next Movie Night
          <br />
          Starts With You.
        </h2>

        <p className="mx-auto mt-5 max-w-lg text-xs leading-6 text-[#96958A]">
          Bring your friends. Test your movie knowledge. Make every
          round unforgettable.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={onPlayNow}
            className="min-h-11 border border-[#D6AD42] bg-[#D6AD42] px-6 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#10110E] transition-all duration-300 hover:border-[#EAC45C] hover:bg-[#EAC45C] hover:shadow-[0_0_25px_rgba(214,173,66,0.18)]"
          >
            Play With Friends →
          </button>

          <a
            href="#showcase"
            className="inline-flex min-h-11 items-center justify-center border border-[#38382D] bg-[#1B1C17] px-6 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#F1EEE5] transition-all duration-300 hover:border-[#D6AD42] hover:text-[#D6AD42]"
          >
            Explore the Game
          </a>
        </div>
      </div>
    </section>
  );
}
