// ===============================================
// CHAT SERVICE - FULL WORKING VERSION
// Compatible with your API Gateway (/api/chat/…)
// Uses Kafka + in-memory message store
// ===============================================

const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const { Kafka } = require("kafkajs");

const app = express();
app.use(cors());
app.use(bodyParser.json());

let messages = [];  // Temporary message storage

// -----------------------------------------------
// KAFKA CONFIGURATION
// -----------------------------------------------
const kafka = new Kafka({
  clientId: "chat-service",
  brokers: ["kafka:9092"],
});

const producer = kafka.producer();
const consumer = kafka.consumer({ groupId: "chat-group" });

async function startKafka() {
  try {
    console.log("Starting Kafka consumer...");

    await producer.connect();
    console.log("Kafka producer connected ✔");

    await consumer.connect();
    console.log("Kafka consumer connected ✔");

    await consumer.subscribe({
      topic: "chat-messages",
      fromBeginning: true
    });

    await consumer.run({
      eachMessage: async ({ message }) => {
        try {
          const msg = JSON.parse(message.value.toString());
          messages.push(msg);
          console.log("📩 Received:", msg);
        } catch (e) {
          console.error("❌ Failed to parse message", e);
        }
      },
    });

  } catch (err) {
    console.error("❌ Kafka failed to start:", err);
  }
}

startKafka();

// -----------------------------------------------
// ROUTES USED BY API GATEWAY
// -----------------------------------------------

// GET CHAT HISTORY
app.get("/api/chat/history", (req, res) => {
  res.json({ messages });
});

// SEND CHAT MESSAGE
app.post("/api/chat/send", async (req, res) => {
  try {
    const msg = {
      text: req.body.text,
      user: req.body.user || "anonymous",
      timestamp: new Date().toISOString(),
    };

    await producer.send({
      topic: "chat-messages",
      messages: [{ value: JSON.stringify(msg) }],
    });

    console.log("📤 Sent:", msg);
    res.json(msg);

  } catch (err) {
    console.error("❌ Sending failed:", err);
    res.status(500).json({ error: "Failed to send message" });
  }
});

// -----------------------------------------------
// START SERVICE
// -----------------------------------------------
app.listen(3002, () => {
  console.log("Chat Service running on port 3002 ✔");
});
