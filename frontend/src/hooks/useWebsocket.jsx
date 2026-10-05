import { useEffect, useRef } from "react";

export function useWebSocket(onMessage) {

    const socketRef = useRef(null);

    useEffect(() => {

        const socket = new WebSocket(
            "ws://10.106.208.27:3000/ws"
        );

        socketRef.current = socket;

        socket.onopen = () => {

            console.log(
                "WebSocket conectado"
            );

            // NÃO precisa enviar deviceId
            // NÃO precisa enviar token
            // O cookie será enviado pelo navegador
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

    }, [onMessage]);

    return socketRef;

}
