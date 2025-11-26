const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const MONGO_URL = process.env.MONGO_URL || "mongodb://localhost:27017/distcollab";

const app = express();
app.use(cors());
app.use(express.json());

const sessionSchema = new mongoose.Schema({
  user: String,
  state: Object,
  updatedAt: { type: Date, default: Date.now }
});
const Session = mongoose.model("Session", sessionSchema);

app.post("/api/session/save", async (req, res) => {
  const { user, state } = req.body;
  const doc = await Session.findOneAndUpdate(
    { user },
    { state, updatedAt: new Date() },
    { upsert: true, new: true }
  );
  res.status(201).json(doc);
});

app.get("/api/session/:user", async (req, res) => {
  const doc = await Session.findOne({ user: req.params.user });
  if (!doc) return res.status(404).json({ error: "no session" });
  res.json(doc);
});

async function start() {
  await mongoose.connect(MONGO_URL);
  console.log("session-service connected to MongoDB");
  const PORT = 3005;
  app.listen(PORT, () => console.log(`session-service running on ${PORT}`));
}

start().catch(err => {
  console.error("session-service failed to start", err);
  process.exit(1);
});
