import { io } from "socket.io-client";

const socket = io("https://kyte-backend-production.up.railway.app", {
  transports: ["websocket"],
});

export default socket;
