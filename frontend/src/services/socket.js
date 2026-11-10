import { io } from "socket.io-client";
export const IP_Server = import.meta.env.VITE_IP_SERVER;

const socket = io(`http://${IP_Server}:3000`, {
    withCredentials: true
});

socket.on("connect", () => {      
    // console.log(
    //     "SOCKET CONECTADO:",
    //     socket.id
    // );
});

export default socket;