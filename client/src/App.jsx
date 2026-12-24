
import { useEffect, useState } from "react";

import { socket } from "./lib/socket";
import { getAnonId } from "./lib/anonId";

import HomePage from "./HomePage";

import CreateRoomScreen from "./components/room/CreateRoomScreen";
import JoinRoomScreen from "./components/room/JoinRoomScreen";
import RoomLobbyScreen from "./components/room/RoomLobbyScreen";

import MovieSearchScreen from "./components/MovieSearchScreen";
import CluePreparationScreen from "./components/CluePreparationScreen";
import WaitingScreen from "./components/WaitingScreen";

import GameplayScreen from "./components/GameplayScreen";
import RoundEndScreen from "./components/RoundEndScreen";
import GameOverScreen from "./components/GameOverScreen";

const SELECTED_GAME = "dumb-charades";

// Read invitation code from the URL
function getInitialInviteCode() {
  const pathMatch = window.location.pathname.match(
    /^\/join\/([^/]+)\/?$/i
  );

  const params = new URLSearchParams(window.location.search);

  return (
    pathMatch?.[1] ||
    params.get("code") ||
    ""
  )
    .replace(/-/g, "")
    .toUpperCase();
}

function App() {
  const [room, setRoom] = useState(null);
  const [myAnonId] = useState(() => getAnonId());

  const [guessError, setGuessError] = useState(null);
  const [connectionError, setConnectionError] = useState("");

  // Navigation
  const [inviteCode] = useState(() => getInitialInviteCode());

  const [screen, setScreen] = useState(() =>
    inviteCode ? "room-entry" : "home"
  );

  const [roomEntryMode, setRoomEntryMode] = useState(() =>
    inviteCode ? "join" : "create"
  );

  // Selected film
  const [selectedFilm, setSelectedFilm] = useState(null);

  // Dynamic round information from the room
  const currentRound = room?.round ?? 1;
  const totalRounds = room?.maxRounds ?? 6;

  // ------------------------------------
  // SOCKET LISTENERS
  // ------------------------------------

  useEffect(() => {
    function onConnect() {
      console.log("Socket connected:", socket.id);
      setConnectionError("");
    }

    function onDisconnect(reason) {
      console.log("Socket disconnected:", reason);
      setConnectionError("Connection lost. Reconnecting...");
    }

    function onConnectError(error) {
      console.error("Socket connection error:", error);
      setConnectionError("Unable to connect to the game server.");
    }

    function onRoomState(newRoom) {
      console.log("Room state received:", newRoom);

      if (!newRoom) {
        console.error("Received empty room state");
        return;
      }

      setRoom(newRoom);

      // Clear invitation URL after successfully joining
      const isInviteUrl =
        /^\/join\/[^/]+\/?$/i.test(window.location.pathname) ||
        new URLSearchParams(window.location.search).has("code");

      if (isInviteUrl) {
        window.history.replaceState({}, "", "/");
      }

      setScreen((currentScreen) =>
        currentScreen === "clue-preparation" &&
        newRoom.phase === "picking"
          ? "clue-preparation"
          : "lobby"
      );

      setConnectionError("");
    }

    function onRoomError(error = {}) {
      console.error("Room error:", error);

      alert(
        error.message ||
          "Unable to create or join room. Please try again."
      );
    }

    function onGuessError(error = {}) {
      setGuessError(
        error.message || "Unable to submit guess."
      );

      setTimeout(() => {
        setGuessError(null);
      }, 4000);
    }

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onConnectError);

    socket.on("room:state", onRoomState);
    socket.on("room:error", onRoomError);
    socket.on("guess:error", onGuessError);

    if (socket.connected) {
      onConnect();
    }

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onConnectError);

      socket.off("room:state", onRoomState);
      socket.off("room:error", onRoomError);
      socket.off("guess:error", onGuessError);
    };
  }, []);

  // ------------------------------------
  // NAVIGATION
  // ------------------------------------

  function handlePlayNow() {
    setRoomEntryMode("create");
    setScreen("room-entry");
  }

  function handleBackToHome() {
    setRoom(null);
    setGuessError(null);
    setSelectedFilm(null);
    setRoomEntryMode("create");
    setScreen("home");

    // Remove invitation URL when leaving the join screen
    if (window.location.pathname !== "/") {
      window.history.replaceState({}, "", "/");
    }
  }

  function handleContinueToHints(film) {
    if (!film?.id) {
      console.error("Invalid film selected:", film);
      return;
    }

    setSelectedFilm(film);
    setScreen("clue-preparation");
  }

  function handleBackToMovieSearch() {
    setScreen("lobby");
  }

  // ------------------------------------
  // CREATE ROOM
  // ------------------------------------

  function handleCreateRoom(name, settings) {
    if (!socket.connected) {
      alert("Not connected to the server. Please try again.");
      return;
    }

    if (!name?.trim()) {
      alert("Please enter your nickname.");
      return;
    }

    socket.emit("room:create", {
      name: name.trim(),
      anonId: myAnonId,
      settings: {
        ...settings,
        gameId: SELECTED_GAME,
      },
    });

    console.log("Room creation requested");
  }

  // ------------------------------------
  // JOIN ROOM
  // ------------------------------------

  function handleJoinRoom(name, code) {
    if (!socket.connected) {
      alert("Not connected to the server. Please try again.");
      return;
    }

    if (!name?.trim() || !code?.trim()) {
      alert("Please enter your nickname and room code.");
      return;
    }

    socket.emit("room:join", {
      code: code.trim().toUpperCase(),
      name: name.trim(),
      anonId: myAnonId,
    });
  }

  // ------------------------------------
  // START GAME
  // ------------------------------------

  function handleStartGame() {
    if (!room) return;

    socket.emit("game:start", {
      code: room.code,
      anonId: myAnonId,
    });
  }

  // ------------------------------------
  // PLAY AGAIN
  // ------------------------------------

  function handlePlayAgain() {
    if (!room) return;

    socket.emit("game:playAgain", {
      code: room.code,
      anonId: myAnonId,
    });
  }

  // ------------------------------------
  // LEAVE ROOM
  // ------------------------------------

  function handleLeaveRoom() {
    setRoom(null);
    setGuessError(null);
    setSelectedFilm(null);
    setRoomEntryMode("create");
    setScreen("home");
  }

  // ------------------------------------
  // START ROUND
  // ------------------------------------

  function handleStartRound(payload) {
    if (!room || !payload) return;

    socket.emit("game:startRound", {
      code: room.code,
      anonId: myAnonId,
      film: payload.film,
      hints: payload.hints,
    });
  }

  // ------------------------------------
  // SUBMIT GUESS
  // ------------------------------------

  function handleSubmitGuess(text) {
    if (!room) return;

    socket.emit("guess:submit", {
      code: room.code,
      anonId: myAnonId,
      text,
    });
  }

  // ------------------------------------
  // REVEAL HINT
  // ------------------------------------

  function handleRevealHint(hintIndex) {
    if (!room) return;

    socket.emit("hint:reveal", {
      code: room.code,
      anonId: myAnonId,
      hintIndex,
    });
  }

  // ------------------------------------
  // REQUEST BONUS
  // ------------------------------------

  function handleRequestBonus() {
    if (!room) return;

    socket.emit("bonus:request", {
      code: room.code,
      anonId: myAnonId,
    });
  }

  // ====================================
  // HOME PAGE
  // ====================================

  if (screen === "home") {
    return (
      <>
        {connectionError && (
          <div className="fixed top-3 left-1/2 z-50 -translate-x-1/2 rounded bg-red-900 px-4 py-2 text-sm text-white">
            {connectionError}
          </div>
        )}

        <HomePage onPlayNow={handlePlayNow} />
      </>
    );
  }

  // ====================================
  // CREATE ROOM
  // ====================================

  if (
    screen === "room-entry" &&
    roomEntryMode === "create"
  ) {
    return (
      <CreateRoomScreen
        selectedGame={SELECTED_GAME}
        onCreateRoom={handleCreateRoom}
        onModeChange={setRoomEntryMode}
        onBack={handleBackToHome}
      />
    );
  }

  // ====================================
  // JOIN ROOM
  // ====================================

  if (
    screen === "room-entry" &&
    roomEntryMode === "join"
  ) {
    return (
      <JoinRoomScreen
        selectedGame={SELECTED_GAME}
        onJoinRoom={handleJoinRoom}
        onModeChange={setRoomEntryMode}
        onBack={handleBackToHome}
        initialRoomCode={inviteCode}
      />
    );
  }

  // ====================================
  // ROOM LOBBY AND GAME
  // ====================================

  if (
    (screen === "lobby" || screen === "clue-preparation") &&
    room
  ) {
    const isHost =
      room.players?.[0]?.anonId === myAnonId;

    // --------------------------------
    // ROOM LOBBY
    // --------------------------------

    if (room.phase === "lobby") {
      return (
        <RoomLobbyScreen
          room={room}
          myAnonId={myAnonId}
          isHost={isHost}
          onStartGame={handleStartGame}
          onLeaveRoom={handleLeaveRoom}
        />
      );
    }

    // --------------------------------
    // MOVIE SELECTION
    // --------------------------------

    if (room.phase === "picking") {
      const giver = room.players?.[room.giverIndex];
      const isGiver = giver?.anonId === myAnonId;

      // Player selecting the film and preparing clues
      if (isGiver) {
        if (screen === "clue-preparation") {
          return (
            <CluePreparationScreen
              selectedFilm={selectedFilm}
              onBack={handleBackToMovieSearch}
              onStartRound={handleStartRound}
              roundNumber={currentRound}
              totalRounds={totalRounds}
            />
          );
        }

        return (
          <MovieSearchScreen
            onContinueToHints={handleContinueToHints}
          />
        );
      }

      // All other players wait here
      return (
        <WaitingScreen
          room={room}
          giver={giver}
          myAnonId={myAnonId}
          roundNumber={currentRound}
          totalRounds={totalRounds}
        />
      );
    }

    // --------------------------------
    // GAMEPLAY
    // --------------------------------

    if (room.phase === "guessing") {
      const giver = room.players?.[room.giverIndex];
      const isGiver = giver?.anonId === myAnonId;

      return (
        <GameplayScreen
          role={isGiver ? "giver" : "guesser"}
          movieTitle={room.movieTitle}
          hints={room.hints}
          revealedHints={room.revealedHints}
          roundStartedAt={room.roundStartedAt}
          guesses={room.guesses}
          players={room.players}
          myAnonId={myAnonId}
          round={currentRound}
          maxRounds={totalRounds}
          onSubmitGuess={handleSubmitGuess}
          onRevealHint={handleRevealHint}
          onRequestBonus={handleRequestBonus}
          guessError={guessError}
          roomCode={room.code}
        />
      );
    }

    // --------------------------------
    // ROUND END
    // --------------------------------

    if (room.phase === "roundend") {
      return (
        <RoundEndScreen
          result={room.lastRoundResult}
          players={room.players}
        />
      );
    }

    // --------------------------------
    // GAME OVER
    // --------------------------------

    if (room.phase === "gameover") {
      return (
        <GameOverScreen
          players={room.players}
          isHost={isHost}
          onPlayAgain={handlePlayAgain}
        />
      );
    }

    // --------------------------------
    // UNKNOWN PHASE
    // --------------------------------

    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-on-surface">
        <p>Game phase "{room.phase}" — not built yet.</p>
      </div>
    );
  }

  return null;
}

export default App;
