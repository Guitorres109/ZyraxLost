import { WebSocketServer, WebSocket } from "ws";
import jwt from "jsonwebtoken";
import Sessao from "../models/sessao.js";


// ======================================================
// CLIENTES CONECTADOS
// ======================================================

// Usuário -> WebSocket
const clientsPorUsuario = new Map();

// Item -> WebSocket
const clientsPorItem = new Map();


function obterCookie(cookieHeader, nome) {

    if (!cookieHeader) {
        return null;
    }

    const cookies = cookieHeader.split(";");

    for (const cookie of cookies) {

        const [key, ...value] =
            cookie.trim().split("=");

        if (key === nome) {

            return decodeURIComponent(
                value.join("=")
            );

        }
    }

    return null;
}


// ======================================================
// AUTENTICAÇÃO DO WEBSOCKET
// ======================================================

async function autenticarWebSocket(req) {

    try {

        const sessaoId = obterCookie(
            req.headers.cookie,
            "sessaoId"
        );


        if (!sessaoId) {

            // console.log(
            //     "❌ WebSocket sem cookie de sessão"
            // );

            return null;
        }


        const sessao =
            await Sessao.buscarPorId(
                sessaoId
            );


        if (!sessao) {

            // console.log(
            //     "❌ Sessão não encontrada"
            // );

            return null;
        }


        if (
            new Date(sessao.expira_em)
            <= new Date()
        ) {

            // console.log(
            //     "❌ Sessão expirada"
            // );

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
            "❌ Erro ao autenticar WebSocket:",
            erro
        );

        return null;
    }
}


// ======================================================
// INICIAR WEBSOCKET
// ======================================================

export function iniciarWebSocket(server) {

    const wss = new WebSocketServer({
        server,
        path: "/ws"
    });


    wss.on(
        "connection",
        async (ws, req) => {

            // console.log(
            //     "🔌 Nova conexão WebSocket"
            // );


            // ==================================================
            // AUTENTICAR
            // ==================================================

            const autenticacao =
                await autenticarWebSocket(req);


            if (!autenticacao) {

                // console.log(
                //     "❌ WebSocket rejeitado"
                // );

                ws.close(
                    1008,
                    "Não autenticado"
                );

                return;
            }


            const usuario =
                autenticacao.usuario;


            const usuarioId =
                usuario.id;


            if (!usuarioId) {

                console.error(
                    "❌ JWT não possui identificador do usuário"
                );

                ws.close(
                    1008,
                    "Usuário inválido"
                );

                return;
            }


            // console.log(
            //     `✅ WebSocket autenticado: usuário ${usuarioId}`
            // );


            // ==================================================
            // REGISTRAR USUÁRIO
            // ==================================================

            clientsPorUsuario.set(
                String(usuarioId),
                ws
            );


            // Guardamos também no próprio socket
            ws.usuarioId =
                String(usuarioId);


            // ==================================================
            // AVISAR CLIENTE QUE CONECTOU
            // ==================================================

            ws.send(
                JSON.stringify({
                    type: "connection",
                    status: "connected"
                })
            );


            // ==================================================
            // RECEBER MENSAGENS DO REACT
            // ==================================================

            ws.on(
                "message",
                (message) => {

                    try {

                        const data =
                            JSON.parse(
                                message.toString()
                            );


                        // console.log(
                        //     "📨 Mensagem WebSocket recebida:",
                        //     data
                        // );


                        // ==========================================
                        // REGISTRAR ITEM
                        // ==========================================

                        if (
                            data.type ===
                            "register_item"
                        ) {

                            if (
                                !data.itemId
                            ) {

                                console.error(
                                    "❌ itemId não informado"
                                );

                                return;
                            }


                            const itemId =
                                String(
                                    data.itemId
                                );


                            // ======================================
                            // REGISTRAR ITEM
                            // ======================================

                            clientsPorItem.set(
                                itemId,
                                ws
                            );


                            // Guardamos no socket
                            ws.itemId =
                                itemId;


                            // console.log(
                            //     `📦 WebSocket registrado para item ${itemId}`
                            // );


                            // console.log(
                            //     "📋 Itens conectados:",
                            //     [
                            //         ...clientsPorItem.keys()
                            //     ]
                            // );


                            // ======================================
                            // CONFIRMAR PARA O REACT
                            // ======================================

                            ws.send(
                                JSON.stringify({
                                    type:
                                        "item_registered",

                                    itemId
                                })
                            );

                        }

                    } catch (erro) {

                        console.error(
                            "❌ Erro ao processar mensagem WebSocket:",
                            erro
                        );

                    }

                }
            );


            // ==================================================
            // FECHAMENTO DA CONEXÃO
            // ==================================================

            ws.on(
                "close",
                () => {

                    // console.log(
                    //     `🔌 WebSocket desconectado: usuário ${usuarioId}`
                    // );


                    // ==========================================
                    // REMOVER USUÁRIO
                    // ==========================================

                    if (
                        clientsPorUsuario.get(
                            String(usuarioId)
                        ) === ws
                    ) {

                        clientsPorUsuario.delete(
                            String(usuarioId)
                        );

                    }


                    // ==========================================
                    // REMOVER ITEM
                    // ==========================================

                    if (ws.itemId) {

                        const itemId =
                            String(
                                ws.itemId
                            );


                        if (
                            clientsPorItem.get(
                                itemId
                            ) === ws
                        ) {

                            clientsPorItem.delete(
                                itemId
                            );

                        }


                        // console.log(
                        //     `📦 WebSocket removido do item ${itemId}`
                        // );

                    }

                }
            );


            // ==================================================
            // ERRO
            // ==================================================

            ws.on(
                "error",
                (erro) => {

                    console.error(
                        `❌ Erro WebSocket usuário ${usuarioId}:`,
                        erro
                    );

                }
            );

        }
    );


    return wss;
}


// ======================================================
// ENVIAR PARA USUÁRIO
// ======================================================

export function enviarParaUsuario(
    usuarioId,
    evento
) {

    const ws =
        clientsPorUsuario.get(
            String(usuarioId)
        );


    if (!ws) {

        // console.log(
        //     `❌ Usuário ${usuarioId} não possui WebSocket conectado`
        // );

        return false;
    }


    if (
        ws.readyState !==
        WebSocket.OPEN
    ) {

        // console.log(
        //     `❌ WebSocket do usuário ${usuarioId} não está aberto`
        // );

        return false;
    }


    ws.send(
        JSON.stringify(evento)
    );


    return true;
}


// ======================================================
// ENVIAR PARA ITEM
// ======================================================

export function enviarParaItem(
    itemId,
    evento
) {

    const ws =
        clientsPorItem.get(
            String(itemId)
        );


    if (!ws) {

        // console.log(
        //     `❌ Nenhum WebSocket conectado ao item ${itemId}`
        // );

        return false;
    }


    if (
        ws.readyState !==
        WebSocket.OPEN
    ) {

        // console.log(
        //     `❌ WebSocket do item ${itemId} não está aberto`
        // );

        return false;
    }


    ws.send(
        JSON.stringify(evento)
    );


    // console.log(
    //     `✅ Evento enviado para o item ${itemId}`
    // );


    return true;
}
