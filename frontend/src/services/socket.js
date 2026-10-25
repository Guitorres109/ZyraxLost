import { io } from "socket.io-client";

const socket = io("http://localhost:3000", {
    withCredentials: true
});

socket.on("connect", () => {
    // console.log(
    //     "SOCKET CONECTADO:",
    //     socket.id
    // );
});

export default socket;