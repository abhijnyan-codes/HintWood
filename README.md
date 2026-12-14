# 🎬 HintWood

**A real-time multiplayer movie guessing game.**

HintWood is a multiplayer movie-guessing game where friends come together in private rooms, give movie hints, and compete to guess the correct film. Built with React and Socket.IO, the application provides real-time communication and synchronized gameplay between players.

🔗 **Live Demo:** https://hint-wood.vercel.app/

---

## ✨ Features

- **Create a Room:** Create a private game room and invite friends.
- **Join a Room:** Join an existing game using its room code.
- **Multiplayer Lobby:** Wait for players before starting a game.
- **Movie Selection:** The designated player selects a movie and prepares hints for the round.
- **Real-Time Gameplay:** Players receive synchronized game updates through Socket.IO.
- **Hint System:** Reveal hints progressively to help players identify the movie.
- **Guess Submission:** Submit movie guesses during the guessing phase.
- **Bonus Requests:** Request bonus opportunities during gameplay.
- **Multiple Rounds:** Play across multiple rounds.
- **Scoreboard and Results:** View round results and final game outcomes.
- **Play Again:** Start another game after the current game ends.

---

## 🛠️ Tech Stack

### Frontend
- React 19
- Vite
- Tailwind CSS 4
- Socket.IO Client
- JavaScript

### Backend
- Node.js
- Express 5
- Socket.IO
- CORS
- dotenv
- NanoID

### Development Tools
- Git & GitHub
- Nodemon
- Oxlint

---

## 📁 Project Structure

```text
HintWood/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── lib/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── src/
│   │   ├── game/
│   │   │   └── socketHandlers.js
│   │   ├── routes/
│   │   │   └── movies.js
│   │   └── index.js
│   ├── .env.example
│   └── package.json
│
└── README.md
```

---

## 🚀 Getting Started

Follow these instructions to run HintWood locally.

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd HintWood
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Configure Backend Environment Variables

Create a `.env` file inside the `server` directory.

```env
PORT=4000
CLIENT_URL=http://localhost:5173
```

### 4. Start the Backend

```bash
npm run dev
```

The backend will run at:

```text
http://localhost:4000
```

### 5. Install Frontend Dependencies

Open another terminal:

```bash
cd client
npm install
```

### 6. Configure Frontend Environment Variables

Create a `.env` file inside the `client` directory.

```env
VITE_SERVER_URL=http://localhost:4000
```

### 7. Start the Frontend

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

---

## 🔌 Backend API

| Endpoint | Description |
|---|---|
| `GET /health` | Checks whether the backend is running |
| `/api/movies` | Movie-related API routes |

## ⚡ Real-Time Communication

HintWood uses Socket.IO to synchronize game events between players.

Some of the implemented socket events include:

| Event | Purpose |
|---|---|
| `room:create` | Create a game room |
| `room:join` | Join an existing room |
| `room:state` | Receive updated room state |
| `game:start` | Start the game |
| `game:startRound` | Start a new round |
| `guess:submit` | Submit a movie guess |
| `hint:reveal` | Reveal a hint |
| `bonus:request` | Request a bonus |
| `game:playAgain` | Play another game |

---

## 📦 Available Scripts

### Client

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production frontend |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run Oxlint |

### Server

| Command | Description |
|---|---|
| `npm run dev` | Start the backend using Nodemon |
| `npm start` | Start the backend in production mode |

---

## 🌐 Deployment

The frontend and backend are separate applications and should be deployed independently.

- **Frontend:** https://hint-wood.vercel.app/
- **Backend:** Configure your deployed backend URL in the frontend environment variable `VITE_SERVER_URL`.

For production deployment, configure:

**Frontend environment variable**
```env
VITE_SERVER_URL=YOUR_DEPLOYED_BACKEND_URL
```

**Backend environment variables**
```env
PORT=YOUR_PORT
CLIENT_URL=YOUR_DEPLOYED_FRONTEND_URL
```

Make sure the backend CORS configuration allows requests from your deployed frontend.

---

## 🤝 Contributing

Contributions, suggestions, and feedback are welcome!

1. Fork the repository.
2. Create a new branch.
3. Make your changes.
4. Commit your changes.
5. Open a Pull Request.

---

## 👨‍💻 Author

**Abhijnyan Saikia**

Computer Science & Engineering  
NIT Silchar

---

⭐ If you like HintWood, consider giving the repository a star!
