const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const Redis = require("ioredis");

const MONGO_URL = process.env.MONGO_URL || "mongodb://localhost:27017/distcollab";
const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

const app = express();
app.use(cors());
app.use(express.json());

const kvSchema = new mongoose.Schema({
  key: String,
  value: String
});
const KV = mongoose.model("KV", kvSchema);

let redis;

app.get("/api/replica/:key", async (req, res) => {
  const key = req.params.key;
  const cached = await redis.get(key);
  if (cached) return res.json({ key, value: cached, source: "cache" });

  const doc = await KV.findOne({ key });
  if (!doc) return res.status(404).json({ error: "not found" });
  await redis.set(key, doc.value, "EX", 60);
  res.json({ key, value: doc.value, source: "mongo" });
});

app.post("/api/replica", async (req, res) => {
  const { key, value } = req.body;
  await KV.findOneAndUpdate({ key }, { value }, { upsert: true });
  await redis.set(key, value, "EX", 60);
  res.status(201).json({ ok: true });
});

async function start() {
  await mongoose.connect(MONGO_URL);
  console.log("replica-service connected to MongoDB");

  redis = new Redis(REDIS_URL);
  console.log("replica-service connected to Redis");

  const PORT = 3003;
  app.listen(PORT, () => console.log(`replica-service running on ${PORT}`));
}

start().catch(err => {
  console.error("replica-service failed to start", err);
  process.exit(1);
});
