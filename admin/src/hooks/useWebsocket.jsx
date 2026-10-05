import { useEffect, useRef } from "react";

export function useWebSocket(deviceId, onMessage) {

    const socketRef = useRef(null);

    useEffect(() => {

        if (!deviceId) {
            return;
        }

        const socket = new WebSocket(
            "ws://localhost:3000/ws"
        );

        socketRef.current = socket;

        socket.onopen = () => {

            console.log(
                "WebSocket conectado"
            );

            socket.send(
                JSON.stringify({
                    type: "register",
                    deviceId,
                })
            );

        };

        socket.onmessage = (event) => {

            try {

                const data = JSON.parse(
                    event.data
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

        socket.onclose = () => {

            console.log(
                "WebSocket desconectado"
            );

        };

        return () => {

            socket.close();

        };

    }, [deviceId, onMessage]);

    return socketRef;

}
