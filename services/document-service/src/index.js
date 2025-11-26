const express = require("express");
const cors = require("cors");
const { MongoClient, ObjectId } = require("mongodb");

const app = express();
app.use(cors());
app.use(express.json());

const MONGO_URL = "mongodb://mongo:27017";
const DB_NAME = "distcollab";

let db, documents;

// CONNECT TO DB
async function connectDB() {
  const client = new MongoClient(MONGO_URL);
  await client.connect();
  db = client.db(DB_NAME);
  documents = db.collection("documents");
  console.log("MongoDB connected ✔");
}
connectDB();

// GET ALL DOCUMENTS
app.get("/documents", async (req, res) => {
  try {
    const result = await documents.find().toArray();
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch documents" });
  }
});

// GET ONE DOCUMENT
app.get("/documents/:id", async (req, res) => {
  try {
    const doc = await documents.findOne({ _id: new ObjectId(req.params.id) });
    if (!doc) return res.status(404).json({ error: "Document not found" });
    res.json(doc);
  } catch (err) {
    res.status(500).json({ error: "Invalid ID format" });
  }
});

// CREATE DOCUMENT + timestamp
app.post("/documents", async (req, res) => {
  try {
    const document = {
      title: req.body.title,
      content: req.body.content,
      updatedAt: new Date().toISOString()
    };

    const result = await documents.insertOne(document);
    res.json({ _id: result.insertedId, ...document });
  } catch (err) {
    res.status(500).json({ error: "Failed to create document" });
  }
});

// UPDATE DOCUMENT + timestamp
app.put("/documents/:id", async (req, res) => {
  try {
    const update = {
      title: req.body.title,
      content: req.body.content,
      updatedAt: new Date().toISOString()
    };

    const result = await documents.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: update }
    );

    if (result.matchedCount === 0)
      return res.status(404).json({ error: "Document not found" });

    const updated = await documents.findOne({ _id: new ObjectId(req.params.id) });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: "Failed to update document" });
  }
});

// DELETE DOCUMENT
app.delete("/documents/:id", async (req, res) => {
  try {
    const result = await documents.deleteOne({ _id: new ObjectId(req.params.id) });

    if (result.deletedCount === 0)
      return res.status(404).json({ error: "Document not found" });

    res.json({ ok: true, id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete document" });
  }
});

app.listen(3001, () => console.log("Document Service running on 3001 ✔"));
