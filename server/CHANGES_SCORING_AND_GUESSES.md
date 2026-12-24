# HintWood server updates

## Round and guesser scoring
- A round lasts 100 seconds.
- A correct guess in the first 15 seconds earns 300 points.
- After 15 seconds, points decrease linearly to a floor of 35 immediately before the player's deadline.
- Formula for a valid correct guess after 15 seconds: `floor(300 - ((elapsedSeconds - 15) / 85) * 265)`, with a minimum of 35.
- A correct guess at or after the player's deadline earns 0 because the server rejects guesses after that deadline.
- Wrong guesses do not end a player's turn. Players may submit multiple guesses until they guess correctly or their own deadline expires.
- A player receives guesser points only for their first correct guess in that round.
- The giver cannot submit guesses for their own film/song.
- The round remains open for other players after one or more correct guesses; it ends at 100 seconds.

## Giver scoring
- Eligible guessers are all players other than the giver.
- Correct-guesser percentage is `correctGuessers / eligibleGuessers * 100`.
- Giver points are `max(0, round(100 - 2 * correctGuessPercentage))`.
- The giver earns 100 points if nobody guesses correctly and 0 points at 50% correct or above.
- Giver points are awarded once when the round ends.

## Special card
- The special card penalty is 25 seconds.
- It shortens only the requesting player's own deadline, at the moment the card is revealed.
- The shared 100-second round timer is unchanged.
- The special card remains a once-per-round shared reveal. The player who reveals it takes the penalty unless they have the free bonus.

## Live answer privacy
- Room state is emitted individually to each player's socket rather than broadcast with the unfiltered room object.
- During the guessing phase, the giver sees the answer.
- A player who guessed correctly sees the answer and their own correct guess.
- Other players see `******` for the answer and for another player's correct-guess text.
- After the round ends, the actual answer and results are revealed to everyone.

## Song search and hint API
- Added `GET /api/movies/songs/search?q=<search term>` using the iTunes Search API.
- The manual search returns track ID, title, artist, album, preview URL, artwork URL, track URL, duration, and release date when available.
- Generated soundtrack hints continue to include only tracks with playable preview URLs.
- TMDB search and hint routes now handle missing API configuration and upstream failures more clearly.
- Plot-title masking now escapes regex characters in movie titles before replacing the title in the overview.
- All TMDB genres continue to be returned in `genreCandidates` and the combined `genre` field.

## Manual song search example
`GET http://localhost:4000/api/movies/songs/search?q=interstellar`

Successful response shape:
```json
{
  "results": [
    {
      "id": 123,
      "title": "Example Track",
      "artist": "Example Artist",
      "album": "Example Album",
      "previewUrl": "https://...",
      "artworkUrl": "https://...",
      "trackUrl": "https://...",
      "durationMs": 210000,
      "releaseDate": "2020-01-01T00:00:00Z"
    }
  ],
  "resultCount": 1
}
```
