import "dotenv/config";
import cors from "cors";
import crypto from "node:crypto";
import express from "express";
import Database from "better-sqlite3";

const app = express();
const db = new Database("database.db");
const PORT = 3001;

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS saved_places (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    feature_id TEXT NOT NULL,
    name TEXT NOT NULL,
    feature TEXT NOT NULL,
    UNIQUE(user_id, feature_id)
  );
`);

app.use(cors());
app.use(express.json());

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function checkPassword(password, saved) {
  const [salt, hash] = saved.split(":");
  return hashPassword(password, salt) === `${salt}:${hash}`;
}

// Register or log in
app.post("/api/auth/:mode", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Enter a username and password" });
  }

  if (req.params.mode === "register") {
    const id = crypto.randomUUID();
    try {
      db.prepare(
        "INSERT INTO users (id, username, password) VALUES (?, ?, ?)",
      ).run(id, username.trim(), hashPassword(password));
      return res.json({ id, username: username.trim() });
    } catch {
      return res.status(409).json({ error: "Username already exists" });
    }
  }

  if (req.params.mode === "login") {
    const user = db
      .prepare("SELECT * FROM users WHERE username = ?")
      .get(username.trim());
    if (!user || !checkPassword(password, user.password)) {
      return res.status(401).json({ error: "Incorrect username or password" });
    }
    return res.json({ id: user.id, username: user.username });
  }

  res.status(404).json({ error: "Unknown action" });
});

// Get a user's saved places
app.get("/api/savedPlaces/:userId", (req, res) => {
  const places = db
    .prepare("SELECT * FROM saved_places WHERE user_id = ? ORDER BY id DESC")
    .all(req.params.userId);
  res.json(
    places.map((place) => ({ ...place, feature: JSON.parse(place.feature) })),
  );
});

// Save a clicked map feature
app.post("/api/savedPlaces", (req, res) => {
  const { userId, featureId, name, feature } = req.body;
  if (!userId || featureId == null || !name || !feature) {
    return res.status(400).json({ error: "Missing saved place details" });
  }

  try {
    const result = db
      .prepare(
        "INSERT INTO saved_places (user_id, feature_id, name, feature) VALUES (?, ?, ?, ?)",
      )
      .run(userId, String(featureId), name, JSON.stringify(feature));
    res.status(201).json({ id: result.lastInsertRowid });
  } catch {
    res.status(409).json({ error: "This place is already saved" });
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
