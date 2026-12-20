
export default function Footer({ onPlayNow }) {
  return (
    <footer className="relative overflow-hidden border-t border-[#38382D] bg-[#10110E]">

      {/* Subtle atmospheric background */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
      >
        <div className="absolute bottom-0 left-0 h-48 w-96 rounded-full bg-[#D6AD42]/[0.025] blur-[100px]" />
      </div>

      <div className="relative mx-auto flex max-w-[1440px] flex-col gap-8 px-6 py-10 sm:px-8 lg:px-8 lg:py-12">

        {/* Main footer row */}
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">

          {/* Brand */}
          <div className="max-w-md">

            <a
              href="#top"
              className="group inline-flex items-center gap-3"
            >
              <img
                src="/images/hintwood.svg"
                alt=""
                className="h-8 w-8 object-contain transition-transform duration-300 group-hover:scale-110"
              />

              <span className="font-display text-2xl font-semibold tracking-[0.11em] text-[#F1EEE5] transition-colors duration-300 group-hover:text-[#D6AD42]">
                HINTWOOD
              </span>
            </a>

            <p className="mt-4 max-w-[390px] text-[12px] leading-7 text-[#96958A]">
              A cinematic multiplayer movie-guessing experience
              crafted for film lovers.
            </p>

          </div>

          {/* Footer navigation */}
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-7 gap-y-4"
          >
            <a
              href="#how-to-play"
              className="text-[10px] uppercase tracking-[0.13em] text-[#96958A] transition-colors duration-300 hover:text-[#D6AD42]"
            >
              How to Play
            </a>

            <a
              href="#features"
              className="text-[10px] uppercase tracking-[0.13em] text-[#96958A] transition-colors duration-300 hover:text-[#D6AD42]"
            >
              Features
            </a>

            <button
              type="button"
              onClick={onPlayNow}
              className="text-[10px] uppercase tracking-[0.13em] text-[#96958A] transition-colors duration-300 hover:text-[#D6AD42]"
            >
              Contact / Play
            </button>

            <a
              href="#top"
              className="text-[10px] uppercase tracking-[0.13em] text-[#96958A] transition-colors duration-300 hover:text-[#D6AD42]"
            >
              Back to Top
            </a>
          </nav>
        </div>

        {/* Divider and copyright */}
        <div className="flex flex-col justify-between gap-4 border-t border-[#38382D] pt-6 sm:flex-row sm:items-center">

          <p className="text-[10px] text-[#77766D]">
            © {new Date().getFullYear()} HintWood. All rights reserved.
          </p>

          <p className="text-[10px] uppercase tracking-[0.14em] text-[#77766D]">
            Made for the love of cinema.
          </p>

        </div>
      </div>
    </footer>
  );
}
