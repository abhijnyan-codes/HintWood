
import { useState } from "react";

export default function Navbar({ onPlayNow }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#38382D] bg-[#10110E]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-6">

        {/* HINTWOOD wordmark and clapperboard */}
        <a href="#top" className="inline-flex items-center gap-2.5">
          <img
            src="/images/hintwood.svg"
            alt=""
            className="h-10 w-10 object-contain"
          />

          <span className="font-display text-[34px] font-semibold tracking-[0.09em] text-[#F1EEE5]">
            HINTWOOD
          </span>
        </a>

        {/* Desktop navigation */}
        <nav
          className="hidden items-center gap-8 md:flex lg:gap-10"
          aria-label="Primary navigation"
        >
          <a
            href="#how-to-play"
            className="text-xs uppercase tracking-[0.12em] text-[#96958A] transition-colors hover:text-[#D6AD42]"
          >
            How to Play
          </a>

          <a
            href="#features"
            className="text-xs uppercase tracking-[0.12em] text-[#96958A] transition-colors hover:text-[#D6AD42]"
          >
            Features
          </a>

          <a
            href="#showcase"
            className="text-xs uppercase tracking-[0.12em] text-[#96958A] transition-colors hover:text-[#D6AD42]"
          >
            About
          </a>
        </nav>

        {/* Desktop actions */}
        <div className="hidden shrink-0 items-center gap-4 md:flex">
          <button
            type="button"
            onClick={onPlayNow}
            className="px-2 py-2 text-xs uppercase tracking-[0.12em] text-[#F1EEE5] transition-colors hover:text-[#D6AD42]"
          >
            Join a Room
          </button>

          <button
            type="button"
            onClick={onPlayNow}
            className="inline-flex min-h-11 items-center justify-center rounded-sm border border-[#D6AD42] bg-[#D6AD42] px-6 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#10110E] transition-colors hover:border-[#B99A50] hover:bg-[#B99A50]"
          >
            Play Now
          </button>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-[#38382D] bg-[#151611] text-[#D6AD42] md:hidden"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            {menuOpen ? (
              <path d="m6 6 12 12M18 6 6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile navigation */}
      {menuOpen && (
        <nav
          className="border-t border-[#38382D] bg-[#10110E] px-6 py-5 md:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col gap-5">
            <a
              href="#how-to-play"
              onClick={closeMenu}
              className="text-xs uppercase tracking-[0.14em] text-[#96958A] hover:text-[#D6AD42]"
            >
              How to Play
            </a>

            <a
              href="#features"
              onClick={closeMenu}
              className="text-xs uppercase tracking-[0.14em] text-[#96958A] hover:text-[#D6AD42]"
            >
              Features
            </a>

            <a
              href="#showcase"
              onClick={closeMenu}
              className="text-xs uppercase tracking-[0.14em] text-[#96958A] hover:text-[#D6AD42]"
            >
              About
            </a>

            <button
              type="button"
              onClick={() => {
                closeMenu();
                onPlayNow?.();
              }}
              className="mt-2 min-h-11 rounded-sm border border-[#D6AD42] bg-[#D6AD42] px-6 text-xs font-semibold uppercase tracking-[0.12em] text-[#10110E]"
            >
              Join a Room / Play Now
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
