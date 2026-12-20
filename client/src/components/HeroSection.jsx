
export default function HeroSection({ onPlayNow }) {
  return (
    <section
      id="top"
      className="relative isolate overflow-hidden border-b border-[#38382D] bg-[#10110E]"
    >
      {/* Atmospheric cinematic background */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        aria-hidden="true"
      >
        <img
          src="/images/image_1.png"
          alt=""
          className="h-full w-full object-cover opacity-[0.13]"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#10110E] via-[#10110E]/90 to-[#10110E]/65" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#10110E]/50 via-transparent to-[#10110E]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_65%_40%,rgba(214,173,66,0.10),transparent_55%)]" />
      </div>

      <div className="relative z-10 mx-auto grid min-h-[690px] max-w-[1600px] grid-cols-1 items-center gap-10 px-6 py-14 sm:px-10 lg:min-h-[calc(100svh-90px)] lg:grid-cols-12 lg:gap-6 lg:px-16 lg:py-10 xl:px-20">

        {/* LEFT: Hero content */}
        <div className="flex flex-col items-start lg:col-span-7">

          <span className="mb-6 inline-flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#D6AD42] sm:text-[11px]">
            <span className="h-px w-8 bg-[#D6AD42]" />
            The Ultimate Movie Guessing Game
          </span>

          {/* Main headline */}
          <h1 className="max-w-[850px] font-display text-[clamp(3rem,5.4vw,5.8rem)] font-semibold uppercase leading-[1.06] tracking-[-0.045em] text-[#F1EEE5]">
            How well do you
            <br />
            know your
            <br />
            <span className="text-[#B99A50]">cinema?</span>
          </h1>

          {/* Description */}
          <p className="mt-6 max-w-[510px] text-[13px] leading-7 text-[#A5A397] sm:text-sm">
            Six hints. One movie. Endless possibilities. Challenge
            your friends, uncover iconic films and prove how deeply
            you know the world of cinema.
          </p>

          {/* Action buttons */}
          <div className="mt-7 flex flex-wrap items-center gap-3">

            <button
              type="button"
              onClick={onPlayNow}
              className="inline-flex min-h-[46px] items-center justify-center gap-3 border border-[#D6AD42] bg-[#D6AD42] px-6 py-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#10110E] transition-all duration-300 hover:border-[#EAC45C] hover:bg-[#EAC45C] hover:shadow-[0_0_22px_rgba(214,173,66,0.15)] sm:px-7"
            >
              Start Playing

              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>

            <a
              href="#how-to-play"
              className="inline-flex min-h-[46px] items-center justify-center border border-[#38382D] bg-[#1B1C17]/80 px-6 py-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#F1EEE5] transition-all duration-300 hover:border-[#D6AD42] hover:text-[#D6AD42] sm:px-7"
            >
              How to Play
            </a>
          </div>

          {/* Supporting tagline */}
          <div className="mt-7 flex items-center gap-3 text-[9px] uppercase tracking-[0.17em] text-[#77766D] sm:text-[10px]">
            <span className="h-px w-7 bg-[#D6AD42]/60" />
            Gather your friends. Enter the room. Let the guessing begin.
          </div>
        </div>

        {/* RIGHT: Cinematic artwork collage */}
        <div
          className="relative mx-auto h-[420px] w-full max-w-[580px] lg:col-span-5 lg:h-[520px] lg:max-w-none"
          aria-label="Cinematic artwork"
        >

          {/* Main staircase artwork */}
          <div className="absolute left-[3%] top-[7%] h-[82%] w-[65%] overflow-hidden border border-[#5A4400]/70 bg-[#151611] shadow-[0_25px_70px_rgba(0,0,0,0.4)]">
            <img
              src="/images/image_2.png"
              alt="A dramatic golden staircase"
              className="h-full w-full object-cover transition-transform duration-1000 hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/10" />
          </div>

          {/* Alley artwork */}
          <div className="absolute right-[2%] top-0 h-[57%] w-[35%] overflow-hidden border border-[#38382D] bg-[#151611] shadow-2xl">
            <img
              src="/images/image_3.png"
              alt="A mysterious cinematic alley"
              className="h-full w-full object-cover transition-transform duration-1000 hover:scale-105"
            />
          </div>

          {/* Golden circle artwork */}
          <div className="absolute bottom-[-1%] right-0 z-10 h-[43%] w-[38%] overflow-hidden border-[5px] border-[#F1EEE5] bg-[#10110E] shadow-[0_20px_50px_rgba(0,0,0,0.5)] sm:border-[7px]">
            <img
              src="/images/image_4.png"
              alt="A glowing golden circle above a dark horizon"
              className="h-full w-full object-cover"
            />
          </div>

          {/* Editorial details */}
          <span className="absolute bottom-[2%] left-[2%] text-[9px] uppercase tracking-[0.2em] text-[#D6AD42]">
            H / W — 001
          </span>

          <span className="absolute bottom-[-8%] right-[2%] hidden text-[8px] uppercase tracking-[0.18em] text-[#77766D] sm:block">
            The Art of Guessing
          </span>
        </div>
      </div>
    </section>
  );
}
