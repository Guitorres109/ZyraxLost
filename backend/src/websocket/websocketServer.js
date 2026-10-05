import { WebSocketServer, WebSocket } from "ws";
import jwt from "jsonwebtoken";
import Sessao from "../models/sessao.js";

const clients = new Map();

function obterCookie(cookieHeader, nome) {

    if (!cookieHeader) {
        return null;
    }

    const cookies = cookieHeader.split(";");

    for (const cookie of cookies) {

        const [key, ...value] = cookie.trim().split("=");

        if (key === nome) {
            return decodeURIComponent(value.join("="));
        }
    }

    return null;
}


async function autenticarWebSocket(req) {

    try {

        const sessaoId = obterCookie(
            req.headers.cookie,
            "sessaoId"
        );

        if (!sessaoId) {
            return null;
        }

        const sessao = await Sessao.buscarPorId(
            sessaoId
        );

        if (!sessao) {
            return null;
        }

        if (
            new Date(sessao.expira_em) <= new Date()
        ) {
            return null;
        }

        const payload = jwt.verify(
            sessao.token,
            process.env.JWT_SECRET,
            {
                issuer: "zyrax-lost",
                audience: "zyrax-lost-api"
            }
        );

        return {
            usuario: payload,
            sessao
        };

    } catch (erro) {

        console.error(
            "Erro ao autenticar WebSocket:",
            erro
        );

        return null;
    }
}


export function iniciarWebSocket(server) {

    const wss = new WebSocketServer({
        server,
        path: "/ws"
    });


    wss.on("connection", async (ws, req) => {

        const autenticacao =
            await autenticarWebSocket(req);


        if (!autenticacao) {

            // console.log(
            //     "WebSocket rejeitado: usuário não autenticado"
            // );

            ws.close(1008, "Não autenticado");

            return;
        }


        const usuario =
            autenticacao.usuario;


        /*
         * MUITO IMPORTANTE:
         *
         * Ajuste "id" para o campo que
         * realmente existe no seu JWT.
         */

        const usuarioId = usuario.id;


        if (!usuarioId) {

            console.error(
                "JWT não possui identificador do usuário"
            );

            ws.close(1008, "Usuário inválido");

            return;
        }


        // console.log(
        //     `WebSocket autenticado: usuário ${usuarioId}`
        // );


        clients.set(
            String(usuarioId),
            ws
        );


        ws.send(
            JSON.stringify({
                type: "connection",
                status: "connected"
            })
        );


        ws.on("close", () => {

            if (
                clients.get(String(usuarioId)) === ws
            ) {

                clients.delete(
                    String(usuarioId)
                );

            }

            // console.log(
            //     `WebSocket desconectado: usuário ${usuarioId}`
            // );

        });


        ws.on("error", (erro) => {

            console.error(
                `Erro WebSocket usuário ${usuarioId}:`,
                erro
            );

        });

    });
}


export function enviarParaUsuario(
    usuarioId,
    evento
) {

    const ws = clients.get(
        String(usuarioId)
    );


    if (!ws) {

        // console.log(
        //     `Usuário ${usuarioId} não possui WebSocket conectado`
        // );

        return false;
    }


    if (ws.readyState !== WebSocket.OPEN) {

        return false;
    }


    ws.send(
        JSON.stringify(evento)
    );


    return true;
}
