
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";

import GameplayPreview from "./components/homepage/GameplayPreview";
import HowItWorks from "./components/homepage/HowItWorks";
import Features from "./components/homepage/Features";
import MovieShowcase from "./components/homepage/MovieShowcase";
import FinalCTA from "./components/homepage/FinalCTA";
import Footer from "./components/homepage/Footer";

export default function HomePage({ onPlayNow }) {
  return (
    <main
      id="top"
      className="homepage relative isolate min-h-screen overflow-hidden bg-[#10110E] text-[#F1EEE5]"
    >
      {/* GLOBAL ANIMATED BACKGROUND */}
      <div
        className="homepage-background pointer-events-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        {/* Moving gold light */}
        <div className="ambient-light ambient-light-one" />
        <div className="ambient-light ambient-light-two" />

        {/* Floating particles */}
        <div className="particle-field" />

        {/* Cinematic grain / dotted texture */}
        <div className="cinema-texture" />
      </div>

      {/* HOMEPAGE CONTENT */}
      <div className="relative z-10 mx-auto w-full max-w-[1600px] border-x border-[#38382D]/40">
        <Navbar onPlayNow={onPlayNow} />

        <HeroSection onPlayNow={onPlayNow} />

        <GameplayPreview />

        <HowItWorks />

        <Features />

        <MovieShowcase onPlayNow={onPlayNow} />

        <FinalCTA onPlayNow={onPlayNow} />

        <Footer onPlayNow={onPlayNow} />
      </div>

      {/* GLOBAL ANIMATION STYLES */}
      <style>{`
        .homepage-background {
          background: #10110E;
        }

        .ambient-light {
          position: absolute;
          width: 480px;
          height: 480px;
          border-radius: 50%;
          filter: blur(110px);
          opacity: 0.12;
          will-change: transform;
        }

        .ambient-light-one {
          top: 5%;
          left: -180px;
          background: #D6AD42;
          animation: ambientMoveOne 24s ease-in-out infinite alternate;
        }

        .ambient-light-two {
          top: 48%;
          right: -220px;
          background: #A27A2D;
          animation: ambientMoveTwo 30s ease-in-out infinite alternate;
        }

        .particle-field {
          position: absolute;
          inset: 0;
          opacity: 0.28;
          background-image:
            radial-gradient(circle, rgba(214,173,66,.7) 1px, transparent 1.5px),
            radial-gradient(circle, rgba(241,238,229,.45) 1px, transparent 1.5px),
            radial-gradient(circle, rgba(214,173,66,.35) 1px, transparent 1.5px);
          background-size: 170px 170px, 230px 230px, 310px 310px;
          background-position: 0 0, 80px 100px, 150px 50px;
          animation: particleDrift 65s linear infinite;
        }

        .cinema-texture {
          position: absolute;
          inset: 0;
          opacity: 0.035;
          background-image: radial-gradient(
            rgba(241,238,229,.8) 0.7px,
            transparent 0.7px
          );
          background-size: 5px 5px;
        }

        .cta-glow {
          animation: ctaPulse 8s ease-in-out infinite;
        }

        @keyframes ambientMoveOne {
          0% {
            transform: translate3d(0, 0, 0) scale(0.9);
          }
          100% {
            transform: translate3d(180px, 220px, 0) scale(1.2);
          }
        }

        @keyframes ambientMoveTwo {
          0% {
            transform: translate3d(0, 0, 0) scale(1);
          }
          100% {
            transform: translate3d(-180px, -180px, 0) scale(1.25);
          }
        }

        @keyframes particleDrift {
          from {
            background-position: 0 0, 80px 100px, 150px 50px;
          }
          to {
            background-position: 0 -500px, 80px -400px, 150px -650px;
          }
        }

        @keyframes ctaPulse {
          0%, 100% {
            opacity: 0.55;
            transform: translate(-50%, -50%) scale(0.9);
          }
          50% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1.2);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .ambient-light,
          .particle-field,
          .cta-glow {
            animation: none !important;
          }
        }
      `}</style>
    </main>
  );
}
