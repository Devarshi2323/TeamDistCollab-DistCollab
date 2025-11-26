const express = require("express");
const cors = require("cors");
const { Kafka } = require("kafkajs");

const KAFKA_BROKER = process.env.KAFKA_BROKER || "localhost:9092";

const app = express();
app.use(cors());
app.use(express.json());

const kafka = new Kafka({ brokers: [KAFKA_BROKER] });
const producer = kafka.producer();
const scheduled = []; // {id, text, fireAt}

app.post("/api/tasks/schedule", async (req, res) => {
  const { text, delayMs = 5000 } = req.body;
  const fireAt = Date.now() + delayMs;
  const id = `${fireAt}-${Math.random().toString(36).slice(2)}`;
  scheduled.push({ id, text, fireAt });

  setTimeout(async () => {
    await producer.send({
      topic: "notifications",
      messages: [{ value: JSON.stringify({ text, ts: Date.now() }) }]
    });
  }, delayMs);

  res.status(201).json({ id, fireAt });
});

app.get("/api/tasks/list", (req, res) => {
  res.json(scheduled);
});

async function start() {
  await producer.connect();
  console.log("task-service connected to Kafka");
  const PORT = 3004;
  app.listen(PORT, () => console.log(`task-service running on ${PORT}`));
}

start().catch(err => {
  console.error("task-service failed to start", err);
  process.exit(1);
});
