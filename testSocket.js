import { io } from "socket.io-client";

const socket = io("https://torneos.tjflagapp.com/:8000", {
  path: "/socket.io",
  transports: ["websocket", "polling"]
});

socket.on("connect", () => {
  console.log("Conectado!");
});

socket.on("connect_error", (err) => {
  console.error("Error de conexión:", err.message);
});
