const WebSocket = require("ws");

let wss;
let clients = new Set();

function initWebSocket(server) {
    wss = new WebSocket.Server({ server });

    wss.on("connection", (ws) => {
        clients.add(ws);

        ws.on("close", () => {
            clients.delete(ws);
        });
    });
}

function broadcast(data) {
    const message = JSON.stringify(data);
    for (const client of clients) {
        if (client.readyState === WebSocket.OPEN) {
            client.send(message);
        }
    }
}

module.exports = { initWebSocket, broadcast };
