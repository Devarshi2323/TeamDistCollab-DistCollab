import { useEffect } from "react";

export default function useWebSocket(onMessage) {
    useEffect(() => {
        const ws = new WebSocket("ws://localhost:8080");

        ws.onmessage = (event) => {
            const msg = JSON.parse(event.data);
            onMessage(msg);
        };

        return () => ws.close();
    }, []);
}
