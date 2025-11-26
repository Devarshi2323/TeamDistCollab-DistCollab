const express = require("express");
const cors = require("cors");
const axios = require("axios");
const http = require("http");
const WebSocket = require("ws");

const app = express();
app.use(cors());
app.use(express.json());

// -----------------------------------------------------
// CREATE HTTP SERVER (required for WebSockets)
// -----------------------------------------------------
const server = http.createServer(app);

// -----------------------------------------------------
// WEBSOCKET SERVER
// -----------------------------------------------------
const wss = new WebSocket.Server({ server });
let clients = new Set();

wss.on("connection", (ws) => {
  clients.add(ws);

  ws.on("close", () => {
    clients.delete(ws);
  });
});

// BROADCAST FUNCTION
function broadcast(data) {
  const payload = JSON.stringify(data);

  for (const client of clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  }
}

// -----------------------------------------------------
// DOCKER INTERNAL SERVICE URLs
// -----------------------------------------------------
const DOC_SERVICE = "http://document-service:3001";
const CHAT_SERVICE = "http://chat-service:3002";

// -----------------------------------------------------
// HEALTH CHECK
// -----------------------------------------------------
app.get("/api/health", (req, res) => {
  res.json({ status: "API Gateway OK" });
});

// -----------------------------------------------------
// DOCUMENT ROUTES
// -----------------------------------------------------

// GET ALL DOCUMENTS
app.get("/api/documents", async (req, res) => {
  try {
    const r = await axios.get(`${DOC_SERVICE}/documents`);
    res.json(r.data);
  } catch (err) {
    console.error("DOCUMENT SERVICE ERROR:", err.message);
    res.status(500).json({ error: "Document service unavailable" });
  }
});

// CREATE DOCUMENT
app.post("/api/documents", async (req, res) => {
  try {
    const r = await axios.post(`${DOC_SERVICE}/documents`, req.body);

    broadcast({
      type: "document",
      action: "created",
      payload: r.data,
    });

    res.json(r.data);
  } catch (err) {
    console.error("DOCUMENT CREATE ERROR:", err.message);
    res.status(500).json({ error: "Failed to create document" });
  }
});

// UPDATE DOCUMENT
app.put("/api/documents/:id", async (req, res) => {
  try {
    const r = await axios.put(
      `${DOC_SERVICE}/documents/${req.params.id}`,
      req.body
    );

    broadcast({
      type: "document",
      action: "updated",
      payload: r.data,
    });

    res.json(r.data);
  } catch (err) {
    console.error("DOCUMENT UPDATE ERROR:", err.message);
    res.status(500).json({ error: "Failed to update document" });
  }
});

// DELETE DOCUMENT
app.delete("/api/documents/:id", async (req, res) => {
  try {
    const r = await axios.delete(`${DOC_SERVICE}/documents/${req.params.id}`);

    broadcast({
      type: "document",
      action: "deleted",
      payload: { id: req.params.id },
    });

    res.json(r.data);
  } catch (err) {
    console.error("DOCUMENT DELETE ERROR:", err.message);
    res.status(500).json({ error: "Failed to delete document" });
  }
});

// -----------------------------------------------------
// CHAT ROUTES
// -----------------------------------------------------
app.get("/api/chat/history", async (req, res) => {
  try {
    const r = await axios.get(`${CHAT_SERVICE}/api/chat/history`);
    res.json(r.data);
  } catch (err) {
    console.error("CHAT HISTORY ERROR:", err.message);
    res.status(500).json({ error: "Chat service unavailable" });
  }
});

// SEND CHAT MESSAGE
app.post("/api/chat/send", async (req, res) => {
  try {
    const r = await axios.post(`${CHAT_SERVICE}/api/chat/send`, req.body);

    broadcast({
      type: "chat",
      action: "new_message",
      payload: r.data,
    });

    res.json(r.data);
  } catch (err) {
    console.error("CHAT SEND ERROR:", err.message);
    res.status(500).json({ error: "Failed to send message" });
  }
});

// -----------------------------------------------------
// START HTTP + WEBSOCKET SERVER
// -----------------------------------------------------
server.listen(8080, () =>
  console.log("API Gateway (HTTP + WebSocket) running on port 8080 ✔")
);
