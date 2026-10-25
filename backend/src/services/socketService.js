import { Server } from "socket.io";

let io = null;

const usuariosOnline = new Map();

export function iniciarSocket(server, allowedOrigins) {

    io = new Server(server, {
        cors: {
            origin: allowedOrigins,
            credentials: true
        }
    });

    io.on("connection", (socket) => {
        // console.log(
        //     "Cliente conectado:",
        //     socket.id
        // );

        socket.on("registrar_usuario", (usuarioId) => {

            usuariosOnline.set(
                String(usuarioId),
                socket.id
            );

            // console.log(
            //     `Usuário ${usuarioId} conectado`
            // );

        });

        socket.on("disconnect", () => {

            for (
                const [usuarioId, socketId]
                of usuariosOnline
            ) {

                if (socketId === socket.id) {

                    usuariosOnline.delete(
                        usuarioId
                    );

                    break;
                }
            }

        });

    });

    return io;
}

export function enviarParaUsuario(usuarioId, dados) {

    if (!io) {
        console.error(
            "Socket.IO ainda não foi inicializado."
        );

        return false;
    }

    const socketId =
        usuariosOnline.get(
            String(usuarioId)
        );

    if (!socketId) {

        console.error(
            `Usuário ${usuarioId} não está conectado`
        );

        return false;
    }

    io.to(socketId).emit(
        dados.type,
        dados
    );

    return true;
}