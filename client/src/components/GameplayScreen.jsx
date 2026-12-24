import { useState, useEffect, useMemo, useRef } from "react";
import { socket } from "../lib/socket";

const ROUND_DURATION_SECONDS = 100;
const AUTO_REVEAL_AT_SECONDS = 30;

function splitIntoWords(title) {
  return (title || "").split(" ").map((word) => word.split(""));
}

function getLetterRevealCount(title) {
  const letterCount = (title || "").replace(/ /g, "").length;
  if (letterCount <= 1) return 0;
  if (letterCount <= 5) return 1;
  if (letterCount <= 10) return 2;
  if (letterCount <= 20) return 3;
  return 4;
}

function useRandomRevealPositions(title) {
  return useMemo(() => {
    const words = splitIntoWords(title);
    const flatPositions = [];
    words.forEach((word, wordIdx) => {
      word.forEach((_, letterIdx) => {
        flatPositions.push(`${wordIdx}-${letterIdx}`);
      });
    });

    for (let i = flatPositions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [flatPositions[i], flatPositions[j]] = [flatPositions[j], flatPositions[i]];
    }

    const count = getLetterRevealCount(title);
    return new Set(flatPositions.slice(0, count));
  }, [title]);
}

function getBoxSizeClasses(title) {
  const letterCount = (title || "").replace(/ /g, "").length;
  if (letterCount <= 12) return { box: "w-8 h-10 md:w-9 md:h-11 text-xl", gap: "gap-1.5" };
  if (letterCount <= 22) return { box: "w-6 h-8 md:w-7 md:h-9 text-base", gap: "gap-1" };
  return { box: "w-5 h-7 text-sm", gap: "gap-0.5" };
}

function TitleBoxes({ title, lettersRevealed }) {
  const words = splitIntoWords(title);
  const showLetters = lettersRevealed;
  const { box, gap } = getBoxSizeClasses(title);
  const revealedPositions = useRandomRevealPositions(title);

  return (
    <div className="flex flex-wrap justify-center gap-x-3 gap-y-2 py-2 max-w-full">
      {words.map((letters, wordIdx) => (
        <div key={wordIdx} className={`flex ${gap} flex-wrap`}>
          {letters.map((letter, i) => {
            const isRevealed = showLetters && revealedPositions.has(`${wordIdx}-${i}`);
            return (
              <div
                key={i}
                className={`${box} flex items-center justify-center border-b-2 border-outline-variant font-display text-primary uppercase shrink-0`}
              >
                {isRevealed ? letter : ""}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function SafeImage({ src, alt, className }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={`${className} flex items-center justify-center bg-surface-container-high text-on-surface-variant text-xs italic`}>
        unavailable
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

function CardCorners() {
  const cornerBase = "absolute w-3 h-3 border-primary-container/60";
  return (
    <>
      <div className={`${cornerBase} top-2 left-2 border-t border-l`} />
      <div className={`${cornerBase} top-2 right-2 border-t border-r`} />
      <div className={`${cornerBase} bottom-2 left-2 border-b border-l`} />
      <div className={`${cornerBase} bottom-2 right-2 border-b border-r`} />
    </>
  );
}


let youtubeApiPromise;

function loadYouTubeIframeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (youtubeApiPromise) return youtubeApiPromise;

  youtubeApiPromise = new Promise((resolve, reject) => {
    const existingScript = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );

    const previousCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previousCallback?.();
      if (window.YT?.Player) resolve(window.YT);
      else reject(new Error("YouTube player API unavailable"));
    };

    if (!existingScript) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = () => reject(new Error("Could not load YouTube player API"));
      document.head.appendChild(script);
    }
  });

  return youtubeApiPromise;
}

function getHintYouTubeKey(hint) {
  if (hint?.videoKey) return hint.videoKey;
  if (hint?.key) return hint.key;

  const url = hint?.videoUrl || hint?.embedUrl || hint?.url || "";
  const match =
    url.match(/youtube\.com\/embed\/([^?&/]+)/i) ||
    url.match(/youtu\.be\/([^?&/]+)/i) ||
    url.match(/youtube\.com\/watch\?v=([^?&/]+)/i);

  return match?.[1] || "";
}

function YouTubeSegmentPlayer({
  hint,
  role,
  onDuration,
  className = "",
}) {
  const containerRef = useRef(null);
  const playerRef = useRef(null);
  const [playerReady, setPlayerReady] = useState(false);
  const [playerError, setPlayerError] = useState(false);
  const onDurationRef = useRef(onDuration);
  const videoKey = getHintYouTubeKey(hint);

  useEffect(() => {
    onDurationRef.current = onDuration;
  }, [onDuration]);
  const startSeconds = hint?.videoStartSeconds;
  const endSeconds = hint?.videoEndSeconds;

  useEffect(() => {
    let cancelled = false;
    let durationPoll = null;

    if (!videoKey || !containerRef.current) {
      setPlayerError(true);
      return undefined;
    }

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled || !containerRef.current) return;

        playerRef.current = new YT.Player(containerRef.current, {
          width: "100%",
          height: "100%",
          videoId: videoKey,
          playerVars: {
            autoplay: 0,
            controls: 1,
            rel: 0,
            playsinline: 1,
            modestbranding: 1,
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              setPlayerReady(true);
              if (role === "giver") {
                let attempts = 0;
                durationPoll = window.setInterval(() => {
                  const duration = event.target.getDuration?.();
                  if (Number.isFinite(duration) && duration > 0) {
                    window.clearInterval(durationPoll);
                    durationPoll = null;
                    onDurationRef.current?.(videoKey, duration);
                  } else if (attempts++ >= 20) {
                    window.clearInterval(durationPoll);
                    durationPoll = null;
                  }
                }, 500);
              }
            },
            onError: () => setPlayerError(true),
          },
        });
      })
      .catch(() => {
        if (!cancelled) setPlayerError(true);
      });

    return () => {
      cancelled = true;
      if (durationPoll) window.clearInterval(durationPoll);
      setPlayerReady(false);
      if (playerRef.current?.destroy) {
        playerRef.current.destroy();
      }
      playerRef.current = null;
    };
  }, [videoKey, role]);

  useEffect(() => {
    if (
      !playerReady ||
      !playerRef.current ||
      !Number.isFinite(startSeconds) ||
      !Number.isFinite(endSeconds)
    ) {
      return undefined;
    }

    const player = playerRef.current;
    player.seekTo(startSeconds, true);
    player.playVideo();

    const stopAtSegmentEnd = window.setInterval(() => {
      const currentTime = player.getCurrentTime?.();
      if (Number.isFinite(currentTime) && currentTime >= endSeconds) {
        player.pauseVideo();
        window.clearInterval(stopAtSegmentEnd);
      }
    }, 250);

    return () => window.clearInterval(stopAtSegmentEnd);
  }, [playerReady, startSeconds, endSeconds]);

  if (playerError) {
    const fallbackUrl = videoKey
      ? `https://www.youtube.com/watch?v=${encodeURIComponent(videoKey)}`
      : "";
    return (
      <div className={`${className} flex flex-col items-center justify-center gap-2 bg-black/50 p-3 text-center`}>
        <span className="text-xs text-on-surface-variant">
          This video cannot be embedded here.
        </span>
        {fallbackUrl && (
          <a
            href={fallbackUrl}
            target="_blank"
            rel="noreferrer"
            onClick={(event) => event.stopPropagation()}
            className="text-xs text-primary underline"
          >
            Open video on YouTube
          </a>
        )}
      </div>
    );
  }

  return (
    <div
      className={`${className} relative overflow-hidden bg-black`}
      onClick={(event) => event.stopPropagation()}
    >
      <div ref={containerRef} className="absolute inset-0 h-full w-full" />
      {!Number.isFinite(startSeconds) && (
        <div className="absolute inset-x-0 bottom-0 bg-black/75 px-2 py-1 text-center text-[10px] text-white pointer-events-none">
          {role === "giver" ? "Preparing shared 30-second clip…" : "Waiting for the shared clip…"}
        </div>
      )}
    </div>
  );
}


function HintCard({ hint, isRevealed, isManual, clickable, onClick, onExpandHint, autoRevealCountdown, role, onVideoDuration }) {
  const isImageHint = hint.type === "image" || hint.type === "actor";
  const isAudioHint = hint.type === "audio";
  const isVideoHint = hint.type === "video" || hint.type === "sceneVideo";
  const videoUrl = hint.videoUrl || hint.embedUrl || hint.url || (hint.key ? `https://www.youtube.com/embed/${hint.key}` : "");

  return (
    <div className="hw-ticket-scene relative w-full">
      <div className="absolute inset-0 [perspective:1200px]">
        <div
          className="relative w-full h-full transition-transform duration-700"
          style={{
            transformStyle: "preserve-3d",
            transform: isRevealed ? "rotateY(180deg)" : "rotateY(0deg)",
          }}
        >
          {/* FRONT OF CARD (Unrevealed) */}
          <div
            onClick={clickable ? onClick : undefined}
            className={`hw-ticket-face absolute inset-0 border border-outline-variant p-2 md:p-3 flex flex-col items-center justify-center ${
              clickable ? "cursor-pointer hover:border-primary-container" : ""
            }`}
            style={{ backgroundColor: "#181712", backfaceVisibility: "hidden" }}
          >
            <CardCorners />
            {/* Reduced box size on mobile to prevent overflow, centered properly */}
            <div className="border border-dashed border-outline-variant/50 rounded-md w-8 h-8 md:w-10 md:h-10 flex items-center justify-center mb-1 shrink-0">
              <span className="material-symbols-outlined text-primary-container text-base md:text-xl">
                movie
              </span>
            </div>
            <span className="font-caption text-caption text-on-surface-variant italic text-center px-1 text-[9px] md:text-xs">
              {clickable
                ? "Tap to reveal"
                : isManual
                ? "Not revealed yet"
                : `Reveals in ${autoRevealCountdown}s`}
            </span>
            {/* mt-auto ensures the text always anchors to bottom, saving space above */}
            <div className="w-full border-t border-outline-variant/30 mt-auto pt-1 md:pt-2 text-center shrink-0">
              <span className="font-display text-[8px] md:text-[9px] tracking-[0.25em] text-outline uppercase">
                Hintwood
              </span>
            </div>
          </div>

          {/* BACK OF CARD (Revealed) */}
          <div
            onClick={() => isRevealed && onExpandHint(hint)}
            className="hw-ticket-face absolute inset-0 border border-primary-container p-2 md:p-3 flex flex-col cursor-pointer hover:border-primary transition-colors group"
            style={{
              backgroundColor: "#241f0f",
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
              boxShadow: "0 0 20px rgba(201,162,39,0.15)",
            }}
          >
            <CardCorners />
            <div className="flex items-center justify-center gap-1 mb-1 shrink-0">
              <span className="material-symbols-outlined text-primary text-[14px] md:text-base">
                {hint.icon || "auto_awesome"}
              </span>
              <span className="font-caption text-[8px] md:text-[10px] uppercase tracking-widest text-primary text-center">
                {hint.label}
              </span>
            </div>

            <div className="flex-grow flex items-center justify-center text-center px-1 overflow-hidden relative">
              {isImageHint ? (
                <SafeImage
                  src={hint.imageUrl}
                  alt=""
                  className="w-full h-full object-cover rounded border border-outline-variant"
                />
              ) : isVideoHint ? (
                videoUrl ? (
                  <YouTubeSegmentPlayer
                    hint={hint}
                    role={role}
                    onDuration={onVideoDuration}
                    className="w-full h-full min-h-0 rounded border border-outline-variant"
                  />
                ) : (
                  <span className="text-xs text-on-surface-variant italic">Video unavailable</span>
                )
              ) : isAudioHint ? (
                <div className="flex flex-col items-center justify-center gap-1 w-full">
                  {hint.audioUrl ? (
                    <>
                      <span className="text-[10px] md:text-sm text-on-surface-variant italic leading-tight px-1 line-clamp-2 md:line-clamp-3">
                        {role === "giver" ? hint.text : "Listen to the audio clue..."}
                      </span>
                      <audio controls src={hint.audioUrl} controlsList="nodownload" className="h-6 md:h-8 w-full rounded-full" />
                    </>
                  ) : (
                    <span className="text-[10px] md:text-sm line-clamp-2 md:line-clamp-3 text-on-surface-variant italic">
                      {hint.text}
                    </span>
                  )}
                </div>
              ) : (
                <p className="font-body-md text-[11px] md:text-sm text-on-surface line-clamp-4 md:line-clamp-5">{hint.text}</p>
              )}
            </div>

            <div className="w-full border-t border-primary-container/30 mt-1 md:mt-2 pt-1 flex justify-center shrink-0">
              <span className="text-primary-container text-[10px] md:text-xs">✦</span>
            </div>

            {/* Magnifying Glass Icon for click-to-expand context */}
            <div className="absolute bottom-1 right-1 bg-black/60 rounded-full p-0.5 md:p-1 text-white opacity-70 group-hover:opacity-100 transition-opacity">
              <span className="material-symbols-outlined text-[10px] md:text-sm block">zoom_in</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function BonusHintCard({ hint, isRevealed, clickable, hasFreePass, onClick, onExpandHint, role, onVideoDuration }) {
  return (
    <div className="hw-ticket-scene relative w-full">
      <div className="absolute inset-0 [perspective:1200px]">
        <div
          className="relative w-full h-full transition-transform duration-700"
          style={{
            transformStyle: "preserve-3d",
            transform: isRevealed ? "rotateY(180deg)" : "rotateY(0deg)",
          }}
        >
          {/* FRONT OF BONUS CARD (Unrevealed) */}
          <div
            onClick={clickable ? onClick : undefined}
            className={`hw-ticket-face absolute inset-0 border p-2 md:p-3 flex flex-col items-center justify-center ${
              clickable
                ? "cursor-pointer border-primary-container hover:border-primary"
                : "border-outline-variant"
            }`}
            style={{
              backgroundColor: hasFreePass && clickable ? "#2a2410" : "#181712",
              backfaceVisibility: "hidden",
            }}
          >
            <CardCorners />
            {/* Reduced box size on mobile to prevent overflow, centered properly */}
            <div className="border border-dashed border-primary-container/60 rounded-md w-8 h-8 md:w-10 md:h-10 flex items-center justify-center mb-1 shrink-0">
              <span className="material-symbols-outlined text-primary text-base md:text-xl translate-y-[2px]">bolt</span>
            </div>
            <span className="font-caption text-primary text-center px-1 text-[9px] md:text-xs mb-0.5 shrink-0">
              Bonus Hint
            </span>
            <span className="font-caption text-on-surface-variant italic text-center px-1 text-[8px] md:text-[10px] leading-tight shrink-0">
              {!clickable
                ? "Not available"
                : hasFreePass
                ? "Free — tap to use"
                : "−25 seconds from your time"}
            </span>
            {/* mt-auto ensures the text always anchors to bottom, saving space above */}
            <div className="w-full border-t border-outline-variant/30 mt-auto pt-1 md:pt-2 text-center shrink-0">
              <span className="font-display text-[8px] md:text-[9px] tracking-[0.25em] text-outline uppercase">
                Hintwood
              </span>
            </div>
          </div>

          {/* BACK OF BONUS CARD (Revealed) */}
          <div
            onClick={() => isRevealed && onExpandHint(hint)}
            className="hw-ticket-face absolute inset-0 border border-primary-container p-2 md:p-3 flex flex-col cursor-pointer hover:border-primary transition-colors group"
            style={{
              backgroundColor: "#241f0f",
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
              boxShadow: "0 0 20px rgba(201,162,39,0.15)",
            }}
          >
            <CardCorners />
            <div className="flex items-center justify-center gap-1 mb-1 shrink-0">
              <span className="material-symbols-outlined text-primary text-[14px] md:text-base">
                {hint?.icon || (hint?.type === "video" ? "play_circle" : "music_note")}
              </span>
              <span className="font-caption text-[8px] md:text-[10px] uppercase tracking-widest text-primary text-center">
                {hint?.label || (hint?.type === "video" ? "Special Video" : "Special Music")}
              </span>
            </div>
            <div className="flex-grow flex items-center justify-center text-center px-1 overflow-hidden relative">
              {hint?.type === "video" ? (
                <YouTubeSegmentPlayer
                  hint={hint}
                  role={role}
                  onDuration={onVideoDuration}
                  className="w-full h-full min-h-0 rounded border border-outline-variant"
                />
              ) : hint?.type === "audio" ? (
                <div className="flex flex-col items-center justify-center gap-1 w-full">
                  {hint.audioUrl ? (
                    <>
                      <span className="text-[10px] md:text-sm text-on-surface-variant italic leading-tight px-1 line-clamp-2 md:line-clamp-3">
                        {role === "giver" ? hint.text : "Listen to the audio clue..."}
                      </span>
                      <audio controls src={hint.audioUrl} controlsList="nodownload" className="h-6 md:h-8 w-full rounded-full" />
                    </>
                  ) : (
                    <span className="text-[10px] md:text-sm line-clamp-2 md:line-clamp-3 text-on-surface-variant italic">
                      {hint.text}
                    </span>
                  )}
                </div>
              ) : hint?.type === "video" || hint?.type === "sceneVideo" ? (
                (hint.videoUrl || hint.embedUrl || hint.url || hint.key) ? (
                  <iframe
                    src={hint.videoUrl || hint.embedUrl || hint.url || `https://www.youtube.com/embed/${hint.key}`}
                    title={hint.name || hint.label || "Special hint video"}
                    className="w-full h-full min-h-0 rounded border border-outline-variant"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                ) : (
                  <span className="text-xs text-on-surface-variant italic">Video unavailable</span>
                )
              ) : (
                <p className="font-body-md text-[11px] md:text-sm text-on-surface line-clamp-4 md:line-clamp-5">{hint?.text}</p>
              )}
            </div>
            <div className="w-full border-t border-primary-container/30 mt-1 md:mt-2 pt-1 flex justify-center shrink-0">
              <span className="text-primary-container text-[10px] md:text-xs">✦</span>
            </div>

            {/* Magnifying Glass Icon for click-to-expand context */}
            <div className="absolute bottom-1 right-1 bg-black/60 rounded-full p-0.5 md:p-1 text-white opacity-70 group-hover:opacity-100 transition-opacity">
              <span className="material-symbols-outlined text-[10px] md:text-sm block">zoom_in</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// NEW: Universal Lightbox for fully expanding ANY hint (text, image, or audio)
function HintLightbox({ hint, onClose, role }) {
  if (!hint) return null;
  const isImage = hint.type === "image" || hint.type === "actor";
  const isAudio = hint.type === "audio";
  const isVideo = hint.type === "video" || hint.type === "sceneVideo";
  const videoUrl = hint.videoUrl || hint.embedUrl || hint.url || (hint.key ? `https://www.youtube.com/embed/${hint.key}` : "");

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 px-5 backdrop-blur-sm"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-sm md:max-w-md rounded-lg border border-primary-container p-6 md:p-8 relative flex flex-col items-center text-center shadow-2xl"
        style={{ backgroundColor: "#1c1c16" }}
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          onClick={onClose} 
          className="absolute top-3 right-3 text-on-surface-variant hover:text-error transition-colors"
        >
          <span className="material-symbols-outlined">close</span>
        </button>

        <div className="flex items-center gap-2 mb-4 md:mb-6 text-primary">
          <span className="material-symbols-outlined text-xl">{hint.icon || "auto_awesome"}</span>
          <span className="font-caption uppercase tracking-widest text-sm md:text-base">{hint.label}</span>
        </div>

        {isImage && (
          <img 
            src={hint.imageUrl} 
            alt={hint.label} 
            className="w-full rounded-md border border-outline-variant object-contain max-h-[50vh]" 
          />
        )}

        {isVideo && videoUrl && (
          <YouTubeSegmentPlayer
            hint={hint}
            role={role}
            className="w-full aspect-video rounded-md border border-outline-variant"
          />
        )}

        {isAudio && (
          <div className="flex flex-col items-center gap-5 w-full">
            {hint.audioUrl ? (
              <>
                <p className="font-body-lg text-lg md:text-xl text-on-surface italic px-2">
                  {role === "giver" ? hint.text : "Listen to the audio clue"}
                </p>
                <audio controls src={hint.audioUrl} className="w-full" />
              </>
            ) : (
              <p className="font-body-lg text-lg md:text-xl text-on-surface">{hint.text}</p>
            )}
          </div>
        )}

        {!isImage && !isAudio && !isVideo && (
          <p className="font-body-lg text-lg md:text-xl text-on-surface leading-relaxed whitespace-pre-wrap">{hint.text}</p>
        )}
      </div>
      <p className="text-on-surface-variant text-sm mt-5 italic tracking-wide">tap anywhere to close</p>
    </div>
  );
}

function RulesModal({ onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-md border border-primary-container p-6"
        style={{ backgroundColor: "#1c1c16" }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-display text-2xl text-primary mb-4">Rules &amp; Scoring</h2>
        <ul className="space-y-3 text-sm text-on-surface font-body">
          <li>🎬 Each round has 6 hints: Industry / Origin, Genre, Actor / Actress, Scene Image, Dialogue / Plot, and a Special Hint.</li>
          <li>🖱️ Guessers can reveal the first 3 hints by tapping them, in any order.</li>
          <li>⏱️ The Scene Image and Dialogue / Plot hints reveal automatically after 30 seconds.</li>
          <li>⚡ The Special Hint is shared when requested. It can be music or a video clip and costs the requester 25 seconds from their current guessing time.</li>
          <li>🏅 Every 3rd round, the current leader can use the Special Hint for free.</li>
          <li>⏳ Each round has a maximum duration of 100 seconds. A Special Hint penalty affects only the player who requests it.</li>
          <li>🏆 Guessers can earn up to 300 points. The maximum is available in the first 15 seconds; points decrease over time to a minimum of 35.</li>
          <li>🎭 The giver's score is based on the percentage of guessers who answer correctly.</li>
          <li>🔤 A few random letters reveal after 40 seconds from the round start for everyone. The 25-second Special Hint penalty does not change this timing — longer titles reveal more letters.</li>
        </ul>
        <button
          onClick={onClose}
          className="mt-6 w-full py-2 rounded-md border border-primary-container text-primary-container hover:bg-primary-container hover:text-on-primary-container transition-colors text-sm uppercase tracking-wide"
        >
          Close
        </button>
      </div>
    </div>
  );
}

export default function GameplayScreen({
  role,
  movieTitle,
  hints,
  revealedHints,
  roundStartedAt,
  guesses,
  players,
  myAnonId,
  round,
  maxRounds,
  onSubmitGuess,
  onRevealHint,
  onRequestBonus,
  guessError,
  roomCode,
}) {
  const [secondsLeft, setSecondsLeft] = useState(ROUND_DURATION_SECONDS);
  const myPlayer = players.find((p) => p.anonId === myAnonId);
  const [guessText, setGuessText] = useState("");
  const [showRules, setShowRules] = useState(false);
  const [expandedHint, setExpandedHint] = useState(null); // Tracks the full hint object to display

  useEffect(() => {
    function computeRemaining() {
      const elapsed = Math.floor((Date.now() - (roundStartedAt || Date.now())) / 1000);
      const sharedRemaining = Math.max(ROUND_DURATION_SECONDS - elapsed, 0);

      // The server stores this as an elapsed-seconds deadline for each player.
      // A bonus hint shortens only this player's deadline.
      if (role !== "guesser" || !Number.isFinite(myPlayer?.guessDeadlineSeconds)) {
        return sharedRemaining;
      }

      return Math.min(
        sharedRemaining,
        Math.max(myPlayer.guessDeadlineSeconds - elapsed, 0)
      );
    }

    setSecondsLeft(computeRemaining());
    const tick = setInterval(() => setSecondsLeft(computeRemaining()), 1000);
    return () => clearInterval(tick);
  }, [roundStartedAt, role, myPlayer?.guessDeadlineSeconds, myAnonId]);

  function handleSubmit() {
    if (!guessText.trim()) return;
    onSubmitGuess(guessText.trim());
    setGuessText("");
  }

  const mainHints = hints.slice(0, 5);
  const bonusHint = hints[5];

  const revealedCount = revealedHints.filter(Boolean).length;
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

  const bonusRevealed = !!revealedHints[5];
  const bonusClickable = role === "guesser" && !bonusRevealed;

  const elapsedSeconds = Math.max(
    0,
    Math.floor((Date.now() - (roundStartedAt || Date.now())) / 1000)
  );
  const autoRevealCountdown = Math.max(AUTO_REVEAL_AT_SECONDS - elapsedSeconds, 0);

  function handleVideoDuration(videoKey, durationSeconds) {
    if (role !== "giver" || !roomCode) return;
    socket.emit("video:duration", {
      code: roomCode,
      anonId: myAnonId,
      videoKey,
      durationSeconds,
    });
  }

  return (
    <div className="hw-gameplay min-h-screen text-on-surface font-body">

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Inter:wght@400;500;600&family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block');
        .hw-gameplay .material-symbols-outlined {
          font-family: 'Material Symbols Outlined';
          font-weight: normal;
          font-style: normal;
          font-size: 1em;
          line-height: 1;
          letter-spacing: normal;
          text-transform: none;
          display: inline-block;
          white-space: nowrap;
          word-wrap: normal;
          direction: ltr;
          -webkit-font-feature-settings: 'liga';
          -webkit-font-smoothing: antialiased;
          font-feature-settings: 'liga';
          font-variation-settings: 'FILL' 0, 'wght' 400;
        }
        .hw-gameplay {
          --hw-bg:#10110E; --hw-surface:#151611; --hw-card:#1B1C17;
          --hw-gold:#D6AD42; --hw-muted:#96958A; --hw-line:#38382D;
          min-height:100vh; color:#F1EEE5; background-color:var(--hw-bg);
          background-image:radial-gradient(ellipse 75% 42% at 50% 0%,rgba(214,173,66,.13),transparent 72%),radial-gradient(circle at 50% 58%,rgba(214,173,66,.05),transparent 58%),repeating-linear-gradient(135deg,rgba(214,173,66,.022) 0,rgba(214,173,66,.022) 1px,transparent 1px,transparent 28px),radial-gradient(rgba(241,238,229,.035) 1px,transparent 0);
          background-size:100% 100%,100% 100%,100% 100%,24px 24px; box-shadow:inset 0 0 140px rgba(0,0,0,.72);
          font-family:Inter,sans-serif;
        }
        .hw-gameplay .font-display,.hw-gameplay .font-headline {font-family:'Cormorant Garamond',serif}
        .hw-gameplay .hw-ticket-scene {height:232px;perspective:1100px}
        .hw-gameplay .hw-ticket-face {
          width:100%;height:100%;backface-visibility:hidden;-webkit-backface-visibility:hidden;
          -webkit-mask-image:radial-gradient(circle 8px at 0% calc(100% - 36px),transparent 7.5px,black 8px),radial-gradient(circle 8px at 100% calc(100% - 36px),transparent 7.5px,black 8px);
          -webkit-mask-composite:source-in;
          mask-image:radial-gradient(circle 8px at 0% calc(100% - 36px),transparent 7.5px,black 8px),radial-gradient(circle 8px at 100% calc(100% - 36px),transparent 7.5px,black 8px);
          mask-composite:intersect;box-shadow:inset 0 0 0 1px rgba(214,173,66,.12);
          border-radius:4px;background:#1B1C17;
        }
        .hw-gameplay .hw-ticket-face:before,.hw-gameplay .hw-ticket-face:after {
          content:"";position:absolute;left:0;right:0;height:1px;border-top:1px dashed rgba(214,173,66,.5);pointer-events:none;
        }
        .hw-gameplay .hw-ticket-face:before {bottom:36px}
        .hw-gameplay .hw-ticket-face:after {display:none}
        .hw-gameplay .hw-ticket-scene [style*="rotateY(180deg)"] .hw-ticket-face {background:#241f0f}
        .hw-gameplay .hw-ticket-scene .hw-ticket-face .absolute {pointer-events:none}
        .hw-gameplay .hw-ticket-scene .hw-ticket-face button {pointer-events:auto}
        .hw-gameplay .hw-ticket-scene .hw-ticket-face .material-symbols-outlined {color:var(--hw-gold)}
        @media(max-width:1023px){.hw-gameplay .hw-ticket-scene{height:220px}}
        @media(max-width:639px){.hw-gameplay .hw-ticket-scene{height:210px}}
      `}</style>
      {showRules && <RulesModal onClose={() => setShowRules(false)} />}
      
      {/* Universal Lightbox renders if expandedHint is set */}
      {expandedHint && (
        <HintLightbox
          hint={expandedHint}
          onClose={() => setExpandedHint(null)}
          role={role}
        />
      )}

      <header
        className="w-full border-b border-outline-variant px-4 sm:px-6 h-16 flex items-center justify-between sticky top-0 z-30"
        style={{ backgroundColor: "rgba(16,17,14,0.96)", backdropFilter: "blur(12px)" }}
      >
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <img
            src="/hintwood.svg"
            alt="Hintwood"
            className="h-6 w-6 shrink-0 object-contain"
          />
          <div className="flex min-w-0 items-baseline gap-3">
            <span className="font-display text-headline-sm tracking-widest uppercase text-on-background truncate">
              HintWood
            </span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowRules(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-outline-variant rounded-full text-xs uppercase tracking-wide text-on-surface-variant hover:text-primary hover:border-primary-container transition-colors"
          >
            <span className="material-symbols-outlined text-sm">menu_book</span>
            Rules
          </button>
          <span className="font-body text-sm text-on-surface-variant">
            Round {round} of {maxRounds}
          </span>
          <div className="w-10 h-10 rounded-full border-2 border-primary-container flex items-center justify-center font-display text-primary">
            {secondsLeft}
          </div>
        </div>
      </header>

      <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-5 py-4 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4 items-stretch">
        <div className="w-full min-w-0 order-1 lg:col-span-3">
          <div className="h-full min-h-[520px] border border-outline-variant rounded-md p-3 md:p-4" style={{ backgroundColor: "#141510" }}>
            <h3 className="font-display text-lg text-primary mb-3">Leaderboard</h3>
            <div className="space-y-2">
              {sortedPlayers.map((p, i) => (
                <div key={p.socketId} className="flex justify-between text-sm">
                  <span>{i + 1}. {p.name}</span>
                  <span className="text-primary">{p.score} pts</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex min-w-0 w-full flex-col items-center order-2 lg:col-span-6">
          {role === "giver" ? (
            <div className="mb-4 text-center">
              <h1 className="font-display text-3xl text-on-surface mb-1">{movieTitle}</h1>
              <p className="text-on-surface-variant text-sm">
                The guessers will tap to reveal the first 3 cards. The last 2 auto-reveal at 0:30.
              </p>
            </div>
          ) : (
            <>
              <TitleBoxes title={movieTitle} lettersRevealed={elapsedSeconds >= 40} />
              {myPlayer?.freeBonusAvailable && !bonusRevealed && (
                <div className="mb-2 text-xs text-primary bg-primary-container/20 border border-primary-container/50 rounded-md px-3 py-1.5 text-center">
                  🏅 You're leading! Your Bonus Hint is free this round.
                </div>
              )}
            </>
          )}

          <div className="w-full border border-outline-variant rounded-md px-4 py-3 mb-1" style={{backgroundColor:"#151611"}}>
            <div className="flex items-center justify-between gap-2 border-b border-outline-variant pb-2">
              <span className="font-caption text-[9px] md:text-[10px] uppercase tracking-[.16em] text-primary">Feature Presentation · Round {String(round).padStart(2,"0")}</span>
              <span className="font-caption text-[9px] md:text-[10px] text-on-surface-variant">{revealedCount} / 6 Clues Revealed</span>
            </div>
            {role !== "giver" && <div className="pt-2"><span className="block text-center font-caption text-[9px] uppercase tracking-[.16em] text-on-surface-variant">Concealed Film Title ({(movieTitle || "").replace(/\\s/g,"").length} Letters)</span></div>}
            <div className="mt-2 h-[3px] w-full overflow-hidden bg-surface-elevated"><div className="h-full bg-primary transition-all" style={{width:`${Math.min(100,(revealedCount/6)*100)}%`}} /></div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 md:gap-3 mt-3 w-full">
            {mainHints.map((hint, i) => {
              const isManual = i < 3;
              const isRevealed = revealedHints[i];
              const clickable = role === "guesser" && isManual && !isRevealed;
              return (
                <HintCard
                  key={hint.id}
                  hint={hint}
                  isRevealed={isRevealed}
                  isManual={isManual}
                  clickable={clickable}
                  onClick={() => onRevealHint(i)}
                  onExpandHint={(h) => setExpandedHint(h)}
                  autoRevealCountdown={autoRevealCountdown}
                  role={role}
                  onVideoDuration={handleVideoDuration}
                />
              );
            })}

            <BonusHintCard
              hint={bonusHint}
              isRevealed={bonusRevealed}
              clickable={bonusClickable}
              hasFreePass={!!myPlayer?.freeBonusAvailable}
              onClick={onRequestBonus}
              onExpandHint={(h) => setExpandedHint(h)}
              role={role}
              onVideoDuration={handleVideoDuration}
            />
          </div>
        </div>

        <div className="w-full min-w-0 order-3 lg:col-span-3">
          <div className="h-full min-h-[520px] border border-outline-variant rounded-md p-3 md:p-4 flex flex-col" style={{ backgroundColor: "#141510" }}>
            <h3 className="font-display text-lg text-primary mb-3">Live Guesses</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto mb-3">
              {guesses.length === 0 && <p className="text-xs text-outline italic">No guesses yet…</p>}
              {guesses.map((g, i) =>
                g.type === "correct" ? (
                  <div key={i} className="bg-primary-container text-on-primary-container rounded-md px-3 py-2 text-sm font-medium">
                    🎉 {g.name} got it!
                  </div>
                ) : (
                  <div
                    key={i}
                    className={`border rounded-md px-3 py-2 ${
                      g.anonId === myAnonId ? "border-primary-container" : "border-outline-variant/50"
                    }`}
                  >
                    <span className="text-xs text-on-surface-variant block">{g.name}</span>
                    <span className="text-sm">{g.text}</span>
                  </div>
                )
              )}
            </div>

            {role === "guesser" && (
              <div className="flex w-full min-w-0 items-stretch gap-2 mt-auto pt-2 border-t border-outline-variant/30">
                <input
                  type="text"
                  value={guessText}
                  onChange={(e) => setGuessText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                  placeholder="Type your guess…"
                  className="block w-full min-w-0 flex-1 bg-transparent border border-outline-variant rounded-md px-3 py-2 text-sm text-on-surface placeholder:text-outline-variant focus:outline-none focus:border-primary"
                />
                <button
                  onClick={handleSubmit}
                  className="shrink-0 whitespace-nowrap px-4 py-2 bg-primary-container text-on-primary-container rounded-md text-xs uppercase tracking-wide"
                >
                  Guess
                </button>
              </div>
            )}
            {guessError && (
              <p className="text-xs text-error mt-2 text-center">{guessError}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}