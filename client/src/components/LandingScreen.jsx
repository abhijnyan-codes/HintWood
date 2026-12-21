
import { useState } from "react";
import CreateRoomScreen from "./room/CreateRoomScreen";
import JoinRoomScreen from "./room/JoinRoomScreen";

export default function LandingScreen({
  selectedGame = "dumb-charades",
  onCreateRoom,
  onJoinRoom,
  onBack
}) {
  const [mode, setMode] = useState("create");

  const sharedProps = {
    selectedGame,
    onBack,
    onModeChange: setMode
  };

  return mode === "create" ? (
    <CreateRoomScreen
      {...sharedProps}
      onCreateRoom={onCreateRoom}
    />
  ) : (
    <JoinRoomScreen
      {...sharedProps}
      onJoinRoom={onJoinRoom}
    />
  );
}
