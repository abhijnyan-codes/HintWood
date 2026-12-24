// server/src/game/socketHandlers.js

const {
  createRoom,
  getRoom,
  addPlayerToRoom,
  removePlayerBySocketId,
  makePlayer,
  resetRoomForNewGame,
} = require("./roomManager");

const autoRevealTimeouts = {};
const roundEndTimeouts = {};
const roundAdvanceTimeouts = {};

const ROUND_DURATION_SECONDS = 100;
const ROUND_DURATION_MS = ROUND_DURATION_SECONDS * 1000;
const AUTO_REVEAL_AT_MS = 30000;
const ROUND_END_DELAY_MS = 5000;
const BONUS_HINT_PENALTY_SECONDS = 25;
const STREAK_CHECKPOINT_EVERY = 3;
const BONUS_HINT_INDEX = 5;
const GUESSER_MAX_POINTS = 300;
const GUESSER_MIN_POINTS = 35;
const FULL_POINTS_WINDOW_SECONDS = 15;
const GIVER_MAX_POINTS = 100;
const VIDEO_SEGMENT_SECONDS = 30;

function getElapsedSeconds(room) {
  return Math.max(0, (Date.now() - room.roundStartedAt) / 1000);
}

function getGuesserPoints(elapsedSeconds) {
  if (elapsedSeconds <= FULL_POINTS_WINDOW_SECONDS) {
    return GUESSER_MAX_POINTS;
  }

  const progress =
    (elapsedSeconds - FULL_POINTS_WINDOW_SECONDS) /
    (ROUND_DURATION_SECONDS - FULL_POINTS_WINDOW_SECONDS);

  const points =
    GUESSER_MAX_POINTS -
    progress * (GUESSER_MAX_POINTS - GUESSER_MIN_POINTS);

  return Math.max(GUESSER_MIN_POINTS, Math.floor(points));
}

function getGiverPoints(correctGuessPercentage) {
  return Math.max(
    0,
    Math.round(GIVER_MAX_POINTS - 2 * correctGuessPercentage)
  );
}

// Hide the answer and other players' correct guesses during the round.
function getRoomStateForPlayer(room, player) {
  const isGiver =
    room.players[room.giverIndex]?.anonId === player.anonId;

  const hasGuessedCorrectly = Boolean(
    player.guessedCorrectlyThisRound
  );

  const maySeeAnswer =
    room.phase !== "guessing" ||
    isGiver ||
    hasGuessedCorrectly;

  return {
    ...room,
    movieTitle: maySeeAnswer ? room.movieTitle : "******",
    players: room.players.map((roomPlayer) => ({
      ...roomPlayer,
    })),
    guesses: room.guesses.map((guess) => ({
      ...guess,
      ...(room.phase === "guessing" &&
      guess.type === "correct" &&
      !isGiver &&
      guess.anonId !== player.anonId
        ? { text: "******" }
        : {}),
    })),
  };
}

function broadcastRoomState(io, code) {
  const room = getRoom(code);
  if (!room) return;

  room.players.forEach((player) => {
    const state = getRoomStateForPlayer(room, player);

    if (player.socketId) {
      io.to(player.socketId).emit("room:state", state);
    }
  });
}

function clearAllRoomTimers(code) {
  if (autoRevealTimeouts[code]) {
    clearTimeout(autoRevealTimeouts[code]);
    delete autoRevealTimeouts[code];
  }

  if (roundEndTimeouts[code]) {
    clearTimeout(roundEndTimeouts[code]);
    delete roundEndTimeouts[code];
  }
}

function clearRoundAdvanceTimer(code) {
  if (roundAdvanceTimeouts[code]) {
    clearTimeout(roundAdvanceTimeouts[code]);
    delete roundAdvanceTimeouts[code];
  }
}

function advanceToNextRound(io, code) {
  const room = getRoom(code);
  if (!room) return;

  if (room.round >= room.maxRounds) {
    room.phase = "gameover";
    broadcastRoomState(io, code);
    return;
  }

  room.round += 1;
  room.giverIndex = (room.giverIndex + 1) % room.players.length;

  room.movieTitle = null;
  room.moviePoster = null;
  room.industry = null;
  room.hints = [];
  room.revealedHints = [];
  room.roundStartedAt = null;
  room.guesses = [];
  room.lastRoundResult = null;
  room.phase = "picking";

  room.players.forEach((player) => {
    player.guessDeadlineSeconds = ROUND_DURATION_SECONDS;
    player.guessedCorrectlyThisRound = false;
    player.freeBonusAvailable = false;
    player.lastGuessPoints = 0;
  });

  broadcastRoomState(io, code);
}

function endRound(io, code) {
  const room = getRoom(code);

  if (!room || room.phase !== "guessing") return;

  clearAllRoomTimers(code);

  const eligibleGuessers = room.players.filter(
    (player) =>
      player.anonId !== room.players[room.giverIndex]?.anonId
  );

  const correctGuessers = eligibleGuessers.filter(
    (player) => player.guessedCorrectlyThisRound
  );

  const correctGuessPercentage = eligibleGuessers.length
    ? (correctGuessers.length / eligibleGuessers.length) * 100
    : 0;

  const giverPoints = getGiverPoints(correctGuessPercentage);
  const giver = room.players[room.giverIndex];

  if (giver) {
    giver.score += giverPoints;
  }

  room.players.forEach((player) => {
    player.freeBonusAvailable = false;
  });

  room.lastRoundResult = {
    movieTitle: room.movieTitle,
    moviePoster: room.moviePoster,
    winnerName: correctGuessers[0]?.name || null,
    correctGuessers: correctGuessers.map((player) => ({
      anonId: player.anonId,
      name: player.name,
      points: player.lastGuessPoints || 0,
    })),
    correctGuessPercentage:
      Math.round(correctGuessPercentage * 100) / 100,
    giverName: giver?.name || null,
    giverPoints,
  };

  room.phase = "roundend";

  broadcastRoomState(io, code);

  clearRoundAdvanceTimer(code);

  roundAdvanceTimeouts[code] = setTimeout(() => {
    advanceToNextRound(io, code);
  }, ROUND_END_DELAY_MS);
}

function getYouTubeKey(hint) {
  if (!hint) return "";

  if (hint.videoKey) return hint.videoKey;
  if (hint.key) return hint.key;

  const url = hint.videoUrl || hint.embedUrl || hint.url || "";

  const embedMatch = url.match(/youtube\.com\/embed\/([^?&/]+)/i);
  if (embedMatch) return embedMatch[1];

  const shortMatch = url.match(/youtu\.be\/([^?&/]+)/i);
  if (shortMatch) return shortMatch[1];

  return "";
}

function registerSocketHandlers(io, socket) {
  socket.on("room:create", ({ name, anonId, settings }) => {
    const hostPlayer = makePlayer({
      anonId,
      name,
      socketId: socket.id,
    });

    const room = createRoom(hostPlayer, settings);

    socket.join(room.code);
    socket.emit("room:created", { code: room.code });

    broadcastRoomState(io, room.code);
  });

  socket.on("room:join", ({ code, name, anonId }) => {
    const result = addPlayerToRoom(code, {
      anonId,
      name,
      socketId: socket.id,
    });

    if (!result) {
      socket.emit("room:error", {
        message: "Room not found",
      });
      return;
    }

    if (result === "full") {
      socket.emit("room:error", {
        message: "This room is full",
      });
      return;
    }

    socket.join(code);
    broadcastRoomState(io, code);
  });

  socket.on("game:start", ({ code, anonId }) => {
    const room = getRoom(code);
    if (!room) return;

    const isHost = room.players[0]?.anonId === anonId;
    if (!isHost) return;

    room.phase = "picking";
    broadcastRoomState(io, code);
  });

  socket.on("game:playAgain", ({ code, anonId }) => {
    const room = getRoom(code);
    if (!room) return;

    const isHost = room.players[0]?.anonId === anonId;
    if (!isHost) return;

    clearAllRoomTimers(code);
    clearRoundAdvanceTimer(code);

    resetRoomForNewGame(code);
    broadcastRoomState(io, code);
  });

  // The giver submits the selected movie and all six prepared hints.
  socket.on("game:startRound", ({ code, anonId, film, hints }) => {
    const room = getRoom(code);
    if (!room || room.phase !== "picking") return;

    const giver = room.players[room.giverIndex];
    if (giver?.anonId !== anonId || giver.socketId !== socket.id) {
      return;
    }

    if (
      !film ||
      typeof film.title !== "string" ||
      !Array.isArray(hints) ||
      hints.length !== 6
    ) {
      socket.emit("room:error", {
        message: "The movie or one of the six clues is missing.",
      });
      return;
    }

    room.movieTitle = film.title;
    room.moviePoster = film.posterPath || null;

    // Keep the selected media metadata with the round.
    // The video segment is filled in after the giver's player reads duration.
    room.hints = hints.map((hint) => ({
      ...hint,
      videoStartSeconds: null,
      videoEndSeconds: null,
      videoDurationSeconds: null,
    }));

    room.revealedHints = hints.map(() => false);
    room.roundStartedAt = Date.now();
    room.guesses = [];
    room.phase = "guessing";

    room.players.forEach((player) => {
      player.guessDeadlineSeconds = ROUND_DURATION_SECONDS;
      player.guessedCorrectlyThisRound = false;
      player.lastGuessPoints = 0;
    });

    if (room.round % STREAK_CHECKPOINT_EVERY === 0) {
      const leader = [...room.players].sort(
        (a, b) => b.score - a.score
      )[0];

      if (leader) {
        leader.freeBonusAvailable = true;
      }
    }

    broadcastRoomState(io, code);
    clearAllRoomTimers(code);

    autoRevealTimeouts[code] = setTimeout(() => {
      const currentRoom = getRoom(code);

      if (!currentRoom || currentRoom.phase !== "guessing") {
        return;
      }

      // Index 3 = scene image. Index 4 = dialogue / plot.
      if (currentRoom.revealedHints.length > 3) {
        currentRoom.revealedHints[3] = true;
      }

      if (currentRoom.revealedHints.length > 4) {
        currentRoom.revealedHints[4] = true;
      }

      broadcastRoomState(io, code);
    }, AUTO_REVEAL_AT_MS);

    roundEndTimeouts[code] = setTimeout(() => {
      endRound(io, code);
    }, ROUND_DURATION_MS);
  });

  // The giver's browser reads the selected YouTube video's duration.
  // The server chooses one random 30-second segment and broadcasts it
  // through room state so every player uses the same segment.
  socket.on(
    "video:duration",
    ({ code, anonId, videoKey, durationSeconds }) => {
      const room = getRoom(code);

      if (!room || room.phase !== "guessing") return;

      const giver = room.players[room.giverIndex];

      if (
        giver?.anonId !== anonId ||
        giver.socketId !== socket.id
      ) {
        return;
      }

      const bonusHint = room.hints[BONUS_HINT_INDEX];
      if (!bonusHint || bonusHint.type !== "video") return;

      const selectedVideoKey = getYouTubeKey(bonusHint);

      if (!selectedVideoKey || selectedVideoKey !== videoKey) {
        return;
      }

      // Do not allow repeated duration reports to change the segment.
      if (Number.isFinite(bonusHint.videoStartSeconds)) {
        return;
      }

      const duration = Number(durationSeconds);

      if (!Number.isFinite(duration) || duration < 1) {
        return;
      }

      const usableDuration = Math.max(
        0,
        duration - VIDEO_SEGMENT_SECONDS
      );

      const startSeconds =
        usableDuration > 0
          ? Math.floor(Math.random() * (usableDuration + 1))
          : 0;

      bonusHint.videoDurationSeconds = duration;
      bonusHint.videoStartSeconds = startSeconds;
      bonusHint.videoEndSeconds = Math.min(
        startSeconds + VIDEO_SEGMENT_SECONDS,
        duration
      );

      broadcastRoomState(io, code);
    }
  );

  // Hints 0, 1 and 2 are manually revealed by any eligible guesser.
  socket.on("hint:reveal", ({ code, anonId, hintIndex }) => {
    const room = getRoom(code);
    if (!room || room.phase !== "guessing") return;

    const player = room.players.find(
      (roomPlayer) => roomPlayer.anonId === anonId
    );

    if (!player || player.socketId !== socket.id) return;

    if (
      !Number.isInteger(hintIndex) ||
      hintIndex < 0 ||
      hintIndex > 2
    ) {
      return;
    }

    const elapsedSeconds = getElapsedSeconds(room);

    if (
      elapsedSeconds >= ROUND_DURATION_SECONDS ||
      elapsedSeconds >= player.guessDeadlineSeconds
    ) {
      return;
    }

    if (room.revealedHints[hintIndex]) return;

    room.revealedHints[hintIndex] = true;
    broadcastRoomState(io, code);
  });

  // The sixth hint is shared, but the time penalty applies only
  // to the player who requests it.
  socket.on("bonus:request", ({ code, anonId }) => {
    const room = getRoom(code);
    if (!room || room.phase !== "guessing") return;

    const player = room.players.find(
      (roomPlayer) => roomPlayer.anonId === anonId
    );

    if (
      !player ||
      player.socketId !== socket.id ||
      player.guessedCorrectlyThisRound
    ) {
      return;
    }

    const elapsedSeconds = getElapsedSeconds(room);

    if (
      elapsedSeconds >= ROUND_DURATION_SECONDS ||
      elapsedSeconds >= player.guessDeadlineSeconds
    ) {
      return;
    }

    const giver = room.players[room.giverIndex];
    if (giver?.anonId === anonId) return;

    if (room.revealedHints[BONUS_HINT_INDEX]) return;

    room.revealedHints[BONUS_HINT_INDEX] = true;

    if (player.freeBonusAvailable) {
      player.freeBonusAvailable = false;
    } else {
      const remainingSeconds = Math.max(
        0,
        player.guessDeadlineSeconds - elapsedSeconds
      );

      player.guessDeadlineSeconds =
        elapsedSeconds +
        Math.max(
          0,
          remainingSeconds - BONUS_HINT_PENALTY_SECONDS
        );
    }

    broadcastRoomState(io, code);
  });

  socket.on("guess:submit", ({ code, anonId, text }) => {
    const room = getRoom(code);

    if (!room || room.phase !== "guessing") return;
    if (typeof text !== "string" || !text.trim()) return;

    const player = room.players.find(
      (roomPlayer) => roomPlayer.anonId === anonId
    );

    if (!player || player.socketId !== socket.id) return;

    const giver = room.players[room.giverIndex];
    if (giver?.anonId === anonId) return;

    if (player.guessedCorrectlyThisRound) {
      socket.emit("guess:error", {
        message: "You have already guessed correctly this round.",
      });
      return;
    }

    const elapsedSeconds = getElapsedSeconds(room);

    if (
      elapsedSeconds >= ROUND_DURATION_SECONDS ||
      elapsedSeconds >= player.guessDeadlineSeconds
    ) {
      socket.emit("guess:error", {
        message: "Your guessing time has expired.",
      });
      return;
    }

    const normalizedGuess = text.trim().toLocaleLowerCase();
    const normalizedAnswer = (room.movieTitle || "")
      .trim()
      .toLocaleLowerCase();

    const isCorrect = normalizedGuess === normalizedAnswer;

    if (isCorrect) {
      const pointsEarned = getGuesserPoints(elapsedSeconds);

      player.guessedCorrectlyThisRound = true;
      player.lastGuessPoints = pointsEarned;
      player.score += pointsEarned;

      room.guesses.push({
        type: "correct",
        anonId,
        name: player.name,
        text: room.movieTitle,
        points: pointsEarned,
        guessedAtSeconds: Math.floor(elapsedSeconds),
      });
    } else {
      room.guesses.push({
        type: "wrong",
        anonId,
        name: player.name,
        text: text.trim(),
        guessedAtSeconds: Math.floor(elapsedSeconds),
      });
    }

    // End immediately once every eligible guesser has guessed correctly.
    // The giver is excluded; wrong guesses do not count as completion.
    const eligibleGuessers = room.players.filter(
      (roomPlayer) =>
        roomPlayer.anonId !== room.players[room.giverIndex]?.anonId
    );

    const everyoneGuessedCorrectly =
      eligibleGuessers.length > 0 &&
      eligibleGuessers.every(
        (roomPlayer) => roomPlayer.guessedCorrectlyThisRound
      );

    if (everyoneGuessedCorrectly) {
      endRound(io, code);
      return;
    }

    broadcastRoomState(io, code);
  });

  socket.on("disconnect", () => {
    removePlayerBySocketId(socket.id);
    console.log(`Socket disconnected: ${socket.id}`);
  });
}

module.exports = registerSocketHandlers;