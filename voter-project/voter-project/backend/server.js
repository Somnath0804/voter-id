// backend/server.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const Voter = require("./models/Voter");

const app = express();
app.use(cors());
app.use(express.json());

// --- MongoDB connection ---
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/voterDB";

mongoose
  .connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ DB Error:", err));

// --- Routes ---
// Healthcheck
app.get("/api/health", (req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

// Create voter (simple insert for testing)
app.post("/api/voters", async (req, res) => {
  try {
    const voter = new Voter(req.body);
    await voter.save();
    res.json({ message: "Voter stored", voter });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Search by name (case-insensitive)
app.get("/api/voters/:name", async (req, res) => {
  try {
    const name = req.params.name;
    const voters = await Voter.find({ name: new RegExp(name, "i") });
    if (!voters.length) return res.json([]);
    res.json(voters);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 API running on http://localhost:${PORT}`);
});
