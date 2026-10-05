import { useEffect, useRef } from "react";

export function useWebSocket(itemId, onMessage) {

    const socketRef = useRef(null);

    useEffect(() => {

        if (!itemId) {
            return;
        }

        const socket = new WebSocket(
            "ws://10.106.208.27:3000/ws"
        );

        socketRef.current = socket;

        socket.onopen = () => {

            console.log(
                "WebSocket conectado"
            );

            socket.send(
                JSON.stringify({
                    type: "register_item",
                    itemId: String(itemId)
                })
            );

        };

        socket.onmessage = (event) => {

            try {

                const data = JSON.parse(
                    event.data
                );

                console.log(
                    "WebSocket recebeu:",
                    data
                );

                onMessage(data);

            } catch (error) {

                console.error(
                    "Mensagem WebSocket inválida:",
                    error
                );

            }

        };

        socket.onerror = (error) => {

            console.error(
                "Erro WebSocket:",
                error
            );

        };

        socket.onclose = (event) => {

            console.log(
                "WebSocket desconectado",
                event.code,
                event.reason
            );

        };

        return () => {

            socket.close();

        };

    }, [itemId, onMessage]);

    return socketRef;
}
